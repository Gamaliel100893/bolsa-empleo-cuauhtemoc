import { Router } from "express";
import {
  createJobController,
  reopenCompanyJobController,
  closeCompanyJobController,
  getAdminJobByIdController,
  listMyCompanyJobsController,
  listPublicJobsController,
  listAdminJobsController,
  updateCompanyJobController,
  updateJobStatusController,
} from "../controllers/job.controller";

import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";

const router = Router();

router.get("/jobs", listPublicJobsController);

router.get(
  "/admin/jobs",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  listAdminJobsController
);

router.post(
  "/admin/jobs",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  createJobController
);

router.get(
  "/admin/jobs/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getAdminJobByIdController
);

router.patch(
  "/admin/jobs/:id/status",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  updateJobStatusController
);


router.get(
  "/jobs/my",
  authenticateToken,
  authorizeRoles("COMPANY"),
  listMyCompanyJobsController
);

router.post(
  "/jobs",
  authenticateToken,
  authorizeRoles("COMPANY"),
  createJobController
);

router.patch(
  "/jobs/:id",
  authenticateToken,
  authorizeRoles("COMPANY"),
  updateCompanyJobController
);

router.patch(
  "/jobs/:id/close",
  authenticateToken,
  authorizeRoles("COMPANY"),
  closeCompanyJobController
);

router.patch(
  "/jobs/:id/reopen",
  authenticateToken,
  authorizeRoles("COMPANY"),
  reopenCompanyJobController
);

export default router;
