import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("localhost")
    ? false
    : { rejectUnauthorized: false },
});

export async function initSchema() {
  const fs = await import("fs");
  const path = await import("url");
  const schemaPath = new URL("./schema.sql", import.meta.url);
  const sql = fs.readFileSync(schemaPath, "utf-8");
  await pool.query(sql);
}
