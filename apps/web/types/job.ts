export type JobStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "PUBLISHED"
  | "CLOSED"
  | "REJECTED";

export type JobCompany = {
  id: string;
  businessName: string;
  commercialName?: string | null;
  businessSector?: string | null;
  municipality?: string | null;
  state?: string | null;
  status: string;
};

export type JobStatusAudit = {
  id: string;
  jobId: string;
  userId?: string | null;
  previousStatus: JobStatus;
  newStatus: JobStatus;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    role: string;
  } | null;
};

export type JobVacancy = {
  id: string;
  companyId: string;
  title: string;
  description: string;
  vacanciesNumber: number;
  requiredAge?: string | null;
  genderRequirement?: string | null;
  educationLevel?: string | null;
  experience?: string | null;
  languages?: string | null;
  salary?: string | number | null;
  salaryType?: string | null;
  benefits?: string | null;
  workSchedule?: string | null;
  acceptsOlderAdults: boolean;
  acceptsDisability: boolean;
  location?: string | null;
  functions?: string | null;
  hrContactName?: string | null;
  hrContactPhone?: string | null;
  recruiterName?: string | null;
  interviewAddress?: string | null;
  interviewSchedule?: string | null;
  status: JobStatus;
  reviewNotes?: string | null;
  publishedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
  company?: JobCompany;
  statusAudits?: JobStatusAudit[];
};

export type JobsResponse = {
  status: "ok" | "error";
  data: JobVacancy[];
  summary?: {
    total: number;
    published: number;
    pending: number;
    rejected: number;
    closed: number;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
};


export type JobResponse = {
  status: "ok" | "error";
  data: JobVacancy;
  message?: string;
};

export type CreateJobPayload = {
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

};
