"use client";

import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  downloadCustomReportExcel,
  getCustomReport,
  getReportsAnalytics,
  getReportSummary,
  getJobVacanciesReport,
  downloadJobVacanciesExcel,
} from "@/lib/api";
import {
  CustomReport,
  ReportsAnalytics,
  ReportBuilderGroupBy,
  ReportBuilderMetric,
  ReportBuilderResult,
  JobVacancyReport,
} from "@/types/report";

const availableColumns = [
  { key: "candidateName", label: "Candidato" },
  { key: "candidateEmail", label: "Correo" },
  { key: "candidatePhone", label: "Teléfono" },
  { key: "street", label: "Domicilio candidato" },
  { key: "colony", label: "Colonia candidato" },
  { key: "municipality", label: "Alcaldía / Municipio" },
  { key: "state", label: "Estado" },
  { key: "postalCode", label: "Código postal" },
  { key: "gender", label: "Género" },
  { key: "age", label: "Edad" },
  { key: "educationLevel", label: "Escolaridad" },
  { key: "obtainedDocument", label: "Documento obtenido" },
  { key: "hasDisability", label: "Cuenta con discapacidad" },
  { key: "disabilityType", label: "Tipo de discapacidad" },
  { key: "companyName", label: "Empresa" },
  { key: "companyPhone", label: "Teléfono empresa" },
  { key: "companySector", label: "Sector empresa" },
  { key: "companyAddress", label: "Dirección empresa" },
  { key: "jobTitle", label: "Vacante" },
  { key: "salary", label: "Salario" },
  { key: "salaryType", label: "Tipo de salario" },
  { key: "workSchedule", label: "Horario" },
  { key: "location", label: "Ubicación vacante" },
  { key: "status", label: "Estatus" },
  { key: "createdAt", label: "Fecha postulación" },
  { key: "updatedAt", label: "Actualización" },
];

const defaultColumns = [
  "candidateName",
  "companyName",
  "jobTitle",
  "status",
  "createdAt",
];

const GROUP_BY_OPTIONS: { value: ReportBuilderGroupBy; label: string }[] = [
  { value: "company", label: "Empresa" },
  { value: "job", label: "Vacante" },
  { value: "applicationStatus", label: "Estatus de postulación" },
];

const METRICS_BY_GROUP: Record<ReportBuilderGroupBy, ReportBuilderMetric[]> = {
  company: [
    "totalJobs",
    "publishedJobs",
    "pendingJobs",
    "rejectedJobs",
    "closedJobs",
    "totalApplications",
    "hiredApplications",
    "rejectedApplications",
  ],
  job: ["totalApplications", "hiredApplications", "rejectedApplications"],
  applicationStatus: ["totalApplications"],
};

