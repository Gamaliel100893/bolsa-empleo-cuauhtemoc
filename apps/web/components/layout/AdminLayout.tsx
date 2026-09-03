import { AuthGuard } from "@/components/auth/AuthGuard";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

type AdminLayoutProps = {
  children: React.ReactNode;
};

export function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-100">
        <Sidebar />

        <div className="xl:pl-72">
          <Header />

          <main className="px-6 py-8">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}