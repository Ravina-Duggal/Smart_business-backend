export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || "Server error";

  if (err.name === "CastError") { status = 400; message = `Invalid ${err.path}: ${err.value}`; }
  else if (err.name === "ValidationError") { status = 400; message = Object.values(err.errors).map((e) => e.message).join(", "); }
  else if (err.code === 11000) { status = 409; message = `Duplicate value for: ${Object.keys(err.keyValue || {}).join(", ")}`; }
  else if (err.name === "JsonWebTokenError") { status = 401; message = "Invalid token"; }
  else if (err.name === "TokenExpiredError") { status = 401; message = "Token expired, please log in again"; }
  else if (err.type === "entity.parse.failed") { status = 400; message = "Malformed JSON body"; }

  if (status === 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status === 500 && process.env.NODE_ENV === "production" ? "Server error" : message,
  });
}
