"use client";

import { useState } from "react";

type CompanyRejectDialogProps = {
  open: boolean;
  companyName?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (reviewNotes: string) => void;
};

export function CompanyRejectDialog({
  open,
  companyName,
  loading = false,
  onCancel,
  onConfirm,
}: CompanyRejectDialogProps) {
  const [reviewNotes, setReviewNotes] = useState("");

  if (!open) return null;

  const trimmedNotes = reviewNotes.trim();
  const canConfirm = trimmedNotes.length >= 10 && !loading;

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm(trimmedNotes);
  };

  const handleCancel = () => {
    if (loading) return;
    setReviewNotes("");
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-black text-slate-800">
          Rechazar empresa
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Indica el motivo por el cual la empresa
          {companyName ? (
            <span className="font-bold text-slate-800"> {companyName}</span>
          ) : null}{" "}
          no fue aprobada. Este comentario será visible para la empresa.
        </p>

        <label className="mt-5 block text-sm font-bold text-slate-700">
          Motivo de rechazo
        </label>

        <textarea
          value={reviewNotes}
          onChange={(event) => setReviewNotes(event.target.value)}
          disabled={loading}
          rows={6}
          placeholder="Ejemplo: El RFC no coincide con la constancia fiscal cargada. Favor de actualizar la información y volver a enviar la solicitud."
          className="mt-2 w-full resize-none rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-slate-100"
        />

        <p className="mt-2 text-xs font-semibold text-slate-500">
          Mínimo 10 caracteres. Actualmente: {trimmedNotes.length}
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
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
          >
            {loading ? "Rechazando..." : "Confirmar rechazo"}
          </button>
        </div>
      </div>
    </div>
  );
}
