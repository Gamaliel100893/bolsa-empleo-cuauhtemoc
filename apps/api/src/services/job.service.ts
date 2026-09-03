import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";

export const createJob = async (
  userId: string,
  data: {
    companyId?: string;
    title: string;
    description: string;
    vacanciesNumber?: number;
    requiredAge?: string;
    genderRequirement?: string;
    educationLevel?: string;
    experience?: string;
    languages?: string;
    salary?: number;
    salaryType?: string;
    benefits?: string;
    workSchedule?: string;
    acceptsOlderAdults?: boolean;
    acceptsDisability?: boolean;
    location?: string;
    functions?: string;
    hrContactName?: string;
    hrContactPhone?: string;
    recruiterName?: string;
    interviewAddress?: string;
    interviewSchedule?: string;
  }
) => {
  let companyId: string | undefined;

  if (data.companyId) {
    const company = await prisma.companyProfile.findUnique({
      where: {
        id: data.companyId,
      },
    });

    if (!company) {
      throw new Error("COMPANY_NOT_FOUND");
    }

    if (company.status !== "APPROVED") {
      throw new Error("COMPANY_NOT_APPROVED");
    }

    companyId = company.id;
  } else {
    const company = await prisma.companyProfile.findUnique({
      where: {
        userId,
      },
    });

    if (!company) {
      throw new Error("COMPANY_PROFILE_NOT_FOUND");
    }

    if (company.status !== "APPROVED") {
      throw new Error("COMPANY_NOT_APPROVED");
    }

    companyId = company.id;
  }

  return prisma.jobVacancy.create({
    data: {
      companyId,
      title: data.title,
      description: data.description,
      vacanciesNumber: data.vacanciesNumber || 1,
      requiredAge: data.requiredAge,
      genderRequirement: data.genderRequirement,
      educationLevel: data.educationLevel,
      experience: data.experience,
      languages: data.languages,
      salary: data.salary,
      salaryType: data.salaryType,
      benefits: data.benefits,
      workSchedule: data.workSchedule,
      acceptsOlderAdults: data.acceptsOlderAdults || false,
      acceptsDisability: data.acceptsDisability || false,
      location: data.location,
      functions: data.functions,
      hrContactName: data.hrContactName,
      hrContactPhone: data.hrContactPhone,
      recruiterName: data.recruiterName,
      interviewAddress: data.interviewAddress,
      interviewSchedule: data.interviewSchedule,
      status: "PENDING_REVIEW",
    },
  });
};

