import { Router } from "express";
import { databaseHealthController } from "../controllers/database.controller";

const router = Router();

router.get("/database/health", databaseHealthController);

export default router;
