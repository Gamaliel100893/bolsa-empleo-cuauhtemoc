import { Router } from "express";
import {
  resubmitMyCompanyController,
  updateMyCompanyController,
  deleteCompanyDocumentController,
  getMyCompanyController,
  getCompanyByIdController,
  listCompaniesController,
  updateCompanyStatusController,
  uploadCompanyDocumentController,
  uploadMyCompanyDocumentController,
  deleteMyCompanyDocumentController,
} from "../controllers/company.controller";
import { uploadCompanyDocument } from "../config/upload";
import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";

const router = Router();

router.get(
  "/company/me",
  authenticateToken,
  authorizeRoles("COMPANY"),
  getMyCompanyController
);

router.patch(
  "/company/me",
  authenticateToken,
  authorizeRoles("COMPANY"),
  updateMyCompanyController
);

router.get(
  "/companies",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  listCompaniesController
);

router.get(
  "/companies/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getCompanyByIdController
);

router.patch(
  "/companies/:id/status",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  updateCompanyStatusController
);

router.patch(
  "/company/me/resubmit",
  authenticateToken,
  authorizeRoles("COMPANY"),
  resubmitMyCompanyController
);

router.post(
  "/company/me/documents",
  authenticateToken,
  authorizeRoles("COMPANY"),
  uploadCompanyDocument.single("file"),
  uploadMyCompanyDocumentController
);

router.delete(
  "/company/me/documents/:documentId",
  authenticateToken,
  authorizeRoles("COMPANY"),
  deleteMyCompanyDocumentController
);

router.post(
  "/companies/:id/documents",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  uploadCompanyDocument.single("file"),
  uploadCompanyDocumentController
);

router.delete(
  "/companies/:id/documents/:documentId",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  deleteCompanyDocumentController
);
export default router;
