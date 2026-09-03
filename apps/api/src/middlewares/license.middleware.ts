import { NextFunction, Request, Response } from "express";

export type LicenseStatus = "ACTIVE" | "EXPIRED";

const DEFAULT_LICENSE_STATUS: LicenseStatus = "ACTIVE";

function hasLicenseExpiredByDate(): boolean {
  const configuredExpiration = process.env.LICENSE_EXPIRES_AT?.trim();

  if (!configuredExpiration) {
    return false;
  }

  const expirationTimestamp = Date.parse(configuredExpiration);

  /*
   * Una fecha configurada pero inválida se considera vencida.
   * Esto evita mantener activa una licencia por un error de escritura.
   */
  if (Number.isNaN(expirationTimestamp)) {
    return true;
  }

  return Date.now() >= expirationTimestamp;
}

export function getLicenseStatus(): LicenseStatus {
  const configuredStatus = process.env.LICENSE_STATUS
    ?.trim()
    .toUpperCase();

  /*
   * Permite una suspensión manual inmediata, aunque la fecha todavía
   * no haya llegado.
   */
  if (configuredStatus === "EXPIRED") {
    return "EXPIRED";
  }

  if (hasLicenseExpiredByDate()) {
    return "EXPIRED";
  }

  return DEFAULT_LICENSE_STATUS;
}

export function requireActiveLicense(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  const licenseStatus = getLicenseStatus();

  if (licenseStatus === "EXPIRED") {
    return res.status(403).json({
      status: "error",
      code: "LICENSE_EXPIRED",
      message:
        "Licencia vencida. Renueve la licencia para registrar nuevos usuarios.",
    });
  }

  next();
}
