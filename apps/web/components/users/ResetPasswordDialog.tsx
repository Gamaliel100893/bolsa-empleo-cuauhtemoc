"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type ResetPasswordDialogProps = {
  open: boolean;
  userEmail?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (newPassword: string) => void;
};

export function ResetPasswordDialog({
  open,
  userEmail,
  loading = false,
  onCancel,
  onConfirm,
}: ResetPasswordDialogProps) {
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  if (!open) return null;

  const trimmedPassword = newPassword.trim();
  const canConfirm = trimmedPassword.length >= 8 && !loading;

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm(trimmedPassword);
  };

  const handleCancel = () => {
    if (loading) return;
    setNewPassword("");
    setShowPassword(false);
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-black text-slate-800">
          Restablecer contraseña
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Captura una nueva contraseña temporal para
          {userEmail ? (
            <span className="font-bold text-slate-800"> {userEmail}</span>
          ) : null}
          . El usuario podrá iniciar sesión con esta contraseña.
        </p>

        <label className="mt-5 block text-sm font-bold text-slate-700">
          Nueva contraseña temporal
        </label>

        <div className="relative mt-2">
          <input
            type={showPassword ? "text" : "password"}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            disabled={loading}
            placeholder="Ej. Temporal123!"
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 pr-12 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
          />

          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            disabled={loading}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 disabled:opacity-50"
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <p className="mt-2 text-xs font-semibold text-slate-500">
          Mínimo 8 caracteres. Actualmente: {trimmedPassword.length}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {loading ? "Restableciendo..." : "Restablecer"}
          </button>
        </div>
      </div>
    </div>
  );
}
