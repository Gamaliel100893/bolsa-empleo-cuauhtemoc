import { prisma } from "../config/prisma";

export const getCompanies = async () => {
  return prisma.companyProfile.findMany({
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      },
      documents: {
        orderBy: {
          createdAt: "desc",
        },
      },
      documentAudits: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      statusAudits: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const updateCompanyStatus = async (
  id: string,
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED",
  reviewNotes?: string | null
) => {
  return prisma.companyProfile.update({
    where: { id },
    data: {
      status,
      reviewNotes:
        status === "REJECTED" || status === "SUSPENDED"
          ? reviewNotes || null
          : null,
    },
  });
};

export const getCompanyDocumentByType = async (
  companyId: string,
  type: "CV" | "FISCAL_CERTIFICATE" | "COMPANY_PRESENTATION_LETTER" | "OTHER"
) => {
  return prisma.companyDocument.findFirst({
    where: {
      companyId,
      type,
    },
  });
};

export const addCompanyDocument = async (
  companyId: string,
  document: {
    type: "CV" | "FISCAL_CERTIFICATE" | "COMPANY_PRESENTATION_LETTER" | "OTHER";
    fileName: string;
    filePath: string;
    mimeType?: string;
  }
) => {
  return prisma.companyDocument.create({
    data: {
      companyId,
      type: document.type,
      fileName: document.fileName,
      filePath: document.filePath,
      mimeType: document.mimeType,
    },
  });
};

export const replaceCompanyDocument = async (
  companyId: string,
  document: {
    type: "CV" | "FISCAL_CERTIFICATE" | "COMPANY_PRESENTATION_LETTER" | "OTHER";
    fileName: string;
    filePath: string;
    mimeType?: string;
  }
) => {
  await prisma.companyDocument.deleteMany({
    where: {
      companyId,
      type: document.type,
    },
  });

  return prisma.companyDocument.create({
    data: {
      companyId,
      type: document.type,
      fileName: document.fileName,
      filePath: document.filePath,
      mimeType: document.mimeType,
    },
  });
};

export const getCompanyById = async (id: string) => {
  return prisma.companyProfile.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      },
      documents: {
        orderBy: {
          createdAt: "desc",
        },
      },
      documentAudits: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      statusAudits: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
};

export const getCompanyByUserId = async (userId: string) => {
  return prisma.companyProfile.findFirst({
    where: {
      userId,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      },
      documents: {
        orderBy: {
          createdAt: "desc",
        },
      },
      documentAudits: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      statusAudits: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
};

export const createCompanyDocumentAudit = async (audit: {
  companyId: string;
  documentId?: string | null;
  userId?: string | null;
  action: "UPLOAD" | "REPLACE" | "DELETE";
  documentType: "CV" | "FISCAL_CERTIFICATE" | "COMPANY_PRESENTATION_LETTER" | "OTHER";
  fileName: string;
}) => {
  return prisma.companyDocumentAudit.create({
    data: {
      companyId: audit.companyId,
      documentId: audit.documentId,
      userId: audit.userId,
      action: audit.action,
      documentType: audit.documentType,
      fileName: audit.fileName,
    },
  });
};

export const getCompanyDocumentById = async (documentId: string) => {
  return prisma.companyDocument.findUnique({
    where: {
      id: documentId,
    },
  });
};

export const deleteCompanyDocumentById = async (documentId: string) => {
  return prisma.companyDocument.delete({
    where: {
      id: documentId,
    },
  });
};

export const createCompanyStatusAudit = async (audit: {
  companyId: string;
  userId?: string | null;
  previousStatus: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  newStatus: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
}) => {
  return prisma.companyStatusAudit.create({
    data: {
      companyId: audit.companyId,
      userId: audit.userId,
      previousStatus: audit.previousStatus,
      newStatus: audit.newStatus,
    },
  });
};

export const resubmitMyCompany = async (userId: string) => {
  const company = await prisma.companyProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!company) {
    throw new Error("COMPANY_PROFILE_NOT_FOUND");
  }

  if (company.status !== "REJECTED") {
    throw new Error("COMPANY_NOT_REJECTED");
  }

  return prisma.companyProfile.update({
    where: {
      id: company.id,
    },
    data: {
      status: "PENDING",
      reviewNotes: null,
    },
  });
};

export const updateMyCompany = async (
  userId: string,
  data: {
    businessName?: string;
    commercialName?: string;
    rfc?: string;
    businessSector?: string;
    phone?: string;
    email?: string;
    interviewHours?: string;
    recruiterName?: string;
    street?: string;
    postalCode?: string;
    colony?: string;
    municipality?: string;
    state?: string;
  }
) => {
  const company = await prisma.companyProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!company) {
    throw new Error("COMPANY_PROFILE_NOT_FOUND");
  }

  return prisma.companyProfile.update({
    where: {
      id: company.id,
    },
    data,
  });
};
