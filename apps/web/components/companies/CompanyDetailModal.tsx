"use client";

import { Company } from "@/types/company";
import { getFileUrl } from "@/lib/files";
import { CompanyDocumentUpload } from "./CompanyDocumentUpload";
import { deleteCompanyDocument } from "@/lib/api";

type CompanyStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

const statusStyles: Record<CompanyStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  SUSPENDED: "bg-slate-200 text-slate-700",
};

const statusLabels: Record<CompanyStatus, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
  SUSPENDED: "Suspendida",
};

const documentTypeLabels: Record<string, string> = {
  CV: "Currículum empresarial",
  FISCAL_CERTIFICATE: "Constancia fiscal",
  COMPANY_PRESENTATION_LETTER: "Carta de presentación",
  OTHER: "Otro documento",
};

type CompanyDetailModalProps = {
  open: boolean;
  company: Company | null;
  onClose: () => void;
  onCompanyUpdated: (company: Company) => void;
};

function InfoItem({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-500 uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-slate-800">
        {value || "No registrado"}
      </p>
    </div>
  );
}

function cleanFileName(fileName: string) {
  return fileName
    .replace(/Ã“/g, "Ó")
    .replace(/Ã³/g, "ó")
    .replace(/Ã‰/g, "É")
    .replace(/Ã©/g, "é")
    .replace(/Ã�/g, "Í")
    .replace(/Ã­/g, "í")
    .replace(/Ã‘/g, "Ñ")
    .replace(/Ã±/g, "ñ")
    .replace(/Ã¡/g, "á")
    .replace(/Ãº/g, "ú")
    .replace(/_/g, " ");
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function CompanyDetailModal({
  open,
  company,
  onClose,
  onCompanyUpdated,
}: CompanyDetailModalProps) {
  if (!open || !company) {
    return null;
  }

  const handleDeleteDocument = async (documentId: string) => {
    if (
      !confirm(
        "¿Deseas eliminar este documento? Esta acción quedará registrada en la bitácora."
      )
    ) {
      return;
    }

    try {
      const updatedCompany = await deleteCompanyDocument(
        company.id,
        documentId
      );

      onCompanyUpdated(updatedCompany);
    } catch (error) {
      console.error(error);
      alert("No se pudo eliminar el documento");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Detalle de empresa
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Información institucional registrada
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-600 hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>

        <div className="p-6 space-y-6">
          <section>
            <h3 className="text-sm font-bold text-slate-700 mb-4">
              Datos de la empresa
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InfoItem label="Razón social" value={company.businessName} />
              <InfoItem label="Nombre comercial" value={company.commercialName} />
              <InfoItem label="RFC" value={company.rfc} />
              <InfoItem label="Giro" value={company.businessSector} />
              <InfoItem label="Teléfono" value={company.phone} />
              <InfoItem label="Correo de contacto" value={company.email} />
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-700 mb-4">
              Datos del contacto / reclutador
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InfoItem label="Nombre del reclutador" value={company.recruiterName} />
              <InfoItem label="Horario de entrevista" value={company.interviewHours} />
              <InfoItem label="Correo de usuario" value={company.user?.email} />
              <InfoItem
                label="Usuario activo"
                value={company.user?.isActive ? "Sí" : "No registrado"}
              />
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-700 mb-4">
              Domicilio
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InfoItem label="Calle y número" value={company.street} />
              <InfoItem label="Código postal" value={company.postalCode} />
              <InfoItem label="Colonia" value={company.colony} />
              <InfoItem label="Alcaldía / Municipio" value={company.municipality} />
              <InfoItem label="Estado" value={company.state} />
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-700 mb-4">
              Validación institucional
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Estatus
                </p>

                <span
                  className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    statusStyles[company.status]
                  }`}
                >
                  {statusLabels[company.status]}
                </span>
              </div>

              <InfoItem label="Fecha de registro" value={company.createdAt.slice(0, 10)} />
            </div>
          </section>

          <section>

            <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <span>Documentos de validación</span>

              <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">
                {company.documents?.length || 0}
              </span>
            </h3>
            <div className="mb-5">
              <CompanyDocumentUpload
                companyId={company.id}
                documents={company.documents}
                onUploaded={onCompanyUpdated}
              />
            </div>

            {company.documents && company.documents.length > 0 ? (
              <div className="space-y-3">
                {company.documents.map((document) => (
                  <div
                    key={document.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 transition hover:border-slate-300 hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-700">
                        PDF
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {cleanFileName(document.fileName)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {documentTypeLabels[document.type] || document.type} · {formatDate(document.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-600">
                        PDF
                      </span>

                      <a
                        href={getFileUrl(document.filePath)}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                      >
                        Ver PDF
                      </a>

                      <a
                        href={getFileUrl(document.filePath)}
                        download={document.fileName}
                        className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                      >
                        Descargar
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteDocument(document.id)}
                        className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5">
                <p className="text-sm font-medium text-slate-700">
                  Sin documentos registrados
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Aquí aparecerán los documentos PDF cargados por la empresa para su validación institucional.
                </p>
              </div>
            )}
          </section>
          <section className="mt-8">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-slate-800">
                  Bitácora documental
                </h3>

                <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                  {company.documentAudits?.length || 0} movimientos
                </span>
              </div>

              {!company.documentAudits?.length ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                  No existen movimientos documentales registrados.
                </div>
              ) : (
                <div className="space-y-4">
                  {company.documentAudits.map((audit) => (
                    <div
                      key={audit.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                audit.action === "REPLACE"
                                  ? "bg-amber-100 text-amber-700"
                                  : audit.action === "UPLOAD"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {audit.action}
                            </span>

                            <span className="text-sm font-semibold text-slate-700">
                              {documentTypeLabels[audit.documentType] ||
                                audit.documentType}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-slate-600">
                            {cleanFileName(audit.fileName)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Responsable:{" "}
                            {audit.user ? (
                              <>
                                {audit.user.email}
                                <span className="ml-1 text-slate-400">
                                  ({audit.user.role})
                                </span>
                              </>
                            ) : (
                              "Sistema / Legacy"
                            )}
                          </p>
                        </div>

                        <div className="text-right text-xs text-slate-500">
                          {formatDate(audit.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
          <section className="mt-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-slate-800">
                  Bitácora de estatus
                </h3>

                <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                  {company.statusAudits?.length || 0} cambios
                </span>
              </div>

              {!company.statusAudits?.length ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                  No existen cambios de estatus registrados.
                </div>
              ) : (
                <div className="space-y-4">
                  {company.statusAudits.map((audit) => (
                    <div
                      key={audit.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                statusStyles[audit.previousStatus]
                              }`}
                            >
                              {statusLabels[audit.previousStatus]}
                            </span>

                            <span className="text-xs font-semibold text-slate-400">
                              →
                            </span>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                statusStyles[audit.newStatus]
                              }`}
                            >
                              {statusLabels[audit.newStatus]}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-slate-600">
                            Cambio de estatus institucional
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Responsable:{" "}
                            {audit.user ? (
                              <>
                                {audit.user.email}
                                <span className="ml-1 text-slate-400">
                                  ({audit.user.role})
                                </span>
                              </>
                            ) : (
                              "Sistema / Legacy"
                            )}
                          </p>
                        </div>

                        <div className="text-right text-xs text-slate-500">
                          {formatDate(audit.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            Próxima etapa: integrar representante legal, teléfono, dirección y documentos de validación.
          </p>
        </div>
      </div>
    </div>
  );
}
