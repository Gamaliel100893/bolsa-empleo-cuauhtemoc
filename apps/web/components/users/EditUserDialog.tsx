"use client";

import { useState } from "react";
import { AdminUser } from "@/lib/api";

type EditUserDialogProps = {
  open: boolean;
  user: AdminUser | null;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (newEmail: string) => void;
};

export function EditUserDialog({
  open,
  user,
  loading = false,
  onCancel,
  onConfirm,
}: EditUserDialogProps) {
  const [newEmail, setNewEmail] = useState("");

  if (!open || !user) return null;

  const trimmedEmail = newEmail.trim();
  const canConfirm = trimmedEmail.length > 0 && trimmedEmail !== user.email && !loading;

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm(trimmedEmail);
  };

  const handleCancel = () => {
    if (loading) return;
    setNewEmail("");
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-black text-slate-800">Editar usuario</h2>

        <div className="mt-5">
          <p className="text-sm font-bold text-slate-700">Correo actual</p>
          <p className="mt-1 rounded-xl bg-slate-50 px-4 py-3 font-mono text-sm text-slate-600 ring-1 ring-slate-200">
            {user.email}
          </p>
        </div>

        <label className="mt-5 block text-sm font-bold text-slate-700">
          Nuevo correo
        </label>

        <input
          type="email"
          value={newEmail}
          onChange={(event) => setNewEmail(event.target.value)}
          disabled={loading}
          placeholder="nuevo@correo.mx"
          className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
        />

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
            {loading ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}
