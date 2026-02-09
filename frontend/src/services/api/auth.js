import client from "./index";

const MOCK = import.meta.env.VITE_MOCK === "true";

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const mockUser = {
  id: "user_1",
  name: "Test User",
  email: "test@example.com",
  token: "mock-token-123",
};

export async function login(email, password) {
  if (MOCK) {
    await wait(300);
    if (!email || !password) throw { message: "Invalid credentials" };
    localStorage.setItem("authToken", mockUser.token);
    localStorage.setItem("authUser", JSON.stringify({ id: mockUser.id, name: mockUser.name, email }));
    return { user: { id: mockUser.id, name: mockUser.name, email }, token: mockUser.token };
  }
  const res = await client.post("/login", { email, password });
  return res.data;
}

export async function signup(payload) {
  if (MOCK) {
    await wait(400);
    localStorage.setItem("authToken", mockUser.token);
    localStorage.setItem("authUser", JSON.stringify({ id: mockUser.id, name: payload.name, email: payload.email }));
    return { user: { id: mockUser.id, name: payload.name, email: payload.email }, token: mockUser.token };
  }
  const res = await client.post("/signup", payload);
  return res.data;
}

export async function logout() {
  if (MOCK) {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    await wait(100);
    return { ok: true };
  }
  await client.post("/logout");
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
  return { ok: true };
}

export function getAuthUser() {
  const raw = localStorage.getItem("authUser");
  return raw ? JSON.parse(raw) : null;
}
