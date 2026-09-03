"use client";

import { useEffect, useState } from "react";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { JobsChart } from "@/components/dashboard/JobsChart";
import { MetricsFilters } from "@/components/dashboard/MetricsFilters";
import { ReportActions } from "@/components/dashboard/ReportActions";
import { getAdminMetrics } from "@/lib/api";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { AdminMetrics } from "@/types/metrics";

export default function Home() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      try {
        const data = await getAdminMetrics();
        setMetrics(data);
      } catch {
        window.location.href = "/auth/login";
      } finally {
        setIsLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <AdminLayout>
        <section className="mx-auto max-w-7xl">
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600 shadow-sm">
            Cargando dashboard...
          </div>
        </section>
      </AdminLayout>
    );
  }

  if (!metrics) {
    return null;
  }

  return (
    <AdminLayout>
      <section className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Resumen General
            </h2>

            <p className="mt-1 text-slate-500">
              Métricas generales de la plataforma
            </p>
          </div>

          <ReportActions />
        </div>

        <div className="mb-8">
          <MetricsFilters />
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <strong>Filtros aplicados:</strong>{" "}
          Fecha inicial: {metrics.filters.startDate || "Sin filtro"} | Fecha
          final: {metrics.filters.endDate || "Sin filtro"}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Usuarios"
            value={metrics.users.total}
            description="Usuarios registrados"
          />

          <KpiCard
            title="Empresas"
            value={metrics.companies.total}
            description="Empresas registradas"
          />

          <KpiCard
            title="Vacantes"
            value={metrics.jobs.total}
            description="Vacantes totales"
          />

          <KpiCard
            title="Postulaciones"
            value={metrics.applications.total}
            description="Postulaciones registradas"
          />

          <KpiCard
            title="Empresas aprobadas"
            value={metrics.companies.approved}
            description="Empresas activas"
          />

          <KpiCard
            title="Empresas pendientes"
            value={metrics.companies.pending}
            description="Pendientes de revisión"
          />

          <KpiCard
            title="Vacantes publicadas"
            value={metrics.jobs.published}
            description="Vacantes visibles"
          />

          <KpiCard
            title="Vacantes pendientes"
            value={metrics.jobs.pendingReview}
            description="Pendientes de aprobación"
          />
        </div>

        <div className="mt-10">
          <JobsChart
            published={metrics.jobs.published}
            pending={metrics.jobs.pendingReview}
            rejected={metrics.jobs.rejected}
          />
        </div>
      </section>
    </AdminLayout>
  );
}