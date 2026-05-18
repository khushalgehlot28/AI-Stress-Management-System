// Central API services (fetch-based) with auth attach + refresh+retry

// Support both VITE_API_URL and older VITE_API_BASE_URL (.env.example uses VITE_API_BASE_URL)
const _envApi = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;

const BASE_URL = _envApi
  ? _envApi.replace(/\/$/, "")
  : "http://127.0.0.1:8000"; // backend quickstart defaults to port 8000

let accessToken = null; // in-memory only

const refreshTokenStorageKey = "refreshToken";
const authUserStorageKey = "authUser";

let refreshPromise = null;

const isPlainObject = (v) => v !== null && typeof v === "object" && (v.constructor === Object || Array.isArray(v) === false);

function getStoredRefreshToken() {
  return localStorage.getItem(refreshTokenStorageKey);
}

function setStoredRefreshToken(token) {
  if (!token) return;
  localStorage.setItem(refreshTokenStorageKey, token);
}

function clearStoredRefreshToken() {
  localStorage.removeItem(refreshTokenStorageKey);
}

function setStoredUser(user) {
  if (!user) {
    localStorage.removeItem(authUserStorageKey);
    return;
  }
  localStorage.setItem(authUserStorageKey, JSON.stringify(user));
}

function getStoredUser() {
  const raw = localStorage.getItem(authUserStorageKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function buildError(res, payload) {
  const message =
    payload?.message ||
    payload?.data?.message ||
    payload?.error ||
    res.statusText ||
    "Request failed";

  const err = new Error(message);
  err.status = res.status;
  err.payload = payload;
  err.data = payload;
  return err;
}

async function request(path, { method = "GET", body, headers = {}, auth = "protected", retryOn401 = true, signal } = {}) {
  const url = `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

  const finalHeaders = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (auth === "protected") {
    if (!accessToken) {
      // No access token in memory; allow call to fail and be handled by refresh flow.
    } else {
      finalHeaders.Authorization = `Bearer ${accessToken}`;
    }
  }

  const res = await fetch(url, {
    method,
    headers: finalHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
    credentials: "include",
  });

  if (res.status === 401 && retryOn401) {
    if (auth === "protected") {
      await refreshOnce();
      if (accessToken) {
        // retry original request once
        return request(path, { method, body, headers, auth: "protected", retryOn401: false, signal });
      }
    }
  }

  const payload = await parseJsonSafe(res);
  if (!res.ok) {
    throw buildError(res, payload);
  }

  // Common backend shape: { success, data } or direct payload
  if (payload && typeof payload === "object" && "data" in payload && payload.data !== undefined) {
    return payload.data;
  }
  return payload;
}

async function refreshOnce() {
  if (refreshPromise) return refreshPromise;

  const rt = getStoredRefreshToken();
  if (!rt) return;

  refreshPromise = (async () => {
    try {
      // Requirement: call /auth/refresh (POST) and update in-memory accessToken + storage refresh token
      const res = await request("/auth/refresh", {
        method: "POST",
        auth: "public",
        retryOn401: false,
        body: { refreshToken: rt },
      });

      const newAccess = res?.access_token || res?.token || res?.accessToken;
      const newRefresh = res?.refresh_token || res?.refreshToken;
      const user = res?.user || res?.data?.user;

      if (newAccess) accessToken = newAccess;
      if (newRefresh) setStoredRefreshToken(newRefresh);
      if (user) setStoredUser(user);
    } catch {
      // If refresh fails, clear tokens
      accessToken = null;
      clearStoredRefreshToken();
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export const auth = {
  login: async (identifier, password) => {
    const body = { password };
    if (identifier?.includes("@")) {
      body.email = identifier;
    } else {
      body.username = identifier;
    }

    const data = await request("/auth/login", {
      method: "POST",
      auth: "public",
      retryOn401: false,
      body,
    });

    const newAccess = data?.access_token || data?.token || data?.accessToken;
    const newRefresh = data?.refresh_token || data?.refreshToken;
    const user = data?.user || data?.data?.user || data?.profile;

    if (newAccess) accessToken = newAccess;
    if (newRefresh) setStoredRefreshToken(newRefresh);
    if (user) setStoredUser(user);

    return data;
  },

  signup: async (name, email, password) => {
    // POST /auth/signup
    const data = await request("/auth/signup", {
      method: "POST",
      auth: "public",
      retryOn401: false,
      body: { name, email, password },
    });

    const newAccess = data?.access_token || data?.token || data?.accessToken;
    const newRefresh = data?.refresh_token || data?.refreshToken;
    const user = data?.user || data?.data?.user || data?.profile;

    if (newAccess) accessToken = newAccess;
    if (newRefresh) setStoredRefreshToken(newRefresh);
    if (user) setStoredUser(user);

    return data;
  },

  verifyOtp: async (userId, otp) => {
    // POST /auth/verify-otp
    return request("/auth/verify-otp", {
      method: "POST",
      auth: "public",
      retryOn401: false,
      body: { userId, otp },
    });
  },

  logout: async () => {
    // POST /auth/logout
    try {
      await request("/auth/logout", {
        method: "POST",
        auth: "protected",
        retryOn401: true,
      });
    } finally {
      accessToken = null;
      clearStoredRefreshToken();
      localStorage.removeItem(authUserStorageKey);
    }
    return { ok: true };
  },

  refresh: async () => {
    await refreshOnce();
    return { ok: true };
  },

  doctorLogin: async (identifier, password) => {
    // POST /auth/doctor/login
    const body = { password };
    if (identifier?.includes("@")) {
      body.email = identifier;
    } else {
      body.username = identifier;
    }

    const data = await request("/auth/doctor/login", {
      method: "POST",
      auth: "public",
      retryOn401: false,
      body,
    });

    const newAccess = data?.access_token || data?.token || data?.accessToken;
    const newRefresh = data?.refresh_token || data?.refreshToken;
    const user = data?.user || data?.data?.user || data?.profile;

    if (newAccess) accessToken = newAccess;
    if (newRefresh) setStoredRefreshToken(newRefresh);
    if (user) setStoredUser(user);

    return data;
  },

  doctorSignup: async (name, email, license, password) => {
    // POST /auth/doctor/register
    const data = await request("/auth/doctor/register", {
      method: "POST",
      auth: "public",
      retryOn401: false,
      body: { name, email, license, password },
    });

    const newAccess = data?.access_token || data?.token || data?.accessToken;
    const newRefresh = data?.refresh_token || data?.refreshToken;
    const user = data?.user || data?.data?.user || data?.profile;

    if (newAccess) accessToken = newAccess;
    if (newRefresh) setStoredRefreshToken(newRefresh);
    if (user) setStoredUser(user);

    return data;
  },
};

export const dashboard = {
  getStats: () => request("/dashboard/stats"),
  getRecentActivity: () => request("/dashboard/recent-activity"),
  getTrends: () => request("/dashboard/trends"),
};

export const analysis = {
  analyzeStress: ({ score, notes }) => request("/analysis/analyze", { method: "POST", body: { score, notes } }),
  getHistory: (page = 1, limit = 10) => request(`/analysis/history?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`),
  getById: (id) => request(`/analysis/${encodeURIComponent(id)}`),
};

export const realtime = {
  startAnalysis: ({ enable_video, enable_audio }) =>
    request("/realtime/start", { method: "POST", body: { enable_video, enable_audio } }),

  processAudioChunk: (data) => request("/realtime/process-audio", { method: "POST", body: data }),

  processVideoFrame: (data) => request("/realtime/process-video", { method: "POST", body: data }),

  getStatus: () => request("/realtime/status"),

  stopAnalysis: () => request("/realtime/stop", { method: "POST" }),

  getTrends: (days) => request(`/realtime/trends/${encodeURIComponent(days)}`),
};

export const consultation = {
  getMessages: (doctorId) => request(`/consultation/messages/${encodeURIComponent(doctorId)}`),
  sendMessage: (doctorId, message, role) =>
    request("/consultation/send", { method: "POST", body: { doctorId, message, role } }),
  getDoctors: () => request("/consultation/doctors"),
  getUnreadCount: () => request("/consultation/unread-count"),
};

export const reports = {
  getMonthlyReport: () => request("/reports/monthly"),
  getMonthlyReportByMonth: (m) => request(`/reports/monthly/${encodeURIComponent(m)}`),
  generateReport: () => request("/reports/generate", { method: "POST" }),
};

export const aiChat = {
  getHistory: () => request("/ai/history"),
  sendMessage: (message) => request("/ai/message", { method: "POST", body: { message } }),
};

export const doctor = {
  getPatients: () => request("/doctor/patients"),
  getPatient: (id) => request(`/doctor/patients/${encodeURIComponent(id)}`),
  getDashboardStats: () => request("/doctor/dashboard-stats"),
};

// Keep backward-compatible exports for existing code that may rely on auth.getAuthUser/getAuthToken.
// These are not part of the required API objects, but harmless.
export const __internal = {
  getAccessToken: () => accessToken,
  getStoredUser,
  setAccessToken: (t) => (accessToken = t),
  setStoredUser,
};

export default {
  auth,
  dashboard,
  analysis,
  realtime,
  consultation,
  reports,
  aiChat,
  doctor,
};

