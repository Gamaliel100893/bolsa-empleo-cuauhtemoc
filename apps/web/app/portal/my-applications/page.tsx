"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getMyApplications } from "@/lib/api";
import { JobApplication } from "@/types/application";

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

export default function MyApplicationsPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadApplications = async () => {
      try {
        const data = await getMyApplications();
        setApplications(data);
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudieron cargar tus postulaciones");
      } finally {
        setIsLoading(false);
      }
    };

    loadApplications();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("bolsa_token");
    localStorage.removeItem("bolsa_user");

    toast.success("Sesión cerrada correctamente");
    router.push("/auth/login");
    router.refresh();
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
                Mis postulaciones
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Consulta el seguimiento de las vacantes a las que te has postulado.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/portal/jobs"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-4 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Ver vacantes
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

        <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
          {isLoading ? (
            <div className="p-8 text-center text-sm font-semibold text-slate-600">
              Cargando postulaciones...
            </div>
          ) : applications.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Aún no tienes postulaciones registradas.
              </p>

              <Link
                href="/portal/jobs"
                className="mt-5 inline-flex rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700"
              >
                Buscar vacantes
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {applications.map((application) => (
                <article key={application.id} className="p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h2 className="text-xl font-black text-slate-900">
                        {application.job?.title || "Vacante no disponible"}
                      </h2>

                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        {application.job?.company?.commercialName ||
                          application.job?.company?.businessName ||
                          "Empresa no especificada"}
                      </p>

                      <p className="mt-3 text-sm text-slate-600">
                        {application.job?.location || "Ubicación no especificada"}
                      </p>
                    </div>

                    <span className="inline-flex w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      {statusLabels[application.status] || application.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Fecha de postulación
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {formatDate(application.createdAt)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Sueldo
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {application.job?.salary
                          ? `$${Number(application.job.salary).toLocaleString(
                              "es-MX"
                            )} ${application.job.salaryType || ""}`
                          : "No especificado"}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Estatus vacante
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {application.job?.status || "No disponible"}
                      </p>
                    </div>
                  </div>

                  {application.message && (
                    <div className="mt-5 rounded-2xl border border-slate-200 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Mensaje enviado
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {application.message}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
