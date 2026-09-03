import { PublicJobsList } from "@/components/portal/PublicJobsList";
import { getPublicJobs } from "@/lib/api";

export default async function PublicJobsPage() {
  const jobs = await getPublicJobs();

  return (
    <main className="min-h-screen bg-slate-100">
      <PublicJobsList jobs={jobs} />
    </main>
  );
}
