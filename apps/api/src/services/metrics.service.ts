import { prisma } from "../config/prisma";

type MetricsFilters = {
  startDate?: string;
  endDate?: string;
};

const buildDateFilter = (filters?: MetricsFilters) => {
  if (!filters?.startDate && !filters?.endDate) {
    return undefined;
  }

  return {
    createdAt: {
      ...(filters.startDate ? { gte: new Date(filters.startDate) } : {}),
      ...(filters.endDate
        ? { lte: new Date(`${filters.endDate}T23:59:59.999Z`) }
        : {}),
    },
  };
};

export const getAdminMetrics = async (filters?: MetricsFilters) => {
  const dateFilter = buildDateFilter(filters);

  const [
    totalUsers,
    totalCompanies,
    pendingCompanies,
    approvedCompanies,
    totalCandidates,
    totalJobs,
    pendingJobs,
    publishedJobs,
    rejectedJobs,
    totalApplications,
  ] = await Promise.all([
    prisma.user.count({ where: dateFilter }),
    prisma.companyProfile.count({ where: dateFilter }),
    prisma.companyProfile.count({
      where: {
        ...dateFilter,
        status: "PENDING",
      },
    }),
    prisma.companyProfile.count({
      where: {
        ...dateFilter,
        status: "APPROVED",
      },
    }),
    prisma.candidateProfile.count({ where: dateFilter }),
    prisma.jobVacancy.count({ where: dateFilter }),
    prisma.jobVacancy.count({
      where: {
        ...dateFilter,
        status: "PENDING_REVIEW",
      },
    }),
    prisma.jobVacancy.count({
      where: {
        ...dateFilter,
        status: "PUBLISHED",
      },
    }),
    prisma.jobVacancy.count({
      where: {
        ...dateFilter,
        status: "REJECTED",
      },
    }),
    prisma.jobApplication.count({ where: dateFilter }),
  ]);

  return {
    filters: {
      startDate: filters?.startDate || null,
      endDate: filters?.endDate || null,
    },
    users: {
      total: totalUsers,
    },
    companies: {
      total: totalCompanies,
      pending: pendingCompanies,
      approved: approvedCompanies,
    },
    candidates: {
      total: totalCandidates,
    },
    jobs: {
      total: totalJobs,
      pendingReview: pendingJobs,
      published: publishedJobs,
      rejected: rejectedJobs,
    },
    applications: {
      total: totalApplications,
    },
  };
};
