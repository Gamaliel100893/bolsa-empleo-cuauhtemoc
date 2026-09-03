"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import {
  getCompanyApplications,
  getMyCompanyJobs,
  updateCompanyApplicationStatus,
} from "@/lib/api";
import { JobApplication } from "@/types/application";
import { JobVacancy } from "@/types/job";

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
    month: "long",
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

export default function CompanyJobApplicationsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [jobs, setJobs] = useState<JobVacancy[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [jobsData, applicationsData] = await Promise.all([
          getMyCompanyJobs(),
          getCompanyApplications(),
        ]);

        setJobs(jobsData);
        setApplications(applicationsData);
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

    loadData();
  }, [router]);

  const job = useMemo(
    () => jobs.find((item) => item.id === params.id),
    [jobs, params.id]
  );

  const filteredApplications = useMemo(
    () =>
      applications.filter((application) => application.job.id === params.id),
    [applications, params.id]
  );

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
      <section className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Portal empresa
            </p>

            <h1 className="mt-2 text-3xl font-black text-slate-900">
              Postulaciones por vacante
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Consulta las personas candidatas que se postularon a esta vacante.
            </p>
          </div>

          <Link
            href={job ? `/company/jobs/${job.id}` : "/company/jobs"}
            className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Volver
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
            Cargando postulaciones...
          </div>
        ) : !job ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-semibold text-slate-700">
              Vacante no encontrada.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Vacante
              </p>

              <h2 className="mt-2 text-2xl font-black text-slate-900">
                {job.title}
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                Total postulaciones:{" "}
                <span className="font-bold text-slate-900">
                  {filteredApplications.length}
                </span>
              </p>
            </div>

            <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
              <div className="border-b border-slate-200 p-6">
                <h3 className="text-xl font-black text-slate-900">
                  Candidatos postulados
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  Seguimiento inicial de personas interesadas en la vacante.
                </p>
              </div>

              {filteredApplications.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    Esta vacante aún no tiene postulaciones.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {filteredApplications.map((application) => (
                    <article key={application.id} className="p-6">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <h4 className="text-lg font-black text-slate-900">
                            {getCandidateName(application)}
                          </h4>

                          <p className="mt-2 text-sm text-slate-600">
                            {application.candidate.user?.email ||
                              "Correo no registrado"}
                          </p>

                          <p className="mt-2 text-sm text-slate-600">
                            Postulación enviada el{" "}
                            {formatDate(application.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-col items-start gap-3 lg:items-end">
                          <span className="inline-flex w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                            {statusLabels[application.status] || application.status}
                          </span>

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

                      <div className="mt-5 grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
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
          </div>
        )}
      </section>
    </CompanyLayout>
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
