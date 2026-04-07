import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import { connectDb, getDbStatus } from "./config/db.js";
import apiRouter from "./routes/index.js";
import osRouter from "./routes/os.js";
import { errorHandler } from "./middleware/errorHandler.js";
import "./models/index.js";

const app = express();
const port = Number(process.env.PORT) || 5001;
const origin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

app.use(
  helmet({
    // Allow other origins (e.g. Vite on :5173) to embed / show uploads in iframes and <img>.
    frameguard: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(morgan("dev"));
app.use(cors({ origin }));
app.use(express.json());
app.use(
  "/uploads",
  express.static(path.resolve(__dirname, "../uploads"), {
    setHeaders(res) {
      res.set("Cross-Origin-Resource-Policy", "cross-origin");
    },
  })
);

app.get("/", (req, res) => {
  res.json({ name: "Linetee API", health: "/api/health" });
});

app.use("/api", apiRouter);
app.use("/api/os", osRouter);

app.use(errorHandler);

async function start() {
  try {
    await connectDb();
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    console.error("API will still start; /api/health will report db status.");
  }

  const server = app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
    console.log(`DB status: ${getDbStatus()}`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `Port ${port} is already in use. On macOS, 5000 is often taken by AirPlay Receiver. Set PORT to another value in backend/.env (e.g. 5001) and restart.`
      );
      process.exit(1);
    }
    throw err;
  });
}

start();
