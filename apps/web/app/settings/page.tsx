import { AdminLayout } from "@/components/layout/AdminLayout";

export default function SettingsPage() {
  return (
    <AdminLayout>
      <section className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-800">
          Configuración
        </h2>

        <p className="text-slate-500 mt-1">
          Configuración general del sistema.
        </p>
      </section>
    </AdminLayout>
  );
}
