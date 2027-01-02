import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import { initSchema } from "./db.js";
import authRoutes from "./routes/auth.js";
import applicationRoutes from "./routes/applications.js";
import broadcastRoutes from "./routes/broadcasts.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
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
