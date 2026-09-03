"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import { JobForm } from "@/components/company/jobs/JobForm";
import { createJob } from "@/lib/api";
import { CreateJobPayload } from "@/types/job";

const initialForm: CreateJobPayload = {
  title: "",
  description: "",
  vacanciesNumber: 1,
  requiredAge: "",
  genderRequirement: "",
  educationLevel: "",
  experience: "",
  languages: "",
  salary: undefined,
  salaryType: "",
  benefits: "",
  workSchedule: "",
  acceptsOlderAdults: false,
  acceptsDisability: false,
  location: "",
  functions: "",
  hrContactName: "",
  recruiterName: "",
  interviewAddress: "",
  interviewSchedule: "",
};

export default function CreateCompanyJobPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (payload: CreateJobPayload) => {
    if (!payload.title.trim()) {
      toast.error("El título de la vacante es obligatorio");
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
       await createJob(payloadToSend);

      toast.success("Vacante enviada a revisión");
      router.push("/company/jobs");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "Error al crear vacante"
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
              Nueva vacante
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Registra una nueva vacante. La administración revisará la
              información antes de publicarla.
            </p>
          </div>

          <Link
            href="/company/jobs"
            className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Volver
          </Link>
        </div>

        <JobForm
          mode="create"
          initialValues={initialForm}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
        />
      </section>
    </CompanyLayout>
  );
}