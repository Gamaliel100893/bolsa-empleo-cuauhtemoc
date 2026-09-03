"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { login } from "@/lib/api";

export default function LoginPage() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Correo y contraseña son obligatorios");
      return;
    }

    try {
      setIsSubmitting(true);

      const data = await login(email, password);

      localStorage.setItem("bolsa_token", data.token);
      localStorage.setItem("bolsa_user", JSON.stringify(data.user));

      toast.success("Sesión iniciada correctamente");

      if (data.user.mustChangePassword) {
        window.location.href = "/change-password";
        return;
      }

      if (data.user.role === "CANDIDATE") {
        window.location.href = "/portal/jobs";
        return;
      }

      if (data.user.role === "COMPANY") {
        window.location.href = "/company/dashboard";
        return;
      }

      if (
        data.user.role === "ADMIN" ||
        data.user.role === "STAFF"
      ) {
        window.location.href = "/";
        return;
      }

    } catch {
      toast.error("Credenciales inválidas");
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
            Iniciar sesión
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Accede como candidato o empresa para continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="text-sm font-bold text-slate-700">
              Correo electrónico
            </label>

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="correo@ejemplo.com"
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Contraseña
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="********"
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-slate-900 px-5 py-4 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <div className="mt-6 space-y-3 text-center text-sm text-slate-600">
          <p>¿No tienes cuenta?</p>

          <div className="grid grid-cols-1 gap-3">
            <a
              href="/auth/register-candidate"
              className="rounded-2xl border border-slate-300 px-4 py-3 font-bold text-slate-900 hover:bg-slate-100"
            >
              Registrarme como candidato
            </a>

            <a
              href="/auth/register-company"
              className="rounded-2xl bg-slate-900 px-4 py-3 font-bold text-white hover:bg-slate-700"
            >
              Registrar mi empresa
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}