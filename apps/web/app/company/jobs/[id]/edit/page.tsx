"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import { JobForm } from "@/components/company/jobs/JobForm";
import { getMyCompanyJobs, updateCompanyJob } from "@/lib/api";
import { CreateJobPayload, JobVacancy } from "@/types/job";

const editableStatuses = ["DRAFT", "PENDING_REVIEW", "REJECTED"];

function toFormValues(job: JobVacancy): CreateJobPayload {
  return {
    title: job.title || "",
    description: job.description || "",
    vacanciesNumber: job.vacanciesNumber || 1,
    requiredAge: job.requiredAge || "",
    genderRequirement: job.genderRequirement || "",
    educationLevel: job.educationLevel || "",
    experience: job.experience || "",
    languages: job.languages || "",
    salary: job.salary ? Number(job.salary) : undefined,
    salaryType: job.salaryType || "",
    benefits: job.benefits || "",
    workSchedule: job.workSchedule || "",
    acceptsOlderAdults: Boolean(job.acceptsOlderAdults),
    acceptsDisability: Boolean(job.acceptsDisability),
    location: job.location || "",
    functions: job.functions || "",
    hrContactName: job.hrContactName || "",
    hrContactPhone: job.hrContactPhone || "",
    recruiterName: job.recruiterName || "",
    interviewAddress: job.interviewAddress || "",
    interviewSchedule: job.interviewSchedule || "",
  };
}

export default function EditCompanyJobPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [jobs, setJobs] = useState<JobVacancy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const canEdit = job ? editableStatuses.includes(job.status) : false;

  const handleSubmit = async (payload: CreateJobPayload) => {
      if (!payload.title.trim()) {
      toast.error("El título de la vacante es obligatorio");
      return;
    }

    if (!job || !canEdit) {
      toast.error("Esta vacante no puede editarse");
      return;
    }

    const payloadToSend = {
     ...payload,
     description:
     payload.functions?.trim() ||
     payload.title.trim(),
    };

    setIsSubmitting(true);

    try {
      await updateCompanyJob(job.id, payloadToSend);

      toast.success("Vacante actualizada y enviada a revisión");
      router.push(`/company/jobs/${job.id}`);
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "Error al actualizar vacante"
      );
    } finally {
      setIsSubmitting(false);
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
              Editar vacante
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Actualiza la información de la vacante. Después de guardar, volverá
              a revisión administrativa.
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
            Cargando vacante...
          </div>
        ) : !job ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-semibold text-slate-700">
              Vacante no encontrada.
            </p>
          </div>
        ) : !canEdit ? (
          <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-semibold text-slate-700">
              Esta vacante ya no puede editarse porque está publicada o cerrada.
            </p>

            <div className="mt-5">
              <Link
                href={`/company/jobs/${job.id}`}
                className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700"
              >
                Ver detalle
              </Link>
            </div>
          </div>
        ) : (
          <JobForm
            mode="edit"
            initialValues={toFormValues(job)}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
          />
        )}
      </section>
    </CompanyLayout>
  );
}
