import { Router } from "express";
import {
  getAdminCandidateByIdController,
  getMyCandidateController,
  listAdminCandidatesController,
  updateMyCandidateController,
  uploadMyCandidateCvController,
} from "../controllers/candidate.controller";
import { uploadCandidateDocument } from "../config/upload";
import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";

const router = Router();

router.get(
  "/candidate/me",
  authenticateToken,
  authorizeRoles("CANDIDATE"),
  getMyCandidateController
);

router.patch(
  "/candidate/me",
  authenticateToken,
  authorizeRoles("CANDIDATE"),
  updateMyCandidateController
);

router.post(
  "/candidate/me/cv",
  authenticateToken,
  authorizeRoles("CANDIDATE"),
  uploadCandidateDocument.single("file"),
  uploadMyCandidateCvController
);

router.get(
  "/company/candidates/:id",
  authenticateToken,
  authorizeRoles("COMPANY"),
  getAdminCandidateByIdController
);

router.get(
  "/admin/candidates",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  listAdminCandidatesController
);

router.get(
  "/admin/candidates/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getAdminCandidateByIdController
);

export default router;
