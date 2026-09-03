import { Router } from "express";
import {
  createUserController,
  listUsersController,
  resetUserPasswordController,
  updateUserController,
  updateUserStatusController,
} from "../controllers/user.controller";
import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";
import { requireActiveLicense } from "../middlewares/license.middleware";

const router = Router();

router.get(
  "/users",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  listUsersController
);

router.post(
  "/users",
  authenticateToken,
  authorizeRoles("ADMIN"),
  requireActiveLicense,
  createUserController
);

router.patch(
  "/users/:id",
  authenticateToken,
  authorizeRoles("ADMIN"),
  updateUserController
);

router.patch(
  "/users/:id/reset-password",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  resetUserPasswordController
);

router.patch(
  "/users/:id/status",
  authenticateToken,
  authorizeRoles("ADMIN"),
  updateUserStatusController
);

export default router;
