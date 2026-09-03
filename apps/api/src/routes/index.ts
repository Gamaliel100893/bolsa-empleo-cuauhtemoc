import { Router } from "express";

import healthRoutes from "./health.routes";
import databaseRoutes from "./database.routes";
import userRoutes from "./user.routes";
import authRoutes from "./auth.routes";
import meRoutes from "./me.routes";
import companyRoutes from "./company.routes";
import candidateRoutes from "./candidate.routes";
import jobRoutes from "./job.routes";
import applicationRoutes from "./application.routes";
import metricsRoutes from "./metrics.routes";
import reportRoutes from "./report.routes";

const router = Router();

router.use("/", healthRoutes);
router.use("/", databaseRoutes);
router.use("/", userRoutes);
router.use("/auth", authRoutes);
router.use("/", candidateRoutes);
router.use("/", meRoutes);
router.use("/", companyRoutes);
router.use("/", jobRoutes);
router.use("/", applicationRoutes);
router.use("/", metricsRoutes);
router.use("/", reportRoutes);

export default router;
