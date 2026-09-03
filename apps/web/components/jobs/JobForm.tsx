"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createJob } from "@/lib/api";
import { CreateJobPayload } from "@/types/job";
import { Company } from "@/types/company";

type JobFormProps = {
  companies: Company[];
};

export function JobForm({ companies }: JobFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<CreateJobPayload>({
    companyId: companies[0]?.id || "",
    title: "",
    description: "",
    vacanciesNumber: 1,
    requiredAge: "",
    genderRequirement: "Indistinto",
    educationLevel: "",
    experience: "",
    languages: "",
    salary: undefined,
    salaryType: "Neto mensual",
    benefits: "",
    workSchedule: "",
    acceptsOlderAdults: false,
    acceptsDisability: false,
    location: "Cuauhtémoc, CDMX",
    functions: "",
    hrContactName: "",
    recruiterName: "",
    interviewAddress: "",
    interviewSchedule: "",
  });

  const updateField = (
    field: keyof CreateJobPayload,
    value: string | number | boolean | undefined
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.companyId) {
      toast.error("Selecciona una empresa");
      return;
    }

      if (!formData.title.trim()) {
      toast.error("El título y la descripción son obligatorios");
      return;
    }

    try {
      setIsSubmitting(true);

      await createJob({
        ...formData,
        description:
          formData.functions?.trim() ||
          formData.title.trim(),
        vacanciesNumber: Number(formData.vacanciesNumber || 1),
        salary:
          formData.salary === undefined || Number.isNaN(Number(formData.salary))
            ? undefined
            : Number(formData.salary),
      });

      toast.success("Vacante registrada correctamente");
      router.push("/jobs");
      router.refresh();
    } catch {
      toast.error("No se pudo registrar la vacante");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-bold text-slate-800">
          Información de la vacante
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Captura los datos principales de la vacante. Al guardar, quedará en
          revisión administrativa.
        </p>
      </div>

      <div className="lg:col-span-2">
        <label className="text-sm font-semibold text-slate-700">
          Empresa *
        </label>

        <select
          value={formData.companyId || ""}
          onChange={(event) => updateField("companyId", event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
        >
          <option value="">Selecciona una empresa</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.commercialName || company.businessName}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <label className="text-sm font-semibold text-slate-700">
            Título de la vacante *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="Ej. Auxiliar Administrativo"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">
            Número de vacantes
          </label>
          <input
            type="number"
            min={1}
            value={formData.vacanciesNumber || 1}
            onChange={(event) =>
              updateField("vacanciesNumber", Number(event.target.value))
            }
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>
        <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-700">
              Funciones a realizar
            </label>
            <textarea
              value={formData.functions || ""}
              onChange={(event) => updateField("functions", event.target.value)}
              rows={4}
              placeholder="Describe las funciones principales del puesto..."
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">
            Edad requerida
          </label>
          <input
            type="text"
            value={formData.requiredAge || ""}
            onChange={(event) => updateField("requiredAge", event.target.value)}
            placeholder="Ej. 18 a 35 años"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Género
          </label>
          <select
            value={formData.genderRequirement || "Indistinto"}
            onChange={(event) =>
              updateField("genderRequirement", event.target.value)
            }
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          >
            <option value="Indistinto">Indistinto</option>
            <option value="Masculino">Masculino</option>
            <option value="Femenino">Femenino</option>
            <option value="No especificado">No especificado</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Escolaridad
          </label>
          <input
            type="text"
            value={formData.educationLevel || ""}
            onChange={(event) =>
              updateField("educationLevel", event.target.value)
            }
            placeholder="Ej. Bachillerato concluido"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Experiencia
          </label>
          <input
            type="text"
            value={formData.experience || ""}
            onChange={(event) => updateField("experience", event.target.value)}
            placeholder="Ej. 6 meses"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Idiomas
          </label>
          <input
            type="text"
            value={formData.languages || ""}
            onChange={(event) => updateField("languages", event.target.value)}
            placeholder="Ej. No requerido"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Sueldo
          </label>
          <input
            type="number"
            min={0}
            value={formData.salary ?? ""}
            onChange={(event) =>
              updateField(
                "salary",
                event.target.value ? Number(event.target.value) : undefined
              )
            }
            placeholder="Ej. 8500"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Tipo de sueldo
          </label>
          <input
            type="text"
            value={formData.salaryType || ""}
            onChange={(event) => updateField("salaryType", event.target.value)}
            placeholder="Ej. Neto mensual"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Horario
          </label>
          <input
            type="text"
            value={formData.workSchedule || ""}
            onChange={(event) =>
              updateField("workSchedule", event.target.value)
            }
            placeholder="Ej. Lunes a viernes de 09:00 a 18:00"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Ubicación
          </label>
          <input
            type="text"
            value={formData.location || ""}
            onChange={(event) => updateField("location", event.target.value)}
            placeholder="Ej. Cuauhtémoc, CDMX"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
            <label className="text-sm font-semibold text-slate-700">
              Responsable de Recursos Humanos
            </label>
            <input
              type="text"
              value={formData.hrContactName || ""}
              onChange={(event) =>
                updateField("hrContactName", event.target.value)
              }
              placeholder="Ej. María Recursos Humanos"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
        </div>

        <div>
            <label className="text-sm font-semibold text-slate-700">
              Reclutador(a)
            </label>
            <input
              type="text"
              value={formData.recruiterName || ""}
              onChange={(event) =>
                updateField("recruiterName", event.target.value)
              }
              placeholder="Ej. Laura Reclutadora"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
        </div>

        <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-700">
              Dirección de entrevista
            </label>
            <textarea
              value={formData.interviewAddress || ""}
              onChange={(event) =>
                updateField("interviewAddress", event.target.value)
              }
              rows={3}
              placeholder="Ej. Av. Insurgentes Sur 123, Cuauhtémoc, CDMX"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
        </div>

        <div>
            <label className="text-sm font-semibold text-slate-700">
              Horario de entrevista
            </label>
            <input
              type="text"
              value={formData.interviewSchedule || ""}
              onChange={(event) =>
                updateField("interviewSchedule", event.target.value)
              }
              placeholder="Ej. Lunes a viernes de 10:00 a 14:00"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
        </div>

        <div className="lg:col-span-2">
          <label className="text-sm font-semibold text-slate-700">
            Prestaciones / beneficios
          </label>
          <textarea
            value={formData.benefits || ""}
            onChange={(event) => updateField("benefits", event.target.value)}
            rows={3}
            placeholder="Ej. Prestaciones de ley, vales, seguro..."
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(formData.acceptsOlderAdults)}
              onChange={(event) =>
                updateField("acceptsOlderAdults", event.target.checked)
              }
              className="h-4 w-4 rounded border-slate-300"
            />
            Acepta personas adultas mayores
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(formData.acceptsDisability)}
              onChange={(event) =>
                updateField("acceptsDisability", event.target.checked)
              }
              className="h-4 w-4 rounded border-slate-300"
            />
            Acepta personas con discapacidad
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/jobs")}
          className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Guardando..." : "Guardar vacante"}
        </button>
      </div>
    </form>
  );
}
