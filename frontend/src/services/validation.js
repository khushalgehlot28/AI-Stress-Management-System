// Simple form validation utilities

export function required(value) {
  return value === undefined || value === null || String(value).trim() === "" ? "This field is required" : null;
}

export function isEmail(value) {
  if (!value) return "Email is required";
  const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
  return re.test(String(value).toLowerCase()) ? null : "Invalid email address";
}

export function minLength(min) {
  return (value) => {
    if (!value) return `Minimum ${min} characters required`;
    return value.length >= min ? null : `Minimum ${min} characters required`;
  };
}
