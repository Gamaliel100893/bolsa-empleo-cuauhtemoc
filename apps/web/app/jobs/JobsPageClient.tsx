"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { JobsTable } from "@/components/jobs/JobsTable";
import { getAdminJobs } from "@/lib/api";
import type { JobStatus, JobVacancy } from "@/types/job";

type JobsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type JobsSummary = {
  total: number;
  published: number;
  pending: number;
  rejected: number;
  closed: number;
};

function buildJobsParams(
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

export function JobsPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const page         = Number(searchParams.get("page")   || 1);
  const limit        = Number(searchParams.get("limit")  || 10);
  const search       = searchParams.get("search")        || "";
  const statusFilter = (searchParams.get("status")       || "ALL") as JobStatus | "ALL";

  const [inputValue, setInputValue] = useState(search);
  const [jobs, setJobs]             = useState<JobVacancy[]>([]);
  const [pagination, setPagination] = useState<JobsPagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [summary, setSummary] = useState<JobsSummary>({
    total: 0,
    published: 0,
    pending: 0,
    rejected: 0,
    closed: 0,
  });
  const [loading, setLoading] = useState(true);

  const abortRef = useRef<AbortController | null>(null);

  // Debounce: 400 ms after the last keystroke → push new search to URL
  useEffect(() => {
    if (inputValue.trim() === search.trim()) return;

    const timer = setTimeout(() => {
      const qs = buildJobsParams(1, limit, inputValue, statusFilter);
      router.replace(`/jobs?${qs}`);
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue, search, limit, statusFilter, router]);

  const handleStatusChange = (status: JobStatus | "ALL") => {
    const qs = buildJobsParams(1, limit, inputValue, status);
    router.replace(`/jobs?${qs}`);
  };

  const handleJobUpdated = (updatedJob: JobVacancy) => {
    setJobs((prev) => prev.map((j) => (j.id === updatedJob.id ? updatedJob : j)));
  };

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const loadJobs = async () => {
      try {
        setLoading(true);

        const jobsResponse = await getAdminJobs({
          page,
          limit,
          search: search.trim() || undefined,
          status: statusFilter !== "ALL" ? statusFilter : undefined,
        });

        if (controller.signal.aborted) return;

        setJobs(jobsResponse.data);
        setSummary(
          jobsResponse.summary || {
            total:     jobsResponse.data.length,
            published: jobsResponse.data.filter((j) => j.status === "PUBLISHED").length,
            pending:   jobsResponse.data.filter((j) => j.status === "PENDING_REVIEW").length,
            rejected:  jobsResponse.data.filter((j) => j.status === "REJECTED").length,
            closed:    jobsResponse.data.filter((j) => j.status === "CLOSED").length,
          }
        );
        setPagination(
          jobsResponse.pagination || {
            page,
            limit,
            total: jobsResponse.data.length,
            totalPages: 1,
          }
        );
      } catch (error: unknown) {
        if (error instanceof Error && error.name === "AbortError") return;
        console.error(error);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadJobs();
  }, [page, limit, search, statusFilter]);

  return (
    <AdminLayout>
      <section className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Vacantes</h2>
            <p className="mt-1 text-slate-500">
              Administración institucional de vacantes registradas por empresas.
            </p>
          </div>

          <a
            href="/jobs/create"
            className="inline-flex items-center justify-center rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-700"
          >
            Nueva vacante
          </a>
        </div>

        {loading ? (
          <div className="rounded-lg border p-6 text-center">
            Cargando vacantes...
          </div>
        ) : (
          <JobsTable
            jobs={jobs}
            pagination={pagination}
            summary={summary}
            search={inputValue}
            statusFilter={statusFilter}
            onSearchChange={setInputValue}
            onStatusChange={handleStatusChange}
            onJobUpdated={handleJobUpdated}
          />
        )}
      </section>
    </AdminLayout>
  );
}
