import { Router } from "express";
import {
  exportAdminMetricsExcelController,
  exportAdminMetricsPdfController,
  exportCustomReportExcelController,
  exportLaborLinkageExcelController,
  exportJobVacanciesExcelController,
  getCustomReportController,
  getJobVacanciesReportController,
  getLaborLinkageReportController,
  getReportSummaryController,
  getReportsAnalyticsController,
} from "../controllers/report.controller";

import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";

const router = Router();




router.get(
  "/reports/analytics",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getReportsAnalyticsController
);

router.get(
  "/reports/custom/excel",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  exportCustomReportExcelController
);

router.get(
  "/reports/custom",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getCustomReportController
);

router.get(
  "/reports/labor-linkage",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getLaborLinkageReportController
);


router.get(
  "/reports/labor-linkage/excel",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  exportLaborLinkageExcelController
);

router.get(
  "/admin/metrics/excel",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  exportAdminMetricsExcelController
);

router.get(
  "/admin/metrics/pdf",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  exportAdminMetricsPdfController
);

router.get(
  "/reports/job-vacancies",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getJobVacanciesReportController
);

router.get(
  "/reports/job-vacancies/excel",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  exportJobVacanciesExcelController
);

router.post(
  "/reports/summary",
  authenticateToken,
  authorizeRoles("ADMIN", "STAFF"),
  getReportSummaryController
);

export default router;
