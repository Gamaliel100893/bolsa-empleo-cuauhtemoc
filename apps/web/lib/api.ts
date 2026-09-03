import { Company, CompaniesResponse, CompanyResponse } from "@/types/company";
import {
  CreateJobPayload,
  JobResponse,
  JobsResponse,
  JobStatus,
  JobVacancy,
} from "@/types/job";
import { AdminMetrics, ApiResponse } from "@/types/metrics";
import {
  CandidateProfile,
  CandidateResponse,
  CandidatesResponse,
} from "@/types/candidate";
import {
  JobApplication,
  ApplicationsPagination,
} from "@/types/application";


const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "/api/v1";

type MetricsFilters = {
  startDate?: string;
  endDate?: string;
};

type LoginResponse = {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
    mustChangePassword: boolean;
  };
};

async function getAdminToken(): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error("AUTH_REQUIRED");
  }

  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  return token;
}

export async function getAdminMetrics(
  filters?: MetricsFilters
): Promise<AdminMetrics> {
  const token = await getAdminToken();

  const params = new URLSearchParams();

  if (filters?.startDate) {
    params.append("startDate", filters.startDate);
  }

  if (filters?.endDate) {
    params.append("endDate", filters.endDate);
  }

  const url = `${API_URL}/admin/metrics${
    params.toString() ? `?${params.toString()}` : ""
  }`;

  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Error al obtener métricas");
  }

  const data: ApiResponse<AdminMetrics> = await res.json();

  if (data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error desconocido");
  }

  return data.data;
}

export async function getCompanies(): Promise<Company[]> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/companies`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Error al obtener empresas");
  }

  const data: CompaniesResponse = await res.json();

  if (data.status !== "ok") {
    throw new Error("Error al obtener empresas");
  }

  return data.data;
}

export async function getMyCompany(): Promise<Company> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/company/me`, {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: CompanyResponse = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al obtener empresa");
  }

  return data.data;
}

export async function updateCompanyStatus(
  companyId: string,
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED",
  reviewNotes?: string
): Promise<Company> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/companies/${companyId}/status`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      status,
      ...(reviewNotes ? { reviewNotes } : {}),
    }),
  });

  const data: CompanyResponse = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al actualizar estatus de empresa");
  }

  return data.data;
}

export async function uploadCompanyDocument(
  companyId: string,
  type: string,
  file: File
): Promise<Company> {
  const token = await getAdminToken();

  const formData = new FormData();
  formData.append("type", type);
  formData.append("file", file);

  const res = await fetch(`${API_URL}/companies/${companyId}/documents`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al subir documento");
  }

  return data.data;
}

export async function deleteCompanyDocument(
  companyId: string,
  documentId: string
) {
  const token = await getAdminToken();

  const response = await fetch(
    `${API_URL}/companies/${companyId}/documents/${documentId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error al eliminar documento");
  }

  return data.data;
}

export async function getAdminJobs(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}): Promise<JobsResponse> {
  const token = await getAdminToken();

  const searchParams = new URLSearchParams();

  if (params?.page) {
    searchParams.append("page", String(params.page));
  }

  if (params?.limit) {
    searchParams.append("limit", String(params.limit));
  }

  if (params?.search?.trim()) {
    searchParams.append("search", params.search.trim());
  }

  if (params?.status && params.status !== "ALL") {
    searchParams.append("status", params.status);
  }

  const url = `${API_URL}/admin/jobs${
    searchParams.toString()
      ? `?${searchParams.toString()}`
      : ""
  }`;

  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Error al obtener vacantes");
  }

  const data: JobsResponse = await res.json();

  if (data.status !== "ok") {
    throw new Error(data.message || "Error al obtener vacantes");
  }

  return data;
}


export async function getAdminJobById(jobId: string): Promise<JobVacancy> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/admin/jobs/${jobId}`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Error al obtener detalle de vacante");
  }

  const data: JobResponse = await res.json();

  if (data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al obtener vacante");
  }

  return data.data;
}

export async function updateJobStatus(
  jobId: string,
  status: JobStatus,
  reviewNotes?: string
): Promise<JobVacancy> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/admin/jobs/${jobId}/status`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      status,
      ...(reviewNotes ? { reviewNotes } : {}),
    }),
  });

  const data: JobResponse = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al actualizar estatus de vacante");
  }

  return data.data;
}

