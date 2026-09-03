"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function MetricsFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [startDate, setStartDate] = useState(
    searchParams.get("startDate") || ""
  );

  const [endDate, setEndDate] = useState(
    searchParams.get("endDate") || ""
  );

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (startDate) {
      params.set("startDate", startDate);
    }

    if (endDate) {
      params.set("endDate", endDate);
    }

    router.push(`/?${params.toString()}`);
  };

  const clearFilters = () => {
    setStartDate("");
    setEndDate("");

    router.push("/");
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-5">
      <div className="flex flex-col xl:flex-row gap-4 xl:items-end">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-700">
            Fecha inicial
          </label>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-700">
            Fecha final
          </label>

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={applyFilters}
            className="rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-900"
          >
            Aplicar filtros
          </button>

          <button
            onClick={clearFilters}
            className="rounded-xl bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-300"
          >
            Limpiar
          </button>
        </div>
      </div>
    </div>
  );
}
