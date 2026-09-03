import { Router } from "express";
import {
  changeMyPasswordController,
  meController,
} from "../controllers/me.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

router.get("/me", authenticateToken, meController);

router.patch(
  "/me/password",
  authenticateToken,
  changeMyPasswordController
);

export default router;