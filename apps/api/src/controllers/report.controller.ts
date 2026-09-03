import { Request, Response } from "express";
import { ApplicationStatus } from "@prisma/client";
import type { JobStatus } from "@prisma/client";
import {
  generateAdminMetricsExcel,
  generateAdminMetricsPdf,
  generateCustomReportExcel,
  generateLaborLinkageExcel,
  generateJobVacanciesExcel,
  getCustomReport,
  getJobVacanciesReport,
  getLaborLinkageReport,
  getReportSummary,
  getReportsAnalytics,
  isValidDate,
  isValidReportBuilderGroupBy,
  isValidReportBuilderMetric,
  type ReportBuilderMetric,
} from "../services/report.service";

const VALID_JOB_STATUSES: JobStatus[] = [
  "DRAFT",
  "PENDING_REVIEW",
  "PUBLISHED",
  "CLOSED",
  "REJECTED",
];




export async function getReportsAnalyticsController(
  req: Request,
  res: Response
) {
  try {
    const { startDate, endDate, companyId, jobId, status } = req.query;

    const analytics = await getReportsAnalytics({
      startDate: startDate as string,
      endDate: endDate as string,
      companyId: companyId as string,
      jobId: jobId as string,
      status: status as ApplicationStatus,
    });

    return res.json({
      status: "ok",
      data: analytics,
    });
  } catch (error) {
    console.error("Error al obtener estadísticas de reportes:", error);

    return res.status(500).json({
      status: "error",
      message: "Error al obtener estadísticas de reportes",
    });
  }
}

