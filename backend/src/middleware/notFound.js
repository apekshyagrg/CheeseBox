export function notFound(req, res) {
  res.status(404).json({ message: "404 Not Found: route does not exist" });
}
