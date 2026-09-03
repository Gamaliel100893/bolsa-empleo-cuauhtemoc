"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import { getMyCompany, updateMyCompanyProfile } from "@/lib/api";
import { Company } from "@/types/company";

type CompanyForm = {
  businessName: string;
  commercialName: string;
  rfc: string;
  businessSector: string;
  phone: string;
  email: string;
  recruiterName: string;
  interviewHours: string;
  street: string;
  postalCode: string;
  colony: string;
  municipality: string;
  state: string;
};

const emptyForm: CompanyForm = {
  businessName: "",
  commercialName: "",
  rfc: "",
  businessSector: "",
  phone: "",
  email: "",
  recruiterName: "",
  interviewHours: "",
  street: "",
  postalCode: "",
  colony: "",
  municipality: "",
  state: "",
};

function toForm(company: Company): CompanyForm {
  return {
    businessName: company.businessName || "",
    commercialName: company.commercialName || "",
    rfc: company.rfc || "",
    businessSector: company.businessSector || "",
    phone: company.phone || "",
    email: company.email || company.user?.email || "",
    recruiterName: company.recruiterName || "",
    interviewHours: company.interviewHours || "",
    street: company.street || "",
    postalCode: company.postalCode || "",
    colony: company.colony || "",
    municipality: company.municipality || "",
    state: company.state || "",
  };
}

export default function EditCompanyProfilePage() {
  const router = useRouter();

  const [company, setCompany] = useState<Company | null>(null);
  const [form, setForm] = useState<CompanyForm>(emptyForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const data = await getMyCompany();
        setCompany(data);
        setForm(toForm(data));
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudo cargar el perfil de empresa");
      } finally {
        setIsLoading(false);
      }
    };

    loadCompany();
  }, [router]);

  const updateField = (field: keyof CompanyForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.businessName.trim()) {
      toast.error("La razón social es obligatoria");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateMyCompanyProfile(form);
      toast.success("Perfil actualizado correctamente");
      router.push("/company/profile");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Error al actualizar perfil de empresa"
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
              Editar perfil de empresa
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Actualiza los datos de contacto, ubicación y reclutamiento de tu
              empresa.
            </p>
          </div>

          <Link
            href="/company/profile"
            className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Volver
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
            Cargando perfil...
          </div>
        ) : !company ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
            No se encontró información de la empresa.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200"
          >
            <FormSection
              title="Datos generales"
              description="Información principal de la empresa."
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Input
                  label="Razón social *"
                  value={form.businessName}
                  onChange={(value) => updateField("businessName", value)}
                />

                <Input
                  label="Nombre comercial"
                  value={form.commercialName}
                  onChange={(value) => updateField("commercialName", value)}
                />

                <Input
                  label="RFC"
                  value={form.rfc}
                  onChange={(value) => updateField("rfc", value)}
                />

                <Input
                  label="Giro comercial"
                  value={form.businessSector}
                  onChange={(value) => updateField("businessSector", value)}
                />

                <Input
                  label="Correo de contacto"
                  value={form.email}
                  onChange={(value) => updateField("email", value)}
                />

                <Input
                  label="Teléfono"
                  value={form.phone}
                  onChange={(value) => updateField("phone", value)}
                />
              </div>
            </FormSection>

            <FormSection
              title="Reclutamiento"
              description="Datos de contacto para entrevistas y seguimiento."
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Input
                  label="Responsable / reclutador"
                  value={form.recruiterName}
                  onChange={(value) => updateField("recruiterName", value)}
                />

                <Input
                  label="Horario de entrevista"
                  value={form.interviewHours}
                  onChange={(value) => updateField("interviewHours", value)}
                />
              </div>
            </FormSection>

            <FormSection title="Dirección" description="Ubicación registrada.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Input
                  label="Calle"
                  value={form.street}
                  onChange={(value) => updateField("street", value)}
                />

                <Input
                  label="Código postal"
                  value={form.postalCode}
                  onChange={(value) => updateField("postalCode", value)}
                />

                <Input
                  label="Colonia"
                  value={form.colony}
                  onChange={(value) => updateField("colony", value)}
                />

                <Input
                  label="Alcaldía / Municipio"
                  value={form.municipality}
                  onChange={(value) => updateField("municipality", value)}
                />

                <Input
                  label="Estado"
                  value={form.state}
                  onChange={(value) => updateField("state", value)}
                />
              </div>
            </FormSection>

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
              <Link
                href="/company/profile"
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
    </CompanyLayout>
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
      />
    </label>
  );
}
