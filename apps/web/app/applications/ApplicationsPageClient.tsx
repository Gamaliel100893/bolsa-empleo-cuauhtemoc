"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApplicationsTable } from "@/components/applications/ApplicationsTable";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { getAdminApplications } from "@/lib/api";
import type { ApplicationsPagination, JobApplication } from "@/types/application";

type ApplicationStatusValue =
  | "SENT"
  | "REVIEWED"
  | "CONTACTED"
  | "HIRED"
  | "REJECTED"
  | "CANCELLED";

type ApplicationsSummary = {
  total:     number;
  sent:      number;
  reviewed:  number;
  contacted: number;
  hired:     number;
  rejected:  number;
  cancelled: number;
};

function buildApplicationsParams(
  page: number,
  limit: number,
  search: string,
  status: string
): string {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (search.trim()) params.set("search", search.trim());
  if (status !== "ALL") params.set("status", status);
  return params.toString();
}

export function ApplicationsPageClient() {
  const searchParams = useSearchParams();
  const router       = useRouter();

  const page         = Number(searchParams.get("page")   || 1);
  const limit        = Number(searchParams.get("limit")  || 10);
  const search       = searchParams.get("search")        || "";
  const statusFilter = (searchParams.get("status")       || "ALL") as ApplicationStatusValue | "ALL";

  const [inputValue, setInputValue]   = useState(search);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [pagination, setPagination]   = useState<ApplicationsPagination>({
    page: 1, limit: 10, total: 0, totalPages: 1,
  });
  const [summary, setSummary] = useState<ApplicationsSummary>({
    total: 0, sent: 0, reviewed: 0, contacted: 0, hired: 0, rejected: 0, cancelled: 0,
  });
  const [loading, setLoading] = useState(true);

  const abortRef = useRef<AbortController | null>(null);

  // Debounce: 400 ms after the last keystroke → push new search to URL
  useEffect(() => {
    if (inputValue.trim() === search.trim()) return;

    const timer = setTimeout(() => {
      const qs = buildApplicationsParams(1, limit, inputValue, statusFilter);
      router.replace(`/applications?${qs}`);
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue, search, limit, statusFilter, router]);

  const handleStatusChange = (status: ApplicationStatusValue | "ALL") => {
    const qs = buildApplicationsParams(1, limit, inputValue, status);
    router.replace(`/applications?${qs}`);
  };

  const handleApplicationUpdated = (updated: JobApplication) => {
    setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const loadApplications = async () => {
      try {
        setLoading(true);

        const response = await getAdminApplications({
          page,
          limit,
          search: search.trim() || undefined,
          status: statusFilter !== "ALL" ? statusFilter : undefined,
        });

        if (controller.signal.aborted) return;

        setApplications(response.data);
        setSummary(
          response.summary || {
            total:     response.data.length,
            sent:      response.data.filter((a) => a.status === "SENT").length,
            reviewed:  response.data.filter((a) => a.status === "REVIEWED").length,
            contacted: response.data.filter((a) => a.status === "CONTACTED").length,
            hired:     response.data.filter((a) => a.status === "HIRED").length,
            rejected:  response.data.filter((a) => a.status === "REJECTED").length,
            cancelled: response.data.filter((a) => a.status === "CANCELLED").length,
          }
        );
        setPagination(
          response.pagination || {
            page, limit, total: response.data.length, totalPages: 1,
          }
        );
      } catch (error: unknown) {
        if (error instanceof Error && error.name === "AbortError") return;
        console.error(error);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadApplications();
  }, [page, limit, search, statusFilter]);

  return (
    <AdminLayout>
      <section className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Postulaciones</h1>
          <p className="mt-1 text-slate-500">
            Seguimiento institucional de candidatos postulados a vacantes
            publicadas por empresas.
          </p>
        </div>

        {loading ? (
          <div className="rounded-lg border p-6 text-center">
            Cargando postulaciones...
          </div>
        ) : (
          <ApplicationsTable
            applications={applications}
            pagination={pagination}
            summary={summary}
            search={inputValue}
            statusFilter={statusFilter}
            onSearchChange={setInputValue}
            onStatusChange={handleStatusChange}
            onApplicationUpdated={handleApplicationUpdated}
          />
        )}
      </section>
    </AdminLayout>
  );
}
