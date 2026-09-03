"use client";

import { CompanyLayout } from "@/components/company/CompanyLayout";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getCompanyApplications, getMyCompany } from "@/lib/api";
import { JobApplication } from "@/types/application";
import { Company } from "@/types/company";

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

function getCandidateName(application: JobApplication) {
  const candidate = application.candidate;

  if (!candidate) {
    return "Candidato no disponible";
  }

  return [
    candidate.firstName,
    candidate.paternalSurname,
    candidate.maternalSurname,
  ]
    .filter(Boolean)
    .join(" ");
}

export default function CompanyDashboardPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("bolsa_user");

    if (!storedUser) {
      router.replace("/auth/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser) as { role?: string };

      if (user.role !== "COMPANY") {
        router.replace("/auth/login");
        return;
      }
    } catch {
      localStorage.removeItem("bolsa_token");
      localStorage.removeItem("bolsa_user");
      router.replace("/auth/login");
      return;
    }

    const loadApplications = async () => {
      try {
        const companyData = await getMyCompany();
        setCompany(companyData);
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudo cargar la información de la empresa");
      }

      try {
        const applicationsData = await getCompanyApplications();
        setApplications(applicationsData);
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudieron cargar las postulaciones");
      } finally {
        setIsLoading(false);
      }
    };

    loadApplications();
  }, [router]);

  const metrics = useMemo(() => {
    const total = applications.length;
    const sent = applications.filter((item) => item.status === "SENT").length;
    const reviewed = applications.filter(
      (item) => item.status === "REVIEWED"
    ).length;
    const contacted = applications.filter(
      (item) => item.status === "CONTACTED"
    ).length;

    return {
      total,
      sent,
      reviewed,
      contacted,
    };
  }, [applications]);

  const handleLogout = () => {
    localStorage.removeItem("bolsa_token");
    localStorage.removeItem("bolsa_user");

    toast.success("Sesión cerrada correctamente");
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <CompanyLayout>
      <section className="mx-auto max-w-7xl">
        <div className="mb-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Portal empresa
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
                Dashboard de empresa
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Consulta las postulaciones recibidas en tus vacantes publicadas.
              </p>
              {company && (
                <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-900">
                    {company.businessName}
                  </p>

                  <p className="text-sm text-slate-600">
                    {company.user.email}
                  </p>
                </div>
              )}
              {company && (
                <div className="mt-4">
                  <span
                    className={`inline-flex rounded-full px-4 py-2 text-xs font-bold ${
                      company.status === "APPROVED"
                        ? "bg-green-100 text-green-700"
                        : company.status === "PENDING"
                        ? "bg-yellow-100 text-yellow-700"
                        : company.status === "REJECTED"
                        ? "bg-red-100 text-red-700"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    Estatus empresa: {company.status}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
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

        <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-4">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-bold uppercase text-slate-400">
              Total postulaciones
            </p>
            <p className="mt-3 text-4xl font-black text-slate-900">
              {metrics.total}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-bold uppercase text-slate-400">
              Enviadas
            </p>
            <p className="mt-3 text-4xl font-black text-slate-900">
              {metrics.sent}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-bold uppercase text-slate-400">
              Revisadas
            </p>
            <p className="mt-3 text-4xl font-black text-slate-900">
              {metrics.reviewed}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-bold uppercase text-slate-400">
              Contactadas
            </p>
            <p className="mt-3 text-4xl font-black text-slate-900">
              {metrics.contacted}
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-black text-slate-900">
              Postulaciones recibidas
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Lista de candidatos que se han postulado a tus vacantes.
            </p>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-sm font-semibold text-slate-600">
              Cargando postulaciones...
            </div>
          ) : applications.length === 0 ? (
            <div className="p-10 text-center text-sm font-semibold text-slate-700">
              Aún no tienes postulaciones recibidas.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {applications.map((application) => (
                <article key={application.id} className="p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">
                        {getCandidateName(application)}
                      </h3>

                      <p className="mt-1 text-sm font-semibold text-slate-600">
                        {application.candidate?.user?.email ||
                          "Correo no disponible"}
                      </p>

                      <p className="mt-3 text-sm text-slate-600">
                        Vacante:{" "}
                        <span className="font-semibold text-slate-900">
                          {application.job?.title || "Vacante no disponible"}
                        </span>
                      </p>
                    </div>

                    <span className="inline-flex w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      {statusLabels[application.status] || application.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 text-sm md:grid-cols-4">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Fecha
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {formatDate(application.createdAt)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Teléfono
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {application.candidate?.mobilePhone || "No registrado"}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Escolaridad
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {application.candidate?.educationLevel ||
                          "No registrada"}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Puesto deseado
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {application.candidate?.desiredPosition ||
                          "No registrado"}
                      </p>
                    </div>
                  </div>

                  {application.message && (
                    <div className="mt-5 rounded-2xl border border-slate-200 p-4">
                      <p className="text-xs font-bold uppercase text-slate-400">
                        Mensaje del candidato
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
    </CompanyLayout>
  );
}
