"use client";

import Link from "next/link";
import { useState } from "react";
import { ApplicationsPagination, JobApplication } from "@/types/application";
import { ApplicationDetailModal } from "./ApplicationDetailModal";

type ApplicationStatusValue =
  | "SENT"
  | "REVIEWED"
  | "CONTACTED"
  | "HIRED"
  | "REJECTED"
  | "CANCELLED";

function getCandidateName(application: JobApplication) {
  return [
    application.candidate?.firstName,
    application.candidate?.paternalSurname,
    application.candidate?.maternalSurname,
  ]
    .filter(Boolean)
    .join(" ");
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    SENT:      "Enviada",
    REVIEWED:  "Revisada",
    CONTACTED: "Contactado",
    HIRED:     "Contratado",
    REJECTED:  "Rechazada",
    CANCELLED: "Cancelada",
  };
  return labels[status] || status;
}

function getStatusClass(status: string) {
  const classes: Record<string, string> = {
    SENT:      "bg-slate-100 text-slate-700",
    REVIEWED:  "bg-blue-100 text-blue-700",
    CONTACTED: "bg-purple-100 text-purple-700",
    HIRED:     "bg-green-100 text-green-700",
    REJECTED:  "bg-red-100 text-red-700",
    CANCELLED: "bg-zinc-100 text-zinc-700",
  };
  return classes[status] || "bg-slate-100 text-slate-700";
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
  return `/applications?${params.toString()}`;
}

type ApplicationsTableProps = {
  applications: JobApplication[];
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
  search: string;
  statusFilter: ApplicationStatusValue | "ALL";
  onSearchChange: (value: string) => void;
  onStatusChange: (status: ApplicationStatusValue | "ALL") => void;
  onApplicationUpdated: (updated: JobApplication) => void;
};

export function ApplicationsTable({
  applications,
  pagination,
  summary,
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onApplicationUpdated,
}: ApplicationsTableProps) {
  const [selectedApplication, setSelectedApplication] =
    useState<JobApplication | null>(null);

  const handleStatusUpdated = (updated: JobApplication) => {
    onApplicationUpdated(updated);
    setSelectedApplication(updated);
  };

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-bold text-slate-800">
          Postulaciones recibidas
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Seguimiento administrativo de candidatos postulados a vacantes.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase text-slate-500">Total</p>
            <p className="mt-2 text-2xl font-black text-slate-800">{summary.total}</p>
          </div>
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-xs font-bold uppercase text-blue-700">Enviadas</p>
            <p className="mt-2 text-2xl font-black text-blue-800">{summary.sent}</p>
          </div>
          <div className="rounded-2xl border border-purple-100 bg-purple-50 p-4">
            <p className="text-xs font-bold uppercase text-purple-700">Contactadas</p>
            <p className="mt-2 text-2xl font-black text-purple-800">{summary.contacted}</p>
          </div>
          <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
            <p className="text-xs font-bold uppercase text-green-700">Contratadas</p>
            <p className="mt-2 text-2xl font-black text-green-800">{summary.hired}</p>
          </div>
        </div>

        <div className="mt-5">
          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar candidato, correo, teléfono, vacante o empresa..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { value: "ALL",       label: "Todas"       },
            { value: "SENT",      label: "Enviadas"    },
            { value: "REVIEWED",  label: "Revisadas"   },
            { value: "CONTACTED", label: "Contactadas" },
            { value: "HIRED",     label: "Contratadas" },
            { value: "REJECTED",  label: "Rechazadas"  },
            { value: "CANCELLED", label: "Canceladas"  },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onStatusChange(option.value as ApplicationStatusValue | "ALL")}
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
                Candidato
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Vacante
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Empresa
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
            {applications.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-slate-500"
                >
                  No hay postulaciones registradas.
                </td>
              </tr>
            ) : (
              applications.map((application) => (
                <tr key={application.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">
                      {getCandidateName(application)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {application.candidate?.user?.email || "Sin correo"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {application.candidate?.mobilePhone || "Sin teléfono"}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {application.job?.title || "Sin vacante"}
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {application.job?.company?.commercialName ||
                      application.job?.company?.businessName ||
                      "Sin empresa"}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getStatusClass(
                        application.status
                      )}`}
                    >
                      {getStatusLabel(application.status)}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-500">
                    {formatDate(application.createdAt)}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedApplication(application)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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

      <ApplicationDetailModal
        application={selectedApplication}
        isOpen={Boolean(selectedApplication)}
        onClose={() => setSelectedApplication(null)}
        onStatusUpdated={handleStatusUpdated}
      />
    </div>
  );
}
