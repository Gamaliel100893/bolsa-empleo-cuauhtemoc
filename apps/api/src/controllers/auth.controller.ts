import { Request, Response } from "express";
import {
  loginUser,
  registerCandidate,
  registerCompany,
} from "../services/auth.service";

export async function loginController(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "email y password son obligatorios",
      });
    }

    const result = await loginUser(email, password);

    return res.json({
      status: "ok",
      data: result,
    });
  } catch (error: any) {
    if (error.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        status: "error",
        message: "Credenciales inválidas",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Error interno del servidor",
    });
  }
}

export async function registerCandidateController(req: Request, res: Response) {
  try {
    const {
      email,
      password,
      firstName,
      paternalSurname,
      maternalSurname,
      birthDate,
      gender,
      mobilePhone,
      educationLevel,
      desiredPosition,
    } = req.body;

    if (!email || !password || !firstName || !paternalSurname) {
      return res.status(400).json({
        status: "error",
        message:
          "email, password, firstName y paternalSurname son obligatorios",
      });
    }

    const result = await registerCandidate({
      email,
      password,
      firstName,
      paternalSurname,
      maternalSurname,
      birthDate,
      gender,
      mobilePhone,
      educationLevel,
      desiredPosition,
    });

    return res.status(201).json({
      status: "ok",
      data: result,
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
      message: "Error al registrar candidato",
    });
  }
}

export async function registerCompanyController(req: Request, res: Response) {
  try {
    const {
      email,
      password,
      businessName,
      commercialName,
      rfc,
      businessSector,
      phone,
      interviewHours,
      recruiterName,
      street,
      postalCode,
      colony,
      municipality,
      state,
    } = req.body;

    if (!email || !password || !businessName) {
      return res.status(400).json({
        status: "error",
        message: "email, password y businessName son obligatorios",
      });
    }

    const result = await registerCompany({
      email,
      password,
      businessName,
      commercialName,
      rfc,
      businessSector,
      phone,
      interviewHours,
      recruiterName,
      street,
      postalCode,
      colony,
      municipality,
      state,
    });

    return res.status(201).json({
      status: "ok",
      data: result,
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
      message: "Error al registrar empresa",
    });
  }
}
