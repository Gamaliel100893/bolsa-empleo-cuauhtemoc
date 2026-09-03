"use client";

import { getFileUrl } from "@/lib/files";
import Link from "next/link";
import { ChangeEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getMyCandidate, uploadMyCandidateCv } from "@/lib/api";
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

export default function CandidateProfilePage() {
  const router = useRouter();
  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCandidate = async () => {
      try {
        const data = await getMyCandidate();
        setCandidate(data);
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

  const handleLogout = () => {
    localStorage.removeItem("bolsa_token");
    localStorage.removeItem("bolsa_user");

    toast.success("Sesión cerrada correctamente");
    router.push("/auth/login");
    router.refresh();
  };

  const handleCvUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      toast.error("Solo se permiten archivos PDF");
      return;
    }

    try {
      const updatedCandidate = await uploadMyCandidateCv(file);

      setCandidate(updatedCandidate);

      toast.success("CV cargado correctamente");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Error al cargar CV"
      );
    }

    event.target.value = "";
  };

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <section className="mx-auto max-w-6xl">
        <div className="mb-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Bolsa de Empleo
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
                Mi perfil
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Consulta y mantén actualizada tu información laboral y de contacto.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/portal/jobs"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-4 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Ver vacantes
              </Link>

              <Link
                href="/portal/my-applications"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-4 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Mis postulaciones
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-2xl border border-slate-300 bg-white px-5 py-4 text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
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

                <Link
                  href="/portal/profile/edit"
                  className="rounded-2xl bg-slate-900 px-5 py-4 text-center text-sm font-bold text-white hover:bg-slate-700"
                >
                  Editar perfil
                </Link>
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
                  <Info label="RFC" value={candidate.rfc} />
                  <Info label="CURP" value={candidate.curp} />
                  <Info label="Género" value={candidate.gender} />
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h3 className="text-lg font-black text-slate-900">
                  Contacto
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
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      Mi CV
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      Mantén actualizado tu currículum para mejorar tus oportunidades laborales.
                    </p>
                  </div>

                  <label className="cursor-pointer rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700">
                    {candidate.documents?.some((doc) => doc.type === "CV")
                      ? "Reemplazar CV"
                      : "Subir CV"}

                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={handleCvUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {candidate.documents?.find((doc) => doc.type === "CV") ? (
                  (() => {
                    const cv = candidate.documents!.find(
                      (doc) => doc.type === "CV"
                    )!;

                    return (
                      <div className="mt-6 rounded-2xl bg-slate-50 p-5">
                        <p className="font-semibold text-slate-900">
                          {cv.fileName}
                        </p>

                        <p className="mt-1 text-sm text-slate-600">
                          Cargado:{" "}
                          {new Date(cv.createdAt).toLocaleDateString("es-MX")}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-3">
                          <a
                            href={getFileUrl(cv.filePath)}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
                          >
                            Ver CV
                          </a>

                          <a
                            href={getFileUrl(cv.filePath)}
                            download
                            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
                          >
                            Descargar CV
                          </a>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">
                    No has cargado un CV.
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </section>
    </main>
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
