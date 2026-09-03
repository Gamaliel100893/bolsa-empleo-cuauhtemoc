"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getMyCandidate, updateMyCandidate } from "@/lib/api";
import { CandidateProfile } from "@/types/candidate";

type CandidateForm = {
  firstName: string;
  paternalSurname: string;
  maternalSurname: string;
  birthDate: string;
  gender: string;
  phone: string;
  mobilePhone: string;
  rfc: string;
  curp: string;
  educationLevel: string;
  workExperience: string;
  desiredPosition: string;
  expectedSalary: string;
  availability: string;
  skills: string;
  street: string;
  postalCode: string;
  colony: string;
  municipality: string;
  state: string;
};

const emptyForm: CandidateForm = {
  firstName: "",
  paternalSurname: "",
  maternalSurname: "",
  birthDate: "",
  gender: "",
  phone: "",
  mobilePhone: "",
  rfc: "",
  curp: "",
  educationLevel: "",
  workExperience: "",
  desiredPosition: "",
  expectedSalary: "",
  availability: "",
  skills: "",
  street: "",
  postalCode: "",
  colony: "",
  municipality: "",
  state: "",
};

function toForm(candidate: CandidateProfile): CandidateForm {
  return {
    firstName: candidate.firstName || "",
    paternalSurname: candidate.paternalSurname || "",
    maternalSurname: candidate.maternalSurname || "",
    birthDate: candidate.birthDate ? candidate.birthDate.slice(0, 10) : "",
    gender: candidate.gender || "",
    phone: candidate.phone || "",
    mobilePhone: candidate.mobilePhone || "",
    rfc: candidate.rfc || "",
    curp: candidate.curp || "",
    educationLevel: candidate.educationLevel || "",
    workExperience: candidate.workExperience || "",
    desiredPosition: candidate.desiredPosition || "",
    expectedSalary: candidate.expectedSalary ? String(candidate.expectedSalary) : "",
    availability: candidate.availability || "",
    skills: candidate.skills || "",
    street: candidate.street || "",
    postalCode: candidate.postalCode || "",
    colony: candidate.colony || "",
    municipality: candidate.municipality || "",
    state: candidate.state || "",
  };
}

export default function EditCandidateProfilePage() {
  const router = useRouter();

  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [form, setForm] = useState<CandidateForm>(emptyForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadCandidate = async () => {
      try {
        const data = await getMyCandidate();
        setCandidate(data);
        setForm(toForm(data));
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudo cargar tu perfil");
      } finally {
        setIsLoading(false);
      }
    };

    loadCandidate();
  }, [router]);

  const updateField = (field: keyof CandidateForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.firstName.trim()) {
      toast.error("El nombre es obligatorio");
      return;
    }

    if (!form.paternalSurname.trim()) {
      toast.error("El apellido paterno es obligatorio");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateMyCandidate(form);
      toast.success("Perfil actualizado correctamente");
      router.push("/portal/profile");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Error al actualizar tu perfil"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <section className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Portal candidato
            </p>

            <h1 className="mt-2 text-3xl font-black text-slate-900">
              Editar mi perfil
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Actualiza tus datos personales, laborales y de contacto.
            </p>
          </div>

          <Link
            href="/portal/profile"
            className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Volver
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
            Cargando perfil...
          </div>
        ) : !candidate ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
            No se encontró información del candidato.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200"
          >
            <FormSection
              title="Datos personales"
              description="Información básica del candidato."
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Input label="Nombre *" value={form.firstName} onChange={(value) => updateField("firstName", value)} />
                <Input label="Apellido paterno *" value={form.paternalSurname} onChange={(value) => updateField("paternalSurname", value)} />
                <Input label="Apellido materno" value={form.maternalSurname} onChange={(value) => updateField("maternalSurname", value)} />
                <Input label="Fecha de nacimiento" type="date" value={form.birthDate} onChange={(value) => updateField("birthDate", value)} />
                <Input label="Género" value={form.gender} onChange={(value) => updateField("gender", value)} />
                <Input label="RFC" value={form.rfc} onChange={(value) => updateField("rfc", value)} />
                <Input label="CURP" value={form.curp} onChange={(value) => updateField("curp", value)} />
              </div>
            </FormSection>

            <FormSection title="Contacto" description="Datos para que las empresas puedan contactarte.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Input label="Teléfono" value={form.phone} onChange={(value) => updateField("phone", value)} />
                <Input label="Celular" value={form.mobilePhone} onChange={(value) => updateField("mobilePhone", value)} />
                <Input label="Calle" value={form.street} onChange={(value) => updateField("street", value)} />
                <Input label="Código postal" value={form.postalCode} onChange={(value) => updateField("postalCode", value)} />
                <Input label="Colonia" value={form.colony} onChange={(value) => updateField("colony", value)} />
                <Input label="Alcaldía / Municipio" value={form.municipality} onChange={(value) => updateField("municipality", value)} />
                <Input label="Estado" value={form.state} onChange={(value) => updateField("state", value)} />
              </div>
            </FormSection>

            <FormSection title="Perfil laboral" description="Información para mejorar tus postulaciones.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Input label="Escolaridad" value={form.educationLevel} onChange={(value) => updateField("educationLevel", value)} />
                <Input label="Puesto deseado" value={form.desiredPosition} onChange={(value) => updateField("desiredPosition", value)} />
                <Input label="Sueldo esperado" type="number" value={form.expectedSalary} onChange={(value) => updateField("expectedSalary", value)} />
                <Input label="Disponibilidad" value={form.availability} onChange={(value) => updateField("availability", value)} />
                <Textarea label="Experiencia laboral" value={form.workExperience} onChange={(value) => updateField("workExperience", value)} />
                <Textarea label="Habilidades" value={form.skills} onChange={(value) => updateField("skills", value)} />
              </div>
            </FormSection>

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
              <Link
                href="/portal/profile"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {isSubmitting ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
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
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
      />
    </label>
  );
}

function Textarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block md:col-span-2">
      <span className="text-sm font-bold text-slate-700">{label}</span>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
      />
    </label>
  );
}
