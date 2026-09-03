import { Request, Response } from "express";
import { checkDatabaseConnection } from "../services/database.service";

export async function databaseHealthController(
  _req: Request,
  res: Response
) {
  const result = await checkDatabaseConnection();

  return res.json(result);
}
