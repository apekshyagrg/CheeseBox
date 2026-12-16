const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[A-Za-z0-9_.]{3,30}$/;

export const ROLES = ["user", "admin"];
export const STATUSES = ["active", "blocked"];

function checkPassword(password) {
  if (typeof password !== "string") {
    return "Password is required";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  return null;
}

export function validateRegister(body) {
  const { username, email, password, confirm_password, role } = body ?? {};

  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Username, email and password are required";
  }
  if (!USERNAME_REGEX.test(username.trim())) {
    return 'Username must be 3-30 characters: letters, numbers, "_" or "."';
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  const passwordError = checkPassword(password);
  if (passwordError) {
    return passwordError;
  }
  // The register form has a "Confirm password" box
  if (confirm_password !== undefined && confirm_password !== password) {
    return "Passwords do not match";
  }
  // Nobody can pick a role while signing up (blocks "register as admin")
  if (role !== undefined && role !== "user") {
    return "Role cannot be chosen during registration";
  }
  return null;
}

export function validateLogin(body) {
  // The login form has one box for "Email or username"
  const { identifier, email, username, password } = body ?? {};
  const who = identifier ?? email ?? username;

  if (
    typeof who !== "string" ||
    typeof password !== "string" ||
    !who.trim() ||
    !password
  ) {
    return "Email (or username) and password are required";
  }
  return null;
}

// Used by the admin create (POST) and edit (PUT) forms.
// For edits every field is optional, but any field that is sent must be valid.
export function validateUserInput(body, { isCreate }) {
  const { username, email, password, role, status } = body ?? {};

  if (isCreate) {
    if (typeof username !== "string" || typeof email !== "string" || typeof password !== "string") {
      return "Username, email and password are required";
    }
  }
  if (username !== undefined && (typeof username !== "string" || !USERNAME_REGEX.test(username.trim()))) {
    return 'Username must be 3-30 characters: letters, numbers, "_" or "."';
  }
  if (email !== undefined && (typeof email !== "string" || !EMAIL_REGEX.test(email.trim()))) {
    return "Email is not valid";
  }
  // On edit, an empty password means "keep the current one"
  if (password !== undefined && (isCreate || password !== "")) {
    const passwordError = checkPassword(password);
    if (passwordError) return passwordError;
  }
  if (role !== undefined && !ROLES.includes(role)) {
    return "Role must be user or admin";
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return "Status must be active or blocked";
  }
  return null;
}
