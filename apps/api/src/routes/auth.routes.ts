import { Router } from "express";
import {
  loginController,
  registerCandidateController,
  registerCompanyController,
} from "../controllers/auth.controller";
import { requireActiveLicense } from "../middlewares/license.middleware";

const router = Router();

router.post("/login", loginController);
router.post(
  "/register-candidate",
  requireActiveLicense,
  registerCandidateController
);
router.post(
  "/register-company",
  requireActiveLicense,
  registerCompanyController
);

export default router;
