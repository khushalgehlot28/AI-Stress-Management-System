import { useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";

function safeParseInt(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function useConsultationSocket({
  doctorId,
  patientId,
  onMessage,
  onTyping,
  onStopTyping,
}) {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  const roomDoctorId = useMemo(() => safeParseInt(doctorId), [doctorId]);
  const roomPatientId = useMemo(() => safeParseInt(patientId), [patientId]);

  const token = (() => {
    if (typeof window === "undefined") return null;
    const rawAuthUser = localStorage.getItem("authUser");
    let parsed = null;
    try {
      parsed = rawAuthUser ? JSON.parse(rawAuthUser) : null;
    } catch {
      parsed = null;
    }
    return (
      parsed?.accessToken ||
      parsed?.access_token ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("access_token") ||
      null
    );
  })();



  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);


  useEffect(() => {
    if (!roomDoctorId || !roomPatientId) return;

    const jwt =
      token ||
      (localStorage.getItem("authUser") ? (() => {
        try {
          const u = JSON.parse(localStorage.getItem("authUser"));
          return u?.access_token || u?.accessToken || u?.token || null;
        } catch {
          return null;
        }
      })() : null);

    const socket = io(import.meta.env.VITE_API_SOCKET_URL || "http://localhost:5000", {
      autoConnect: true,
      auth: { token: jwt },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("join_consultation", {
        doctorId: roomDoctorId,
        patientId: roomPatientId,
      });
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("user_joined", ({ doctorId: dId, patientId: pId }) => {
      // roomDoctorId/roomPatientId check keeps it scoped.
      if (dId === roomDoctorId && pId === roomPatientId) {
        // Optional: caller can derive presence from connection/isTyping.
      }
    });

    socket.on("read_receipt", ({ doctorId: dId, patientId: pId, messageId }) => {
      if (dId === roomDoctorId && pId === roomPatientId) {
        // Optional: caller can hook into read receipts by extending params.
      }
    });



    socket.on("receive_message", (messageObj) => {
      onMessage?.(messageObj);
    });

    socket.on("typing", ({ doctorId: dId, patientId: pId }) => {
      if (dId === roomDoctorId && pId === roomPatientId) {
        onTyping?.({ doctorId: dId, patientId: pId });
      }
    });

    socket.on("stop_typing", ({ doctorId: dId, patientId: pId }) => {
      if (dId === roomDoctorId && pId === roomPatientId) {
        onStopTyping?.({ doctorId: dId, patientId: pId });
      }
    });

    return () => {
      try {
        socket.off();
        socket.disconnect();
      } finally {
        socketRef.current = null;
        setIsConnected(false);
      }
    };
  }, [roomDoctorId, roomPatientId]);

  const sendMessage = (text) => {
    if (!socketRef.current || !socketRef.current.connected) return;
    socketRef.current.emit("send_message", {
      doctorId: roomDoctorId,
      patientId: roomPatientId,
      message: text,
    });
  };

  const startTyping = () => {
    if (!socketRef.current || !socketRef.current.connected) return;

    if (isTypingRef.current) {
      // extend typing window
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    } else {
      isTypingRef.current = true;

      // Debounce so we only emit after user starts typing (800-1500ms)
      const delay = 1000;
      typingTimeoutRef.current = setTimeout(() => {
        if (!socketRef.current || !socketRef.current.connected) return;
        socketRef.current.emit("typing", { doctorId: roomDoctorId, patientId: roomPatientId });
      }, delay);
    }
  };

  const stopTyping = () => {
    if (!socketRef.current || !socketRef.current.connected) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isTypingRef.current) {
      socketRef.current.emit("stop_typing", { doctorId: roomDoctorId, patientId: roomPatientId });
      isTypingRef.current = false;
    }
  };


  return {
    sendMessage,
    startTyping,
    stopTyping,
    isConnected,
  };
}

