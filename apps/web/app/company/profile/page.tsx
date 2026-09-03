"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CompanyLayout } from "@/components/company/CompanyLayout";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import {
  changeMyPassword,
  deleteMyCompanyDocument,
  getMyCompany,
  resubmitMyCompany,
  uploadMyCompanyDocument,
} from "@/lib/api";
import { Company } from "@/types/company";

const statusLabels: Record<string, string> = {
  PENDING: "En revisión",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
  SUSPENDED: "Suspendida",
};

export default function CompanyProfilePage() {
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResubmitting, setIsResubmitting] = useState(false);
  const [uploadingType, setUploadingType] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const data = await getMyCompany();
        setCompany(data);
      } catch (error) {
        if (error instanceof Error && error.message === "AUTH_REQUIRED") {
          router.replace("/auth/login");
          return;
        }

        toast.error("No se pudo cargar el perfil de empresa");
      } finally {
        setIsLoading(false);
      }
    };

    loadCompany();
  }, [router]);

  const handleResubmit = async () => {
    setIsResubmitting(true);

    try {
      const updatedCompany = await resubmitMyCompany();
      setCompany(updatedCompany);
      toast.success("Empresa reenviada a revisión");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Error al reenviar empresa a revisión"
      );
    } finally {
      setIsResubmitting(false);
    }
  };

  const handleUploadDocument = async (
    type: string,
    file?: File | null
  ) => {
    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      toast.error("Solo se permiten archivos PDF");
      return;
    }

    setUploadingType(type);

    try {
      const updatedCompany = await uploadMyCompanyDocument(type, file);
      setCompany(updatedCompany);
      toast.success("Documento actualizado correctamente");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "Error al subir documento"
      );
    } finally {
      setUploadingType(null);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    setDeletingId(documentId);

    try {
      const updatedCompany = await deleteMyCompanyDocument(documentId);
      setCompany(updatedCompany);
      toast.success("Documento eliminado correctamente");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "Error al eliminar documento"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      toast.error("Completa todos los campos de contraseña");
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

    setIsChangingPassword(true);

    try {
      await changeMyPassword({
        currentPassword,
        newPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      toast.success("Contraseña actualizada correctamente");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        router.replace("/auth/login");
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "Error al cambiar contraseña"
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <CompanyLayout>
      <section className="mx-auto max-w-6xl">
        <div className="mb-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Portal empresa
          </p>

          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Perfil de empresa
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Consulta los datos registrados y el estatus de validación de tu empresa.
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600">
            Cargando perfil...
          </div>
        ) : !company ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-slate-600">
            No se encontró información de la empresa.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-3">
              <p className="text-xs font-bold uppercase text-slate-400">
                Estatus de validación
              </p>

              <div className="mt-3">
                <span
                  className={`inline-flex rounded-full px-4 py-2 text-xs font-bold ${
                    company.status === "APPROVED"
                      ? "bg-green-100 text-green-700"
                      : company.status === "PENDING"
                      ? "bg-yellow-100 text-yellow-700"
                      : company.status === "REJECTED"
                      ? "bg-red-100 text-red-700"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {statusLabels[company.status] || company.status}
                </span>
              </div>

              {company.status === "PENDING" && (
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  Tu empresa está en revisión. Cuando sea aprobada, se habilitará
                  la publicación de vacantes.
                </p>
              )}

              {company.status === "REJECTED" && (
                <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-5">
                  <p className="text-sm font-black uppercase tracking-wide text-red-700">
                    Empresa rechazada
                  </p>

                  <p className="mt-3 text-sm leading-6 text-red-800">
                    Tu empresa requiere correcciones antes de ser aprobada.
                  </p>

                  {company.reviewNotes && (
                    <div className="mt-4 rounded-xl bg-white p-4 ring-1 ring-red-200">
                      <p className="text-xs font-bold uppercase tracking-wide text-red-500">
                        Observaciones administrativas
                      </p>

                      <p className="mt-2 whitespace-pre-line text-sm font-semibold text-slate-800">
                        {company.reviewNotes}
                      </p>
                    </div>
                  )}

                  <p className="mt-4 text-xs font-semibold text-red-600">
                    Más adelante podrás corregir datos y volver a enviar tu empresa a revisión.
                  </p>
                  <button
                    type="button"
                    onClick={handleResubmit}
                    disabled={isResubmitting}
                    className="mt-5 rounded-2xl bg-red-700 px-5 py-3 text-sm font-bold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-red-300"
                  >
                    {isResubmitting ? "Reenviando..." : "Reenviar a revisión"}
                  </button>
                </div>
              )}

              {company.status === "APPROVED" && (
                <p className="mt-4 text-sm leading-6 text-green-700">
                  Tu empresa está aprobada. Ya puede continuar con el proceso de
                  publicación de vacantes.
                </p>
              )}
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <h2 className="text-xl font-black text-slate-900">
                  Datos generales
                </h2>

                <Link
                  href="/company/profile/edit"
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700"
                >
                  Editar perfil
                </Link>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Info label="Razón social" value={company.businessName} />
                <Info label="Nombre comercial" value={company.commercialName} />
                <Info label="RFC" value={company.rfc} />
                <Info label="Giro comercial" value={company.businessSector} />
                <Info label="Correo" value={company.email || company.user?.email} />
                <Info label="Teléfono" value={company.phone} />
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h2 className="text-xl font-black text-slate-900">
                Reclutamiento
              </h2>

              <div className="mt-5 space-y-4">
                <Info label="Responsable / reclutador" value={company.recruiterName} />
                <Info label="Horario de entrevista" value={company.interviewHours} />
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h2 className="text-xl font-black text-slate-900">
                Seguridad
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                Actualiza tu contraseña de acceso al sistema.
              </p>

              <div className="mt-5 space-y-4">
                <PasswordInput
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  placeholder="Contraseña actual"
                  showPassword={showCurrentPassword}
                  onToggleShow={() => setShowCurrentPassword((current) => !current)}
                />

                <PasswordInput
                  value={newPassword}
                  onChange={setNewPassword}
                  placeholder="Nueva contraseña"
                  showPassword={showNewPassword}
                  onToggleShow={() => setShowNewPassword((current) => !current)}
                />

                <PasswordInput
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="Confirmar nueva contraseña"
                  showPassword={showConfirmPassword}
                  onToggleShow={() => setShowConfirmPassword((current) => !current)}
                />

                <button
                  type="button"
                  onClick={handleChangePassword}
                  disabled={isChangingPassword}
                  className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  {isChangingPassword
                    ? "Actualizando..."
                    : "Cambiar contraseña"}
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-3">
              <h2 className="text-xl font-black text-slate-900">
                Dirección
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Info label="Calle" value={company.street} />
                <Info label="Código postal" value={company.postalCode} />
                <Info label="Colonia" value={company.colony} />
                <Info label="Alcaldía / Municipio" value={company.municipality} />
                <Info label="Estado" value={company.state} />
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-3">
              <h2 className="text-xl font-black text-slate-900">
                Documentos
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Sube o reemplaza los documentos requeridos para validación administrativa.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                <DocumentUpload
                  label="Constancia fiscal"
                  type="FISCAL_CERTIFICATE"
                  uploadingType={uploadingType}
                  onUpload={handleUploadDocument}
                />

                <DocumentUpload
                  label="Carta de presentación"
                  type="COMPANY_PRESENTATION_LETTER"
                  uploadingType={uploadingType}
                  onUpload={handleUploadDocument}
                />

                <DocumentUpload
                  label="Otro documento"
                  type="OTHER"
                  uploadingType={uploadingType}
                  onUpload={handleUploadDocument}
                />
              </div>

              {company.documents && company.documents.length > 0 ? (
                <div className="mt-5 divide-y divide-slate-200">
                  {company.documents.map((document) => (
                    <div
                      key={document.id}
                      className="flex flex-col gap-2 py-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {document.fileName}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          Tipo: {document.type}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 md:items-end">
                        <span className="text-xs font-semibold text-slate-500">
                          Registrado:{" "}
                          {new Date(document.createdAt).toLocaleDateString("es-MX")}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleDeleteDocument(document.id)}
                          disabled={deletingId === document.id}
                          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingId === document.id ? "Eliminando..." : "Eliminar"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-600">
                  Aún no hay documentos registrados.
                </p>
              )}
            </div>
          </div>
        )}
      </section>
    </CompanyLayout>
  );
}

function DocumentUpload({
  label,
  type,
  uploadingType,
  onUpload,
}: {
  label: string;
  type: string;
  uploadingType: string | null;
  onUpload: (type: string, file?: File | null) => void;
}) {
  return (
    <label className="block rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
      <p className="text-sm font-black text-slate-800">{label}</p>
      <p className="mt-1 text-xs font-semibold text-slate-500">
        PDF requerido para revisión
      </p>

      <input
        type="file"
        accept="application/pdf"
        disabled={uploadingType === type}
        onChange={(event) => onUpload(type, event.target.files?.[0])}
        className="mt-4 block w-full text-xs font-semibold text-slate-700 file:mr-3 file:rounded-xl file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      />

      {uploadingType === type && (
        <p className="mt-2 text-xs font-bold text-blue-700">Subiendo...</p>
      )}
    </label>
  );
}

function PasswordInput({
  value,
  onChange,
  placeholder,
  showPassword,
  onToggleShow,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  showPassword: boolean;
  onToggleShow: () => void;
}) {
  return (
    <div className="relative">
      <input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <button
        type="button"
        onClick={onToggleShow}
        className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-800"
        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
      >
        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">
        {value || "No registrado"}
      </p>
    </div>
  );
}
