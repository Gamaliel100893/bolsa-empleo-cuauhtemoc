"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { changeMyPassword } from "@/lib/api";

type StoredUser = {
  id: string;
  email: string;
  role: string;
  mustChangePassword?: boolean;
};

export default function ChangePasswordPage() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("bolsa_token");
    const storedUser = localStorage.getItem("bolsa_user");

    if (!token || !storedUser) {
      router.replace("/auth/login");
      return;
    }

    try {
      JSON.parse(storedUser) as StoredUser;
    } catch {
      localStorage.removeItem("bolsa_token");
      localStorage.removeItem("bolsa_user");
      router.replace("/auth/login");
    }
  }, [router]);

  const redirectByRole = (role: string) => {
    if (role === "COMPANY") {
      router.replace("/company/dashboard");
      return;
    }

    if (role === "CANDIDATE") {
      router.replace("/portal/jobs");
      return;
    }

    router.replace("/");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const storedUser = localStorage.getItem("bolsa_user");

    if (!storedUser) {
      toast.error("No se encontró información de sesión");
      router.replace("/auth/login");
      return;
    }

    const user = JSON.parse(storedUser) as StoredUser;

    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      toast.error("Todos los campos son obligatorios");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("La nueva contraseña debe tener al menos 8 caracteres");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("La confirmación no coincide con la nueva contraseña");
      return;
    }

    try {
      setIsSubmitting(true);

      await changeMyPassword({
        currentPassword,
        newPassword,
      });

      const updatedUser = {
        ...user,
        mustChangePassword: false,
      };

      localStorage.setItem("bolsa_user", JSON.stringify(updatedUser));

      toast.success("Contraseña actualizada correctamente");

      redirectByRole(user.role);
    } catch {
      toast.error("No se pudo cambiar la contraseña. Verifica tu contraseña actual.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Bolsa de Empleo
          </p>

          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Cambiar contraseña
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Por seguridad, debes cambiar tu contraseña temporal antes de continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="text-sm font-bold text-slate-700">
              Contraseña actual
            </label>

            <div className="relative mt-2">
              <input
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Contraseña temporal"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 pr-12 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />

              <button
                type="button"
                onClick={() => setShowCurrentPassword((value) => !value)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Nueva contraseña
            </label>

            <div className="relative mt-2">
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 pr-12 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />

              <button
                type="button"
                onClick={() => setShowNewPassword((value) => !value)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Confirmar nueva contraseña
            </label>

            <div className="relative mt-2">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repite la nueva contraseña"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 pr-12 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((value) => !value)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-slate-900 px-5 py-4 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Actualizando..." : "Actualizar contraseña"}
          </button>
        </form>
      </div>
    </main>
  );
}
