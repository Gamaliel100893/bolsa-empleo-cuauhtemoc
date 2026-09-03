"use client";

import { FormEvent, ReactNode, useState } from "react";
import Link from "next/link";
import { CreateJobPayload } from "@/types/job";

export type JobFormMode = "create" | "edit";

type JobFormProps = {
  mode: JobFormMode;
  initialValues: CreateJobPayload;
  isSubmitting: boolean;
  onSubmit: (payload: CreateJobPayload) => Promise<void>;
};

export function JobForm({
  mode,
  initialValues,
  isSubmitting,
  onSubmit,
}: JobFormProps) {
  const [form, setForm] = useState<CreateJobPayload>(initialValues);

  const updateField = (
    field: keyof CreateJobPayload,
    value: string | number | boolean | undefined
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    await onSubmit({
      ...form,
      salary: form.salary ? Number(form.salary) : undefined,
      vacanciesNumber: form.vacanciesNumber
        ? Number(form.vacanciesNumber)
        : 1,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200"
    >
      <FormSection
        title="Información general"
        description="Datos principales de la vacante."
      >
        <Input
          label="Título de la vacante *"
          value={form.title}
          onChange={(value) => updateField("title", value)}
          placeholder="Ej. Auxiliar administrativo"
        />

        <Textarea
          label="Funciones"
          value={form.functions}
          onChange={(value) => updateField("functions", value)}
          placeholder="Actividades principales del puesto."
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            label="Número de vacantes"
            type="number"
            value={String(form.vacanciesNumber || 1)}
            onChange={(value) => updateField("vacanciesNumber", Number(value))}
          />

          <Input
            label="Ubicación"
            value={form.location}
            onChange={(value) => updateField("location", value)}
            placeholder="Ej. Alcaldía Cuauhtémoc"
          />
        </div>
      </FormSection>

      <FormSection
        title="Perfil requerido"
        description="Requisitos del candidato."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            label="Edad requerida"
            value={form.requiredAge}
            onChange={(value) => updateField("requiredAge", value)}
            placeholder="Ej. 18 a 35 años"
          />

          <Input
            label="Género"
            value={form.genderRequirement}
            onChange={(value) => updateField("genderRequirement", value)}
            placeholder="Ej. Indistinto"
          />

          <Input
            label="Escolaridad"
            value={form.educationLevel}
            onChange={(value) => updateField("educationLevel", value)}
            placeholder="Ej. Bachillerato concluido"
          />

          <Input
            label="Experiencia"
            value={form.experience}
            onChange={(value) => updateField("experience", value)}
            placeholder="Ej. 6 meses"
          />

          <Input
            label="Idiomas"
            value={form.languages}
            onChange={(value) => updateField("languages", value)}
            placeholder="Ej. No requerido"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Checkbox
            label="Acepta personas adultas mayores"
            checked={Boolean(form.acceptsOlderAdults)}
            onChange={(checked) => updateField("acceptsOlderAdults", checked)}
          />

          <Checkbox
            label="Acepta personas con discapacidad"
            checked={Boolean(form.acceptsDisability)}
            onChange={(checked) => updateField("acceptsDisability", checked)}
          />
        </div>
      </FormSection>

      <FormSection
        title="Condiciones laborales"
        description="Sueldo, horario y prestaciones."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            label="Sueldo"
            type="number"
            value={form.salary ? String(form.salary) : ""}
            onChange={(value) =>
              updateField("salary", value ? Number(value) : undefined)
            }
            placeholder="Ej. 8500"
          />

          <Input
            label="Tipo de sueldo"
            value={form.salaryType}
            onChange={(value) => updateField("salaryType", value)}
            placeholder="Ej. Neto mensual"
          />

          <Input
            label="Horario"
            value={form.workSchedule}
            onChange={(value) => updateField("workSchedule", value)}
            placeholder="Ej. Lunes a viernes de 9:00 a 18:00"
          />
        </div>

        <Textarea
          label="Prestaciones"
          value={form.benefits}
          onChange={(value) => updateField("benefits", value)}
          placeholder="Ej. Prestaciones de ley, bonos, comedor, etc."
        />
      </FormSection>

      <FormSection
        title="Contacto y entrevista"
        description="Información para seguimiento interno."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            label="Contacto RH"
            value={form.hrContactName}
            onChange={(value) => updateField("hrContactName", value)}
            placeholder="Nombre de contacto RH"
          />

          <Input
            label="Teléfono de contacto"
            value={form.hrContactPhone}
            onChange={(value) => updateField("hrContactPhone", value)}
            placeholder="Ej. 55 1234 5678"
          />

          <Input
            label="Reclutador"
            value={form.recruiterName}
            onChange={(value) => updateField("recruiterName", value)}
            placeholder="Nombre del reclutador"
          />
        </div>

        <Textarea
          label="Dirección de entrevista"
          value={form.interviewAddress}
          onChange={(value) => updateField("interviewAddress", value)}
          placeholder="Dirección o modalidad de entrevista."
        />

        <Textarea
          label="Horario de entrevista"
          value={form.interviewSchedule}
          onChange={(value) => updateField("interviewSchedule", value)}
          placeholder="Días y horarios disponibles para entrevista."
        />
      </FormSection>

      <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
        <Link
          href="/company/jobs"
          className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
        >
          Cancelar
        </Link>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isSubmitting
            ? "Guardando..."
            : mode === "create"
              ? "Enviar a revisión"
              : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5 border-b border-slate-200 pb-8 last:border-b-0 last:pb-0">
      <div>
        <h2 className="text-xl font-black text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>

      {children}
    </section>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <input
        type={type}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
      />
    </label>
  );
}

function Textarea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <textarea
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
      />
    </label>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 rounded border-slate-300"
      />
      {label}
    </label>
  );
}
