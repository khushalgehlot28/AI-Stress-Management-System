// Legacy single-file service kept for compatibility. Prefer feature modules in ./api/*
import * as auth from "./api/auth";
import * as reports from "./api/reports";

export { auth, reports };

