"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { applyToJob } from "@/lib/api";
import { JobVacancy } from "@/types/job";
import { PublicJobDetailModal } from "./PublicJobDetailModal";

type PublicJobsListProps = {
  jobs: JobVacancy[];
};

function formatSalary(salary?: string | number | null, salaryType?: string | null) {
  if (!salary) {
    return "Sueldo no especificado";
  }

  return `$${Number(salary).toLocaleString("es-MX")} ${
    salaryType || ""
  }`.trim();
}

export function PublicJobsList({ jobs }: PublicJobsListProps) {
  const router = useRouter();
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJob, setSelectedJob] = useState<JobVacancy | null>(null);

  const handleLogout = () => {
    localStorage.removeItem("bolsa_token");
    localStorage.removeItem("bolsa_user");

    toast.success("Sesión cerrada correctamente");
    router.push("/auth/login");
    router.refresh();
  };

  const handleApply = async (job: JobVacancy) => {
    const token = localStorage.getItem("bolsa_token");

    if (!token) {
      toast.error("Inicia sesión para postularte");
      router.push("/auth/login");
      return;
    }

    try {
      setApplyingJobId(job.id);

      await applyToJob(
        job.id,
        `Me interesa la vacante ${job.title} y deseo postularme.`
      );

      toast.success("Postulación enviada correctamente");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "No se pudo enviar la postulación"
        );
      } finally {
      setApplyingJobId(null);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      !search ||
      job.title.toLowerCase().includes(search) ||
      job.description.toLowerCase().includes(search) ||
      (job.company?.commercialName || "").toLowerCase().includes(search) ||
      (job.company?.businessName || "").toLowerCase().includes(search) ||
      (job.location || "").toLowerCase().includes(search)
    );
  });

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Bolsa de Empleo
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
              Vacantes disponibles
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Consulta las oportunidades laborales publicadas por empresas
              vinculadas con la Alcaldía Cuauhtémoc.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:items-center">
              <div className="rounded-2xl bg-slate-900 px-5 py-4 text-white">
                <p className="text-xs font-semibold uppercase text-slate-300">
                  Vacantes publicadas
                </p>
                <p className="mt-1 text-3xl font-black">{jobs.length}</p>
              </div>

              <Link
                href="/portal/my-applications"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-4 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Mis postulaciones
              </Link>
              <Link
                href="/portal/profile"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-4 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Mi perfil
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-2xl border border-slate-300 bg-white px-5 py-4 text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Cerrar sesión
              </button>
            </div>
        </div>

        <div className="mt-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar por puesto, empresa o ubicación..."
            className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No se encontraron vacantes publicadas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredJobs.map((job) => (
            <article
              key={job.id}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    {job.title}
                  </h2>

                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    {job.company?.commercialName ||
                      job.company?.businessName ||
                      "Empresa no especificada"}
                  </p>
                </div>

                <span className="inline-flex w-fit rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                  Publicada
                </span>
              </div>

              <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
                {job.description}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 text-sm text-slate-600 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs font-bold uppercase text-slate-400">
                    Sueldo
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatSalary(job.salary, job.salaryType)}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs font-bold uppercase text-slate-400">
                    Ubicación
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {job.location || "No especificada"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs font-bold uppercase text-slate-400">
                    Escolaridad
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {job.educationLevel || "No especificada"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs font-bold uppercase text-slate-400">
                    Horario
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {job.workSchedule || "No especificado"}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {job.acceptsOlderAdults && (
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                    Adultos mayores
                  </span>
                )}

                {job.acceptsDisability && (
                  <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                    Personas con discapacidad
                  </span>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={applyingJobId === job.id}
                  onClick={() => handleApply(job)}
                  className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {applyingJobId === job.id ? "Enviando..." : "Postularme"}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
                >
                  Ver detalle
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    <PublicJobDetailModal
      job={selectedJob}
      isOpen={Boolean(selectedJob)}
      onClose={() => setSelectedJob(null)}
    />
    </section>
  );
}
