"use client";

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

function InfoItem({
  label,
  value,
}: {
  label: string;
  value?: string | number | boolean | null;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-slate-800">
        {value === true
          ? "Sí"
          : value === false
          ? "No"
          : value || "No registrado"}
      </p>
    </div>
  );
}

type JobDetailModalProps = {
  open: boolean;
  job: JobVacancy | null;
  onClose: () => void;
};

export function JobDetailModal({ open, job, onClose }: JobDetailModalProps) {
  if (!open || !job) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Detalle de vacante
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Información institucional y seguimiento de estatus.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-600 hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>

        <div className="space-y-6 p-6">
          <section>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-xl font-bold text-slate-800">
                {job.title}
              </h3>

              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                  statusStyles[job.status]
                }`}
              >
                {statusLabels[job.status]}
              </span>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              {job.description}
            </p>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold text-slate-700">
              Datos de la empresa
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <InfoItem
                label="Razón social"
                value={job.company?.businessName}
              />
              <InfoItem
                label="Nombre comercial"
                value={job.company?.commercialName}
              />
              <InfoItem
                label="Giro"
                value={job.company?.businessSector}
              />
              <InfoItem
                label="Ubicación empresa"
                value={`${job.company?.municipality || "No registrado"}, ${
                  job.company?.state || ""
                }`}
              />
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-bold text-slate-700">
              Datos de la vacante
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <InfoItem label="Vacantes disponibles" value={job.vacanciesNumber} />
              <InfoItem label="Edad requerida" value={job.requiredAge} />
              <InfoItem label="Género" value={job.genderRequirement} />
              <InfoItem label="Escolaridad" value={job.educationLevel} />
              <InfoItem label="Experiencia" value={job.experience} />
              <InfoItem label="Idiomas" value={job.languages} />
              <InfoItem
                label="Salario"
                value={job.salary ? `$${job.salary}` : null}
              />
              <InfoItem label="Tipo de salario" value={job.salaryType} />
              <InfoItem label="Prestaciones" value={job.benefits} />
              <InfoItem label="Horario" value={job.workSchedule} />
              <InfoItem label="Ubicación" value={job.location} />
              <InfoItem
                label="Acepta adultos mayores"
                value={job.acceptsOlderAdults}
              />
              <InfoItem
                label="Acepta personas con discapacidad"
                value={job.acceptsDisability}
              />
              <InfoItem label="Fecha de registro" value={formatDate(job.createdAt)} />
              <InfoItem
                label="Fecha de publicación"
                value={job.publishedAt ? formatDate(job.publishedAt) : null}
              />
            </div>
          </section>

          <section className="mt-8">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-slate-800">
                  Bitácora de estatus
                </h3>

                <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                  {job.statusAudits?.length || 0} cambios
                </span>
              </div>

              {!job.statusAudits?.length ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                  No existen cambios de estatus registrados.
                </div>
              ) : (
                <div className="space-y-4">
                  {job.statusAudits.map((audit) => (
                    <div
                      key={audit.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                statusStyles[audit.previousStatus]
                              }`}
                            >
                              {statusLabels[audit.previousStatus]}
                            </span>

                            <span className="text-xs font-semibold text-slate-400">
                              →
                            </span>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                statusStyles[audit.newStatus]
                              }`}
                            >
                              {statusLabels[audit.newStatus]}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-slate-600">
                            Cambio de estatus de vacante
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Responsable:{" "}
                            {audit.user ? (
                              <>
                                {audit.user.email}
                                <span className="ml-1 text-slate-400">
                                  ({audit.user.role})
                                </span>
                              </>
                            ) : (
                              "Sistema / Legacy"
                            )}
                          </p>
                        </div>

                        <div className="text-right text-xs text-slate-500">
                          {formatDate(audit.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-xs text-slate-500">
            Módulo de revisión institucional de vacantes.
          </p>
        </div>
      </div>
    </div>
  );
}
