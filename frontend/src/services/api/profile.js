import client from "./index";

const MOCK = import.meta.env.VITE_MOCK === "true";

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const mockProfile = {
  _id: "profile_1",
  user_email: "test@example.com",
  age: 30,
  gender: "Male",
  stress_score: 7,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  analysis_history: [],
};

/**
 * Create user profile
 * @param {object} data - Profile data (age, gender)
 * @returns {Promise<{message: string, profile_id: string}>}
 */
export async function createProfile(data) {
  if (MOCK) {
    await wait(300);
    return {
      message: "Profile created successfully",
      profile_id: "profile_1",
    };
  }

  const res = await client.post("/profile/create", data);
  return res.data;
}

/**
 * Get user profile
 * @returns {Promise<object>}
 */
export async function getProfile() {
  if (MOCK) {
    await wait(300);
    return mockProfile;
  }

  const res = await client.get("/profile/me");
  return res.data;
}

/**
 * Update user profile
 * @param {object} data - Updated profile data
 * @returns {Promise<{message: string, profile: object}>}
 */
export async function updateProfile(data) {
  if (MOCK) {
    await wait(300);
    return {
      message: "Profile updated successfully",
      profile: { ...mockProfile, ...data },
    };
  }

  const res = await client.put("/profile/me", data);
  return res.data;
}
