import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";

export const getAdminCandidates = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  const page  = params?.page  && params.page  > 0 ? params.page  : 1;
  const limit = params?.limit && params.limit > 0 ? params.limit : 10;
  const skip  = (page - 1) * limit;

  const and: Prisma.CandidateProfileWhereInput[] = [];

  if (params?.search?.trim()) {
    const s = params.search.trim();
    and.push({
      OR: [
        { firstName:       { contains: s, mode: "insensitive" } },
        { paternalSurname: { contains: s, mode: "insensitive" } },
        { maternalSurname: { contains: s, mode: "insensitive" } },
        { user:   { email: { contains: s, mode: "insensitive" } } },
        { mobilePhone:     { contains: s, mode: "insensitive" } },
        { phone:           { contains: s, mode: "insensitive" } },
        { educationLevel:  { contains: s, mode: "insensitive" } },
        { desiredPosition: { contains: s, mode: "insensitive" } },
      ],
    });
  }

  const filteredWhere: Prisma.CandidateProfileWhereInput =
    and.length > 0 ? { AND: and } : {};

  const [items, filteredTotal] = await Promise.all([
    prisma.candidateProfile.findMany({
      where: filteredWhere,
      skip,
      take: limit,
      include: {
        user: {
          select: {
            id:       true,
            email:    true,
            role:     true,
            isActive: true,
          },
        },
        documents:    true,
        applications: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.candidateProfile.count({ where: filteredWhere }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total:      filteredTotal,
      totalPages: Math.ceil(filteredTotal / limit),
    },
  };
};

export const getAdminCandidateById = async (candidateId: string) => {
  return prisma.candidateProfile.findUnique({
    where: {
      id: candidateId,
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
      documents: true,
      applications: {
        include: {
          job: {
            select: {
              id: true,
              title: true,
              status: true,
              company: {
                select: {
                  id: true,
                  businessName: true,
                  commercialName: true,
                },
              },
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

export const getCandidateByUserId = async (userId: string) => {
  return prisma.candidateProfile.findUnique({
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
      applications: {
        include: {
          job: {
            select: {
              id: true,
              title: true,
              status: true,
              company: {
                select: {
                  id: true,
                  businessName: true,
                  commercialName: true,
                },
              },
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

export const updateMyCandidate = async (
  userId: string,
  data: {
    firstName?: string;
    paternalSurname?: string;
    maternalSurname?: string | null;
    birthDate?: Date | null;
    gender?: string | null;
    phone?: string | null;
    mobilePhone?: string | null;
    rfc?: string | null;
    curp?: string | null;
    educationLevel?: string | null;
    workExperience?: string | null;
    desiredPosition?: string | null;
    expectedSalary?: number | null;
    availability?: string | null;
    skills?: string | null;
    street?: string | null;
    postalCode?: string | null;
    colony?: string | null;
    municipality?: string | null;
    state?: string | null;
  }
) => {
  const candidate = await prisma.candidateProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!candidate) {
    throw new Error("CANDIDATE_PROFILE_NOT_FOUND");
  }

  return prisma.candidateProfile.update({
    where: {
      id: candidate.id,
    },
    data,
  });
};

export const getCandidateDocumentByType = async (
  candidateId: string,
  type: "CV" | "FISCAL_CERTIFICATE" | "COMPANY_PRESENTATION_LETTER" | "OTHER"
) => {
  return prisma.candidateDocument.findFirst({
    where: {
      candidateId,
      type,
    },
  });
};

export const replaceCandidateDocument = async (
  candidateId: string,
  document: {
    type: "CV" | "FISCAL_CERTIFICATE" | "COMPANY_PRESENTATION_LETTER" | "OTHER";
    fileName: string;
    filePath: string;
    mimeType?: string;
  }
) => {
  await prisma.candidateDocument.deleteMany({
    where: {
      candidateId,
      type: document.type,
    },
  });

  return prisma.candidateDocument.create({
    data: {
      candidateId,
      type: document.type,
      fileName: document.fileName,
      filePath: document.filePath,
      mimeType: document.mimeType,
    },
  });
};
