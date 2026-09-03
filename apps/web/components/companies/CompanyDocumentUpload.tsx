"use client";

import { useRef, useState } from "react";
import { uploadCompanyDocument } from "@/lib/api";
import { Company, CompanyDocument } from "@/types/company";
import { toast } from "sonner";

const documentTypes = [
  {
    value: "FISCAL_CERTIFICATE",
    label: "Constancia de situación fiscal",
  },
  {
    value: "COMPANY_PRESENTATION_LETTER",
    label: "Carta de presentación empresarial",
  },
  {
    value: "CV",
    label: "Currículum empresarial",
  },
  {
    value: "OTHER",
    label: "Otro documento",
  },
];

type CompanyDocumentUploadProps = {
  companyId: string;
  documents?: CompanyDocument[];
  onUploaded: (company: Company) => void;
};

export function CompanyDocumentUpload({
  companyId,
  documents = [],
  onUploaded,
}: CompanyDocumentUploadProps) {
  const [type, setType] = useState("FISCAL_CERTIFICATE");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedDocumentType = documentTypes.find(
    (documentType) => documentType.value === type
  );

  const documentAlreadyExists = documents.some(
    (document) => document.type === type
  );

  const validateFile = (selectedFile: File | null) => {
    if (!selectedFile) {
      toast.error("Selecciona un archivo PDF");
      return false;
    }

    if (selectedFile.type !== "application/pdf") {
      toast.error("Solo se permiten archivos PDF");
      return false;
    }

    const maxSizeInBytes = 5 * 1024 * 1024;

    if (selectedFile.size > maxSizeInBytes) {
      toast.error("El archivo no debe superar los 5 MB");
      return false;
    }

    return true;
  };

  const handleUpload = async () => {
    if (!validateFile(file)) return;

    try {
      setIsUploading(true);

      const updatedCompany = await uploadCompanyDocument(
        companyId,
        type,
        file as File
      );

      toast.success("Documento cargado correctamente");

      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      onUploaded(updatedCompany);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error inesperado al subir documento";
      toast.error(message);

      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4">
        <h4 className="text-sm font-bold text-slate-800">
          Subir documento institucional
        </h4>
        <p className="mt-1 text-xs text-slate-500">
          Adjunta archivos PDF oficiales para la validación de la empresa.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr_auto] gap-3 items-end">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
            Tipo documental
          </label>

          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            disabled={isUploading}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-500 disabled:bg-slate-100"
          >
            {documentTypes.map((documentType) => (
              <option key={documentType.value} value={documentType.value}>
                {documentType.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
            Archivo PDF
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            disabled={isUploading}
            onChange={(event) => {
              const selectedFile = event.target.files?.[0] || null;
              setFile(selectedFile);
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-900 disabled:bg-slate-100"
          />
        </div>

        <button
          type="button"
          onClick={handleUpload}
          disabled={isUploading || !file}
          className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
        >
          {isUploading
            ? "Subiendo..."
            : documentAlreadyExists
              ? "Reemplazar"
              : "Subir"}
        </button>
      </div>

      {file && (
        <p className="mt-3 text-xs text-slate-500">
          Archivo seleccionado:{" "}
          <span className="font-semibold text-slate-700">{file.name}</span>
        </p>
      )}
      {documentAlreadyExists && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-xs font-semibold text-amber-800">
            Ya existe un documento registrado como{" "}
            {selectedDocumentType?.label || "este tipo documental"}.
          </p>
          <p className="mt-1 text-xs text-amber-700">
            Para mantener el expediente limpio, no se permite cargar duplicados del mismo tipo.
          </p>
        </div>
      )}
    </div>
  );
}
