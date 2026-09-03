import { Suspense } from "react";
import { CandidatesPageClient } from "./CandidatesPageClient";

export default function CandidatesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border p-6 text-center">
          Cargando candidatos...
        </div>
      }
    >
      <CandidatesPageClient />
    </Suspense>
  );
}
