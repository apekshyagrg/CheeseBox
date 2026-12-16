// Same rules as the backend, so users see errors before the request is sent.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[A-Za-z0-9_.]{3,30}$/;

export function validateLogin({ identifier, password }) {
  const errors = {};
  if (!identifier.trim()) {
    errors.identifier = "Email or username is required";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({ username, email, password, confirmPassword }) {
  const errors = {};

  if (!USERNAME_REGEX.test(username.trim())) {
    errors.username = 'Username: 3-30 characters, letters, numbers, "_" or "."';
  }

  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = "Password needs at least one letter and one number";
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
}

// Admin create / edit user form. Same rules as the backend.
export function validateUserForm({ username, email, password, role }, { isCreate }) {
  const errors = {};

  if (!USERNAME_REGEX.test(username.trim())) {
    errors.username = 'Username: 3-30 characters, letters, numbers, "_" or "."';
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }

  // When editing, a blank password means "keep the current one"
  if (isCreate || password) {
    if (password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    } else if (password.length > 72) {
      errors.password = "Password must be at most 72 characters";
    } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      errors.password = "Password needs at least one letter and one number";
    }
  }

  if (role !== "user" && role !== "admin") {
    errors.role = "Choose a role";
  }
  return errors;
}
