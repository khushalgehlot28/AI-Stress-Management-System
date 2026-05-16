import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const initialMessages = [
  {
    id: 1,
    sender: "Dr. Robert Smith",
    text: "Hi John, how have you been feeling lately? I've reviewed your latest stress analysis and the numbers look promising.",
    time: "10:30 AM",
    isMe: false,
  },
  {
    id: 2,
    sender: "John Doe",
    text: "Hello Doctor! I've been managing much better with the meditation exercises you suggested. The breathing techniques especially helped.",
    time: "10:35 AM",
    isMe: true,
  },
  {
    id: 3,
    sender: "Dr. Robert Smith",
    text: "That's excellent to hear! Your stress levels have improved by 15% this week. The AI analysis also shows more stable facial emotion patterns. Keep it up! 🎉",
    time: "10:40 AM",
    isMe: false,
  },
  {
    id: 4,
    sender: "John Doe",
    text: "Thank you! I also noticed better sleep quality and less anxiety during work hours.",
    time: "10:42 AM",
    isMe: true,
  },
];

const recommendedReplies = [
  { icon: "🧘", text: "I will increase my daily meditation to 20 minutes." },
  { icon: "🚴", text: "I'll start with more daily exercise sessions." },
  { icon: "😴", text: "I need to improve my sleep schedule." },
  { icon: "🍎", text: "I'll follow the balanced diet plan you shared." },
];

const doctorReplies = [
  "That's very encouraging. Keep monitoring your vitals daily and log them in the app.",
  "Excellent progress! I'll update your wellness plan accordingly for next week.",
  "Great commitment. We'll review these results in your next session on Friday.",
  "Wonderful! The AI trend data confirms your improvement. Stay consistent.",
];

