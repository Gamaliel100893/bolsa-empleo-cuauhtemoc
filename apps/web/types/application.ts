export type ApplicationStatus =
  | "SENT"
  | "REVIEWED"
  | "CONTACTED"
  | "HIRED"
  | "REJECTED"
  | "CANCELLED";


export type ApplicationCandidate = {
  id: string;
  firstName: string;
  paternalSurname: string;
  maternalSurname?: string | null;
  educationLevel?: string | null;
  desiredPosition?: string | null;
  mobilePhone?: string | null;

  documents?: {
    id: string;
    type: string;
    fileName: string;
    filePath: string;
    mimeType?: string | null;
    createdAt: string;
  }[];

  user?: {
    email: string;
    isActive: boolean;
  };
};

export type ApplicationCompany = {
  id: string;
  businessName: string;
  commercialName?: string | null;
  status: string;
};

export type ApplicationJob = {
  id: string;
  title: string;
  status: string;
  location?: string | null;
  salary?: string | number | null;
  salaryType?: string | null;

  company?: ApplicationCompany;
};

export type JobApplication = {
  id: string;
  status: ApplicationStatus;
  message?: string | null;

  createdAt: string;
  updatedAt: string;

  candidate: ApplicationCandidate;
  job: ApplicationJob;
};

export type ApplicationsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
