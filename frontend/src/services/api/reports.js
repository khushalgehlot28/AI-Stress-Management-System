import client from "./index";

const MOCK = import.meta.env.VITE_MOCK === "true";

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

function mockMonthlyReport() {
  return {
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
  };
}

export async function getMonthlyReport() {
  if (MOCK) {
    await wait(300);
    return mockMonthlyReport();
  }
  const res = await client.get("/reports/monthly");
  return res.data;
}
