"use client";

import { useState } from "react";
import { toast } from "sonner";
import { updateAdminApplicationStatus } from "@/lib/api";
import { ApplicationStatus, JobApplication } from "@/types/application";

type ApplicationDetailModalProps = {
  application: JobApplication | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdated: (application: JobApplication) => void;
};

function getCandidateName(application: JobApplication) {
  return [
    application.candidate?.firstName,
    application.candidate?.paternalSurname,
    application.candidate?.maternalSurname,
  ]
    .filter(Boolean)
    .join(" ");
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    SENT: "Enviada",
    REVIEWED: "Revisada",
    CONTACTED: "Contactado",
    HIRED: "Contratado",
    REJECTED: "Rechazada",
    CANCELLED: "Cancelada",
  };

  return labels[status] || status;
}

export function ApplicationDetailModal({
  application,
  isOpen,
  onClose,
  onStatusUpdated,
}: ApplicationDetailModalProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (status: ApplicationStatus) => {
    if (!application) {
      return;
    }

    try {
      setIsUpdating(true);

      const updatedApplication = await updateAdminApplicationStatus(
        application.id,
        status
      );

      onStatusUpdated(updatedApplication);
      toast.success("Estatus de postulación actualizado correctamente");
    } catch {
      toast.error("No se pudo actualizar el estatus de la postulación");
    } finally {
      setIsUpdating(false);
    }
  };
  if (!isOpen || !application) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Detalle de postulación
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Seguimiento del candidato, vacante y empresa relacionada.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Candidato
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Nombre
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {getCandidateName(application)}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Correo
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {application.candidate?.user?.email || "No registrado"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Teléfono
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {application.candidate?.mobilePhone || "No registrado"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Escolaridad
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {application.candidate?.educationLevel || "No registrada"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Vacante
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Puesto
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {application.job?.title || "Sin vacante"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Ubicación
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {application.job?.location || "No registrada"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Estatus de vacante
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {application.job?.status || "No registrado"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Empresa
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Nombre comercial
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {application.job?.company?.commercialName ||
                    "No registrado"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Razón social
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {application.job?.company?.businessName || "No registrada"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Estatus empresa
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {application.job?.company?.status || "No registrado"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 px-6 pb-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Mensaje del candidato
            </h3>

            <p className="mt-4 text-sm leading-6 text-slate-700">
              {application.message || "El candidato no agregó mensaje."}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Seguimiento
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Estatus actual
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {getStatusLabel(application.status)}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Fecha de postulación
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {formatDate(application.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Última actualización
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {formatDate(application.updatedAt)}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Cambiar estatus
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {(["REVIEWED", "CONTACTED", "HIRED", "REJECTED", "CANCELLED"] as ApplicationStatus[]).map(
                    (status) => (
                      <button
                        key={status}
                        type="button"
                        disabled={isUpdating || application.status === status}
                        onClick={() => handleStatusChange(status)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {getStatusLabel(status)}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-800 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Cerrar detalle
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
