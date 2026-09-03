import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";

export const applyToJob = async (
  userId: string,
  jobId: string,
  message?: string
) => {
  const candidate = await prisma.candidateProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!candidate) {
    throw new Error("CANDIDATE_PROFILE_NOT_FOUND");
  }

  const job = await prisma.jobVacancy.findUnique({
    where: {
      id: jobId,
    },
  });

  if (!job) {
    throw new Error("JOB_NOT_FOUND");
  }

  if (job.status !== "PUBLISHED") {
    throw new Error("JOB_NOT_PUBLISHED");
  }

  const existingApplication = await prisma.jobApplication.findUnique({
    where: {
      candidateId_jobId: {
        candidateId: candidate.id,
        jobId,
      },
    },
  });

  if (existingApplication) {
    throw new Error("ALREADY_APPLIED");
  }

  return prisma.jobApplication.create({
    data: {
      candidateId: candidate.id,
      jobId,
      message,
    },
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
  });
};

export const getMyApplications = async (userId: string) => {
  const candidate = await prisma.candidateProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!candidate) {
    throw new Error("CANDIDATE_PROFILE_NOT_FOUND");
  }

  return prisma.jobApplication.findMany({
    where: {
      candidateId: candidate.id,
    },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          location: true,
          salary: true,
          salaryType: true,
          createdAt: true,
          company: {
            select: {
              id: true,
              businessName: true,
              commercialName: true,
              municipality: true,
              state: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const getCompanyApplications = async (userId: string) => {
  const company = await prisma.companyProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!company) {
    throw new Error("COMPANY_PROFILE_NOT_FOUND");
  }

  return prisma.jobApplication.findMany({
    where: {
      job: {
        companyId: company.id,
      },
    },
    include: {
      candidate: {
        select: {
          id: true,
          firstName: true,
          paternalSurname: true,
          maternalSurname: true,
          phone: true,
          mobilePhone: true,
          educationLevel: true,
          workExperience: true,
          desiredPosition: true,
          skills: true,
          municipality: true,
          state: true,
          user: {
            select: {
              email: true,
            },
          },
	 documents: true,
        },
      },
      job: {
        select: {
          id: true,
          title: true,
          status: true,
          location: true,
          salary: true,
          salaryType: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const VALID_APPLICATION_STATUSES = [
  "SENT",
  "REVIEWED",
  "CONTACTED",
  "HIRED",
  "REJECTED",
  "CANCELLED",
] as const;

export type ApplicationStatusValue = (typeof VALID_APPLICATION_STATUSES)[number];

export const isValidApplicationStatus = (s: string): s is ApplicationStatusValue =>
  (VALID_APPLICATION_STATUSES as readonly string[]).includes(s);

export const getAdminApplications = async ({
  page = 1,
  limit = 10,
  search,
  status,
}: {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApplicationStatusValue;
}) => {
  const skip = (page - 1) * limit;

  const and: Prisma.JobApplicationWhereInput[] = [];

  if (status) {
    and.push({ status });
  }

  if (search?.trim()) {
    const s = search.trim();
    and.push({
      OR: [
        { candidate: { firstName:       { contains: s, mode: "insensitive" } } },
        { candidate: { paternalSurname: { contains: s, mode: "insensitive" } } },
        { candidate: { maternalSurname: { contains: s, mode: "insensitive" } } },
        { candidate: { user:   { email: { contains: s, mode: "insensitive" } } } },
        { candidate: { mobilePhone:     { contains: s, mode: "insensitive" } } },
        { candidate: { phone:           { contains: s, mode: "insensitive" } } },
        { job: { title:                 { contains: s, mode: "insensitive" } } },
        { job: { company: { businessName:   { contains: s, mode: "insensitive" } } } },
        { job: { company: { commercialName: { contains: s, mode: "insensitive" } } } },
      ],
    });
  }

  const filteredWhere: Prisma.JobApplicationWhereInput =
    and.length > 0 ? { AND: and } : {};

  const [
    applications,
    filteredTotal,
    globalTotal,
    sent,
    reviewed,
    contacted,
    hired,
    rejected,
    cancelled,
  ] = await Promise.all([
    prisma.jobApplication.findMany({
      where: filteredWhere,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        candidate: {
          include: {
            user: {
              select: {
                id:       true,
                email:    true,
                role:     true,
                isActive: true,
              },
            },
          },
        },
        job: {
          include: {
            company: true,
          },
        },
      },
    }),
    prisma.jobApplication.count({ where: filteredWhere }),
    prisma.jobApplication.count(),
    prisma.jobApplication.count({ where: { status: "SENT" } }),
    prisma.jobApplication.count({ where: { status: "REVIEWED" } }),
    prisma.jobApplication.count({ where: { status: "CONTACTED" } }),
    prisma.jobApplication.count({ where: { status: "HIRED" } }),
    prisma.jobApplication.count({ where: { status: "REJECTED" } }),
    prisma.jobApplication.count({ where: { status: "CANCELLED" } }),
  ]);

  return {
    data: applications,
    summary: {
      total:     globalTotal,
      sent,
      reviewed,
      contacted,
      hired,
      rejected,
      cancelled,
    },
    pagination: {
      page,
      limit,
      total:      filteredTotal,
      totalPages: Math.ceil(filteredTotal / limit),
    },
  };
};

export const getAdminApplicationById = async (applicationId: string) => {
  return prisma.jobApplication.findUnique({
    where: {
      id: applicationId,
    },
    include: {
      candidate: {
        include: {
          user: true,
          documents: true,
        },
      },
      job: {
        include: {
          company: true,
        },
      },
    },
  });
};

export const updateApplicationStatus = async (
  applicationId: string,
  status: string
) => {
  return prisma.jobApplication.update({
    where: {
      id: applicationId,
    },
    data: {
      status: status as never,
    },
  });
};
export const updateCompanyApplicationStatus = async (
  userId: string,
  applicationId: string,
  status: string
) => {
  const allowedStatuses = ["REVIEWED", "CONTACTED", "HIRED", "REJECTED"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("INVALID_APPLICATION_STATUS");
  }

  const company = await prisma.companyProfile.findUnique({
    where: {
      userId,
    },
  });

  if (!company) {
    throw new Error("COMPANY_PROFILE_NOT_FOUND");
  }

  const application = await prisma.jobApplication.findFirst({
    where: {
      id: applicationId,
      job: {
        companyId: company.id,
      },
    },
  });

  if (!application) {
    throw new Error("APPLICATION_NOT_FOUND");
  }

  return prisma.jobApplication.update({
    where: {
      id: applicationId,
    },
    data: {
      status: status as never,
    },
    include: {
      candidate: {
        select: {
          id: true,
          firstName: true,
          paternalSurname: true,
          maternalSurname: true,
          phone: true,
          mobilePhone: true,
          educationLevel: true,
          workExperience: true,
          desiredPosition: true,
          skills: true,
          municipality: true,
          state: true,
          user: {
            select: {
              email: true,
            },
          },
        },
      },
      job: {
        select: {
          id: true,
          title: true,
          status: true,
          location: true,
          salary: true,
          salaryType: true,
        },
      },
    },
  });
};
