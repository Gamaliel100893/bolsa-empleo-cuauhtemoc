"use client";

import { useEffect, useState } from "react";
import { CompaniesTable } from "@/components/companies/CompaniesTable";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { getCompanies } from "@/lib/api";
import type { Company } from "@/types/company";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const data = await getCompanies();
        setCompanies(data);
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
      <section className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">
            Empresas
          </h1>

          <p className="mt-1 text-slate-500">
            Gestión y validación de empresas registradas.
          </p>
        </div>

        {loading ? (
          <div className="rounded-lg border p-6 text-center">
            Cargando empresas...
          </div>
        ) : (
          <CompaniesTable companies={companies} />
        )}
      </section>
    </AdminLayout>
  );
}