export async function getAdminCandidates(params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<CandidatesResponse> {
  const token = await getAdminToken();

  const searchParams = new URLSearchParams();

  if (params?.page) {
    searchParams.append("page", String(params.page));
  }

  if (params?.limit) {
    searchParams.append("limit", String(params.limit));
  }

  if (params?.search?.trim()) {
    searchParams.append("search", params.search.trim());
  }

  const url = `${API_URL}/admin/candidates${
    searchParams.toString() ? `?${searchParams.toString()}` : ""
  }`;

  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Error al obtener candidatos");
  }

  const data: CandidatesResponse = await res.json();

  if (data.status !== "ok") {
    throw new Error(data.message || "Error al obtener candidatos");
  }

  return data;
}

export async function getAdminCandidateById(
  candidateId: string
): Promise<CandidateProfile> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/admin/candidates/${candidateId}`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Error al obtener detalle de candidato");
  }

  const data: CandidateResponse = await res.json();

  if (data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al obtener candidato");
  }

  return data.data;
}

export async function getCompanyCandidateById(
  candidateId: string
): Promise<CandidateProfile> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/company/candidates/${candidateId}`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Error al obtener detalle de candidato");
  }

  const data: CandidateResponse = await res.json();

  if (data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al obtener candidato");
  }

  return data.data;
}

export async function getAdminApplications(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}): Promise<{
  data: JobApplication[];
  pagination: ApplicationsPagination;
  summary: {
    total:     number;
    sent:      number;
    reviewed:  number;
    contacted: number;
    hired:     number;
    rejected:  number;
    cancelled: number;
  };
}> {
  const searchParams = new URLSearchParams();

  if (params?.page) {
    searchParams.set("page", String(params.page));
  }

  if (params?.limit) {
    searchParams.set("limit", String(params.limit));
  }

  if (params?.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }

  if (params?.status && params.status !== "ALL") {
    searchParams.set("status", params.status);
  }

  const queryString = searchParams.toString();

  const token = await getAdminToken();

  const res = await fetch(
    `${API_URL}/admin/applications${queryString ? `?${queryString}` : ""}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error("Error al obtener postulaciones");
  }

  return res.json();
}

export async function updateAdminApplicationStatus(
  applicationId: string,
  status: string
): Promise<JobApplication> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/admin/applications/${applicationId}/status`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    throw new Error("Error al actualizar estatus de postulación");
  }

  const data = await res.json();

  return data.data;
}

export async function createJob(
  payload: CreateJobPayload
): Promise<JobVacancy> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/jobs`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data: JobResponse = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al crear vacante");
  }

  return data.data;
}

export async function getPublicJobs(): Promise<JobVacancy[]> {
  const res = await fetch(`${API_URL}/jobs`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Error al obtener vacantes públicas");
  }

  const data: JobsResponse = await res.json();

  if (data.status !== "ok") {
    throw new Error("Error al obtener vacantes públicas");
  }

  return data.data;
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  if (!res.ok) {
    throw new Error("Credenciales inválidas");
  }

  const data: ApiResponse<LoginResponse> = await res.json();

  if (data.status !== "ok" || !data.data) {
    throw new Error(data.message || "No se pudo iniciar sesión");
  }

  return data.data;
}

type RegisterCandidatePayload = {
  email: string;
  password: string;
  firstName: string;
  paternalSurname: string;
  maternalSurname?: string;
  phone?: string;
  educationLevel?: string;
  experienceYears?: number;
  skills?: string;
};

export async function registerCandidate(
  payload: RegisterCandidatePayload
): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/auth/register-candidate`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data: ApiResponse<LoginResponse> = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "No se pudo registrar el candidato");
  }

  return data.data;
}

type RegisterCompanyPayload = {
  email: string;
  password: string;
  businessName: string;
  commercialName?: string;
  rfc?: string;
  businessSector?: string;
  phone?: string;
  interviewHours?: string;
  recruiterName?: string;
  street?: string;
  postalCode?: string;
  colony?: string;
  municipality?: string;
  state?: string;
};

