const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[A-Za-z0-9_.]{3,30}$/;

export function validateRegister(body) {
  const { username, email, password, confirm_password } = body ?? {};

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
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  // The register form has a "Confirm password" box
  if (confirm_password !== undefined && confirm_password !== password) {
    return "Passwords do not match";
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
