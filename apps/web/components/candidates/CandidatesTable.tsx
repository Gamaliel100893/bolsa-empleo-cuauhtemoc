"use client";

import { resetUserPassword } from "@/lib/api";
import { ResetPasswordDialog } from "@/components/users/ResetPasswordDialog";
import Link from "next/link";
import { useState } from "react";
import { CandidateProfile } from "@/types/candidate";
import { CandidateDetailModal } from "./CandidateDetailModal";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function getFullName(candidate: CandidateProfile) {
  return [
    candidate.firstName,
    candidate.paternalSurname,
    candidate.maternalSurname,
  ]
    .filter(Boolean)
    .join(" ");
}

function buildPageLink(page: number, limit: number, search: string): string {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (search.trim()) params.set("search", search.trim());
  return `/candidates?${params.toString()}`;
}

type CandidatesTableProps = {
  candidates: CandidateProfile[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  search: string;
  onSearchChange: (value: string) => void;
};

export function CandidatesTable({
  candidates,
  pagination,
  search,
  onSearchChange,
}: CandidatesTableProps) {
  const [selectedCandidate, setSelectedCandidate] =
    useState<CandidateProfile | null>(null);

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [selectedResetCandidate, setSelectedResetCandidate] =
    useState<CandidateProfile | null>(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const totalCandidates  = pagination?.total ?? candidates.length;
  const activeUsers      = candidates.filter((c) => c.user?.isActive).length;
  const withApplications = candidates.filter(
    (c) => (c.applications?.length || 0) > 0
  ).length;
  const withDocuments = candidates.filter(
    (c) => (c.documents?.length || 0) > 0
  ).length;

  const handleResetPassword = async (newPassword: string) => {
    if (!selectedResetCandidate) return;

    setIsResettingPassword(true);

    try {
      await resetUserPassword(selectedResetCandidate.userId, newPassword);

      setResetDialogOpen(false);
      setSelectedResetCandidate(null);

      alert("Contraseña restablecida correctamente");
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo restablecer la contraseña"
      );
    } finally {
      setIsResettingPassword(false);
    }
  };

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-bold text-slate-800">
          Candidatos registrados
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Consulta, seguimiento y revisión de perfiles de candidatos.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase text-slate-500">Total</p>
            <p className="mt-2 text-2xl font-black text-slate-800">
              {totalCandidates}
            </p>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
            <p className="text-xs font-bold uppercase text-green-700">Activos</p>
            <p className="mt-2 text-2xl font-black text-green-800">
              {activeUsers}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-xs font-bold uppercase text-blue-700">
              Con postulaciones
            </p>
            <p className="mt-2 text-2xl font-black text-blue-800">
              {withApplications}
            </p>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-purple-50 p-4">
            <p className="text-xs font-bold uppercase text-purple-700">
              Con documentos
            </p>
            <p className="mt-2 text-2xl font-black text-purple-800">
              {withDocuments}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por nombre, correo, escolaridad, puesto o teléfono..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Candidato
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Escolaridad
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Puesto deseado
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Postulaciones
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Registro
              </th>
              <th className="px-6 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                Acciones
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {candidates.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-slate-500"
                >
                  No hay candidatos registrados.
                </td>
              </tr>
            ) : (
              candidates.map((candidate) => (
                <tr key={candidate.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">
                      {getFullName(candidate)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {candidate.user?.email || "Sin correo"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {candidate.mobilePhone || "Sin teléfono"}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {candidate.educationLevel || "No registrada"}
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {candidate.desiredPosition || "No registrado"}
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      {candidate.applications?.length || 0}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-500">
                    {formatDate(candidate.createdAt)}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCandidate(candidate)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Ver detalle
                      </button>

                      <button
                        type="button"
                        disabled={isResettingPassword}
                        onClick={() => {
                          setSelectedResetCandidate(candidate);
                          setResetDialogOpen(true);
                        }}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                      >
                        🔑 Restablecer
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600 md:flex-row">
          <div>
            Página{" "}
            <span className="font-bold text-slate-800">{pagination.page}</span>{" "}
            de{" "}
            <span className="font-bold text-slate-800">
              {pagination.totalPages}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {pagination.page <= 1 ? (
              <button
                type="button"
                disabled
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 opacity-40"
              >
                Anterior
              </button>
            ) : (
              <Link
                href={buildPageLink(pagination.page - 1, pagination.limit, search)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Anterior
              </Link>
            )}

            {pagination.page >= pagination.totalPages ? (
              <button
                type="button"
                disabled
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 opacity-40"
              >
                Siguiente
              </button>
            ) : (
              <Link
                href={buildPageLink(pagination.page + 1, pagination.limit, search)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Siguiente
              </Link>
            )}
          </div>

          <div className="text-xs text-slate-500">
            Total registros:{" "}
            <span className="font-bold text-slate-700">{pagination.total}</span>
          </div>
        </div>
      )}

      <ResetPasswordDialog
        open={resetDialogOpen}
        userEmail={selectedResetCandidate?.user?.email}
        loading={isResettingPassword}
        onCancel={() => {
          setResetDialogOpen(false);
          setSelectedResetCandidate(null);
        }}
        onConfirm={handleResetPassword}
      />

      <CandidateDetailModal
        candidate={selectedCandidate}
        isOpen={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  );
}