export async function registerCompany(
  payload: RegisterCompanyPayload
): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/auth/register-company`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data: ApiResponse<LoginResponse> = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "No se pudo registrar la empresa");
  }

  return data.data;
}

export async function applyToJob(
  jobId: string,
  message?: string
): Promise<void> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/jobs/${jobId}/apply`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      message,
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);

    throw new Error(data?.message || "Error al postularse");
  }
}

export async function getMyCandidate(): Promise<CandidateProfile> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/candidate/me`, {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al obtener perfil");
  }

  return data.data;
}

export async function updateMyCandidate(
  payload: Partial<CandidateProfile>
): Promise<CandidateProfile> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/candidate/me`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al actualizar perfil");
  }

  return data.data;
}

export async function getMyApplications(): Promise<JobApplication[]> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/applications/my`, {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al obtener mis postulaciones");
  }

  return data.data;
}
export async function getCompanyApplications(): Promise<JobApplication[]> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/company/applications`, {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al obtener postulaciones de empresa");
  }

  return data.data;
}

export async function getMyCompanyJobs(): Promise<JobVacancy[]> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/jobs/my`, {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: JobsResponse = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al obtener vacantes de empresa");
  }

  return data.data;
}

export async function updateCompanyJob(
  jobId: string,
  payload: CreateJobPayload
): Promise<JobVacancy> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/jobs/${jobId}`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data: JobResponse = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al actualizar vacante");
  }

  return data.data;
}
export async function updateCompanyApplicationStatus(
  applicationId: string,
  status: string
): Promise<JobApplication> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(
    `${API_URL}/company/applications/${applicationId}/status`,
    {
      method: "PATCH",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    }
  );

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(
      data.message || "Error al actualizar estatus de postulación"
    );
  }

  return data.data;
}

export async function resubmitMyCompany(): Promise<Company> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/company/me/resubmit`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al reenviar empresa a revisión");
  }

  return data.data;
}

export async function uploadMyCompanyDocument(
  type: string,
  file: File
): Promise<Company> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const formData = new FormData();
  formData.append("type", type);
  formData.append("file", file);

  const res = await fetch(`${API_URL}/company/me/documents`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al subir documento");
  }

  return data.data;
}

export async function deleteMyCompanyDocument(
  documentId: string
): Promise<Company> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/company/me/documents/${documentId}`, {
    method: "DELETE",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al eliminar documento");
  }

  return data.data;
}

export async function updateMyCompanyProfile(
  payload: Partial<Company>
): Promise<Company> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/company/me`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al actualizar perfil de empresa");
  }

  return data.data;
}
export async function closeCompanyJob(jobId: string): Promise<JobVacancy> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/jobs/${jobId}/close`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: JobResponse = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al cerrar vacante");
  }

  return data.data;
}
export async function reopenCompanyJob(jobId: string): Promise<JobVacancy> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/jobs/${jobId}/reopen`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: JobResponse = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al reenviar vacante a revisión");
  }

  return data.data;
}

export async function changeMyPassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const res = await fetch(`${API_URL}/me/password`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al cambiar contraseña");
  }
}

export type AdminUser = {
  id: string;
  email: string;
  role: "ADMIN" | "STAFF" | "COMPANY" | "CANDIDATE";
  isActive: boolean;
  mustChangePassword?: boolean;
  createdAt: string;
  updatedAt: string;
};

export async function getUsers(): Promise<AdminUser[]> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/users`, {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al obtener usuarios");
  }

  return data.data;
}

export async function createUser(payload: {
  email: string;
  password: string;
  role: "ADMIN" | "STAFF";
}): Promise<AdminUser> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/users`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al crear usuario");
  }

  return data.data;
}

export async function resetUserPassword(
  userId: string,
  newPassword: string
): Promise<void> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/users/${userId}/reset-password`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      newPassword,
    }),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al restablecer contraseña");
  }
}

export async function updateUserStatus(
  userId: string,
  isActive: boolean
): Promise<AdminUser> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/users/${userId}/status`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      isActive,
    }),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al actualizar usuario");
  }

  return data.data;
}

export async function updateUser(
  userId: string,
  fields: { email: string }
): Promise<AdminUser | null> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/users/${userId}`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(fields),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al actualizar usuario");
  }

  return data.data ?? null;
}

