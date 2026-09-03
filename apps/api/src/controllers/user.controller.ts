import { Request, Response } from "express";

import {
  createUser,
  getUsers,
  resetUserPassword,
  setUserActiveStatus,
  updateUserData,
} from "../services/user.service";
import { isValidEmail } from "../utils/validation";

export async function listUsersController(_req: Request, res: Response) {
  const users = await getUsers();

  return res.json({
    status: "ok",
    data: users,
  });
}

export async function createUserController(req: Request, res: Response) {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role)  {
      return res.status(400).json({
        status: "error",
        message: "email, password y role son obligatorios",
      });
    }

    const user = await createUser({
      email,
      password,
      role,
    });

    return res.status(201).json({
      status: "ok",
      data: user,
    });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return res.status(409).json({
        status: "error",
        message: "El correo ya está registrado",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al crear usuario",
    });
  }
}

export async function resetUserPasswordController(
  req: Request,
  res: Response
) {
  try {
    const userId = String(req.params.id);
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({
        status: "error",
        message: "La nueva contraseña es obligatoria",
      });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({
        status: "error",
        message: "La nueva contraseña debe tener al menos 8 caracteres",
      });
    }

    const user = await resetUserPassword(userId, String(newPassword));

    return res.json({
      status: "ok",
      message: "Contraseña restablecida correctamente",
      data: user,
    });
  } catch (error: any) {
    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Usuario no encontrado",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al restablecer contraseña",
    });
  }
}
export async function updateUserController(req: Request, res: Response) {
  try {
    const userId = String(req.params.id);

    if (req.user!.id === userId) {
      return res.status(403).json({
        status: "error",
        message: "No puedes editar tu propio correo desde este módulo",
      });
    }

    const ALLOWED_FIELDS = new Set(["email"]);
    const bodyKeys = Object.keys(req.body);

    for (const key of bodyKeys) {
      if (!ALLOWED_FIELDS.has(key)) {
        return res.status(400).json({
          status: "error",
          message: `Campo no permitido: ${key}`,
        });
      }
    }

    const { email } = req.body as { email?: unknown };

    if (email === undefined || email === null) {
      return res.status(400).json({
        status: "error",
        message: "No hay campos válidos para actualizar",
      });
    }

    const trimmedEmail = String(email).trim();

    if (!trimmedEmail) {
      return res.status(400).json({
        status: "error",
        message: "El correo es obligatorio",
      });
    }

    if (!isValidEmail(trimmedEmail)) {
      return res.status(400).json({
        status: "error",
        message: "Formato de correo inválido",
      });
    }

    const user = await updateUserData(userId, { email: trimmedEmail });

    return res.json({
      status: "ok",
      message: "Usuario actualizado correctamente",
      data: user,
    });
  } catch (error: any) {
    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Usuario no encontrado",
      });
    }

    if (error.message === "NO_CHANGES") {
      return res.status(200).json({
        status: "ok",
        message: "Sin cambios",
      });
    }

    if (error?.code === "P2002") {
      return res.status(409).json({
        status: "error",
        message: "El correo ya está registrado",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al actualizar usuario",
    });
  }
}

export async function updateUserStatusController(
  req: Request,
  res: Response
) {
  try {
    const userId = String(req.params.id);
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        status: "error",
        message: "isActive debe ser booleano",
      });
    }

    const user = await setUserActiveStatus(userId, isActive);

    return res.json({
      status: "ok",
      message: isActive
        ? "Usuario activado correctamente"
        : "Usuario desactivado correctamente",
      data: user,
    });
  } catch (error: any) {
    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Usuario no encontrado",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al actualizar estatus de usuario",
    });
  }
}