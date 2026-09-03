"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type StoredUser = {
  id: string;
  email: string;
  role: string;
  displayName?: string;
};

const roleLabels: Record<string, string> = {
  ADMIN: "Administrador",
  STAFF: "Staff",
  COMPANY: "Empresa",
  CANDIDATE: "Candidato",
};

const menuItems = [
  { label: "Dashboard", href: "/" },
  { label: "Empresas", href: "/companies" },
  { label: "Vacantes", href: "/jobs" },
  { label: "Candidatos", href: "/candidates" },
  { label: "Postulaciones", href: "/applications" },
  { label: "Reportes", href: "/reports" },
  { label: "Usuarios", href: "/users" },
  { label: "Configuración", href: "/settings" },
];

export function Header() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedUser = localStorage.getItem("bolsa_user");

      if (storedUser) {
        setUser(JSON.parse(storedUser) as StoredUser);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const role = user?.role || "ADMIN";
  const email = user?.email || "admin@alcaldiacuauhtemoc.mx";
  const displayName = user?.displayName || roleLabels[role] || email;
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("bolsa_token");
    localStorage.removeItem("bolsa_user");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white px-4 py-4 xl:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 xl:hidden"
            aria-label="Abrir menú"
          >
            <span className="block h-0.5 w-6 bg-slate-700" />
            <span className="mt-1.5 block h-0.5 w-6 bg-slate-700" />
            <span className="mt-1.5 block h-0.5 w-6 bg-slate-700" />
          </button>

          <div>
            <h1 className="text-xl font-bold text-slate-800 xl:text-2xl">
              Dashboard Administrativo
            </h1>

            <p className="mt-1 text-xs text-slate-500 xl:text-sm">
              Bolsa de Empleo Alcaldía Cuauhtémoc
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 xl:gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-700">
              Bienvenido, {displayName}
            </p>

            <p className="text-xs text-slate-500">
              {roleLabels[role] || role} · {email}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 font-bold text-white xl:h-11 xl:w-11">
            {initial}
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setIsMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <nav className="relative h-full w-72 bg-slate-900 p-5 text-white shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Bolsa de Empleo</h2>
                <p className="text-xs text-slate-300">Alcaldía Cuauhtémoc</p>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold"
              >
                Cerrar
              </button>
            </div>

            <div className="space-y-2">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <a
              href="/auth/login"
              onClick={handleLogout}
              className="mt-6 block rounded-xl bg-red-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-red-700"
            >
              Cerrar sesión
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}