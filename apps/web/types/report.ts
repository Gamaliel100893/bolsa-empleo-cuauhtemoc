export type ReportFilters = {
  startDate?: string;
  endDate?: string;
  companyId?: string;
  jobId?: string;
  status?: string;
};

export type CustomReportColumn = {
  key: string;
  label: string;
};

export type CustomReport = {
  base: string;
  columns: CustomReportColumn[];
  total: number;
  rows: Record<string, string | number | null>[];
};

export type ReportsAnalytics = {
  filters: ReportFilters;
  totals: {
    applications: number;
    hired: number;
    rejected: number;
    hiredPercentage: number;
    rejectedPercentage: number;
  };
  rankings: {
    topCompanies: { name: string; total: number }[];
    topJobs: { name: string; total: number }[];
  };
  distributions: {
    byStatus: { name: string; total: number }[];
    byEducation: { name: string; total: number }[];
    byGender: { name: string; total: number }[];
    byMunicipality: { name: string; total: number }[];
    byDisability: { name: string; total: number }[];
  };
};

export type ReportBuilderGroupBy = "company" | "job" | "applicationStatus";

export type ReportBuilderMetric =
  | "totalJobs"
  | "publishedJobs"
  | "pendingJobs"
  | "rejectedJobs"
  | "closedJobs"
  | "totalApplications"
  | "hiredApplications"
  | "rejectedApplications";

export type ReportBuilderRow = {
  groupKey: string;
  groupLabel: string;
  values: Partial<Record<ReportBuilderMetric, number>>;
};

export type ReportBuilderResult = {
  groupBy: ReportBuilderGroupBy;
  metrics: ReportBuilderMetric[];
  rows: ReportBuilderRow[];
  generatedAt: string;
};

export type ReportBuilderConfig = {
  groupBy: ReportBuilderGroupBy;
  metrics: ReportBuilderMetric[];
  filters?: {
    startDate?: string;
    endDate?: string;
    companyId?: string;
    jobId?: string;
  };
};

export type JobVacancyReportRow = {
  empresa: string;
  telefonoEmpresa: string;
  reclutador: string;
  horarioEntrevista: string;
  direccionEntrevista: string;
  correoContacto: string;
  puesto: string;
  edad: string;
  genero: string;
  escolaridad: string;
  experiencia: string;
  funciones: string;
  jornada: string;
  salario: string;
  prestaciones: string;
  discapacidad: string;
  estatusVacante: string;
  fechaRegistro: string;
  fechaPublicacion: string;
};

export type JobVacancyReport = {
  total: number;
  rows: JobVacancyReportRow[];
};
