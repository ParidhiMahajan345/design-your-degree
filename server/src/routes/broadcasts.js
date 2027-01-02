import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Admin: send a broadcast
router.post("/", requireAuth, requireAdmin, async (req, res) => {
  const { title, message, audience } = req.body;
  if (!title || !message) {
    return res.status(400).json({ error: "Title and message are required." });
  }
  try {
    const result = await pool.query(
      `INSERT INTO broadcasts (admin_id, title, message, audience) VALUES ($1,$2,$3,$4) RETURNING *`,
      [req.user.id, title, message, audience || "all"]
    );
    res.status(201).json({ broadcast: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not send the broadcast." });
  }
});

// Any authenticated user: list broadcasts relevant to them
router.get("/", requireAuth, async (req, res) => {
  try {
    if (req.user.role === "admin") {
      const result = await pool.query("SELECT * FROM broadcasts ORDER BY created_at DESC");
      return res.json({ broadcasts: result.rows });
    }
    // Student: audience 'all', or matching their application status
    const appResult = await pool.query("SELECT status FROM applications WHERE user_id = $1", [req.user.id]);
    const status = appResult.rows[0]?.status || null;
    const audiences = status ? ["all", status] : ["all"];
    const result = await pool.query(
      `SELECT * FROM broadcasts WHERE audience = ANY($1) ORDER BY created_at DESC`,
      [audiences]
    );
    res.json({ broadcasts: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load broadcasts." });
  }
});

export default router;
