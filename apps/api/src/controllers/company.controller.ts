import { Request, Response } from "express";
import {
  createCompanyDocumentAudit,
  createCompanyStatusAudit,
  deleteCompanyDocumentById,
  getCompanies,
  getCompanyById,
  getCompanyDocumentById,
  getCompanyDocumentByType,
  getCompanyByUserId,
  replaceCompanyDocument,
  updateCompanyStatus,
  resubmitMyCompany,
  updateMyCompany,
} from "../services/company.service";

const validStatuses = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"] as const;

const validDocumentTypes = [
  "CV",
  "FISCAL_CERTIFICATE",
  "COMPANY_PRESENTATION_LETTER",
  "OTHER",
] as const;

type CompanyStatus = (typeof validStatuses)[number];
type CompanyDocumentType = (typeof validDocumentTypes)[number];

export async function listCompaniesController(_req: Request, res: Response) {
  const companies = await getCompanies();

  return res.json({
    status: "ok",
    data: companies,
  });
}

export async function getCompanyByIdController(
  req: Request,
  res: Response
) {
  try {
    const id = String(req.params.id);

    const company = await getCompanyById(id);

    if (!company) {
      return res.status(404).json({
        status: "error",
        message: "Empresa no encontrada",
      });
    }

    return res.json({
      status: "ok",
      data: company,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al obtener empresa",
    });
  }
}
export async function getMyCompanyController(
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

    const company = await getCompanyByUserId(req.user.id);

    if (!company) {
      return res.status(404).json({
        status: "error",
        message: "Empresa no encontrada",
      });
    }

    return res.json({
      status: "ok",
      data: company,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al obtener empresa",
    });
  }
}

export async function updateCompanyStatusController(
  req: Request,
  res: Response
) {
  try {
    const id = String(req.params.id);
    const status = req.body.status as CompanyStatus;
    const reviewNotes =
    typeof req.body.reviewNotes === "string" ? req.body.reviewNotes.trim() : null;

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        status: "error",
        message: "Estatus inválido",
      });
    }

    const currentCompany = await getCompanyById(id);

    if (!currentCompany) {
      return res.status(404).json({
        status: "error",
        message: "Empresa no encontrada",
      });
    }

    const company = await updateCompanyStatus(id, status, reviewNotes);

    if (currentCompany.status !== status) {
      await createCompanyStatusAudit({
        companyId: id,
        userId: req.user.id,
        previousStatus: currentCompany.status,
        newStatus: status,
      });
    }

    return res.json({
      status: "ok",
      data: company,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al actualizar estatus de empresa",
    });
  }
}

export async function uploadCompanyDocumentController(
  req: Request,
  res: Response
) {
  try {
    const companyId = String(req.params.id);
    const type = req.body.type as CompanyDocumentType;

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    if (!validDocumentTypes.includes(type)) {
      return res.status(400).json({
        status: "error",
        message: "Tipo de documento inválido",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        status: "error",
        message: "Archivo PDF requerido",
      });
    }

    const existingDocument = await getCompanyDocumentByType(companyId, type);

    const replacedDocument = await replaceCompanyDocument(companyId, {
      type,
      fileName: req.file.originalname,
      filePath: `/uploads/companies/${req.file.filename}`,
      mimeType: req.file.mimetype,
    });

    await createCompanyDocumentAudit({
      companyId,
      documentId: replacedDocument.id,
      userId: req.user.id,
      action: existingDocument ? "REPLACE" : "UPLOAD",
      documentType: type,
      fileName: req.file.originalname,
    });

    const company = await getCompanyById(companyId);

    return res.status(201).json({
      status: "ok",
      data: company,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al subir documento de empresa",
    });
  }
}

export async function deleteCompanyDocumentController(
  req: Request,
  res: Response
) {
  try {
    const companyId = String(req.params.id);
    const documentId = String(req.params.documentId);

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const document = await getCompanyDocumentById(documentId);

    if (!document || document.companyId !== companyId) {
      return res.status(404).json({
        status: "error",
        message: "Documento no encontrado",
      });
    }

    await deleteCompanyDocumentById(documentId);

    await createCompanyDocumentAudit({
      companyId,
      documentId: document.id,
      userId: req.user.id,
      action: "DELETE",
      documentType: document.type,
      fileName: document.fileName,
    });

    const company = await getCompanyById(companyId);

    return res.json({
      status: "ok",
      data: company,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al eliminar documento de empresa",
    });
  }
}

export async function resubmitMyCompanyController(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const company = await resubmitMyCompany(req.user.id);

    return res.json({
      status: "ok",
      data: company,
    });
  } catch (error: any) {
    if (error.message === "COMPANY_PROFILE_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Perfil de empresa no encontrado",
      });
    }

    if (error.message === "COMPANY_NOT_REJECTED") {
      return res.status(400).json({
        status: "error",
        message: "La empresa no está rechazada",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al reenviar empresa a revisión",
    });
  }
}

export async function uploadMyCompanyDocumentController(
  req: Request,
  res: Response
) {
  try {
    const type = req.body.type as CompanyDocumentType;

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    if (!validDocumentTypes.includes(type)) {
      return res.status(400).json({
        status: "error",
        message: "Tipo de documento inválido",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        status: "error",
        message: "Archivo PDF requerido",
      });
    }

    const myCompany = await getCompanyByUserId(req.user.id);

    if (!myCompany) {
      return res.status(404).json({
        status: "error",
        message: "Empresa no encontrada",
      });
    }

    const existingDocument = await getCompanyDocumentByType(myCompany.id, type);

    const replacedDocument = await replaceCompanyDocument(myCompany.id, {
      type,
      fileName: req.file.originalname,
      filePath: `/uploads/companies/${req.file.filename}`,
      mimeType: req.file.mimetype,
    });

    await createCompanyDocumentAudit({
      companyId: myCompany.id,
      documentId: replacedDocument.id,
      userId: req.user.id,
      action: existingDocument ? "REPLACE" : "UPLOAD",
      documentType: type,
      fileName: req.file.originalname,
    });

    const company = await getCompanyById(myCompany.id);

    return res.status(201).json({
      status: "ok",
      data: company,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al subir documento de empresa",
    });
  }
}

export async function deleteMyCompanyDocumentController(
  req: Request,
  res: Response
) {
  try {
    const documentId = String(req.params.documentId);

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const myCompany = await getCompanyByUserId(req.user.id);

    if (!myCompany) {
      return res.status(404).json({
        status: "error",
        message: "Empresa no encontrada",
      });
    }

    const document = await getCompanyDocumentById(documentId);

    if (!document || document.companyId !== myCompany.id) {
      return res.status(404).json({
        status: "error",
        message: "Documento no encontrado",
      });
    }

    await deleteCompanyDocumentById(documentId);

    await createCompanyDocumentAudit({
      companyId: myCompany.id,
      documentId: document.id,
      userId: req.user.id,
      action: "DELETE",
      documentType: document.type,
      fileName: document.fileName,
    });

    const company = await getCompanyById(myCompany.id);

    return res.json({
      status: "ok",
      data: company,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Error al eliminar documento de empresa",
    });
  }
}

export async function updateMyCompanyController(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const company = await updateMyCompany(req.user.id, req.body);

    return res.json({
      status: "ok",
      data: company,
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
      message: "Error al actualizar perfil de empresa",
    });
  }
}