const METRIC_LABELS: Record<ReportBuilderMetric, string> = {
  totalJobs: "Total vacantes",
  publishedJobs: "Publicadas",
  pendingJobs: "Pendientes",
  rejectedJobs: "Rechazadas",
  closedJobs: "Cerradas",
  totalApplications: "Total postulaciones",
  hiredApplications: "Contratadas",
  rejectedApplications: "Rechazadas (postul.)",
};

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<"custom" | "analytics" | "guided" | "jobs">("custom");
  const [startDate, setStartDate] = useState("2026-05-01");
  const [endDate, setEndDate] = useState("2026-05-31");
  const [status, setStatus] = useState("");
  const [selectedColumns, setSelectedColumns] = useState(defaultColumns);
  const [report, setReport] = useState<CustomReport | null>(null);
  const [analytics, setAnalytics] = useState<ReportsAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [guidedGroupBy, setGuidedGroupBy] = useState<ReportBuilderGroupBy>("company");
  const [guidedMetrics, setGuidedMetrics] = useState<ReportBuilderMetric[]>([]);
  const [summaryResult, setSummaryResult] = useState<ReportBuilderResult | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [jobVacancyReport, setJobVacancyReport] = useState<JobVacancyReport | null>(null);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [jobsError, setJobsError] = useState<string | null>(null);

  const filters = {
    startDate,
    endDate,
    ...(status ? { status } : {}),
  };

  const toggleColumn = (column: string) => {
    setSelectedColumns((current) =>
      current.includes(column)
        ? current.filter((item) => item !== column)
        : [...current, column]
    );
  };

  const loadCustomReport = async () => {
    setLoading(true);
    try {
      const data = await getCustomReport(filters, selectedColumns);
      setReport(data);
      setActiveTab("custom");
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await getReportsAnalytics(filters);
      setAnalytics(data);
      setActiveTab("analytics");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async () => {
    await downloadCustomReportExcel(filters, selectedColumns);
  };

  const loadJobVacanciesReport = async () => {
    setJobsError(null);
    setJobsLoading(true);
    try {
      const data = await getJobVacanciesReport({ startDate, endDate });
      setJobVacancyReport(data);
      setActiveTab("jobs");
    } catch (error) {
      setJobsError(
        error instanceof Error ? error.message : "Error al obtener reporte de vacantes"
      );
      setActiveTab("jobs");
    } finally {
      setJobsLoading(false);
    }
  };

  const exportJobVacanciesExcel = async () => {
    await downloadJobVacanciesExcel({ startDate, endDate });
  };

  const handleGroupByChange = (value: ReportBuilderGroupBy) => {
    setGuidedGroupBy(value);
    setGuidedMetrics([]);
    setSummaryResult(null);
    setSummaryError(null);
  };

  const toggleGuidedMetric = (metric: ReportBuilderMetric) => {
    setGuidedMetrics((current) =>
      current.includes(metric)
        ? current.filter((m) => m !== metric)
        : [...current, metric]
    );
  };

  const loadSummary = async () => {
    setSummaryError(null);
    setSummaryLoading(true);
    try {
      const data = await getReportSummary({
        groupBy: guidedGroupBy,
        metrics: guidedMetrics,
        filters: {
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      setSummaryResult(data);
    } catch (error) {
      setSummaryError(
        error instanceof Error ? error.message : "Error al generar el resumen"
      );
    } finally {
      setSummaryLoading(false);
    }
  };

  return (
    <AdminLayout>
      <section className="mx-auto max-w-7xl space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Reportes</h2>
          <p className="mt-1 text-slate-500">
            Genera reportes dinámicos, estadísticas y exportaciones en Excel.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-slate-800">Filtros</h3>

          <div className="mt-4 grid gap-4 md:grid-cols-4">
            <label className="text-sm">
              <span className="font-medium text-slate-700">Fecha inicial</span>
              <input
                type="date"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </label>

            <label className="text-sm">
              <span className="font-medium text-slate-700">Fecha final</span>
              <input
                type="date"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </label>

            <label className="text-sm">
              <span className="font-medium text-slate-700">Estatus</span>
              <select
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="">Todos</option>
                <option value="SENT">Enviadas</option>
                <option value="REVIEWED">Revisadas</option>
                <option value="CONTACTED">Contactadas</option>
                <option value="HIRED">Contratadas</option>
                <option value="REJECTED">Rechazadas</option>
                <option value="CANCELLED">Canceladas</option>
              </select>
            </label>

            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={loadCustomReport}
                disabled={loading || selectedColumns.length === 0}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Consultar
              </button>

              <button
                type="button"
                onClick={loadAnalytics}
                disabled={loading}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Estadísticas
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-slate-800">Columnas del reporte</h3>

          <div className="mt-4 grid gap-3 md:grid-cols-4">
            {availableColumns.map((column) => (
              <label
                key={column.key}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-slate-900"
                  checked={selectedColumns.includes(column.key)}
                  onChange={() => toggleColumn(column.key)}
                />
                {column.label}
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("custom")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "custom"
                ? "bg-slate-900 text-white"
                : "border border-slate-300 text-slate-700"
            }`}
          >
            Reporte dinámico
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("analytics")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "analytics"
                ? "bg-slate-900 text-white"
                : "border border-slate-300 text-slate-700"
            }`}
          >
            Estadísticas
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("guided")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "guided"
                ? "bg-slate-900 text-white"
                : "border border-slate-300 text-slate-700"
            }`}
          >
            Generador guiado
          </button>

          <button
            type="button"
            onClick={loadJobVacanciesReport}
            disabled={jobsLoading}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "jobs"
                ? "bg-slate-900 text-white"
                : "border border-slate-300 text-slate-700"
            } disabled:opacity-50`}
          >
            {jobsLoading ? "Cargando..." : "Vacantes"}
          </button>
        </div>

        {activeTab === "custom" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-800">
                  Reporte dinámico
                </h3>
                <p className="text-sm text-slate-700">
                  Total de registros: {report?.total ?? 0}
                </p>
              </div>

              <button
                type="button"
                onClick={exportExcel}
                disabled={!report || loading}
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Exportar Excel
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full border text-sm text-slate-800">
                <thead className="bg-slate-100">
                  <tr>
                    {report?.columns.map((column) => (
                      <th
                        key={column.key}
                        className="border px-3 py-2 text-left font-semibold text-slate-800"
                      >
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report?.rows.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      {report.columns.map((column) => (
                        <td key={column.key} className="border px-3 py-2 text-slate-700">
                          {String(row[column.key] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              {!report && (
                <p className="py-8 text-center text-sm text-slate-600">
                  Selecciona columnas y presiona Consultar.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-800">Reporte de vacantes</h3>
                <p className="text-sm text-slate-700">
                  Total de registros: {jobVacancyReport?.total ?? 0}
                </p>
              </div>
              <button
                type="button"
                onClick={exportJobVacanciesExcel}
                disabled={!jobVacancyReport || jobsLoading}
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Exportar Excel
              </button>
            </div>

            {jobsError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {jobsError}
              </div>
            )}

            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full border text-sm text-slate-800">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Empresa / Razón social</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Teléfono empresa</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Reclutador / contacto</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Horario de entrevista</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Dirección de entrevista</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Correo de contacto</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Denominación del puesto</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Edad</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Género</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Escolaridad</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Experiencia requerida</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Funciones a realizar</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Jornada laboral</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Salario</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Prestaciones</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Discapacidad</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Estatus de vacante</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Fecha de registro</th>
                    <th className="border px-3 py-2 text-left font-semibold text-slate-800">Fecha de publicación</th>
                  </tr>
                </thead>
                <tbody>
                  {jobVacancyReport?.rows.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="border px-3 py-2 text-slate-700">{row.empresa}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.telefonoEmpresa}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.reclutador}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.horarioEntrevista}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.direccionEntrevista}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.correoContacto}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.puesto}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.edad}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.genero}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.escolaridad}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.experiencia}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.funciones}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.jornada}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.salario}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.prestaciones}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.discapacidad}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.estatusVacante}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.fechaRegistro}</td>
                      <td className="border px-3 py-2 text-slate-700">{row.fechaPublicacion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!jobVacancyReport && !jobsLoading && (
                <p className="py-8 text-center text-sm text-slate-600">
                  Presiona &ldquo;Vacantes&rdquo; para cargar el reporte.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === "guided" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-6">
            <h3 className="font-semibold text-slate-800">Generador guiado</h3>

            <div>
              <p className="text-sm font-medium text-slate-700 mb-2">Agrupar por</p>
              <div className="flex flex-wrap gap-2">
                {GROUP_BY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleGroupByChange(opt.value)}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                      guidedGroupBy === opt.value
                        ? "bg-slate-900 text-white"
                        : "border border-slate-300 text-slate-700"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700 mb-2">Métricas</p>
              <div className="grid gap-3 md:grid-cols-3">
                {METRICS_BY_GROUP[guidedGroupBy].map((metric) => (
                  <label
                    key={metric}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-slate-900"
                      checked={guidedMetrics.includes(metric)}
                      onChange={() => toggleGuidedMetric(metric)}
                    />
                    {METRIC_LABELS[metric]}
                  </label>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={loadSummary}
              disabled={summaryLoading || guidedMetrics.length === 0}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {summaryLoading ? "Generando..." : "Generar resumen"}
            </button>

            {summaryError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {summaryError}
              </div>
            )}

            {summaryResult && (
              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm text-slate-800">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="border px-3 py-2 text-left font-semibold text-slate-800">
                        Grupo
                      </th>
                      {summaryResult.metrics.map((metric) => (
                        <th
                          key={metric}
                          className="border px-3 py-2 text-left font-semibold text-slate-800"
                        >
                          {METRIC_LABELS[metric]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {summaryResult.rows.map((row) => (
                      <tr key={row.groupKey} className="hover:bg-slate-50">
                        <td className="border px-3 py-2 text-slate-700">
                          {row.groupLabel}
                        </td>
                        {summaryResult.metrics.map((metric) => (
                          <td key={metric} className="border px-3 py-2 text-slate-700">
                            {row.values[metric] ?? 0}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {summaryResult.rows.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-600">
                    Sin resultados para los filtros seleccionados.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-700">Postulaciones</p>
                <p className="text-3xl font-bold text-slate-900">
                  {analytics?.totals.applications ?? 0}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-700">Contratados</p>
                <p className="text-3xl font-bold text-slate-900">
                  {analytics?.totals.hired ?? 0}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-700">% Contratados</p>
                <p className="text-3xl font-bold text-slate-900">
                  {analytics?.totals.hiredPercentage ?? 0}%
                </p>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-700">% Rechazados</p>
                <p className="text-3xl font-bold text-slate-900">
                  {analytics?.totals.rejectedPercentage ?? 0}%
                </p>
              </div>
            </div>

            <AnalyticsList
              title="Empresas con más postulaciones"
              items={analytics?.rankings.topCompanies ?? []}
            />

            <AnalyticsList
              title="Vacantes más solicitadas"
              items={analytics?.rankings.topJobs ?? []}
            />

            <AnalyticsList
              title="Postulaciones por estatus"
              items={analytics?.distributions.byStatus ?? []}
            />

            <AnalyticsList
              title="Escolaridad"
              items={analytics?.distributions.byEducation ?? []}
            />

            <AnalyticsList
              title="Género"
              items={analytics?.distributions.byGender ?? []}
            />

            <AnalyticsList
              title="Alcaldía / Municipio"
              items={analytics?.distributions.byMunicipality ?? []}
            />

            <AnalyticsList
              title="Discapacidad"
              items={analytics?.distributions.byDisability ?? []}
            />
          </div>
        )}
      </section>
    </AdminLayout>
  );
}

function AnalyticsList({
  title,
  items,
}: {
  title: string;
  items: { name: string; total: number }[];
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-slate-800">{title}</h3>

      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2 text-sm"
          >
            <span className="text-slate-800">{item.name}</span>
            <span className="font-bold text-slate-900">{item.total}</span>
          </div>
        ))}

        {items.length === 0 && (
          <p className="text-sm text-slate-700">Sin datos para mostrar.</p>
        )}
      </div>
    </div>
  );
}
