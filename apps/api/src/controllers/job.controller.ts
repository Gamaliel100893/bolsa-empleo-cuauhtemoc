import { Request, Response } from "express";
import {
  createJob,
  closeCompanyJob,
  reopenCompanyJob,
  createJobStatusAudit,
  getCompanyJobs,
  getJobById,
  getPublicJobs,
  getAdminJobs,
  updateCompanyJob,
  updateJobStatus,
  isValidJobStatus,
  type JobStatusValue,
} from "../services/job.service";

export async function createJobController(req: Request, res: Response) {
  try {
    const {
      companyId,
      title,
      description,
      vacanciesNumber,
      requiredAge,
      genderRequirement,
      educationLevel,
      experience,
      languages,
      salary,
      salaryType,
      benefits,
      workSchedule,
      acceptsOlderAdults,
      acceptsDisability,
      location,
      functions,
      hrContactName,
      hrContactPhone,
      recruiterName,
      interviewAddress,
      interviewSchedule,
    } = req.body;

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    if (!title || !description) {
      return res.status(400).json({
        status: "error",
        message: "title y description son obligatorios",
      });
    }

    const job = await createJob(req.user.id, {
      companyId,
      title,
      description,
      vacanciesNumber,
      requiredAge,
      genderRequirement,
      educationLevel,
      experience,
      languages,
      salary,
      salaryType,
      benefits,
      workSchedule,
      acceptsOlderAdults,
      acceptsDisability,
      location,
      functions,
      hrContactName,
      hrContactPhone,
      recruiterName,
      interviewAddress,
      interviewSchedule,
    });

    return res.status(201).json({
      status: "ok",
      data: job,
    });
  } catch (error: any) {
    if (error.message === "COMPANY_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de empresa no encontrado",
      });
    }

    if (error.message === "COMPANY_NOT_APPROVED") {
      return res.status(403).json({
        status: "error",
        message: "La empresa aún no ha sido aprobada",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al crear vacante",
    });
  }
}

export async function listPublicJobsController(_req: Request, res: Response) {
  const jobs = await getPublicJobs();

  return res.json({
    status: "ok",
    data: jobs,
  });
}

export async function listMyCompanyJobsController(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const jobs = await getCompanyJobs(req.user.id);

    return res.json({
      status: "ok",
      data: jobs,
    });
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Error al obtener vacantes de la empresa",
    });
  }
}

const validJobStatuses = ["PUBLISHED", "REJECTED"] as const;

type JobStatus = (typeof validJobStatuses)[number];

export async function listAdminJobsController(req: Request, res: Response) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const rawStatus =
      typeof req.query.status === "string" ? req.query.status : undefined;

    if (rawStatus && rawStatus !== "ALL" && !isValidJobStatus(rawStatus)) {
      return res.status(400).json({
        status: "error",
        message: "Status inválido",
      });
    }

    const status: JobStatusValue | undefined =
      rawStatus && rawStatus !== "ALL" && isValidJobStatus(rawStatus)
        ? rawStatus
        : undefined;

    const result = await getAdminJobs({ page, limit, search, status });

    return res.json({
      status: "ok",
      data: result.items,
      summary: result.summary,
      pagination: result.pagination,
    });
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Error al obtener vacantes pendientes",
    });
  }
}

export async function getAdminJobByIdController(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const job = await getJobById(id);

    if (!job) {
      return res.status(404).json({
        status: "error",
        message: "Vacante no encontrada",
      });
    }

    return res.json({
      status: "ok",
      data: job,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al obtener vacante",
    });
  }
}

export async function updateJobStatusController(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const status = req.body.status as JobStatus;

    const reviewNotes =
      typeof req.body.reviewNotes === "string"
        ? req.body.reviewNotes.trim()
        : null;



    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    if (!validJobStatuses.includes(status)) {
      return res.status(400).json({
        status: "error",
        message: "Estatus inválido",
      });
    }

    const currentJob = await getJobById(id);

    if (!currentJob) {
      return res.status(404).json({
        status: "error",
        message: "Vacante no encontrada",
      });
    }

    const job = await updateJobStatus(
      id,
      status,
      reviewNotes
    );

    if (currentJob.status !== status) {
      await createJobStatusAudit({
        jobId: id,
        userId: req.user.id,
        previousStatus: currentJob.status,
        newStatus: status,
      });
    }

    const updatedJob = await getJobById(id);

    return res.json({
      status: "ok",
      data: updatedJob || job,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al actualizar estatus de vacante",
    });
  }
}

export async function updateCompanyJobController(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const jobId = String(req.params.id);

    const job = await updateCompanyJob(req.user.id, jobId, req.body);

    return res.json({
      status: "ok",
      data: job,
    });
  } catch (error: any) {
    if (error.message === "COMPANY_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de empresa no encontrado",
      });
    }

    if (error.message === "JOB_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Vacante no encontrada",
      });
    }

    if (error.message === "JOB_NOT_EDITABLE") {
      return res.status(403).json({
        status: "error",
        message: "Esta vacante ya no puede editarse",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al actualizar vacante",
    });
  }
}
export async function closeCompanyJobController(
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

    const jobId = String(req.params.id);

    const job = await closeCompanyJob(
      req.user.id,
      jobId
    );

    return res.json({
      status: "ok",
      data: job,
    });
  } catch (error: any) {
    if (error.message === "COMPANY_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de empresa no encontrado",
      });
    }

    if (error.message === "JOB_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Vacante no encontrada",
      });
    }

    if (error.message === "JOB_NOT_PUBLISHED") {
      return res.status(400).json({
        status: "error",
        message: "Solo pueden cerrarse vacantes publicadas",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al cerrar vacante",
    });
  }
}
export async function reopenCompanyJobController(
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

    const jobId = String(req.params.id);

    const job = await reopenCompanyJob(
      req.user.id,
      jobId
    );

    return res.json({
      status: "ok",
      data: job,
    });
  } catch (error: any) {
    if (error.message === "COMPANY_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de empresa no encontrado",
      });
    }

    if (error.message === "JOB_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Vacante no encontrada",
      });
    }

    if (error.message === "JOB_NOT_CLOSED") {
      return res.status(400).json({
        status: "error",
        message: "Solo pueden reabrirse vacantes cerradas",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al reenviar vacante a revisión",
    });
  }
}