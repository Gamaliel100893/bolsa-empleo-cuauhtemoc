"use client";

import { CandidateProfile } from "@/types/candidate";

type CandidateDetailModalProps = {
  candidate: CandidateProfile | null;
  isOpen: boolean;
  onClose: () => void;
};

function getFullName(candidate: CandidateProfile) {
  return [
    candidate.firstName,
    candidate.paternalSurname,
    candidate.maternalSurname,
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

export function CandidateDetailModal({
  candidate,
  isOpen,
  onClose,
}: CandidateDetailModalProps) {
  if (!isOpen || !candidate) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Detalle del candidato
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Información general y seguimiento del perfil.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Información personal
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Nombre completo
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {getFullName(candidate)}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Correo electrónico
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  {candidate.user?.email || "No registrado"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Teléfono móvil
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  {candidate.mobilePhone || "No registrado"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Escolaridad
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  {candidate.educationLevel || "No registrada"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Puesto deseado
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  {candidate.desiredPosition || "No registrado"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Información de cuenta
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Fecha de registro
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  {formatDate(candidate.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Estado de cuenta
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                    candidate.user?.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {candidate.user?.isActive ? "Activo" : "Inactivo"}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Postulaciones
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  {candidate.applications?.length || 0}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Documentos
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  {candidate.documents?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-800 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Cerrar detalle
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
