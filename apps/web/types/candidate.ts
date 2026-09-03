export type CandidateApplication = {
  id: string;
  jobId: string;
  status: string;
  message?: string | null;
  createdAt: string;

  job?: {
    id: string;
    title: string;
    status: string;

    company?: {
      id: string;
      businessName: string;
      commercialName?: string | null;
    };
  };
};

export type CandidateDocument = {
  id: string;
  type: string;
  fileName: string;
  filePath: string;
  mimeType?: string | null;
  createdAt: string;
};

export type CandidateProfile = {
  id: string;
  userId: string;

  firstName: string;
  paternalSurname: string;
  maternalSurname?: string | null;

  birthDate?: string | null;

  gender?: string | null;

  phone?: string | null;
  mobilePhone?: string | null;

  rfc?: string | null;
  curp?: string | null;

  educationLevel?: string | null;
  workExperience?: string | null;

  desiredPosition?: string | null;
  expectedSalary?: string | null;

  availability?: string | null;

  skills?: string | null;

  street?: string | null;
  postalCode?: string | null;
  colony?: string | null;
  municipality?: string | null;
  state?: string | null;

  createdAt: string;
  updatedAt: string;

  user?: {
    id: string;
    email: string;
    role: string;
    isActive: boolean;
  };

  documents?: CandidateDocument[];

  applications?: CandidateApplication[];
};

export type CandidatesResponse = {
  status: "ok" | "error";

  data: CandidateProfile[];

  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };

  message?: string;
};

export type CandidateResponse = {
  status: "ok" | "error";

  data: CandidateProfile;

  message?: string;
};
