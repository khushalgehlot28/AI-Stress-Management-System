import client from "./index";

const MOCK = import.meta.env.VITE_MOCK === "true";

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const mockUser = {
  id: "user_1",
  name: "Test User",
  email: "test@example.com",
  token: "mock-token-123",
};

/**
 * Login user with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<{access_token: string, token_type: string, user: object}>}
 */
export async function login(email, password) {
  if (MOCK) {
    await wait(300);
    if (!email || !password) throw { message: "Invalid credentials" };
    localStorage.setItem("authToken", mockUser.token);
    localStorage.setItem("authUser", JSON.stringify({ id: mockUser.id, name: mockUser.name, email }));
    localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
    return { 
      access_token: mockUser.token,
      token_type: "bearer",
      user: { id: mockUser.id, name: mockUser.name, email } 
    };
  }

  const res = await client.post("/auth/login", { email, password });
  const { access_token, user } = res.data;
  
  // Store token and expiry (assuming 60 min token)
  localStorage.setItem("authToken", access_token);
  localStorage.setItem("authUser", JSON.stringify(user));
  localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
  
  return res.data;
}

/**
 * Register a new user
 * @param {object} payload - User data (name, email, password)
 * @returns {Promise<{message: string, user: object}>}
 */
export async function signup(payload) {
  if (MOCK) {
    await wait(400);
    const token = "mock-token-" + Math.random().toString(36).substr(2, 9);
    localStorage.setItem("authToken", token);
    localStorage.setItem("authUser", JSON.stringify({ id: "user_1", name: payload.name, email: payload.email }));
    localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
    return { 
      message: "User created successfully",
      user: { id: "user_1", name: payload.name, email: payload.email }
    };
  }

  const res = await client.post("/auth/signup", payload);
  const { user } = res.data;
  
  // After signup, user still needs to login to get token
  // But if backend returns token on signup:
  if (res.data.access_token) {
    localStorage.setItem("authToken", res.data.access_token);
    localStorage.setItem("authUser", JSON.stringify(user));
    localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
  }
  
  return res.data;
}

/**
 * Get current authenticated user info
 * @returns {Promise<{message: string, user: object}>}
 */
export async function getCurrentUser() {
  if (MOCK) {
    await wait(200);
    const user = getAuthUser();
    if (!user) throw { message: "Not authenticated" };
    return { user };
  }

  const res = await client.get("/auth/me");
  return res.data;
}

/**
 * Logout user
 * @returns {Promise<{ok: boolean}>}
 */
export async function logout() {
  if (MOCK) {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    localStorage.removeItem("tokenExpiry");
    await wait(100);
    return { ok: true };
  }

  try {
    await client.post("/auth/logout");
  } catch (e) {
    // Logout on frontend even if backend fails
  }
  
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
  localStorage.removeItem("tokenExpiry");
  return { ok: true };
}

/**
 * Check if token is expired
 * @returns {boolean}
 */
export function isTokenExpired() {
  const expiry = localStorage.getItem("tokenExpiry");
  if (!expiry) return true;
  
  return new Date() > new Date(expiry);
}

/**
 * Get stored auth user
 * @returns {object|null}
 */
export function getAuthUser() {
  const raw = localStorage.getItem("authUser");
  return raw ? JSON.parse(raw) : null;
}

/**
 * Get stored token
 * @returns {string|null}
 */
export function getAuthToken() {
  return localStorage.getItem("authToken");
}
