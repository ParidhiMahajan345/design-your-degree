import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import { initSchema } from "./db.js";
import authRoutes from "./routes/auth.js";
import applicationRoutes from "./routes/applications.js";
import broadcastRoutes from "./routes/broadcasts.js";

const app = express();

// CLIENT_ORIGIN can be one origin or a comma-separated list, e.g.
// https://paridhimahajan345.github.io,http://localhost:5173
const allowedOrigins = (process.env.CLIENT_ORIGIN || "*")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.includes("*")
      ? "*"
      : (origin, callback) => {
          // allow tools with no Origin header (curl, health checks) and listed origins
          if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
          return callback(null, false);
        },
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/broadcasts", broadcastRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found." }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our end." });
});

const PORT = process.env.PORT || 5000;

initSchema()
  .then(() => {
    app.listen(PORT, () => console.log(`DYD Admissions API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to initialize database schema:", err);
    process.exit(1);
  });
