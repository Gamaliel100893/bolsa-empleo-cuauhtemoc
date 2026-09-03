"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  AdminUser,
  createUser,
  getUsers,
  resetUserPassword,
  updateUser,
  updateUserStatus,
} from "@/lib/api";
import { EditUserDialog } from "@/components/users/EditUserDialog";

const roleLabels: Record<string, string> = {
  ADMIN: "Administrador",
  STAFF: "Staff",
  COMPANY: "Empresa",
  CANDIDATE: "Candidato",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [editingEmailUser, setEditingEmailUser] = useState<AdminUser | null>(null);
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"ADMIN" | "STAFF">("STAFF");
  const [password, setPassword] = useState("");
  const [currentRole, setCurrentRole] = useState<string>("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const isAdmin = currentRole === "ADMIN";

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        (roleLabels[user.role] || user.role)
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al cargar usuarios"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedUser = localStorage.getItem("bolsa_user");

      if (storedUser) {
        const user = JSON.parse(storedUser) as { role?: string };
        setCurrentRole(user.role || "");
      }

      void loadUsers();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Correo y contraseña son obligatorios");
      return;
    }

    if (password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setIsCreating(true);

    try {
      await createUser({
        email: email.trim(),
        password,
        role,
      });

      toast.success("Usuario creado correctamente");

      setEmail("");
      setPassword("");
      setRole("STAFF");

      await loadUsers();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al crear usuario"
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleResetPassword = async (user: AdminUser) => {
    const newPassword = window.prompt(
      `Nueva contraseña temporal para ${user.email}`
    );

    if (!newPassword) {
      return;
    }

    if (newPassword.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setResettingId(user.id);

    try {
      await resetUserPassword(user.id, newPassword);
      toast.success("Contraseña restablecida correctamente");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Error al restablecer contraseña"
      );
    } finally {
      setResettingId(null);
    }
  };

  const handleConfirmEmailEdit = async (newEmail: string) => {
    if (!editingEmailUser) return;

    setIsUpdatingEmail(true);

    try {
      const result = await updateUser(editingEmailUser.id, { email: newEmail });

      if (result === null) {
        toast.info("Sin cambios");
      } else {
        setUsers((current) =>
          current.map((item) => (item.id === result.id ? result : item))
        );
        toast.success("Correo actualizado correctamente");
        setEditingEmailUser(null);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al actualizar usuario"
      );
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  const handleToggleStatus = async (user: AdminUser) => {
    const action = user.isActive ? "desactivar" : "activar";

    const confirmed = window.confirm(
      `¿Seguro que deseas ${action} al usuario ${user.email}?`
    );

    if (!confirmed) {
      return;
    }

    setUpdatingStatusId(user.id);

    try {
      const updatedUser = await updateUserStatus(user.id, !user.isActive);

      setUsers((current) =>
        current.map((item) => (item.id === user.id ? updatedUser : item))
      );

      toast.success(
        updatedUser.isActive
          ? "Usuario activado correctamente"
          : "Usuario desactivado correctamente"
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Error al actualizar usuario"
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return (
    <AdminLayout>
      <section className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Administración
          </p>

          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Usuarios
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Administra cuentas internas del sistema.
          </p>
        </div>

        <div className={`grid grid-cols-1 gap-6 ${isAdmin ? "xl:grid-cols-3" : ""}`}>
          {isAdmin && (
            <form
              onSubmit={handleCreate}
              className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
            >
              <h2 className="text-xl font-black text-slate-900">
                Crear usuario
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                Crea usuarios administradores o staff.
              </p>

              <div className="mt-6 space-y-4">
                <label className="block">
                  <span className="text-sm font-bold text-slate-700">
                    Correo
                  </span>

                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="usuario@alcaldiacuauhtemoc.mx"
                    className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-bold text-slate-700">
                    Rol
                  </span>

                  <select
                    value={role}
                    onChange={(event) =>
                      setRole(event.target.value as "ADMIN" | "STAFF")
                    }
                    className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-900"
                  >
                    <option value="STAFF">Staff</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-bold text-slate-700">
                    Contraseña temporal
                  </span>

                  <input
                    type="text"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Temporal123!"
                    className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isCreating}
                  className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {isCreating ? "Creando..." : "Crear usuario"}
                </button>
              </div>
            </form>
          )}
          <div className={`rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 ${isAdmin ? "xl:col-span-2" : ""}`}>
            <div className="border-b border-slate-200 p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Usuarios registrados
                  </h2>

                  <p className="mt-2 text-sm text-slate-600">
                    Lista de usuarios con acceso al sistema.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="text-xs font-bold uppercase text-slate-500">
                      Buscar
                    </span>
                    <input
                      type="text"
                      value={search}
                      onChange={(event) => {
                        setSearch(event.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="Correo o rol..."
                      className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold uppercase text-slate-500">
                      Rol
                    </span>
                    <select
                      value={roleFilter}
                      onChange={(event) => {
                        setRoleFilter(event.target.value);
                        setCurrentPage(1);
                      }}
                      className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                    >
                      <option value="ALL">Todos</option>
                      <option value="ADMIN">Administrador</option>
                      <option value="STAFF">Staff</option>
                      <option value="COMPANY">Empresa</option>
                      <option value="CANDIDATE">Candidato</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold uppercase text-slate-500">
                      Mostrar
                    </span>
                    <select
                      value={pageSize}
                      onChange={(event) => {
                        setPageSize(Number(event.target.value));
                        setCurrentPage(1);
                      }}
                      className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </label>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-sm font-semibold text-slate-600">
                Cargando usuarios...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-sm font-semibold text-slate-600">
                No hay usuarios registrados.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2">Correo</th>
                      <th className="px-4 py-2">Rol</th>
                      <th className="px-4 py-2">Activo</th>
                      <th className="px-4 py-2">Creado</th>
                      <th className="px-4 py-2 text-right">Acciones</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {paginatedUsers.map((user) => (
                      <tr key={user.id}>
                        <td className="px-4 py-2 font-semibold text-slate-800">
                          {user.email}
                        </td>

                        <td className="px-4 py-2 text-slate-600">
                          {roleLabels[user.role] || user.role}
                        </td>

                        <td className="px-4 py-2">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                              user.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {user.isActive ? "Sí" : "No"}
                          </span>
                        </td>

                        <td className="px-4 py-2 text-slate-600">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-4 py-2 text-right">
                          <button
                            type="button"
                            disabled={resettingId === user.id}
                            onClick={() => handleResetPassword(user)}
                            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {resettingId === user.id
                              ? "Restableciendo..."
                              : "Reset pass"}
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={editingEmailUser?.id === user.id}
                              onClick={() => setEditingEmailUser(user)}
                              className="ml-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Editar
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={updatingStatusId === user.id}
                              onClick={() => handleToggleStatus(user)}
                              className={`ml-2 rounded-xl px-4 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
                                user.isActive
                                  ? "border border-red-300 bg-white text-red-700 hover:bg-red-50"
                                  : "border border-green-300 bg-white text-green-700 hover:bg-green-50"
                              }`}
                            >
                              {updatingStatusId === user.id
                                ? "Actualizando..."
                                : user.isActive
                                  ? "Desactivar"
                                  : "Activar"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-2 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
                  <p>
                    Mostrando{" "}
                    <span className="font-bold text-slate-900">
                      {paginatedUsers.length}
                    </span>{" "}
                    de{" "}
                    <span className="font-bold text-slate-900">
                      {filteredUsers.length}
                    </span>{" "}
                    usuarios
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Anterior
                    </button>

                    <span className="text-xs font-bold text-slate-700">
                      Página {currentPage} de {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() =>
                        setCurrentPage((page) => Math.min(totalPages, page + 1))
                      }
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <EditUserDialog
        open={editingEmailUser !== null}
        user={editingEmailUser}
        loading={isUpdatingEmail}
        onCancel={() => setEditingEmailUser(null)}
        onConfirm={handleConfirmEmailEdit}
      />
    </AdminLayout>
  );
}
