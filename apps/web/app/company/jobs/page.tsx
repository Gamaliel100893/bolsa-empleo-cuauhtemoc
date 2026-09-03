"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import { getMyCompany, getMyCompanyJobs } from "@/lib/api";
import { Company } from "@/types/company";
import { JobVacancy } from "@/types/job";

const statusLabels: Record<string, string> = {
  DRAFT: "Borrador",
  PENDING_REVIEW: "En revisión",
  PUBLISHED: "Publicada",
  CLOSED: "Cerrada",
  REJECTED: "Rechazada",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function CompanyJobsPage() {
  const router = useRouter();

  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<JobVacancy[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [companyData, jobsData] = await Promise.all([
          getMyCompany(),
          getMyCompanyJobs(),
        ]);

        setCompany(companyData);
        setJobs(jobsData);
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudieron cargar las vacantes");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [router]);

  const metrics = useMemo(() => {
    return {
      total: jobs.length,
      pending: jobs.filter((job) => job.status === "PENDING_REVIEW").length,
      published: jobs.filter((job) => job.status === "PUBLISHED").length,
      rejected: jobs.filter((job) => job.status === "REJECTED").length,
    };
  }, [jobs]);

  const canCreateJobs = company?.status === "APPROVED";

  return (
    <CompanyLayout>
      <section className="mx-auto max-w-7xl">
        <div className="mb-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Portal empresa
              </p>

              <h1 className="mt-2 text-3xl font-black text-slate-900">
                Mis vacantes
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Consulta y administra las vacantes registradas por tu empresa.
              </p>
            </div>

            {canCreateJobs ? (
              <Link
                href="/company/jobs/create"
                className="rounded-2xl bg-slate-900 px-5 py-4 text-center text-sm font-bold text-white hover:bg-slate-700"
              >
                Nueva vacante
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="rounded-2xl bg-slate-300 px-5 py-4 text-sm font-bold text-slate-600"
              >
                Nueva vacante
              </button>
            )}
          </div>

          {company && company.status !== "APPROVED" && (
            <div className="mt-5 rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-sm font-semibold text-yellow-800">
              Tu empresa está en estatus {company.status}. Podrás registrar
              vacantes cuando sea aprobada por la administración.
            </div>
          )}
        </div>

        <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-4">
          <Metric label="Total" value={metrics.total} />
          <Metric label="En revisión" value={metrics.pending} />
          <Metric label="Publicadas" value={metrics.published} />
          <Metric label="Rechazadas" value={metrics.rejected} />
        </div>

        <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-black text-slate-900">
              Vacantes registradas
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Las vacantes nuevas quedan en revisión antes de publicarse.
            </p>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-sm font-semibold text-slate-600">
              Cargando vacantes...
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Aún no tienes vacantes registradas.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {jobs.map((job) => (
                <article key={job.id} className="p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">
                        {job.title}
                      </h3>

                      <p className="mt-2 text-sm text-slate-600">
                        {job.location || "Ubicación no registrada"}
                      </p>

                      <p className="mt-2 text-sm text-slate-600">
                        Registrada el {formatDate(job.createdAt)}
                      </p>
                    </div>

                    <span className="inline-flex w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      {statusLabels[job.status] || job.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 text-sm md:grid-cols-4">
                    <Info label="Vacantes" value={String(job.vacanciesNumber)} />
                    <Info label="Edad" value={job.requiredAge} />
                    <Info label="Escolaridad" value={job.educationLevel} />
                    <Info
                      label="Sueldo"
                      value={
                        job.salary
                          ? `$${Number(job.salary).toLocaleString("es-MX")} ${
                              job.salaryType || ""
                            }`
                          : "No especificado"
                      }
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/company/jobs/${job.id}`}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
                    >
                      Ver detalle
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </CompanyLayout>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-3 text-4xl font-black text-slate-900">{value}</p>
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">
        {value || "No registrado"}
      </p>
    </div>
  );
}
