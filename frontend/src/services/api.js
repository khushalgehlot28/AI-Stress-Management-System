// Lightweight API service with mock mode for frontend development
const MOCK = true; // flip to false to hit real backend endpoints

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const mockUser = {
  id: "user_1",
  name: "Test User",
  email: "test@example.com",
  token: "mock-token-123",
};

const mockMonthlyReport = () => ({
  month: "February 2026",
  averageStress: 32,
  averageHeartRate: 73,
  analysisCount: 12,
  improvementRate: 18,
  bestDay: "07 Feb",
  worstDay: "01 Feb",
  dailyData: Array.from({ length: 28 }, (_, i) => ({
    day: i + 1,
    stress: Math.round(30 + 15 * Math.sin(i / 3)),
    heartRate: 70 + Math.round(6 * Math.cos(i / 5)),
    sleep: 6 + Math.round((Math.random() * 4) * 10) / 10,
  })),
});

export default {
  async login(email, password) {
    if (MOCK) {
      await wait(400);
      if (!email || !password) throw new Error("Invalid credentials");
      // store token
      localStorage.setItem("authToken", mockUser.token);
      localStorage.setItem("authUser", JSON.stringify({ id: mockUser.id, name: mockUser.name, email }));
      return { user: { id: mockUser.id, name: mockUser.name, email }, token: mockUser.token };
    }
    // real backend path (example)
    const res = await fetch(`/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error("Login failed");
    return res.json();
  },

  async signup(payload) {
    if (MOCK) {
      await wait(500);
      localStorage.setItem("authToken", mockUser.token);
      localStorage.setItem("authUser", JSON.stringify({ id: mockUser.id, name: payload.name, email: payload.email }));
      return { user: { id: mockUser.id, name: payload.name, email: payload.email }, token: mockUser.token };
    }
    const res = await fetch(`/api/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Signup failed");
    return res.json();
  },

  async logout() {
    if (MOCK) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");
      await wait(100);
      return { ok: true };
    }
    // real backend logout if needed
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    return { ok: true };
  },

  async getMonthlyReport() {
    if (MOCK) {
      await wait(300);
      return mockMonthlyReport();
    }
    const token = localStorage.getItem("authToken");
    const res = await fetch(`/api/reports/monthly`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Failed to fetch report");
    return res.json();
  },

  async analyzeStress(imageBlobOrData) {
    if (MOCK) {
      await wait(700);
      return {
        stressScore: Math.round(20 + Math.random() * 60),
        heartRate: 65 + Math.round(Math.random() * 20),
        sleepEstimate: 6 + Math.round(Math.random() * 3),
      };
    }
    const token = localStorage.getItem("authToken");
    const form = new FormData();
    form.append("file", imageBlobOrData);
    const res = await fetch(`/api/analyze`, { method: "POST", body: form, headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Analysis failed");
    return res.json();
  },

  getAuthUser() {
    const raw = localStorage.getItem("authUser");
    return raw ? JSON.parse(raw) : null;
  },
};
