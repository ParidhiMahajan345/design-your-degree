import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Student: submit or update own application (one per student)
router.post("/", requireAuth, async (req, res) => {
  if (req.user.role !== "student") {
    return res.status(403).json({ error: "Only students can submit applications." });
  }
  const { fullName, program, phone, dateOfBirth, previousSchool, percentage, statement } = req.body;
  if (!fullName || !program) {
    return res.status(400).json({ error: "Full name and program are required." });
  }
  try {
    const existing = await pool.query("SELECT id, status FROM applications WHERE user_id = $1", [req.user.id]);
    if (existing.rows.length) {
      if (existing.rows[0].status !== "pending") {
        return res.status(409).json({ error: "Your application has already been reviewed and can no longer be edited." });
      }
      const result = await pool.query(
        `UPDATE applications SET full_name=$1, program=$2, phone=$3, date_of_birth=$4,
         previous_school=$5, percentage=$6, statement=$7, submitted_at=now()
         WHERE user_id=$8 RETURNING *`,
        [fullName, program, phone, dateOfBirth || null, previousSchool, percentage || null, statement, req.user.id]
      );
      return res.json({ application: result.rows[0] });
    }
    const result = await pool.query(
      `INSERT INTO applications (user_id, full_name, program, phone, date_of_birth, previous_school, percentage, statement)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.user.id, fullName, program, phone, dateOfBirth || null, previousSchool, percentage || null, statement]
    );
    res.status(201).json({ application: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save your application. Please try again." });
  }
});

// Student: view own application
router.get("/me", requireAuth, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM applications WHERE user_id = $1", [req.user.id]);
    res.json({ application: result.rows[0] || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load your application." });
  }
});

// Admin: list all applications, optional ?status= filter, optional ?q= search
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  const { status, q } = req.query;
  const clauses = [];
  const params = [];
  if (status && ["pending", "approved", "rejected"].includes(status)) {
    params.push(status);
    clauses.push(`a.status = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    clauses.push(`(a.full_name ILIKE $${params.length} OR a.program ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  try {
    const result = await pool.query(
      `SELECT a.*, u.email AS student_email FROM applications a
       JOIN users u ON u.id = a.user_id
       ${where}
       ORDER BY a.submitted_at DESC`,
      params
    );
    res.json({ applications: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load applications." });
  }
});

// Admin: approve/reject with notes
router.patch("/:id", requireAuth, requireAdmin, async (req, res) => {
  const { status, reviewNotes } = req.body;
  if (!["approved", "rejected", "pending"].includes(status)) {
    return res.status(400).json({ error: "Status must be approved, rejected, or pending." });
  }
  try {
    const result = await pool.query(
      `UPDATE applications SET status=$1, review_notes=$2, reviewed_at=now() WHERE id=$3 RETURNING *`,
      [status, reviewNotes || null, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Application not found." });
    res.json({ application: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update the application." });
  }
});

export default router;
