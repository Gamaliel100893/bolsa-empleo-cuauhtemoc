import { Request, Response } from "express";
import { changeMyPassword } from "../services/me.service";
import { prisma } from "../config/prisma";

export async function meController(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({
      status: "error",
      message: "Usuario no autenticado",
    });
  }

  const user = await prisma.user.findUnique({
    where: {
      id: req.user.id,
    },
    include: {
      candidateProfile: true,
      companyProfile: true,
    },
  });

  if (!user) {
    return res.status(404).json({
      status: "error",
      message: "Usuario no encontrado",
    });
  }

  let displayName = user.email;

  if (user.role === "ADMIN") {
    displayName = "Administrador";
  }

  if (user.role === "STAFF") {
    displayName = "Personal Operativo";
  }

  if (user.role === "COMPANY" && user.companyProfile) {
    displayName = user.companyProfile.businessName;
  }

  if (user.role === "CANDIDATE" && user.candidateProfile) {
    displayName =
      [
        user.candidateProfile.firstName,
        user.candidateProfile.paternalSurname,
        user.candidateProfile.maternalSurname,
      ]
        .filter(Boolean)
        .join(" ");
  }

  return res.json({
    status: "ok",
    data: {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        displayName,
      },
    },
  });
}

export async function changeMyPasswordController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        status: "error",
        message: "Contraseña actual y nueva contraseña son obligatorias",
      });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({
        status: "error",
        message: "La nueva contraseña debe tener al menos 8 caracteres",
      });
    }

    await changeMyPassword(
      req.user.id,
      String(currentPassword),
      String(newPassword)
    );

    return res.json({
      status: "ok",
      message: "Contraseña actualizada correctamente",
    });
  } catch (error: any) {
    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        status: "error",
        message: "Usuario no encontrado",
      });
    }

    if (error.message === "INVALID_CURRENT_PASSWORD") {
      return res.status(400).json({
        status: "error",
        message: "La contraseña actual no es correcta",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error al cambiar contraseña",
    });
  }
}
