import { Router } from "express";
import { getAdminMetricsController } from "../controllers/metrics.controller";
import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";

const router = Router();

router.get(
  "/admin/metrics",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getAdminMetricsController
);

export default router;
