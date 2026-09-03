"use client";

import { getFileUrl } from "@/lib/files";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import {
  getCompanyApplications,
  updateCompanyApplicationStatus,
} from "@/lib/api";
import { JobApplication } from "@/types/application";

const statusLabels: Record<string, string> = {
  SENT: "Enviada",
  REVIEWED: "Revisada",
  CONTACTED: "Contactado",
  HIRED: "Contratado",
  REJECTED: "Rechazada",
  CANCELLED: "Cancelada",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getCandidateName(application: JobApplication) {
  return [
    application.candidate.firstName,
    application.candidate.paternalSurname,
    application.candidate.maternalSurname,
  ]
    .filter(Boolean)
    .join(" ");
}

export default function CompanyApplicationsPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const loadApplications = async () => {
      try {
        const data = await getCompanyApplications();
        setApplications(data);
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudieron cargar las postulaciones");
      } finally {
        setIsLoading(false);
      }
    };

    loadApplications();
  }, [router]);

  const filteredApplications = useMemo(() => {
    if (statusFilter === "ALL") {
      return applications;
    }

    return applications.filter(
      (application) => application.status === statusFilter
    );
  }, [applications, statusFilter]);

  const handleStatusChange = async (applicationId: string, status: string) => {
    setUpdatingId(applicationId);

    try {
      const updatedApplication = await updateCompanyApplicationStatus(
        applicationId,
        status
      );

      setApplications((current) =>
        current.map((application) =>
          application.id === applicationId ? updatedApplication : application
        )
      );

      toast.success("Estatus actualizado");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Error al actualizar estatus"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <CompanyLayout>
      <section className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Portal empresa
            </p>

            <h1 className="mt-2 text-3xl font-black text-slate-900">
              Postulaciones
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Consulta y administra candidatos postulados a tus vacantes.
            </p>
          </div>

          <div className="rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Total postulaciones
            </p>

            <p className="mt-1 text-3xl font-black text-slate-900">
              {applications.length}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          {[
            "ALL",
            "SENT",
            "REVIEWED",
            "CONTACTED",
            "HIRED",
            "REJECTED",
          ].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                statusFilter === status
                  ? "bg-slate-900 text-white"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {status === "ALL"
                ? "Todas"
                : statusLabels[status] || status}
            </button>
          ))}
        </div>

        <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-black text-slate-900">
              Seguimiento de candidatos
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Administra las postulaciones de todas las vacantes publicadas.
            </p>
          </div>

          {isLoading ? (
            <div className="p-10 text-center text-sm font-semibold text-slate-600">
              Cargando postulaciones...
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No hay postulaciones disponibles.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredApplications.map((application) => (
                <article key={application.id} className="p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">
                        {getCandidateName(application)}
                      </h3>

                      <p className="mt-2 text-sm text-slate-600">
                        {application.candidate.user?.email ||
                          "Correo no registrado"}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-3 text-sm">
                        <div className="rounded-xl bg-slate-100 px-3 py-2 font-semibold text-slate-700">
                          Vacante: {application.job.title}
                        </div>

                        <div className="rounded-xl bg-slate-100 px-3 py-2 font-semibold text-slate-700">
                          Fecha: {formatDate(application.createdAt)}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-3 lg:items-end">
                      <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                        {statusLabels[application.status] ||
                          application.status}
                      </span>

                      <Link
                        href={`/company/jobs/${application.job.id}/applications`}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
                      >
                        Ver vacante
                      </Link>
                      <div className="flex flex-wrap gap-2">
                        {["REVIEWED", "CONTACTED", "HIRED", "REJECTED"]
                          .filter((status) => status !== application.status)
                          .map((status) => (
                            <button
                              key={status}
                              type="button"
                              disabled={updatingId === application.id}
                              onClick={() => handleStatusChange(application.id, status)}
                              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {statusLabels[status]}
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                    <Info
                      label="Escolaridad"
                      value={application.candidate.educationLevel}
                    />

                    <Info
                      label="Puesto deseado"
                      value={application.candidate.desiredPosition}
                    />

                    <Info
                      label="Teléfono"
                      value={application.candidate.mobilePhone}
                    />
                  </div>

                  {application.candidate.documents?.some(
                    (document) => document.type === "CV"
                  ) && (
                    <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm font-bold text-slate-700">
                        Currículum del candidato
                      </p>

                      {(() => {
                        const cv = application.candidate.documents?.find(
                          (document) => document.type === "CV"
                        );

                        if (!cv) {
                          return null;
                        }

                        return (
                          <div className="mt-3 flex flex-wrap gap-3">
                            <a
                              href={getFileUrl(cv.filePath)}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
                            >
                              Ver CV
                            </a>

                            <a
                              href={getFileUrl(cv.filePath)}
                              download
                              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
                            >
                              Descargar CV
                            </a>

                            <span className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-600">
                              {cv.fileName}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                  <div className="mt-5">
                    <Link
                      href={`/company/candidates/${application.candidate.id}`}
                      className="inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700"
                    >
                      Ver perfil completo
                    </Link>
                  </div>
                  {application.message && (
                    <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Mensaje del candidato
                      </p>

                      <p className="mt-1 whitespace-pre-line text-sm font-semibold text-slate-800">
                        {application.message}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </CompanyLayout>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>

      <p className="mt-1 font-semibold text-slate-800">
        {value || "No registrado"}
      </p>
    </div>
  );
}