export async function uploadMyCandidateCv(file: File): Promise<CandidateProfile> {
  const token = localStorage.getItem("bolsa_token");

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/candidate/me/cv`, {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Error al subir CV");
  }

  return data.data;
}

import {
  CustomReport,
  ReportFilters,
  ReportsAnalytics,
  ReportBuilderConfig,
  ReportBuilderResult,
  JobVacancyReport,
} from "@/types/report";

function buildReportParams(filters?: ReportFilters, extra?: Record<string, string>) {
  const params = new URLSearchParams();

  if (filters?.startDate) params.append("startDate", filters.startDate);
  if (filters?.endDate) params.append("endDate", filters.endDate);
  if (filters?.companyId) params.append("companyId", filters.companyId);
  if (filters?.jobId) params.append("jobId", filters.jobId);
  if (filters?.status) params.append("status", filters.status);

  if (extra) {
    Object.entries(extra).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
  }

  return params;
}

export async function getCustomReport(
  filters?: ReportFilters,
  columns: string[] = []
): Promise<CustomReport> {
  const token = await getAdminToken();

  const params = buildReportParams(filters, {
    base: "applications",
    columns: columns.join(","),
  });

  const res = await fetch(`${API_URL}/reports/custom?${params.toString()}`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: ApiResponse<CustomReport> = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al obtener reporte dinámico");
  }

  return data.data;
}

export async function getReportsAnalytics(
  filters?: ReportFilters
): Promise<ReportsAnalytics> {
  const token = await getAdminToken();

  const params = buildReportParams(filters);

  const res = await fetch(`${API_URL}/reports/analytics?${params.toString()}`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: ApiResponse<ReportsAnalytics> = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al obtener estadísticas");
  }

  return data.data;
}

export async function downloadCustomReportExcel(
  filters?: ReportFilters,
  columns: string[] = []
) {
  const token = await getAdminToken();

  const params = buildReportParams(filters, {
    base: "applications",
    columns: columns.join(","),
  });

  const res = await fetch(`${API_URL}/reports/custom/excel?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Error al descargar Excel");
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `reporte-dinamico-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
}

export async function getReportSummary(
  config: ReportBuilderConfig
): Promise<ReportBuilderResult> {
  const token = await getAdminToken();

  const res = await fetch(`${API_URL}/reports/summary`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(config),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al generar resumen");
  }

  return data.data as ReportBuilderResult;
}

export async function getJobVacanciesReport(params?: {
  startDate?: string;
  endDate?: string;
  companyId?: string;
  status?: string;
}): Promise<JobVacancyReport> {
  const token = await getAdminToken();

  const searchParams = new URLSearchParams();
  if (params?.startDate) searchParams.set("startDate", params.startDate);
  if (params?.endDate)   searchParams.set("endDate",   params.endDate);
  if (params?.companyId) searchParams.set("companyId", params.companyId);
  if (params?.status)    searchParams.set("status",    params.status);

  const res = await fetch(
    `${API_URL}/reports/job-vacancies${searchParams.toString() ? `?${searchParams.toString()}` : ""}`,
    {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const data = await res.json();

  if (!res.ok || data.status !== "ok" || !data.data) {
    throw new Error(data.message || "Error al obtener reporte de vacantes");
  }

  return data.data as JobVacancyReport;
}

export async function downloadJobVacanciesExcel(params?: {
  startDate?: string;
  endDate?: string;
  companyId?: string;
  status?: string;
}) {
  const token = await getAdminToken();

  const searchParams = new URLSearchParams();
  if (params?.startDate) searchParams.set("startDate", params.startDate);
  if (params?.endDate)   searchParams.set("endDate",   params.endDate);
  if (params?.companyId) searchParams.set("companyId", params.companyId);
  if (params?.status)    searchParams.set("status",    params.status);

  const res = await fetch(
    `${API_URL}/reports/job-vacancies/excel${searchParams.toString() ? `?${searchParams.toString()}` : ""}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!res.ok) {
    throw new Error("Error al descargar Excel de vacantes");
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `vacantes-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
