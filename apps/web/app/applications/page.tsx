import { Suspense } from "react";
import { ApplicationsPageClient } from "./ApplicationsPageClient";

export default function ApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border p-6 text-center">
          Cargando postulaciones...
        </div>
      }
    >
      <ApplicationsPageClient />
    </Suspense>
  );
}