export default function Consultation() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState(initialMessages);
  const [messageText, setMessageText] = useState("");
  const [typing, setTyping] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [progress] = useState(72);
  const [currentProgress, setCurrentProgress] = useState(0);
  const messageListRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setMounted(true), 80);
    setTimeout(() => setCurrentProgress(progress), 600);
  }, [progress]);

  useEffect(() => {
    if (!messageListRef.current) return;
    messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
  }, [messages, typing]);

  const formatTime = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const sendMessage = () => {
    const trimmed = messageText.trim();
    if (!trimmed) return;
    setMessages(prev => [...prev, { id: Date.now(), sender: "John Doe", text: trimmed, time: formatTime(), isMe: true }]);
    setMessageText("");
    setTyping(true);
    setTimeout(() => {
      const reply = doctorReplies[Math.floor(Math.random() * doctorReplies.length)];
      setTyping(false);
      setMessages(prev => [...prev, { id: Date.now() + 1, sender: "Dr. Robert Smith", text: reply, time: formatTime(), isMe: false }]);
    }, 2800);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") { e.preventDefault(); sendMessage(); }
  };

  const handlePrefill = (text) => {
    setMessageText(text);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --violet: #7C3AED;
          --violet2: #6D28D9;
          --orchid: #A855F7;
          --pink: #EC4899;
          --plum: #5B2D8E;
          --bg:   #f8f4ff;
          --bg2:  #eef0ff;
          --bg3:  #f5f1ff;
          --surface:  rgba(255,255,255,0.90);
          --surface2: rgba(255,255,255,0.95);
          --surface3: rgba(255,255,255,0.98);
          --border:  rgba(124,58,237,0.16);
          --border2: rgba(124,58,237,0.22);
          --text:  #1F2A47;
          --text2: rgba(31,42,71,0.68);
          --text3: rgba(31,42,71,0.42);
          --green: #14B8A6;
          --amber: #F59E0B;
          --red:   #EF4444;
        }

        html, body, #root { height: 100%; min-height: 100%; }
        body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); overflow: hidden; }

        /* ── BG ── */
        .bg-layer {
          position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
        }
        .bg-mesh {
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse 70% 60% at 15% 20%, rgba(124,58,237,0.12) 0%, transparent 65%),
            radial-gradient(ellipse 60% 50% at 85% 75%, rgba(236,72,153,0.08) 0%, transparent 65%),
            radial-gradient(ellipse 50% 40% at 60% 40%, rgba(168,85,247,0.08) 0%, transparent 60%);
        }
        .bg-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(124,58,237,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,58,237,0.06) 1px, transparent 1px);
          background-size: 56px 56px;
        }
        .bg-orb {
          position: absolute; border-radius: 50%; filter: blur(100px); pointer-events: none;
        }
        .bg-orb-1 {
          width: 700px; height: 700px;
          background: radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 65%);
          top: -250px; left: -200px;
          animation: orbDrift1 22s ease-in-out infinite;
        }
        .bg-orb-2 {
          width: 580px; height: 580px;
          background: radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 65%);
          bottom: -200px; right: -150px;
          animation: orbDrift2 28s ease-in-out infinite;
        }
        @keyframes orbDrift1 { 0%,100%{transform:translate(0,0);} 50%{transform:translate(40px,-40px);} }
        @keyframes orbDrift2 { 0%,100%{transform:translate(0,0);} 50%{transform:translate(-35px,35px);} }

        /* ── APP SHELL ── */
        .app-shell {
          position: relative; z-index: 1;
          height: 100vh;
          display: flex; flex-direction: column;
          overflow: hidden;
        }

        /* ── HEADER ── */
        .nc-header {
          height: 72px; flex-shrink: 0;
          background: rgba(255,255,255,0.88);
          backdrop-filter: blur(28px) saturate(180%);
          -webkit-backdrop-filter: blur(28px) saturate(180%);
          border-bottom: 1px solid rgba(124,58,237,0.12);
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 28px;
          box-shadow: 0 14px 40px rgba(15,23,42,0.08);
          opacity: 0; transform: translateY(-20px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .nc-header.mounted { opacity: 1; transform: translateY(0); }

        .hdr-left { display: flex; align-items: center; gap: 20px; }
        .hdr-logo {
          display: flex; align-items: center; gap: 9px;
          font-family: 'Syne', sans-serif; font-weight: 800;
          font-size: 1.05rem; letter-spacing: 0.08em; text-transform: uppercase;
          background: linear-gradient(90deg, var(--plum), var(--orchid), var(--pink));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hdr-logo-dot {
          width: 9px; height: 9px; border-radius: 50%;
          background: var(--violet); flex-shrink: 0;
          box-shadow: 0 0 12px rgba(124,58,237,0.45);
          animation: blink 2s ease-in-out infinite;
        }
        @keyframes blink { 0%,100%{opacity:1; box-shadow: 0 0 12px rgba(124,58,237,0.45);} 50%{opacity:0.4; box-shadow: 0 0 4px rgba(124,58,237,0.2);} }

        .hdr-sep { width: 1px; height: 36px; background: rgba(124,58,237,0.12); }

        .hdr-session {
          display: flex; flex-direction: column;
        }
        .hdr-session-title {
          font-family: 'Syne', sans-serif; font-size: 0.9rem; font-weight: 700;
          color: var(--text);
        }
        .hdr-session-sub { font-size: 0.72rem; color: var(--text2); margin-top: 2px; }

        .hdr-live {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(16,185,129,0.1);
          border: 1.5px solid rgba(16,185,129,0.22);
          border-radius: 50px; padding: 5px 14px;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em;
          color: var(--green); text-transform: uppercase;
          box-shadow: 0 0 16px rgba(16,185,129,0.12);
        }
        .hdr-live-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--green);
          box-shadow: 0 0 10px var(--green);
          animation: livePulse 1.4s ease-in-out infinite;
        }
        @keyframes livePulse { 0%,100%{opacity:1; transform:scale(1);} 50%{opacity:0.4; transform:scale(1.3);} }

        .hdr-right { display: flex; align-items: center; gap: 12px; }

        .hdr-avatar-row {
          display: flex; align-items: center; gap: -6px;
        }
        .hdr-avatar-sm {
          width: 32px; height: 32px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 0.72rem; font-weight: 800;
          border: 2px solid rgba(255,255,255,0.95);
        }
        .hdr-avatar-doc {
          background: linear-gradient(135deg, var(--violet), var(--plum));
          color: #fff; margin-left: -8px;
        }
        .hdr-avatar-pat {
          background: linear-gradient(135deg, var(--plum), var(--violet));
          border-color: rgba(124,58,237,0.18) !important;
          color: var(--orchid);
        }
        .hdr-session-label {
          font-size: 0.72rem; color: var(--text2); font-weight: 500;
        }

        .btn-back {
          display: flex; align-items: center; gap: 8px;
          background: var(--surface); border: 1px solid rgba(124,58,237,0.16);
          color: var(--text2); border-radius: 12px;
          padding: 9px 18px; font-family: 'DM Sans', sans-serif;
          font-size: 0.82rem; font-weight: 500; cursor: pointer;
          transition: all 0.22s ease;
        }
        .btn-back:hover {
          background: rgba(124,58,237,0.08);
          border-color: rgba(124,58,237,0.18);
          color: var(--text); transform: translateX(-3px);
        }

        /* ── BODY ── */
        .body-wrap {
          flex: 1; display: grid;
          grid-template-columns: 1fr 320px;
          overflow: hidden;
          opacity: 0; transform: translateY(20px);
          transition: opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s;
        }
        .body-wrap.mounted { opacity: 1; transform: translateY(0); }

        /* ── CHAT AREA ── */
        .chat-col {
          display: flex; flex-direction: column;
          border-right: 1px solid rgba(124,58,237,0.12);
          overflow: hidden; position: relative;
          background: var(--surface2);
        }

        /* Chat top bar */
        .chat-topbar {
          padding: 16px 28px;
          border-bottom: 1px solid rgba(124,58,237,0.12);
          display: flex; align-items: center; justify-content: space-between;
          background: rgba(255,255,255,0.92); backdrop-filter: blur(12px);
          flex-shrink: 0;
        }
        .doc-info { display: flex; align-items: center; gap: 12px; }
        .doc-avatar {
          width: 42px; height: 42px; border-radius: 50%;
          background: linear-gradient(135deg, var(--violet), var(--plum));
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 0.85rem; font-weight: 800;
          color: #fff; border: 2px solid rgba(124,58,237,0.18);
          box-shadow: 0 8px 20px rgba(124,58,237,0.12);
          position: relative;
        }
        .doc-status {
          position: absolute; bottom: 1px; right: 1px;
          width: 10px; height: 10px; border-radius: 50%;
          background: var(--green); border: 2px solid var(--surface2);
          box-shadow: 0 0 8px rgba(20,184,166,0.15);
        }
        .doc-name { font-family: 'Syne', sans-serif; font-size: 0.92rem; font-weight: 700; color: var(--text); }
        .doc-role { font-size: 0.72rem; color: var(--text3); margin-top: 2px; }
        .doc-online { font-size: 0.72rem; color: var(--green); font-weight: 600; }

        .chat-meta { display: flex; align-items: center; gap: 12px; }
        .chat-meta-badge {
          display: flex; align-items: center; gap: 6px;
          background: rgba(124,58,237,0.08); border: 1px solid rgba(124,58,237,0.14);
          border-radius: 8px; padding: 5px 12px;
          font-size: 0.72rem; font-weight: 600; color: var(--violet);
        }
        .enc-icon { font-size: 0.8rem; }

        /* Messages */
        .msg-list {
          flex: 1; overflow-y: auto; padding: 24px 28px;
          display: flex; flex-direction: column; gap: 16px;
          scroll-behavior: smooth;
        }
        .msg-list::-webkit-scrollbar { width: 5px; }
        .msg-list::-webkit-scrollbar-track { background: transparent; }
        .msg-list::-webkit-scrollbar-thumb { background: rgba(124,58,237,0.2); border-radius: 4px; }
        .msg-list::-webkit-scrollbar-thumb:hover { background: rgba(124,58,237,0.4); }

        .date-sep {
          display: flex; align-items: center; gap: 14px;
          padding: 4px 0; margin: 4px 0;
        }
        .date-sep::before, .date-sep::after {
          content: ''; flex: 1; height: 1px; background: var(--border);
        }
        .date-sep span {
          font-size: 0.7rem; color: var(--text3); white-space: nowrap;
          padding: 4px 12px; background: var(--surface);
          border: 1px solid var(--border); border-radius: 50px; font-weight: 600;
        }

        .msg-row {
          display: flex; gap: 10px; align-items: flex-end;
          animation: msgSlide 0.38s cubic-bezier(0.16,1,0.3,1) both;
        }
        @keyframes msgSlide {
          from { opacity:0; transform:translateY(18px) scale(0.97); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        .msg-row.mine { flex-direction: row-reverse; }

        .msg-avatar {
          width: 34px; height: 34px; border-radius: 50%;
          flex-shrink: 0; display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 0.72rem; font-weight: 800;
        }
        .av-doc {
          background: linear-gradient(135deg, var(--violet), var(--plum));
          color: #fff; box-shadow: 0 4px 12px rgba(124,58,237,0.3);
        }
        .av-pat {
          background: linear-gradient(135deg, #1A103A, #2D1B69);
          border: 1.5px solid rgba(124,58,237,0.4);
          color: var(--orchid); box-shadow: 0 4px 12px rgba(124,58,237,0.15);
        }

        .bubble-wrap { display: flex; flex-direction: column; max-width: 68%; }
        .msg-row.mine .bubble-wrap { align-items: flex-end; }

        .bubble {
          border-radius: 20px; padding: 13px 17px;
          position: relative; backdrop-filter: blur(12px);
          transition: transform 0.15s ease;
        }
        .bubble:hover { transform: scale(1.008); }
        .bubble.theirs {
          background: var(--surface);
          border: 1px solid rgba(124,58,237,0.14);
          border-bottom-left-radius: 6px;
          box-shadow: 0 14px 30px rgba(15,23,42,0.08);
        }
        .bubble.mine {
          background: linear-gradient(135deg, #7C3AED 0%, var(--violet) 45%, var(--orchid) 80%, var(--pink) 100%);
          border: 1px solid rgba(124,58,237,0.22);
          border-bottom-right-radius: 6px;
          box-shadow: 0 10px 32px rgba(124,58,237,0.18);
        }
        .bubble-sender {
          font-size: 0.68rem; font-weight: 700; color: var(--orchid);
          text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 5px;
        }
        .bubble-text {
          font-size: 0.875rem; line-height: 1.65; color: var(--text);
          word-wrap: break-word;
        }
        .bubble.mine .bubble-text { color: rgba(255,255,255,0.95); }
        .bubble-foot {
          display: flex; align-items: center; justify-content: flex-end;
          gap: 5px; margin-top: 6px;
        }
        .bubble-time { font-size: 0.65rem; color: var(--text3); }
        .bubble.mine .bubble-time { color: rgba(255,255,255,0.45); }
        .bubble-tick { font-size: 0.72rem; color: var(--orchid); }

        /* Typing */
        .typing-row {
          display: flex; align-items: center; gap: 10px;
          padding: 0 0 4px;
          opacity: 0; transform: translateY(10px);
          transition: opacity 0.3s ease, transform 0.3s ease;
          pointer-events: none;
        }
        .typing-row.show { opacity: 1; transform: translateY(0); pointer-events: auto; }
        .typing-bubble {
          background: var(--surface);
          border: 1px solid rgba(124,58,237,0.12);
          border-radius: 18px; border-bottom-left-radius: 5px;
          padding: 12px 18px;
          display: flex; align-items: center; gap: 5px;
        }
        .tdot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--orchid);
          animation: tBounce 1.1s ease-in-out infinite;
        }
        .tdot:nth-child(2){animation-delay:0.18s}
        .tdot:nth-child(3){animation-delay:0.36s}
        @keyframes tBounce { 0%,100%{transform:translateY(0);opacity:0.4;} 50%{transform:translateY(-7px);opacity:1;} }
        .typing-label { font-size: 0.72rem; color: var(--text3); font-weight: 500; font-style: italic; }

        /* Input bar */
        .input-bar {
          padding: 16px 24px;
          border-top: 1px solid rgba(124,58,237,0.12);
          background: rgba(255,255,255,0.92); backdrop-filter: blur(18px);
          flex-shrink: 0;
        }
        .input-row { display: flex; align-items: center; gap: 12px; }
        .input-shell {
          flex: 1; display: flex; align-items: center;
          background: #fff;
          border: 1.5px solid rgba(124,58,237,0.14);
          border-radius: 16px;
          transition: all 0.25s ease;
        }
        .input-shell:focus-within {
          border-color: rgba(124,58,237,0.3);
          box-shadow: 0 0 0 4px rgba(124,58,237,0.12);
          background: #fff;
        }
        .msg-input {
          flex: 1; background: transparent; border: none; outline: none;
          color: var(--text); font-family: 'DM Sans', sans-serif;
          font-size: 0.875rem; padding: 14px 18px;
          caret-color: var(--orchid);
        }
        .msg-input::placeholder { color: var(--text3); }
        .input-emoji { padding: 0 14px; font-size: 1.1rem; cursor: pointer; opacity: 0.5; transition: all 0.2s; }
        .input-emoji:hover { opacity: 1; transform: scale(1.15); }
        .btn-send {
          width: 48px; height: 48px; border-radius: 14px; border: none; flex-shrink: 0;
          background: linear-gradient(135deg, var(--plum), var(--violet), var(--orchid));
          color: #fff; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 24px rgba(124,58,237,0.16);
          transition: all 0.22s ease;
        }
        .btn-send:hover { transform: translateY(-2px) scale(1.06); box-shadow: 0 12px 32px rgba(124,58,237,0.22); }
        .btn-send:active { transform: scale(0.95); }
        .btn-send svg { width: 19px; height: 19px; }

        /* ── SIDEBAR ── */
        .sidebar {
          overflow-y: auto; display: flex; flex-direction: column;
          gap: 14px; padding: 20px 16px;
          background: var(--surface2);
        }
        .sidebar::-webkit-scrollbar { width: 4px; }
        .sidebar::-webkit-scrollbar-track { background: transparent; }
        .sidebar::-webkit-scrollbar-thumb { background: rgba(124,58,237,0.15); border-radius: 4px; }

        .side-card {
          background: var(--surface);
          border: 1px solid rgba(124,58,237,0.12);
          border-radius: 20px; padding: 18px;
          transition: all 0.25s ease;
        }
        .side-card:hover { background: rgba(255,255,255,0.98); border-color: rgba(124,58,237,0.18); }

        .side-title {
          font-family: 'Syne', sans-serif; font-size: 0.68rem; font-weight: 800;
          color: var(--orchid); text-transform: uppercase; letter-spacing: 0.14em;
          margin-bottom: 16px; display: flex; align-items: center; gap: 8px;
        }

        .side-title {
          font-family: 'Syne', sans-serif; font-size: 0.68rem; font-weight: 800;
          color: var(--orchid); text-transform: uppercase; letter-spacing: 0.14em;
          margin-bottom: 16px; display: flex; align-items: center; gap: 8px;
        }

        /* Patient card */
        .pat-top {
          display: flex; align-items: center; gap: 12px;
          margin-bottom: 16px; padding-bottom: 16px;
          border-bottom: 1px solid var(--border);
        }
        .pat-avatar {
          width: 50px; height: 50px; border-radius: 50%;
          background: linear-gradient(135deg, var(--violet), var(--orchid));
          border: 2px solid rgba(124,58,237,0.18);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 0.95rem; font-weight: 800;
          color: #fff; box-shadow: 0 8px 20px rgba(124,58,237,0.12);
        }
        .pat-name { font-family: 'Syne', sans-serif; font-size: 0.95rem; font-weight: 700; color: var(--text); }
        .pat-id { font-size: 0.7rem; color: var(--text3); margin-top: 3px; }
        .pat-tag {
          display: inline-block; margin-top: 6px;
          background: rgba(20,184,166,0.12); border: 1px solid rgba(20,184,166,0.2);
          border-radius: 50px; padding: 2px 10px;
          font-size: 0.65rem; font-weight: 700; color: var(--green);
          text-transform: uppercase; letter-spacing: 0.08em;
        }

        /* Stat grid */
        .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
        .stat-tile {
          background: rgba(124,58,237,0.05);
          border: 1px solid rgba(124,58,237,0.12);
          border-radius: 14px; padding: 13px;
          transition: all 0.22s ease;
        }
        .stat-tile:hover { background: rgba(124,58,237,0.09); border-color: rgba(124,58,237,0.18); }
        .stat-tile.full { grid-column: 1/-1; }
        .stat-label { font-size: 0.65rem; color: var(--text3); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 6px; font-weight: 700; }
        .stat-val { font-family: 'Syne', sans-serif; font-size: 1.3rem; font-weight: 800; line-height: 1; }
        .c-green { color: var(--green); }
        .c-violet { color: var(--orchid); }
        .c-amber { color: var(--amber); }
        .stat-sub { font-size: 0.65rem; color: var(--text3); margin-top: 4px; }

        /* Progress */
        .prog-wrap { margin-top: 14px; padding-top: 14px; border-top: 1px solid rgba(124,58,237,0.12); }
        .prog-label { display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text3); margin-bottom: 8px; font-weight: 600; }
        .prog-bar { height: 7px; background: rgba(124,58,237,0.08); border-radius: 7px; overflow: hidden; }
        .prog-fill {
          height: 100%; border-radius: 7px;
          background: linear-gradient(90deg, var(--violet), var(--orchid), var(--pink));
          box-shadow: 0 0 14px rgba(124,58,237,0.18);
          transition: width 1.2s cubic-bezier(0.16,1,0.3,1);
        }

        /* Recommendations */
        .rec-btn {
          width: 100%; text-align: left;
          background: rgba(255,255,255,0.88);
          border: 1px solid rgba(124,58,237,0.12);
          border-radius: 13px; padding: 11px 13px;
          color: var(--text); font-family: 'DM Sans', sans-serif;
          font-size: 0.8rem; cursor: pointer;
          transition: all 0.22s ease;
          display: flex; align-items: center; gap: 10px;
          margin-bottom: 8px;
        }
        .rec-btn:last-child { margin-bottom: 0; }
        .rec-btn:hover {
          background: rgba(124,58,237,0.08);
          border-color: rgba(124,58,237,0.18);
          color: var(--text); transform: translateX(5px);
          box-shadow: 0 5px 14px rgba(124,58,237,0.08);
        }
        .rec-icon { font-size: 1rem; flex-shrink: 0; }
        .rec-arrow { margin-left: auto; opacity: 0; font-size: 0.75rem; transition: opacity 0.2s, transform 0.2s; }
        .rec-btn:hover .rec-arrow { opacity: 1; transform: translateX(4px); }

        /* Actions */
        .btn-primary-action {
          width: 100%; padding: 12px; border: none; border-radius: 13px;
          background: linear-gradient(135deg, var(--plum), var(--violet), var(--orchid));
          color: #fff; font-family: 'DM Sans', sans-serif;
          font-size: 0.82rem; font-weight: 700; cursor: pointer;
          margin-bottom: 10px;
          box-shadow: 0 8px 24px rgba(124,58,237,0.18);
          transition: all 0.22s ease; letter-spacing: 0.03em;
          position: relative; overflow: hidden;
        }
        .btn-primary-action::after {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%);
          pointer-events: none;
        }
        .btn-primary-action:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(124,58,237,0.24); }
        .btn-primary-action:active { transform: scale(0.98); }

        .btn-outline-action {
          width: 100%; padding: 11px; border-radius: 13px;
          background: transparent; color: var(--violet);
          border: 1.5px solid rgba(124,58,237,0.22);
          font-family: 'DM Sans', sans-serif; font-size: 0.82rem; font-weight: 600;
          cursor: pointer; transition: all 0.22s ease;
        }
        .btn-outline-action:hover {
          background: rgba(124,58,237,0.08);
          border-color: rgba(124,58,237,0.35);
          box-shadow: 0 5px 18px rgba(124,58,237,0.1);
        }

        /* Session timer */
        .session-pill {
          display: flex; align-items: center; justify-content: center;
          gap: 8px; padding: 10px 16px;
          background: rgba(124,58,237,0.06);
          border: 1px solid rgba(124,58,237,0.12);
          border-radius: 14px; font-size: 0.78rem; color: var(--text2);
        }
        .session-pill-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--violet); animation: blink 1.8s ease-in-out infinite; }
      `}</style>

      {/* BG */}
      <div className="bg-layer">
        <div className="bg-mesh" />
        <div className="bg-grid" />
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
      </div>

      <div className="app-shell">

        {/* ── HEADER ── */}
        <header className={`nc-header ${mounted ? "mounted" : ""}`}>
          <div className="hdr-left">
            <div className="hdr-logo">
              <div className="hdr-logo-dot" />
              NeuralCalm
            </div>
            <div className="hdr-sep" />
            <div className="hdr-session">
              <div className="hdr-session-title">💬 Live Consultation</div>
              <div className="hdr-session-sub">End-to-end encrypted · AI-assisted session</div>
            </div>
            <div className="hdr-live">
              <div className="hdr-live-dot" />
              Live
            </div>
          </div>

          <div className="hdr-right">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div className="hdr-avatar-sm hdr-avatar-pat">JD</div>
              <div className="hdr-avatar-sm hdr-avatar-doc" style={{ marginLeft: -8 }}>RS</div>
              <div className="hdr-session-label" style={{ marginLeft: 6 }}>John · Dr. Smith</div>
            </div>
            <div className="hdr-sep" />
            <button className="btn-back" onClick={() => navigate(-1)}>
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
              Back
            </button>
          </div>
        </header>

        {/* ── BODY ── */}
        <div className={`body-wrap ${mounted ? "mounted" : ""}`}>

          {/* ── CHAT COL ── */}
          <div className="chat-col">

            {/* Chat topbar */}
            <div className="chat-topbar">
              <div className="doc-info">
                <div className="doc-avatar">
                  RS
                  <div className="doc-status" />
                </div>
                <div>
                  <div className="doc-name">Dr. Robert Smith</div>
                  <div className="doc-role">Clinical Psychologist · NeuralCalm Partner</div>
                  <div className="doc-online">● Online now</div>
                </div>
              </div>
              <div className="chat-meta">
                <div className="chat-meta-badge">
                  <span className="enc-icon">🔐</span>
                  Encrypted
                </div>
                <div className="chat-meta-badge">
                  🤖 AI-Assisted
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="msg-list" ref={messageListRef}>
              <div className="date-sep"><span>{dateLabel}</span></div>

              {messages.map((msg) => (
                <div key={msg.id} className={`msg-row ${msg.isMe ? "mine" : ""}`}>
                  <div className={`msg-avatar ${msg.isMe ? "av-pat" : "av-doc"}`}>
                    {msg.isMe ? "JD" : "RS"}
                  </div>
                  <div className="bubble-wrap">
                    <div className={`bubble ${msg.isMe ? "mine" : "theirs"}`}>
                      {!msg.isMe && <div className="bubble-sender">{msg.sender}</div>}
                      <div className="bubble-text">{msg.text}</div>
                      <div className="bubble-foot">
                        <span className="bubble-time">{msg.time}</span>
                        {msg.isMe && <span className="bubble-tick">✓✓</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing */}
              <div className={`typing-row ${typing ? "show" : ""}`}>
                <div className="msg-avatar av-doc">RS</div>
                <div>
                  <div className="typing-bubble">
                    <div className="tdot" /><div className="tdot" /><div className="tdot" />
                  </div>
                  <div className="typing-label" style={{ marginTop: 5 }}>Dr. Smith is typing…</div>
                </div>
              </div>
            </div>

            {/* Input */}
            <div className="input-bar">
              <div className="input-row">
                <div className="input-shell">
                  <input
                    ref={inputRef}
                    className="msg-input"
                    value={messageText}
                    onChange={e => setMessageText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    type="text"
                    placeholder="Type your message…"
                    autoComplete="off"
                  />
                  <span className="input-emoji">😊</span>
                </div>
                <button className="btn-send" onClick={sendMessage}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* ── SIDEBAR ── */}
          <div className="sidebar">

            {/* Patient card */}
            <div className="side-card">
              <div className="pat-top">
                <div className="pat-avatar">JD</div>
                <div>
                  <div className="pat-name">John Doe</div>
                  <div className="pat-id">Patient #NC-2041</div>
                  <div className="pat-tag">↗ Improving</div>
                </div>
              </div>

              <div className="stat-grid">
                <div className="stat-tile">
                  <div className="stat-label">Stress</div>
                  <div className="stat-val c-green">28%</div>
                  <div className="stat-sub">↓ 15% this week</div>
                </div>
                <div className="stat-tile">
                  <div className="stat-label">Heart Rate</div>
                  <div className="stat-val c-violet">72 bpm</div>
                  <div className="stat-sub">Normal range</div>
                </div>
                <div className="stat-tile">
                  <div className="stat-label">Mood Score</div>
                  <div className="stat-val c-amber">7.4/10</div>
                  <div className="stat-sub">↑ 1.2 from last</div>
                </div>
                <div className="stat-tile">
                  <div className="stat-label">Sleep</div>
                  <div className="stat-val c-violet">6.8h</div>
                  <div className="stat-sub">Good quality</div>
                </div>
                <div className="stat-tile full">
                  <div className="stat-label">Sessions Completed</div>
                  <div className="stat-val c-green">12 / 16</div>
                  <div className="stat-sub">75% of programme</div>
                </div>
              </div>

              <div className="prog-wrap">
                <div className="prog-label">
                  <span>Recovery Progress</span>
                  <span style={{ color: "var(--orchid)" }}>72%</span>
                </div>
                <div className="prog-bar">
                  <div className="prog-fill" style={{ width: `${currentProgress}%` }} />
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="side-card">
              <div className="side-title"><span>💡</span>Quick Replies</div>
              {recommendedReplies.map((r, i) => (
                <button key={i} className="rec-btn" onClick={() => handlePrefill(r.text)}>
                  <span className="rec-icon">{r.icon}</span>
                  <span style={{ flex: 1 }}>{r.text}</span>
                  <span className="rec-arrow">→</span>
                </button>
              ))}
            </div>

            {/* Session info */}
            <div className="side-card">
              <div className="side-title"><span>⏱️</span>Session Info</div>
              <div className="session-pill">
                <div className="session-pill-dot" />
                Session started at 10:30 AM
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="stat-tile" style={{ marginBottom: 0 }}>
                  <div className="stat-label">Next Appointment</div>
                  <div style={{ fontSize: "0.82rem", color: "var(--text)", fontWeight: 600, marginTop: 4 }}>
                    Friday, May 16 · 11:00 AM
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="side-card">
              <div className="side-title"><span>⚡</span>Actions</div>
              <button className="btn-primary-action">📋 View Monthly Report</button>
              <button className="btn-outline-action">📞 Schedule Follow-up</button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}