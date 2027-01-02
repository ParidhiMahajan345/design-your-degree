import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();
import { pool, initSchema } from "./db.js";

async function main() {
  await initSchema();
  const name = process.env.ADMIN_NAME || "Admissions Office";
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env before seeding.");
    process.exit(1);
  }
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rows.length) {
    console.log(`Admin account already exists for ${email}.`);
    process.exit(0);
  }
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'admin')",
    [name, email, hash]
  );
  console.log(`Admin account created for ${email}.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
