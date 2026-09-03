import { Router } from "express";
import {
  applyToJobController,
  getMyApplicationsController,
  getCompanyApplicationsController,
  adminListApplications,
  adminGetApplicationById,
  adminUpdateApplicationStatus,
  companyUpdateApplicationStatusController,
} from "../controllers/application.controller";

import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";

const router = Router();

router.get(
  "/admin/applications",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  adminListApplications
);

router.get(
  "/admin/applications/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  adminGetApplicationById
);

router.patch(
  "/admin/applications/:id/status",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  adminUpdateApplicationStatus
);

router.get(
  "/applications/my",
  authenticateToken,
  authorizeRoles("CANDIDATE"),
  getMyApplicationsController
);

router.get(
  "/company/applications",
  authenticateToken,
  authorizeRoles("COMPANY"),
  getCompanyApplicationsController
);

router.patch(
  "/company/applications/:id/status",
  authenticateToken,
  authorizeRoles("COMPANY"),
  companyUpdateApplicationStatusController
);

router.post(
  "/jobs/:id/apply",
  authenticateToken,
  authorizeRoles("CANDIDATE"),
  applyToJobController
);


export default router;
