import client from "./index";

const MOCK = import.meta.env.VITE_MOCK === "true";

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const mockDashboard = {
  message: "Dashboard data fetched successfully",
  user: {
    email: "test@example.com",
    age: 30,
    gender: "Male",
    stress_score: 7,
    created_at: new Date().toISOString(),
  },
  statistics: {
    total_analyses: 5,
    current_stress_level: "High Stress",
    last_analysis: new Date().toISOString(),
    average_stress: 6.5,
  },
};

/**
 * Get user dashboard with stats
 * @returns {Promise<{message: string, user: object, statistics: object}>}
 */
export async function getDashboard() {
  if (MOCK) {
    await wait(400);
    return mockDashboard;
  }

  const res = await client.get("/dashboard");
  return res.data?.data || res.data;
}
