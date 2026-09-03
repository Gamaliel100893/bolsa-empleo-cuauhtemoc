import { Request, Response } from "express";
import {
  getAdminCandidateById,
  getAdminCandidates,
  getCandidateByUserId,
  getCandidateDocumentByType,
  replaceCandidateDocument,
  updateMyCandidate,
} from "../services/candidate.service";

export async function listAdminCandidatesController(
  req: Request,
  res: Response
) {
  try {
    const page   = Number(req.query.page  || 1);
    const limit  = Number(req.query.limit || 10);
    const search = typeof req.query.search === "string" ? req.query.search : undefined;

    const result = await getAdminCandidates({
      page,
      limit,
      search,
    });

    return res.json({
      status: "ok",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al obtener candidatos",
    });
  }
}

export async function getAdminCandidateByIdController(
  req: Request,
  res: Response
) {
  try {
    const id = String(req.params.id);

    const candidate = await getAdminCandidateById(id);

    if (!candidate) {
      return res.status(404).json({
        status: "error",
        message: "Candidato no encontrado",
      });
    }

    return res.json({
      status: "ok",
      data: candidate,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al obtener candidato",
    });
  }
}

export async function getMyCandidateController(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const candidate = await getCandidateByUserId(req.user.id);

    if (!candidate) {
      return res.status(404).json({
        status: "error",
        message: "Candidato no encontrado",
      });
    }

    return res.json({
      status: "ok",
      data: candidate,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al obtener candidato",
    });
  }
}

export async function updateMyCandidateController(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const payload = {
      firstName:
        typeof req.body.firstName === "string" ? req.body.firstName.trim() : undefined,
      paternalSurname:
        typeof req.body.paternalSurname === "string"
          ? req.body.paternalSurname.trim()
          : undefined,
      maternalSurname:
        typeof req.body.maternalSurname === "string"
          ? req.body.maternalSurname.trim() || null
          : undefined,
      birthDate:
        typeof req.body.birthDate === "string" && req.body.birthDate
          ? new Date(req.body.birthDate)
          : undefined,
      gender:
        typeof req.body.gender === "string" ? req.body.gender.trim() || null : undefined,
      phone:
        typeof req.body.phone === "string" ? req.body.phone.trim() || null : undefined,
      mobilePhone:
        typeof req.body.mobilePhone === "string"
          ? req.body.mobilePhone.trim() || null
          : undefined,
      rfc:
        typeof req.body.rfc === "string" ? req.body.rfc.trim().toUpperCase() || null : undefined,
      curp:
        typeof req.body.curp === "string"
          ? req.body.curp.trim().toUpperCase() || null
          : undefined,
      educationLevel:
        typeof req.body.educationLevel === "string"
          ? req.body.educationLevel.trim() || null
          : undefined,
      workExperience:
        typeof req.body.workExperience === "string"
          ? req.body.workExperience.trim() || null
          : undefined,
      desiredPosition:
        typeof req.body.desiredPosition === "string"
          ? req.body.desiredPosition.trim() || null
          : undefined,
      expectedSalary:
        req.body.expectedSalary === "" || req.body.expectedSalary === null
          ? null
          : req.body.expectedSalary !== undefined
            ? Number(req.body.expectedSalary)
            : undefined,
      availability:
        typeof req.body.availability === "string"
          ? req.body.availability.trim() || null
          : undefined,
      skills:
        typeof req.body.skills === "string" ? req.body.skills.trim() || null : undefined,
      street:
        typeof req.body.street === "string" ? req.body.street.trim() || null : undefined,
      postalCode:
        typeof req.body.postalCode === "string"
          ? req.body.postalCode.trim() || null
          : undefined,
      colony:
        typeof req.body.colony === "string" ? req.body.colony.trim() || null : undefined,
      municipality:
        typeof req.body.municipality === "string"
          ? req.body.municipality.trim() || null
          : undefined,
      state:
        typeof req.body.state === "string" ? req.body.state.trim() || null : undefined,
    };

    const candidate = await updateMyCandidate(req.user.id, payload);

    return res.json({
      status: "ok",
      data: candidate,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al actualizar candidato",
    });
  }
}

export async function uploadMyCandidateCvController(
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

    if (!req.file) {
      return res.status(400).json({
        status: "error",
        message: "Archivo PDF requerido",
      });
    }

    const candidate = await getCandidateByUserId(req.user.id);

    if (!candidate) {
      return res.status(404).json({
        status: "error",
        message: "Candidato no encontrado",
      });
    }

    await getCandidateDocumentByType(candidate.id, "CV");

    await replaceCandidateDocument(candidate.id, {
      type: "CV",
      fileName: req.file.originalname,
      filePath: `/uploads/candidates/${req.file.filename}`,
      mimeType: req.file.mimetype,
    });

    const updatedCandidate = await getCandidateByUserId(req.user.id);

    return res.status(201).json({
      status: "ok",
      data: updatedCandidate,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al subir CV",
    });
  }
}