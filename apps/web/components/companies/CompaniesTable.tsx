"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { resetUserPassword, updateCompanyStatus } from "@/lib/api";
import { Company } from "@/types/company";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CompanyDetailModal } from "@/components/companies/CompanyDetailModal";
import { CompanyRejectDialog } from "@/components/companies/CompanyRejectDialog";
import { ResetPasswordDialog } from "@/components/users/ResetPasswordDialog";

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

type CompaniesTableProps = {
  companies: Company[];
};

export function CompaniesTable({ companies }: CompaniesTableProps) {
  const router = useRouter();
  const [loadingCompanyId, setLoadingCompanyId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [selectedResetCompany, setSelectedResetCompany] = useState<Company | null>(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const [selectedAction, setSelectedAction] = useState<{
    companyId: string;
    status: CompanyStatus;
  } | null>(null);

  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const term = search.toLowerCase();

      const matchesSearch =
        company.businessName.toLowerCase().includes(term) ||
        (company.rfc || "").toLowerCase().includes(term) ||
        company.user.email.toLowerCase().includes(term) ||
        (company.recruiterName || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" ||
        company.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [companies, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCompanies.length / pageSize)
  );

  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const openConfirmDialog = (
    companyId: string,
    status: CompanyStatus
  ) => {
    setSelectedAction({
      companyId,
      status,
    });

    setDialogOpen(true);
  };

  const handleStatusChange = async (reviewNotes?: string) => {
    if (!selectedAction) return;

    try {
      setLoadingCompanyId(selectedAction.companyId);

      await updateCompanyStatus(
        selectedAction.companyId,
        selectedAction.status,
        reviewNotes
      );

      toast.success("Estatus actualizado correctamente.");

      setDialogOpen(false);
      setRejectDialogOpen(false);
      setSelectedAction(null);

      router.refresh();
    } catch (error) {
      console.error(error);

      toast.error(
        "No se pudo actualizar el estatus. Revisa los logs."
      );
    } finally {
      setLoadingCompanyId(null);
    }
  };

  const handleResetPassword = async (newPassword: string) => {
    if (!selectedResetCompany) return;

    setIsResettingPassword(true);

    try {
      await resetUserPassword(selectedResetCompany.user.id, newPassword);

      setResetDialogOpen(false);
      setSelectedResetCompany(null);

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
    <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200">
        <h3 className="text-xl font-bold text-slate-800">
          Empresas registradas
        </h3>

        <p className="text-sm text-slate-500 mt-1">
          Gestión y validación institucional
        </p>
        <div className="mt-4 flex flex-wrap gap-3 items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Buscar empresa, RFC, correo o reclutador..."
            className="w-80 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
          >
            <option value="ALL">Todos</option>
            <option value="PENDING">Pendientes</option>
            <option value="APPROVED">Aprobadas</option>
            <option value="REJECTED">Rechazadas</option>
            <option value="SUSPENDED">Suspendidas</option>
          </select>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>

          <span className="text-sm text-slate-500">
            {filteredCompanies.length} empresas encontradas
          </span>

        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left px-6 py-4 font-semibold text-slate-700">
                Empresa
              </th>
              <th className="text-left px-6 py-4 font-semibold text-slate-700">
                RFC
              </th>
              <th className="text-left px-6 py-4 font-semibold text-slate-700">
                Correo
              </th>
              <th className="text-left px-6 py-4 font-semibold text-slate-700">
                Estatus
              </th>
              <th className="text-left px-6 py-4 font-semibold text-slate-700">
                Fecha
              </th>
              <th className="text-left px-6 py-4 font-semibold text-slate-700">
                Acciones
              </th>
            </tr>
          </thead>

          <tbody>
            {paginatedCompanies.map((company) => {
              const isLoading = loadingCompanyId === company.id;

              return (
                <tr
                  key={company.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-6 py-4 font-medium text-slate-800">
                    {company.businessName}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {company.rfc}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {company.user.email}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[company.status]
                      }`}
                    >
                      {statusLabels[company.status]}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {company.createdAt.slice(0, 10)}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedCompany(company)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Ver detalle
                      </button>
                      <button
                        type="button"
                        disabled={isResettingPassword}
                        onClick={() => {
                          setSelectedResetCompany(company);
                          setResetDialogOpen(true);
                        }}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                      >
                        🔑 Restablecer
                      </button>
                      {company.status !== "APPROVED" && (
                        <button
                          disabled={isLoading}
                          onClick={() =>
                            openConfirmDialog(company.id, "APPROVED")
                          }
                          className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          Aprobar
                        </button>
                      )}

                      {company.status !== "REJECTED" && (
                        <button
                          disabled={isLoading}
                          onClick={() => {
                            setSelectedAction({
                              companyId: company.id,
                              status: "REJECTED",
                            });
                            setRejectDialogOpen(true);
                          }}
                          className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          Rechazar
                        </button>
                      )}

                      {company.status !== "SUSPENDED" && (
                        <button
                          disabled={isLoading}
                          onClick={() =>
                            openConfirmDialog(company.id, "SUSPENDED")
                          }
                          className="rounded-lg bg-slate-600 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
                        >
                          Suspender
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="flex items-center justify-between border-t bg-slate-50 px-6 py-4">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-100"
          >
            ← Anterior
          </button>

          <span className="text-sm font-bold text-slate-700">
            Página {currentPage} de {totalPages}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-100"
          >
            Siguiente →
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={dialogOpen}
        title="Confirmar cambio de estatus"
        description={
          selectedAction
            ? `¿Deseas cambiar el estatus de la empresa a "${statusLabels[selectedAction.status]}"?`
            : ""
        }
        confirmText="Confirmar"
        cancelText="Cancelar"
        confirmButtonClass={
          selectedAction?.status === "APPROVED"
            ? "bg-green-600 hover:bg-green-700"
            : selectedAction?.status === "REJECTED"
            ? "bg-red-600 hover:bg-red-700"
            : "bg-slate-600 hover:bg-slate-700"
        }
        onConfirm={() => handleStatusChange()}
        onCancel={() => setDialogOpen(false)}
        loading={loadingCompanyId !== null}
      />
      <CompanyRejectDialog
        open={rejectDialogOpen}
        companyName={
          companies.find((company) => company.id === selectedAction?.companyId)
            ?.businessName
        }
        loading={loadingCompanyId !== null}
        onCancel={() => {
          setRejectDialogOpen(false);
          setSelectedAction(null);
        }}
        onConfirm={(reviewNotes) => handleStatusChange(reviewNotes)}
      />

      <ResetPasswordDialog
        open={resetDialogOpen}
        userEmail={selectedResetCompany?.user.email}
        loading={isResettingPassword}
        onCancel={() => {
          setResetDialogOpen(false);
          setSelectedResetCompany(null);
        }}
        onConfirm={handleResetPassword}
      />

      <CompanyDetailModal
        open={selectedCompany !== null}
        company={selectedCompany}
        onClose={() => setSelectedCompany(null)}
        onCompanyUpdated={(updatedCompany) => {
          setSelectedCompany(updatedCompany);
          router.refresh();
        }}
      />
    </div>
  );
}
