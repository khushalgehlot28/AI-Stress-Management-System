import client from "./index";

const MOCK = import.meta.env.VITE_MOCK === "true";

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

/**
 * Analyze stress and get recommendations
 * @param {object} data - Analysis data (score: 0-10, notes: string)
 * @returns {Promise<{stress_level: string, score: number, recommendations: array, timestamp: string}>}
 */
export async function analyzeStress(data) {
  if (MOCK) {
    await wait(500);
    
    const stressLevels = {
      low: {
        level: "Low Stress",
        recommendations: [
          "Maintain current healthy lifestyle",
          "Continue regular exercise",
          "Keep up with meditation or mindfulness",
        ],
      },
      moderate: {
        level: "Moderate Stress",
        recommendations: [
          "Consider increasing physical activity",
          "Practice deep breathing exercises",
          "Try yoga or meditation",
          "Ensure adequate sleep",
          "Maintain social connections",
        ],
      },
      high: {
        level: "High Stress",
        recommendations: [
          "Seek professional counseling support",
          "Implement daily stress management techniques",
          "Increase physical exercise",
          "Consider lifestyle changes",
          "Reach out to mental health resources",
        ],
      },
    };

    let category = "high";
    if (data.score < 3) category = "low";
    else if (data.score < 7) category = "moderate";

    return {
      stress_level: stressLevels[category].level,
      score: data.score,
      recommendations: stressLevels[category].recommendations,
      timestamp: new Date().toISOString(),
    };
  }

  const res = await client.post("/analyze/", data);
  return res.data;
}