export async function exportCustomReportExcelController(
  req: Request,
  res: Response
) {
  try {
    const { base, columns, startDate, endDate, companyId, jobId, status } =
      req.query;

    const selectedColumns =
      typeof columns === "string"
        ? columns.split(",").map((column) => column.trim()).filter(Boolean)
        : undefined;

    const buffer = await generateCustomReportExcel({
      base: base as "applications",
      columns: selectedColumns,
      startDate: startDate as string,
      endDate: endDate as string,
      companyId: companyId as string,
      jobId: jobId as string,
      status: status as ApplicationStatus,
    });

    const filename = `reporte-dinamico-${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    return res.send(buffer);
  } catch (error) {
    console.error("Error al exportar reporte dinámico:", error);

    return res.status(500).json({
      status: "error",
      message: "Error al exportar reporte dinámico",
    });
  }
}

export async function getCustomReportController(req: Request, res: Response) {
  try {
    const { base, columns, startDate, endDate, companyId, jobId, status } =
      req.query;

    const selectedColumns =
      typeof columns === "string"
        ? columns.split(",").map((column) => column.trim()).filter(Boolean)
        : undefined;

    const report = await getCustomReport({
      base: base as "applications",
      columns: selectedColumns,
      startDate: startDate as string,
      endDate: endDate as string,
      companyId: companyId as string,
      jobId: jobId as string,
      status: status as ApplicationStatus,
    });

    return res.json({
      status: "ok",
      data: report,
    });
  } catch (error) {
    console.error("Error al generar reporte dinámico:", error);

    return res.status(500).json({
      status: "error",
      message: "Error al generar reporte dinámico",
    });
  }
}

export async function getLaborLinkageReportController(
  req: Request,
  res: Response
) {
  try {
    const { startDate, endDate, companyId, jobId, status } = req.query;

    const report = await getLaborLinkageReport({
      startDate: startDate as string,
      endDate: endDate as string,
      companyId: companyId as string,
      jobId: jobId as string,
      status: status as ApplicationStatus,
    });

    return res.json({
      status: "ok",
      data: report,
    });
  } catch (error) {
    console.error("Error al obtener reporte de vinculación laboral:", error);

    return res.status(500).json({
      status: "error",
      message: "Error al obtener reporte de vinculación laboral",
    });
  }
}


export async function exportLaborLinkageExcelController(
  req: Request,
  res: Response
) {
  try {
    const { startDate, endDate, companyId, jobId, status } = req.query;

    const buffer = await generateLaborLinkageExcel({
      startDate: startDate as string,
      endDate: endDate as string,
      companyId: companyId as string,
      jobId: jobId as string,
      status: status as ApplicationStatus,
    });

    const filename = `vinculacion-laboral-${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    return res.send(buffer);
  } catch (error) {
    console.error("Error al exportar reporte de vinculación laboral:", error);

    return res.status(500).json({
      status: "error",
      message: "Error al exportar reporte de vinculación laboral",
    });
  }
}

export async function exportAdminMetricsExcelController(
  req: Request,
  res: Response
) {
  try {
    const { startDate, endDate } = req.query;

    const buffer = await generateAdminMetricsExcel({
      startDate: startDate as string,
      endDate: endDate as string,
    });

    const filename = `metricas-admin-${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    return res.send(buffer);
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Error al generar reporte Excel",
    });
  }
}

export async function getReportSummaryController(req: Request, res: Response) {
  try {
    const groupBy    = req.body?.groupBy;
    const metrics    = req.body?.metrics;
    const filtersRaw = req.body?.filters;

    // groupBy
    if (typeof groupBy !== "string" || !isValidReportBuilderGroupBy(groupBy)) {
      return res.status(400).json({
        status:  "error",
        message: "INVALID_GROUP_BY: valores permitidos son company, job, applicationStatus",
      });
    }

    // metrics — presencia y tipo
    if (!Array.isArray(metrics) || metrics.length === 0) {
      return res.status(400).json({
        status:  "error",
        message: "INVALID_METRIC: metrics debe ser un arreglo no vacío",
      });
    }

    const unknownMetrics = (metrics as unknown[]).filter(
      (m) => typeof m !== "string" || !isValidReportBuilderMetric(m as string)
    );
    if (unknownMetrics.length > 0) {
      return res.status(400).json({
        status:  "error",
        message: `INVALID_METRIC: métricas no reconocidas: ${unknownMetrics.map(String).join(", ")}`,
      });
    }

    // filters — extracción segura con validación de fechas
    const rawFilters =
      filtersRaw !== null &&
      typeof filtersRaw === "object" &&
      !Array.isArray(filtersRaw)
        ? (filtersRaw as Record<string, unknown>)
        : null;

    const startDate =
      rawFilters && typeof rawFilters.startDate === "string"
        ? rawFilters.startDate
        : undefined;

    const endDate =
      rawFilters && typeof rawFilters.endDate === "string"
        ? rawFilters.endDate
        : undefined;

    if (startDate !== undefined && !isValidDate(startDate)) {
      return res.status(400).json({
        status:  "error",
        message: "INVALID_DATE: startDate no es una fecha válida",
      });
    }

    if (endDate !== undefined && !isValidDate(endDate)) {
      return res.status(400).json({
        status:  "error",
        message: "INVALID_DATE: endDate no es una fecha válida",
      });
    }

    const safeFilters = rawFilters
      ? {
          startDate,
          endDate,
          companyId:
            typeof rawFilters.companyId === "string" ? rawFilters.companyId : undefined,
          jobId:
            typeof rawFilters.jobId === "string" ? rawFilters.jobId : undefined,
        }
      : undefined;

    const result = await getReportSummary({
      groupBy,
      metrics: metrics as ReportBuilderMetric[],
      filters: safeFilters,
    });

    return res.json({ status: "ok", data: result });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "INVALID_METRIC_FOR_GROUP_BY") {
        return res.status(400).json({
          status:  "error",
          message:
            "INVALID_METRIC_FOR_GROUP_BY: alguna métrica no es válida para el groupBy seleccionado",
        });
      }
      if (error.message === "INVALID_GROUP_BY") {
        return res.status(400).json({
          status:  "error",
          message: "INVALID_GROUP_BY",
        });
      }
    }
    console.error("Error al generar reporte resumido:", error);
    return res.status(500).json({
      status:  "error",
      message: "Error al generar reporte resumido",
    });
  }
}

export async function getJobVacanciesReportController(req: Request, res: Response) {
  try {
    const { startDate, endDate, companyId, status } = req.query;

    const startDateStr = typeof startDate === "string" ? startDate : undefined;
    const endDateStr   = typeof endDate   === "string" ? endDate   : undefined;
    const statusValue  = typeof status    === "string" ? status    : undefined;

    if (startDateStr && !isValidDate(startDateStr)) {
      return res.status(400).json({
        status: "error", message: "INVALID_DATE: startDate no es una fecha válida",
      });
    }
    if (endDateStr && !isValidDate(endDateStr)) {
      return res.status(400).json({
        status: "error", message: "INVALID_DATE: endDate no es una fecha válida",
      });
    }
    if (statusValue && !VALID_JOB_STATUSES.includes(statusValue as JobStatus)) {
      return res.status(400).json({
        status: "error", message: "Estatus de vacante inválido",
      });
    }

    const report = await getJobVacanciesReport({
      startDate: startDateStr,
      endDate:   endDateStr,
      companyId: typeof companyId === "string" ? companyId : undefined,
      status:    statusValue as JobStatus | undefined,
    });

    return res.json({ status: "ok", data: report });
  } catch (error) {
    console.error("Error al obtener reporte de vacantes:", error);
    return res.status(500).json({
      status: "error", message: "Error al obtener reporte de vacantes",
    });
  }
}

export async function exportJobVacanciesExcelController(req: Request, res: Response) {
  try {
    const { startDate, endDate, companyId, status } = req.query;

    const startDateStr = typeof startDate === "string" ? startDate : undefined;
    const endDateStr   = typeof endDate   === "string" ? endDate   : undefined;
    const statusValue  = typeof status    === "string" ? status    : undefined;

    if (startDateStr && !isValidDate(startDateStr)) {
      return res.status(400).json({
        status: "error", message: "INVALID_DATE: startDate no es una fecha válida",
      });
    }
    if (endDateStr && !isValidDate(endDateStr)) {
      return res.status(400).json({
        status: "error", message: "INVALID_DATE: endDate no es una fecha válida",
      });
    }
    if (statusValue && !VALID_JOB_STATUSES.includes(statusValue as JobStatus)) {
      return res.status(400).json({
        status: "error", message: "Estatus de vacante inválido",
      });
    }

    const buffer = await generateJobVacanciesExcel({
      startDate: startDateStr,
      endDate:   endDateStr,
      companyId: typeof companyId === "string" ? companyId : undefined,
      status:    statusValue as JobStatus | undefined,
    });

    const filename = `vacantes-${new Date().toISOString().slice(0, 10)}.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    return res.send(buffer);
  } catch (error) {
    console.error("Error al exportar reporte de vacantes:", error);
    return res.status(500).json({
      status: "error", message: "Error al exportar reporte de vacantes",
    });
  }
}

export async function exportAdminMetricsPdfController(
  req: Request,
  res: Response
) {
  try {
    const { startDate, endDate } = req.query;

    const buffer = await generateAdminMetricsPdf({
      startDate: startDate as string,
      endDate: endDate as string,
    });

    const filename = `metricas-admin-${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`;

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    return res.send(buffer);
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Error al generar reporte PDF",
    });
  }
}
