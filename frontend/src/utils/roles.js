// Where each role lands after login.
export function homePathFor(role) {
  return role === "admin" ? "/admin" : "/dashboard";
}
