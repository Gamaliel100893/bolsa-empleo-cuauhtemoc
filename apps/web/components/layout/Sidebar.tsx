"use client";

import Link from "next/link";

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

export function Sidebar() {
  const handleLogout = () => {
    localStorage.removeItem("bolsa_token");
    localStorage.removeItem("bolsa_user");
  };

  return (
    <aside className="fixed left-0 top-0 z-50 hidden h-screen w-72 flex-col bg-slate-900 text-white xl:flex">
      <div className="border-b border-slate-700 p-6">
        <h2 className="text-xl font-bold">Bolsa de Empleo</h2>
        <p className="mt-1 text-sm text-slate-300">
          Alcaldía Cuauhtémoc
        </p>
      </div>

      <nav className="flex-1 space-y-2 p-4">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block w-full rounded-xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-slate-700 p-4">
        <a
          href="/auth/login"
          onClick={handleLogout}
          className="block w-full rounded-xl bg-red-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-red-700"
        >
          Cerrar sesión
        </a>
      </div>
    </aside>
  );
}