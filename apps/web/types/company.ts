export type CompanyStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED";

export type CompanyDocumentType =
  | "CV"
  | "FISCAL_CERTIFICATE"
  | "COMPANY_PRESENTATION_LETTER"
  | "OTHER";

export type CompanyDocumentAuditAction =
  | "UPLOAD"
  | "REPLACE"
  | "DELETE";

export type CompanyDocument = {
  id: string;
  type: CompanyDocumentType | string;
  fileName: string;
  filePath: string;
  mimeType?: string | null;
  createdAt: string;
};


export type CompanyDocumentAudit = {
  id: string;
  companyId: string;
  documentId?: string | null;
  userId?: string | null;
  action: CompanyDocumentAuditAction;
  documentType: CompanyDocumentType | string;
  fileName: string;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    role: string;
  } | null;
};

export type CompanyStatusAudit = {
  id: string;
  companyId: string;
  userId?: string | null;
  previousStatus: CompanyStatus;
  newStatus: CompanyStatus;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    role: string;
  } | null;
};

export type Company = {
  id: string;
  businessName: string;
  commercialName?: string | null;
  rfc?: string | null;
  businessSector?: string | null;
  phone?: string | null;
  email?: string | null;
  interviewHours?: string | null;
  recruiterName?: string | null;
  street?: string | null;
  postalCode?: string | null;
  colony?: string | null;
  municipality?: string | null;
  state?: string | null;
  reviewNotes?: string | null;
  status: CompanyStatus;
  createdAt: string;
  updatedAt?: string;

  user: {
    id: string;
    email: string;
    role: string;
    isActive: boolean;
  };

  documents?: CompanyDocument[];

  documentAudits?: CompanyDocumentAudit[];
  statusAudits?: CompanyStatusAudit[];
};

export type CompaniesResponse = {
  status: "ok" | "error";
  data: Company[];
};

export type CompanyResponse = {
  status: "ok" | "error";
  data: Company;
  message?: string;
};
