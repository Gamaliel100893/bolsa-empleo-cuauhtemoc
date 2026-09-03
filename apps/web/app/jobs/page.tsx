import { Suspense } from "react";
import { JobsPageClient } from "./JobsPageClient";

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border p-6 text-center">
          Cargando vacantes...
        </div>
      }
    >
      <JobsPageClient />
    </Suspense>
  );
}