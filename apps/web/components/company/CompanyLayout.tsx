"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getMyCompany } from "@/lib/api";
import { Company } from "@/types/company";

type CompanyLayoutProps = {
  children: ReactNode;
};

type StoredUser = {
  id: string;
  email: string;
  role: string;
  displayName?: string;
};

const menuItems = [
  { label: "Dashboard", href: "/company/dashboard" },
  { label: "Mis vacantes", href: "/company/jobs" },
  { label: "Postulaciones", href: "/company/applications" },
  { label: "Perfil empresa", href: "/company/profile" },
];

export function CompanyLayout({ children }: CompanyLayoutProps) {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [user] = useState<StoredUser | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }

    const storedUser = window.localStorage.getItem("bolsa_user");

    if (!storedUser) {
      return null;
    }

    return JSON.parse(storedUser) as StoredUser;
  });

  const [company, setCompany] = useState<Company | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      getMyCompany()
        .then((companyData) => {
          setCompany(companyData);
        })
        .catch(() => {
          setCompany(null);
        });
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const displayName =
    company?.businessName || user?.displayName || user?.email || "Empresa";

  const email = company?.user?.email || user?.email || "";
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("bolsa_token");
    localStorage.removeItem("bolsa_user");

    toast.success("Sesión cerrada correctamente");
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 lg:hidden">
        <div>
          <p className="text-xs font-bold uppercase text-slate-500">
            Portal empresa
          </p>
          <p className="text-sm font-bold text-slate-900">
            {displayName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white"
        >
          Menú
        </button>
      </header>

      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-72 flex-col bg-slate-900 text-white lg:flex ${
          isMobileMenuOpen ? "flex" : "hidden"
        }`}
      >
        <div className="border-b border-slate-700 p-6">
          <div className="mb-4 flex justify-end lg:hidden">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-white"
            >
              Cerrar
            </button>
          </div>

          <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
            Portal empresa
          </p>

          <h2 className="mt-2 text-xl font-bold">Bolsa de Empleo</h2>

          <p className="mt-1 text-sm text-slate-300">
            Alcaldía Cuauhtémoc
          </p>

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-800 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white font-bold text-slate-900">
              {initial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {displayName}
              </p>
              <p className="truncate text-xs text-slate-400">
                {email}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block w-full rounded-xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <main className="px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
