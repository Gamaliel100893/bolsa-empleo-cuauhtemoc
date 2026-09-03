"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import {
  closeCompanyJob,
  getMyCompanyJobs,
  reopenCompanyJob,
} from "@/lib/api";
import { JobVacancy } from "@/types/job";

const statusLabels: Record<string, string> = {
  DRAFT: "Borrador",
  PENDING_REVIEW: "En revisión",
  PUBLISHED: "Publicada",
  CLOSED: "Cerrada",
  REJECTED: "Rechazada",
};

function formatDate(date?: string | null) {
  if (!date) return "No registrada";

  return new Date(date).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function CompanyJobDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [jobs, setJobs] = useState<JobVacancy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const [isReopening, setIsReopening] = useState(false);

  useEffect(() => {
    const loadJob = async () => {
      try {
        const data = await getMyCompanyJobs();
        setJobs(data);
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudo cargar la vacante");
      } finally {
        setIsLoading(false);
      }
    };

    loadJob();
  }, [router]);

  const job = useMemo(
    () => jobs.find((item) => item.id === params.id),
    [jobs, params.id]
  );

  const handleCloseJob = async () => {
    if (!job) return;

    const confirmClose = window.confirm(
      "¿Seguro que deseas cerrar esta vacante? Ya no aparecerá públicamente, pero se conservará el historial."
    );

    if (!confirmClose) {
      return;
    }

    setIsClosing(true);

    try {
      const updatedJob = await closeCompanyJob(job.id);
      setJobs((current) =>
        current.map((item) => (item.id === job.id ? updatedJob : item))
      );
      toast.success("Vacante cerrada correctamente");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(error instanceof Error ? error.message : "Error al cerrar vacante");
    } finally {
      setIsClosing(false);
    }
  };

  const handleReopenJob = async () => {
    if (!job) return;

    const confirmReopen = window.confirm(
      "¿Seguro que deseas reenviar esta vacante a revisión? El administrador deberá aprobarla nuevamente antes de publicarse."
    );

    if (!confirmReopen) {
      return;
    }

    setIsReopening(true);

    try {
      const updatedJob = await reopenCompanyJob(job.id);
      setJobs((current) =>
        current.map((item) => (item.id === job.id ? updatedJob : item))
      );
      toast.success("Vacante reenviada a revisión");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Error al reenviar vacante a revisión"
      );
    } finally {
      setIsReopening(false);
    }
  };

  return (
    <CompanyLayout>
      <section className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Portal empresa
            </p>

            <h1 className="mt-2 text-3xl font-black text-slate-900">
              Detalle de vacante
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Consulta la información registrada y el estatus actual.
            </p>
          </div>

          <Link
            href="/company/jobs"
            className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Volver
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
            Cargando vacante...
          </div>
        ) : !job ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-semibold text-slate-700">
              Vacante no encontrada.
            </p>
          </div>
        ) : (
          <div className="space-y-8 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h2 className="text-2xl font-black text-slate-900">
                  {job.title}
                </h2>

                <p className="mt-2 text-sm text-slate-600">
                  Registrada el {formatDate(job.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {["DRAFT", "PENDING_REVIEW", "REJECTED"].includes(job.status) && (
                  <Link
                    href={`/company/jobs/${job.id}/edit`}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700"
                  >
                    Editar
                  </Link>
                )}
                {job.status === "PUBLISHED" && (
                  <Link
                    href={`/company/jobs/${job.id}/applications`}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Ver postulaciones
                  </Link>
                )}
                {job.status === "PUBLISHED" && (
                  <button
                    type="button"
                    onClick={handleCloseJob}
                    disabled={isClosing}
                    className="rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-red-300"
                  >
                    {isClosing ? "Cerrando..." : "Cerrar vacante"}
                  </button>
                )}
                {job.status === "CLOSED" && (
                  <button
                    type="button"
                    onClick={handleReopenJob}
                    disabled={isReopening}
                    className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-blue-300"
                  >
                    {isReopening ? "Reenviando..." : "Reabrir vacante"}
                  </button>
                )}
                <span className="inline-flex w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                  {statusLabels[job.status] || job.status}
                </span>
              </div>
            </div>

            {job.status === "REJECTED" && job.reviewNotes && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                <p className="text-sm font-black uppercase tracking-wide text-red-700">
                  Vacante rechazada
                </p>

                <p className="mt-3 text-sm leading-6 text-red-800">
                  Tu vacante requiere correcciones antes de ser publicada.
                </p>

                <div className="mt-4 rounded-xl bg-white p-4 ring-1 ring-red-200">
                  <p className="text-xs font-bold uppercase tracking-wide text-red-500">
                    Observaciones administrativas
                  </p>

                  <p className="mt-2 whitespace-pre-line text-sm font-semibold text-slate-800">
                    {job.reviewNotes}
                  </p>
                </div>

                <p className="mt-4 text-xs font-semibold text-red-600">
                  Corrige la información de la vacante y vuelve a enviarla a revisión.
                </p>
              </div>
            )}

            <DetailSection title="Información general">
              <Detail label="Descripción" value={job.description} />
              <Detail label="Funciones" value={job.functions} />
              <Detail label="Ubicación" value={job.location} />
              <Detail label="Vacantes" value={String(job.vacanciesNumber)} />
            </DetailSection>

            <DetailSection title="Perfil requerido">
              <Detail label="Edad" value={job.requiredAge} />
              <Detail label="Género" value={job.genderRequirement} />
              <Detail label="Escolaridad" value={job.educationLevel} />
              <Detail label="Experiencia" value={job.experience} />
              <Detail label="Idiomas" value={job.languages} />
              <Detail
                label="Adultos mayores"
                value={job.acceptsOlderAdults ? "Sí" : "No"}
              />
              <Detail
                label="Personas con discapacidad"
                value={job.acceptsDisability ? "Sí" : "No"}
              />
            </DetailSection>

            <DetailSection title="Condiciones laborales">
              <Detail
                label="Sueldo"
                value={
                  job.salary
                    ? `$${Number(job.salary).toLocaleString("es-MX")} ${
                        job.salaryType || ""
                      }`
                    : null
                }
              />
              <Detail label="Horario" value={job.workSchedule} />
              <Detail label="Prestaciones" value={job.benefits} />
            </DetailSection>

            <DetailSection title="Contacto y entrevista">
              <Detail label="Contacto RH" value={job.hrContactName} />
              <Detail label="Teléfono de contacto" value={job.hrContactPhone} />
              <Detail label="Reclutador" value={job.recruiterName} />
              <Detail label="Dirección" value={job.interviewAddress} />
              <Detail label="Horario" value={job.interviewSchedule} />
            </DetailSection>
          </div>
        )}
      </section>
    </CompanyLayout>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="mb-4 text-xl font-black text-slate-900">{title}</h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-1 whitespace-pre-line text-sm font-semibold text-slate-800">
        {value || "No registrado"}
      </p>
    </div>
  );
}
