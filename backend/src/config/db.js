import mongoose from "mongoose";

/**
 * Connects to MongoDB once per process. Safe to call from server startup.
 */
export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(uri, {
    // After DNS resolves, picking a server can take a moment on slow networks
    serverSelectionTimeoutMS: 30000,
    // Prefer IPv4 when IPv6/DNS paths are flaky (helps some home / mobile networks)
    family: 4,
  });
  return mongoose.connection;
}

export function getDbStatus() {
  const state = mongoose.connection.readyState;
  const labels = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return labels[state] ?? "unknown";
}
