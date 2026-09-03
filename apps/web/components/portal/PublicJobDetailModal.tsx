"use client";

import { JobVacancy } from "@/types/job";

type PublicJobDetailModalProps = {
  job: JobVacancy | null;
  isOpen: boolean;
  onClose: () => void;
};

function formatSalary(salary?: string | number | null, salaryType?: string | null) {
  if (!salary) {
    return "Sueldo no especificado";
  }

  return `$${Number(salary).toLocaleString("es-MX")} ${
    salaryType || ""
  }`.trim();
}

export function PublicJobDetailModal({
  job,
  isOpen,
  onClose,
}: PublicJobDetailModalProps) {
  if (!isOpen || !job) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Detalle de vacante
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              {job.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-5 lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Descripción
            </h3>
            <p className="mt-4 text-sm leading-7 text-slate-700">
              {job.description}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Empresa
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Nombre
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {job.company?.commercialName ||
                    job.company?.businessName ||
                    "Empresa no especificada"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Giro
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.company?.businessSector || "No especificado"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Condiciones
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Sueldo
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatSalary(job.salary, job.salaryType)}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Horario
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.workSchedule || "No especificado"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Ubicación
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.location || "No especificada"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Perfil requerido
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Edad
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.requiredAge || "No especificada"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Género
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.genderRequirement || "No especificado"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Escolaridad
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.educationLevel || "No especificada"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Experiencia y beneficios
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Experiencia
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.experience || "No especificada"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Idiomas
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.languages || "No requerido"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Beneficios
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {job.benefits || "No especificados"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              Cerrar
            </button>

            <button
              type="button"
              className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700"
            >
              Postularme
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
