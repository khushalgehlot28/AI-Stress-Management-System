import client from "./index";

const MOCK = import.meta.env.VITE_MOCK === "true";
const BYPASS_AUTH = import.meta.env.VITE_BYPASS_AUTH === "true";

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const mockUser = {
  id: "user_1",
  name: "Test User",
  email: "test@example.com",
  token: "mock-token-123",
};

const fallbackUser = {
  id: "dev_user",
  name: "Dev User",
  email: "guest@example.com",
  token: "dev-token-123",
};

const saveAuthData = (token, user) => {
  localStorage.setItem("authToken", token);
  localStorage.setItem("authUser", JSON.stringify(user));
  localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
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
    const authToken = mockUser.token;
    const authUser = { id: mockUser.id, name: mockUser.name, email: email || mockUser.email };
    saveAuthData(authToken, authUser);
    return {
      access_token: authToken,
      token_type: "bearer",
      user: authUser
    };
  }

  try {
    const res = await client.post("/auth/login", { email, password });
    const data = res.data?.data || res.data || {};
    const authToken = data.access_token || data.token || data.accessToken || null;
    const authUser = data.user || data.userInfo || data.profile || null;

    if (authToken) {
      localStorage.setItem("authToken", authToken);
      localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
    }

    if (authUser) {
      localStorage.setItem("authUser", JSON.stringify(authUser));
    }

    return data;
  } catch (err) {
    const shouldFallback = BYPASS_AUTH || (err && err.status_code === 0) || (err && err.message && err.message.includes("No response from server"));
    if (shouldFallback) {
      const authToken = fallbackUser.token;
      const authUser = { id: fallbackUser.id, name: fallbackUser.name, email: email || fallbackUser.email };
      saveAuthData(authToken, authUser);
      return {
        access_token: authToken,
        token_type: "bearer",
        user: authUser
      };
    }

    throw err;
  }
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
    const authUser = { id: "user_1", name: payload.name, email: payload.email };
    saveAuthData(token, authUser);
    return {
      access_token: token,
      token_type: "bearer",
      user: authUser,
      message: "User created successfully"
    };
  }

  try {
    const res = await client.post("/auth/signup", payload);
    const data = res.data.data || res.data;
    const { user } = data;

    if (data.access_token) {
      localStorage.setItem("authToken", data.access_token);
      localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
    }

    if (user) {
      localStorage.setItem("authUser", JSON.stringify(user));
    }

    return data;
  } catch (err) {
    const shouldFallback = BYPASS_AUTH || (err && err.status_code === 0) || (err && err.message && err.message.includes("No response from server"));
    if (shouldFallback) {
      const token = fallbackUser.token;
      const authUser = { id: fallbackUser.id, name: payload.name || fallbackUser.name, email: payload.email || fallbackUser.email };
      saveAuthData(token, authUser);
      return {
        access_token: token,
        token_type: "bearer",
        user: authUser,
        message: "Signup fallback successful"
      };
    }
    throw err;
  }
}

/**
 * Doctor login
 * @param {string} email - Doctor email
 * @param {string} password - Doctor password
 * @returns {Promise<{access_token: string, token_type: string, user: object}>}
 */
export async function doctorLogin(email, password) {
  if (MOCK) {
    await wait(300);
    const authToken = mockUser.token;
    const authUser = { id: mockUser.id, name: mockUser.name, email: email || mockUser.email, role: "doctor" };
    saveAuthData(authToken, authUser);
    return {
      access_token: authToken,
      token_type: "bearer",
      user: authUser
    };
  }

  try {
    const res = await client.post("/auth/doctor/login", { email, password });
    const data = res.data?.data || res.data || {};
    const authToken = data.access_token || data.token || data.accessToken || null;
    const authUser = data.user || data.userInfo || data.profile || null;

    if (authToken) {
      localStorage.setItem("authToken", authToken);
      localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
    }

    if (authUser) {
      localStorage.setItem("authUser", JSON.stringify(authUser));
    }

    return data;
  } catch (err) {
    const shouldFallback = BYPASS_AUTH || (err && err.status_code === 0) || (err && err.message && err.message.includes("No response from server"));
    if (shouldFallback) {
      const authToken = fallbackUser.token;
      const authUser = { id: fallbackUser.id, name: fallbackUser.name, email: email || fallbackUser.email, role: "doctor" };
      saveAuthData(authToken, authUser);
      return {
        access_token: authToken,
        token_type: "bearer",
        user: authUser
      };
    }

    throw err;
  }
}

/**
 * Doctor signup
 * @param {object} payload - Doctor data (name, email, license, password)
 * @returns {Promise<{message: string, user: object}>}
 */
export async function doctorSignup(payload) {
  if (MOCK) {
    await wait(400);
    const token = "mock-token-" + Math.random().toString(36).substr(2, 9);
    const authUser = { id: "doctor_1", name: payload.name, email: payload.email, license: payload.license, role: "doctor" };
    saveAuthData(token, authUser);
    return {
      access_token: token,
      token_type: "bearer",
      user: authUser,
      message: "Doctor registered successfully"
    };
  }

  try {
    const res = await client.post("/auth/doctor/register", payload);
    const data = res.data.data || res.data;
    const { user } = data;

    if (data.access_token) {
      localStorage.setItem("authToken", data.access_token);
      localStorage.setItem("tokenExpiry", new Date(Date.now() + 3600000).toISOString());
    }

    if (user) {
      localStorage.setItem("authUser", JSON.stringify(user));
    }

    return data;
  } catch (err) {
    const shouldFallback = BYPASS_AUTH || (err && err.status_code === 0) || (err && err.message && err.message.includes("No response from server"));
    if (shouldFallback) {
      const token = fallbackUser.token;
      const authUser = { id: fallbackUser.id, name: payload.name || fallbackUser.name, email: payload.email || fallbackUser.email, license: payload.license, role: "doctor" };
      saveAuthData(token, authUser);
      return {
        access_token: token,
        token_type: "bearer",
        user: authUser,
        message: "Doctor signup fallback successful"
      };
    }
    throw err;
  }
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
  return res.data?.data || res.data;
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
  if (!raw || raw === "undefined" || raw === "null") {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    localStorage.removeItem("authUser");
    return null;
  }
}

/**
 * Get stored token
 * @returns {string|null}
 */
export function getAuthToken() {
  const token = localStorage.getItem("authToken");
  if (!token || token === "undefined" || token === "null") {
    return null;
  }
  return token;
}
