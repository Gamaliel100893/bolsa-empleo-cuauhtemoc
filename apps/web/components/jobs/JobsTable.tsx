"use client";

import Link from "next/link";
import { getAdminJobById, updateJobStatus } from "@/lib/api";
import { JobDetailModal } from "./JobDetailModal";
import { JobRejectDialog } from "./JobRejectDialog";
import { useState } from "react";
import { JobStatus, JobVacancy } from "@/types/job";

const statusStyles: Record<JobStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  PENDING_REVIEW: "bg-yellow-100 text-yellow-800",
  PUBLISHED: "bg-green-100 text-green-800",
  CLOSED: "bg-slate-200 text-slate-700",
  REJECTED: "bg-red-100 text-red-800",
};

const statusLabels: Record<JobStatus, string> = {
  DRAFT: "Borrador",
  PENDING_REVIEW: "Pendiente",
  PUBLISHED: "Publicada",
  CLOSED: "Cerrada",
  REJECTED: "Rechazada",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function buildPageLink(
  page: number,
  limit: number,
  search: string,
  status: string
): string {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (search.trim()) params.set("search", search.trim());
  if (status !== "ALL") params.set("status", status);
  return `/jobs?${params.toString()}`;
}

type JobsTableProps = {
  jobs: JobVacancy[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary?: {
    total: number;
    published: number;
    pending: number;
    rejected: number;
    closed: number;
  };
  search: string;
  statusFilter: JobStatus | "ALL";
  onSearchChange: (value: string) => void;
  onStatusChange: (status: JobStatus | "ALL") => void;
  onJobUpdated: (updatedJob: JobVacancy) => void;
};

export function JobsTable({
  jobs,
  pagination,
  summary,
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onJobUpdated,
}: JobsTableProps) {
  const [loadingId, setLoadingId]               = useState<string | null>(null);
  const [selectedJob, setSelectedJob]           = useState<JobVacancy | null>(null);
  const [detailOpen, setDetailOpen]             = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedRejectJob, setSelectedRejectJob] = useState<JobVacancy | null>(null);

  const handleStatusChange = async (jobId: string, status: JobStatus) => {
    try {
      setLoadingId(jobId);
      const updatedJob = await updateJobStatus(jobId, status);
      onJobUpdated(updatedJob);
    } catch (error) {
      console.error(error);
      alert("No se pudo actualizar el estatus de la vacante");
    } finally {
      setLoadingId(null);
    }
  };

  const handleRejectJob = async (reviewNotes: string) => {
    if (!selectedRejectJob) return;
    try {
      setLoadingId(selectedRejectJob.id);
      const updatedJob = await updateJobStatus(
        selectedRejectJob.id,
        "REJECTED",
        reviewNotes
      );
      onJobUpdated(updatedJob);
      setRejectDialogOpen(false);
      setSelectedRejectJob(null);
    } catch (error) {
      console.error(error);
      alert("No se pudo rechazar la vacante");
    } finally {
      setLoadingId(null);
    }
  };

  const handleViewDetail = async (jobId: string) => {
    try {
      setLoadingId(jobId);
      const job = await getAdminJobById(jobId);
      setSelectedJob(job);
      setDetailOpen(true);
    } catch (error) {
      console.error(error);
      alert("No se pudo obtener el detalle de la vacante");
    } finally {
      setLoadingId(null);
    }
  };

  const totalJobs     = summary?.total     ?? jobs.length;
  const publishedJobs = summary?.published ?? jobs.filter((j) => j.status === "PUBLISHED").length;
  const pendingJobs   = summary?.pending   ?? jobs.filter((j) => j.status === "PENDING_REVIEW").length;
  const rejectedJobs  = summary?.rejected  ?? jobs.filter((j) => j.status === "REJECTED").length;
  const closedJobs    = summary?.closed    ?? jobs.filter((j) => j.status === "CLOSED").length;

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-bold text-slate-800">Vacantes registradas</h3>
        <p className="mt-1 text-sm text-slate-500">
          Revisión, publicación y seguimiento de vacantes empresariales.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase text-slate-500">Total</p>
            <p className="mt-2 text-2xl font-black text-slate-800">{totalJobs}</p>
          </div>
          <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
            <p className="text-xs font-bold uppercase text-green-700">Publicadas</p>
            <p className="mt-2 text-2xl font-black text-green-800">{publishedJobs}</p>
          </div>
          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-4">
            <p className="text-xs font-bold uppercase text-yellow-700">Pendientes</p>
            <p className="mt-2 text-2xl font-black text-yellow-800">{pendingJobs}</p>
          </div>
          <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
            <p className="text-xs font-bold uppercase text-red-700">Rechazadas</p>
            <p className="mt-2 text-2xl font-black text-red-800">{rejectedJobs}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4">
            <p className="text-xs font-bold uppercase text-slate-600">Cerradas</p>
            <p className="mt-2 text-2xl font-black text-slate-800">{closedJobs}</p>
          </div>
        </div>

        <div className="mt-5">
          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por vacante, empresa, giro o ubicación..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { value: "ALL",            label: "Todas"      },
            { value: "PENDING_REVIEW", label: "Pendientes" },
            { value: "PUBLISHED",      label: "Publicadas" },
            { value: "REJECTED",       label: "Rechazadas" },
            { value: "CLOSED",         label: "Cerradas"   },
            { value: "DRAFT",          label: "Borradores" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onStatusChange(option.value as JobStatus | "ALL")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                statusFilter === option.value
                  ? "bg-slate-800 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Vacante
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Empresa
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Ubicación
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Estatus
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Fecha
              </th>
              <th className="px-6 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                Acciones
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {jobs.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-slate-500"
                >
                  No hay vacantes registradas.
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">{job.title}</p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                      {job.description}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-700">
                      {job.company?.businessName || "No registrada"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {job.company?.businessSector || "Sin giro"}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {job.location || "No registrada"}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                        statusStyles[job.status]
                      }`}
                    >
                      {statusLabels[job.status]}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-500">
                    {formatDate(job.createdAt)}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={loadingId === job.id}
                        onClick={() => handleViewDetail(job.id)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                      >
                        Ver detalle
                      </button>
                      <button
                        type="button"
                        disabled={loadingId === job.id}
                        onClick={() => handleStatusChange(job.id, "PUBLISHED")}
                        className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        Publicar
                      </button>
                      <button
                        type="button"
                        disabled={loadingId === job.id}
                        onClick={() => {
                          setSelectedRejectJob(job);
                          setRejectDialogOpen(true);
                        }}
                        className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Rechazar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600 md:flex-row">
          <div>
            Página{" "}
            <span className="font-bold text-slate-800">{pagination.page}</span>{" "}
            de{" "}
            <span className="font-bold text-slate-800">{pagination.totalPages}</span>
          </div>

          <div className="flex items-center gap-2">
            {pagination.page <= 1 ? (
              <button
                type="button"
                disabled
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 opacity-40"
              >
                Anterior
              </button>
            ) : (
              <Link
                href={buildPageLink(pagination.page - 1, pagination.limit, search, statusFilter)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Anterior
              </Link>
            )}

            {pagination.page >= pagination.totalPages ? (
              <button
                type="button"
                disabled
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 opacity-40"
              >
                Siguiente
              </button>
            ) : (
              <Link
                href={buildPageLink(pagination.page + 1, pagination.limit, search, statusFilter)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Siguiente
              </Link>
            )}
          </div>

          <div className="text-xs text-slate-500">
            Total registros:{" "}
            <span className="font-bold text-slate-700">{pagination.total}</span>
          </div>
        </div>
      )}

      <JobRejectDialog
        open={rejectDialogOpen}
        jobTitle={selectedRejectJob?.title}
        loading={loadingId !== null}
        onCancel={() => {
          setRejectDialogOpen(false);
          setSelectedRejectJob(null);
        }}
        onConfirm={handleRejectJob}
      />

      <JobDetailModal
        open={detailOpen}
        job={selectedJob}
        onClose={() => {
          setDetailOpen(false);
          setSelectedJob(null);
        }}
      />
    </div>
  );
}
