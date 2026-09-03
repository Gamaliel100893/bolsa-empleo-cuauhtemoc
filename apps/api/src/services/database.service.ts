import { db } from "../config/database";

export async function checkDatabaseConnection() {
  try {
    const result = await db.query("SELECT NOW()");

    return {
      status: "ok",
      database: "postgresql",
      connected: true,
      timestamp: result.rows[0].now,
    };
  } catch (error) {
    return {
      status: "error",
      database: "postgresql",
      connected: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