export const getPublicJobs = async () => {
  return prisma.jobVacancy.findMany({
    where: {
      status: "PUBLISHED",
      company: {
        status: "APPROVED",
      },
    },
    include: {
      company: {
        select: {
          id: true,
          businessName: true,
          commercialName: true,
          businessSector: true,
          municipality: true,
          state: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const getCompanyJobs = async (userId: string) => {
  const company = await prisma.companyProfile.findUnique({
    where: { userId },
  });

  if (!company) {
    throw new Error("COMPANY_PROFILE_NOT_FOUND");
  }

  return prisma.jobVacancy.findMany({
    where: {
      companyId: company.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};


const VALID_JOB_STATUSES = [
  "DRAFT",
  "PENDING_REVIEW",
  "PUBLISHED",
  "CLOSED",
  "REJECTED",
] as const;

export type JobStatusValue = (typeof VALID_JOB_STATUSES)[number];

export const isValidJobStatus = (s: string): s is JobStatusValue =>
  (VALID_JOB_STATUSES as readonly string[]).includes(s);

export const getAdminJobs = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: JobStatusValue;
}) => {
  const page = params?.page && params.page > 0 ? params.page : 1;
  const limit = params?.limit && params.limit > 0 ? params.limit : 10;
  const skip = (page - 1) * limit;

  const and: Prisma.JobVacancyWhereInput[] = [];

  if (params?.status) {
    and.push({ status: params.status });
  }

  if (params?.search?.trim()) {
    const searchTerm = params.search.trim();
    and.push({
      OR: [
        { title: { contains: searchTerm, mode: "insensitive" } },
        { location: { contains: searchTerm, mode: "insensitive" } },
        { company: { businessName: { contains: searchTerm, mode: "insensitive" } } },
        { company: { commercialName: { contains: searchTerm, mode: "insensitive" } } },
        { company: { businessSector: { contains: searchTerm, mode: "insensitive" } } },
      ],
    });
  }

  const filteredWhere: Prisma.JobVacancyWhereInput =
    and.length > 0 ? { AND: and } : {};

  const [
    items,
    filteredTotal,
    globalTotal,
    published,
    pending,
    rejected,
    closed,
  ] = await Promise.all([
    prisma.jobVacancy.findMany({
      where: filteredWhere,
      skip,
      take: limit,
      include: {
        company: {
          select: {
            id: true,
            businessName: true,
            commercialName: true,
            businessSector: true,
            municipality: true,
            state: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.jobVacancy.count({ where: filteredWhere }),
    prisma.jobVacancy.count(),
    prisma.jobVacancy.count({ where: { status: "PUBLISHED" } }),
    prisma.jobVacancy.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.jobVacancy.count({ where: { status: "REJECTED" } }),
    prisma.jobVacancy.count({ where: { status: "CLOSED" } }),
  ]);

  return {
    items,
    summary: {
      total: globalTotal,
      published,
      pending,
      rejected,
      closed,
    },
    pagination: {
      page,
      limit,
      total: filteredTotal,
      totalPages: Math.ceil(filteredTotal / limit),
    },
  };
};

export const updateJobStatus = async (
  jobId: string,
  status: "PUBLISHED" | "REJECTED",
  reviewNotes?: string | null
) => {
  return prisma.jobVacancy.update({
    where: {
      id: jobId,
    },
    data: {
      status,

      reviewNotes:
        status === "REJECTED"
          ? reviewNotes || null
          : null,

      publishedAt:
        status === "PUBLISHED"
          ? new Date()
          : null,
    },
  });
};


export const getJobById = async (jobId: string) => {
  return prisma.jobVacancy.findUnique({
    where: {
      id: jobId,
    },
    include: {
      company: {
        select: {
          id: true,
          businessName: true,
          commercialName: true,
          businessSector: true,
          municipality: true,
          state: true,
          status: true,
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

export const createJobStatusAudit = async (data: {
  jobId: string;
  userId?: string | null;
  previousStatus: "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "CLOSED" | "REJECTED";
  newStatus: "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "CLOSED" | "REJECTED";
}) => {
  return prisma.jobStatusAudit.create({
    data: {
      jobId: data.jobId,
      userId: data.userId,
      previousStatus: data.previousStatus,
      newStatus: data.newStatus,
    },
  });
};
export const updateCompanyJob = async (
  userId: string,
  jobId: string,
  data: {
    title?: string;
    description?: string;
    vacanciesNumber?: number;
    requiredAge?: string;
    genderRequirement?: string;
    educationLevel?: string;
    experience?: string;
    languages?: string;
    salary?: number;
    salaryType?: string;
    benefits?: string;
    workSchedule?: string;
    acceptsOlderAdults?: boolean;
    acceptsDisability?: boolean;
    location?: string;
    functions?: string;
    hrContactName?: string;
    hrContactPhone?: string;
    recruiterName?: string;
    interviewAddress?: string;
    interviewSchedule?: string;
  }
) => {
  const company = await prisma.companyProfile.findUnique({
    where: { userId },
  });

  if (!company) {
    throw new Error("COMPANY_PROFILE_NOT_FOUND");
  }

  const job = await prisma.jobVacancy.findFirst({
    where: {
      id: jobId,
      companyId: company.id,
    },
  });

  if (!job) {
    throw new Error("JOB_NOT_FOUND");
  }

  if (job.status === "PUBLISHED" || job.status === "CLOSED") {
    throw new Error("JOB_NOT_EDITABLE");
  }

  return prisma.jobVacancy.update({
    where: {
      id: jobId,
    },
    data: {
      ...data,
      status: "PENDING_REVIEW",
      publishedAt: null,
    },
  });
};

export const closeCompanyJob = async (
  userId: string,
  jobId: string
) => {
  const company = await prisma.companyProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!company) {
    throw new Error("COMPANY_PROFILE_NOT_FOUND");
  }

  const job = await prisma.jobVacancy.findFirst({
    where: {
      id: jobId,
      companyId: company.id,
    },
  });

  if (!job) {
    throw new Error("JOB_NOT_FOUND");
  }

  if (job.status !== "PUBLISHED") {
    throw new Error("JOB_NOT_PUBLISHED");
  }

  const updatedJob = await prisma.jobVacancy.update({
    where: {
      id: jobId,
    },
    data: {
      status: "CLOSED",
    },
  });

  await createJobStatusAudit({
    jobId: job.id,
    userId,
    previousStatus: job.status,
    newStatus: "CLOSED",
  });

  return updatedJob;
};

export const reopenCompanyJob = async (
  userId: string,
  jobId: string
) => {
  const company = await prisma.companyProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!company) {
    throw new Error("COMPANY_PROFILE_NOT_FOUND");
  }

  const job = await prisma.jobVacancy.findFirst({
    where: {
      id: jobId,
      companyId: company.id,
    },
  });

  if (!job) {
    throw new Error("JOB_NOT_FOUND");
  }

  if (job.status !== "CLOSED") {
    throw new Error("JOB_NOT_CLOSED");
  }

  const updatedJob = await prisma.jobVacancy.update({
    where: {
      id: jobId,
    },
    data: {
      status: "PENDING_REVIEW",
      publishedAt: null,
    },
  });

  await createJobStatusAudit({
    jobId: job.id,
    userId,
    previousStatus: job.status,
    newStatus: "PENDING_REVIEW",
  });

  return updatedJob;
};