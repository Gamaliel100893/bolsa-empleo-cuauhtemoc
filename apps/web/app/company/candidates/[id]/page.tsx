"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import { getCompanyCandidateById } from "@/lib/api";
import { getFileUrl } from "@/lib/files";
import { CandidateProfile } from "@/types/candidate";

function valueOrDash(value?: string | number | null) {
  if (value === null || value === undefined || value === "") {
    return "No especificado";
  }

  return String(value);
}

function fullName(candidate: CandidateProfile) {
  return [
    candidate.firstName,
    candidate.paternalSurname,
    candidate.maternalSurname,
  ]
    .filter(Boolean)
    .join(" ");
}

function formatDate(date?: string | null) {
  if (!date) {
    return "No especificado";
  }

  return new Date(date).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function CompanyCandidateProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);

  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCandidate = async () => {
      try {
        const data = await getCompanyCandidateById(id);
        setCandidate(data);
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudo cargar el perfil del candidato");
      } finally {
        setIsLoading(false);
      }
    };

    loadCandidate();
  }, [id, router]);

  const cv = candidate?.documents?.find((document) => document.type === "CV");

  return (
    <CompanyLayout>
      <section className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Portal empresa
            </p>

            <h1 className="mt-2 text-3xl font-black text-slate-900">
              Perfil del candidato
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Consulta la información completa del candidato y su CV.
            </p>
          </div>

          <Link
            href="/company/applications"
            className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Volver a postulaciones
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
            Cargando candidato...
          </div>
        ) : !candidate ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
            No se encontró información del candidato.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">
                    {fullName(candidate)}
                  </h2>

                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    {candidate.user?.email || "Correo no disponible"}
                  </p>
                </div>

                {cv ? (
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={getFileUrl(cv.filePath)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
                    >
                      Ver CV
                    </a>

                    <a
                      href={getFileUrl(cv.filePath)}
                      download
                      className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700"
                    >
                      Descargar CV
                    </a>
                  </div>
                ) : (
                  <span className="rounded-2xl bg-yellow-100 px-5 py-3 text-sm font-bold text-yellow-700">
                    Sin CV cargado
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h3 className="text-lg font-black text-slate-900">
                  Datos personales
                </h3>

                <div className="mt-5 grid grid-cols-1 gap-4 text-sm">
                  <Info label="Nombre" value={candidate.firstName} />
                  <Info label="Apellido paterno" value={candidate.paternalSurname} />
                  <Info label="Apellido materno" value={candidate.maternalSurname} />
                  <Info label="Fecha de nacimiento" value={formatDate(candidate.birthDate)} />
                  <Info label="Género" value={candidate.gender} />
                  <Info label="RFC" value={candidate.rfc} />
                  <Info label="CURP" value={candidate.curp} />
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h3 className="text-lg font-black text-slate-900">
                  Contacto y domicilio
                </h3>

                <div className="mt-5 grid grid-cols-1 gap-4 text-sm">
                  <Info label="Teléfono" value={candidate.phone} />
                  <Info label="Celular" value={candidate.mobilePhone} />
                  <Info label="Calle" value={candidate.street} />
                  <Info label="Código postal" value={candidate.postalCode} />
                  <Info label="Colonia" value={candidate.colony} />
                  <Info label="Municipio" value={candidate.municipality} />
                  <Info label="Estado" value={candidate.state} />
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
                <h3 className="text-lg font-black text-slate-900">
                  Perfil laboral
                </h3>

                <div className="mt-5 grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                  <Info label="Escolaridad" value={candidate.educationLevel} />
                  <Info label="Puesto deseado" value={candidate.desiredPosition} />
                  <Info label="Sueldo esperado" value={candidate.expectedSalary} />
                  <Info label="Disponibilidad" value={candidate.availability} />
                  <Info label="Experiencia laboral" value={candidate.workExperience} />
                  <Info label="Habilidades" value={candidate.skills} />
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
                <h3 className="text-lg font-black text-slate-900">
                  Historial de postulaciones
                </h3>

                <div className="mt-5 divide-y divide-slate-200">
                  {candidate.applications && candidate.applications.length > 0 ? (
                    candidate.applications.map((application) => (
                      <div key={application.id} className="py-4 first:pt-0 last:pb-0">
                        <p className="font-bold text-slate-900">
                          {application.job?.title || "Vacante no disponible"}
                        </p>

                        <p className="mt-1 text-sm text-slate-600">
                          Estatus: {application.status}
                        </p>

                        <p className="mt-1 text-sm text-slate-600">
                          Fecha: {formatDate(application.createdAt)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-600">
                      Sin postulaciones registradas.
                    </p>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}
      </section>
    </CompanyLayout>
  );
}

function Info({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{valueOrDash(value)}</p>
    </div>
  );
}
