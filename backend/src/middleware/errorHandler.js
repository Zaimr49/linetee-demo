/**
 * @param {import("express").ErrorRequestHandler} err
 */
export function errorHandler(err, req, res, next) {
  const status = err.statusCode ?? err.status ?? 500;
  const message =
    process.env.NODE_ENV === "production" && status >= 500
      ? "Internal server error"
      : err.message ?? "Something went wrong";

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({ ok: false, error: message });
}
