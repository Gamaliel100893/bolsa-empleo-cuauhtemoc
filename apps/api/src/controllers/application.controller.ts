import { Request, Response } from "express";
import {
  applyToJob,
  getMyApplications,
  getCompanyApplications,
  getAdminApplications,
  getAdminApplicationById,
  updateApplicationStatus,
  updateCompanyApplicationStatus,
  isValidApplicationStatus,
  type ApplicationStatusValue,
} from "../services/application.service";

export async function applyToJobController(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const jobId = String(req.params.id);
    const { message } = req.body;

    const application = await applyToJob(req.user.id, jobId, message);

    return res.status(201).json({
      status: "ok",
      data: application,
    });
  } catch (error: any) {
    if (error.message === "CANDIDATE_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de candidato no encontrado",
      });
    }

    if (error.message === "JOB_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Vacante no encontrada",
      });
    }

    if (error.message === "JOB_NOT_PUBLISHED") {
      return res.status(403).json({
        status: "error",
        message: "La vacante no está publicada",
      });
    }

    if (error.message === "ALREADY_APPLIED") {
      return res.status(409).json({
        status: "error",
        message: "Ya te postulaste a esta vacante",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al postularse a la vacante",
    });
  }
}

export async function getMyApplicationsController(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const applications = await getMyApplications(req.user.id);

    return res.json({
      status: "ok",
      data: applications,
    });
  } catch (error: any) {
    if (error.message === "CANDIDATE_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de candidato no encontrado",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al obtener postulaciones",
    });
  }
}

export async function getCompanyApplicationsController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const applications = await getCompanyApplications(req.user.id);

    return res.json({
      status: "ok",
      data: applications,
    });
  } catch (error: any) {
    if (error.message === "COMPANY_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de empresa no encontrado",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al obtener postulaciones de la empresa",
    });
  }
}

export const adminListApplications = async (req: Request, res: Response) => {
  const page  = Number(req.query.page  || 1);
  const limit = Number(req.query.limit || 10);
  const search    = typeof req.query.search === "string" ? req.query.search : undefined;
  const rawStatus = typeof req.query.status === "string" ? req.query.status : undefined;

  if (rawStatus && rawStatus !== "ALL" && !isValidApplicationStatus(rawStatus)) {
    return res.status(400).json({
      status: "error",
      message: "Status inválido",
    });
  }

  const status: ApplicationStatusValue | undefined =
    rawStatus && rawStatus !== "ALL" && isValidApplicationStatus(rawStatus)
      ? rawStatus
      : undefined;

  const result = await getAdminApplications({
    page:  Number.isNaN(page)  || page  < 1 ? 1  : page,
    limit: Number.isNaN(limit) || limit < 1 ? 10 : limit,
    search,
    status,
  });

  return res.json({
    status: "ok",
    ...result,
  });
};

export const adminGetApplicationById = async (req: Request, res: Response) => {
  const applicationId = String(req.params.id);

  const application = await getAdminApplicationById(applicationId);

  if (!application) {
    return res.status(404).json({
      status: "error",
      message: "APPLICATION_NOT_FOUND",
    });
  }

  return res.json({
    status: "ok",
    data: application,
  });
};

export const adminUpdateApplicationStatus = async (
  req: Request,
  res: Response
) => {
  const { status } = req.body;

  const allowedStatuses = [
    "SENT",
    "REVIEWED",
    "CONTACTED",
    "HIRED",
    "REJECTED",
    "CANCELLED",
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      status: "error",
      message: "INVALID_APPLICATION_STATUS",
    });
  }

  const applicationId = String(req.params.id);

  const application = await updateApplicationStatus(applicationId, status);

  return res.json({
    status: "ok",
    data: application,
  });
};

export const companyUpdateApplicationStatusController = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const applicationId = String(req.params.id);
    const { status } = req.body;

    const application = await updateCompanyApplicationStatus(
      req.user.id,
      applicationId,
      status
    );

    return res.json({
      status: "ok",
      data: application,
    });
  } catch (error: any) {
    if (error.message === "INVALID_APPLICATION_STATUS") {
      return res.status(400).json({
        status: "error",
        message: "Estatus inválido",
      });
    }

    if (error.message === "COMPANY_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de empresa no encontrado",
      });
    }

    if (error.message === "APPLICATION_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Postulación no encontrada",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al actualizar estatus de postulación",
    });
  }
};