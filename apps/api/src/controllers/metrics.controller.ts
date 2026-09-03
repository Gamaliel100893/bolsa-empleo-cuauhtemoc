import { Request, Response } from "express";
import { getAdminMetrics } from "../services/metrics.service";

export async function getAdminMetricsController(
  req: Request,
  res: Response
) {
  try {
    const { startDate, endDate } = req.query;

    const metrics = await getAdminMetrics({
      startDate: startDate as string,
      endDate: endDate as string,
    });

    return res.json({
      status: "ok",
      data: metrics,
    });
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Error al obtener métricas administrativas",
    });
  }
}
