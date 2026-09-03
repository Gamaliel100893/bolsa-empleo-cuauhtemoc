"use client";

import { useEffect, useState } from "react";
import { JobForm } from "@/components/jobs/JobForm";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { getCompanies } from "@/lib/api";
import type { Company } from "@/types/company";

export default function CreateJobPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const data = await getCompanies();
        const approvedCompanies = data.filter(
          (company) => company.status === "APPROVED"
        );

        setCompanies(approvedCompanies);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadCompanies();
  }, []);

  return (
    <AdminLayout>
      <section className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">
            Nueva vacante
          </h1>

          <p className="mt-1 text-slate-500">
            Registra una nueva vacante para revisión administrativa antes de su
            publicación.
          </p>
        </div>

        {loading ? (
          <div className="rounded-lg border p-6 text-center">
            Cargando empresas...
          </div>
        ) : (
          <JobForm companies={companies} />
        )}
      </section>
    </AdminLayout>
  );
}