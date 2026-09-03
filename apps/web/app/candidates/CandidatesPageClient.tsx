"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CandidatesTable } from "@/components/candidates/CandidatesTable";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { getAdminCandidates } from "@/lib/api";
import type { CandidateProfile } from "@/types/candidate";

type CandidatesPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

function buildCandidatesParams(
  page: number,
  limit: number,
  search: string
): string {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (search.trim()) params.set("search", search.trim());
  return params.toString();
}

export function CandidatesPageClient() {
  const searchParams = useSearchParams();
  const router       = useRouter();

  const page   = Number(searchParams.get("page")  || 1);
  const limit  = Number(searchParams.get("limit") || 10);
  const search = searchParams.get("search")        || "";

  const [inputValue, setInputValue] = useState(search);
  const [candidates, setCandidates] = useState<CandidateProfile[]>([]);
  const [pagination, setPagination] = useState<CandidatesPagination>({
    page: 1, limit: 10, total: 0, totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const abortRef = useRef<AbortController | null>(null);

  // Debounce: 400ms after last keystroke → push new search to URL
  useEffect(() => {
    if (inputValue.trim() === search.trim()) return;

    const timer = setTimeout(() => {
      const qs = buildCandidatesParams(1, limit, inputValue);
      router.replace(`/candidates?${qs}`);
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue, search, limit, router]);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const loadCandidates = async () => {
      try {
        setLoading(true);

        const response = await getAdminCandidates({
          page,
          limit,
          search: search.trim() || undefined,
        });

        if (controller.signal.aborted) return;

        setCandidates(response.data);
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

    loadCandidates();
  }, [page, limit, search]);

  return (
    <AdminLayout>
      <section className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Candidatos</h1>
          <p className="mt-1 text-slate-500">
            Consulta, búsqueda y seguimiento de candidatos registrados en la
            Bolsa de Empleo de la Alcaldía Cuauhtémoc.
          </p>
        </div>

        {loading ? (
          <div className="rounded-lg border p-6 text-center">
            Cargando candidatos...
          </div>
        ) : (
          <CandidatesTable
            candidates={candidates}
            pagination={pagination}
            search={inputValue}
            onSearchChange={setInputValue}
          />
        )}
      </section>
    </AdminLayout>
  );
}
