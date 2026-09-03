import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import path from "path";
import { prisma } from "../config/prisma";
import { getAdminMetrics } from "./metrics.service";
import { ApplicationStatus, Prisma } from "@prisma/client";
import type { JobStatus } from "@prisma/client";

type ReportFilters = {
  startDate?: string;
  endDate?: string;
};

type LaborLinkageFilters = {
  startDate?: string;
  endDate?: string;
  companyId?: string;
  jobId?: string;
  status?: ApplicationStatus;
};

type MetricRow = {
  section: string;
  indicator: string;
  value: number | string;
};

const calculateAge = (birthDate?: Date | null) => {
  if (!birthDate) return null;

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

export const getLaborLinkageReport = async (
  filters: LaborLinkageFilters = {}
) => {
  const where: Prisma.JobApplicationWhereInput = {};

  if (filters.startDate || filters.endDate) {
    where.createdAt = {};

    if (filters.startDate) {
      where.createdAt.gte = new Date(`${filters.startDate}T00:00:00.000Z`);
    }

    if (filters.endDate) {
      where.createdAt.lte = new Date(`${filters.endDate}T23:59:59.999Z`);
    }
  }

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.jobId) {
    where.jobId = filters.jobId;
  }

  if (filters.companyId) {
    where.job = {
      companyId: filters.companyId,
    };
  }

  const applications = await prisma.jobApplication.findMany({
    where,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      candidate: {
        include: {
          documents: true,
          user: {
            select: {
              email: true,
            },
          },
        },
      },
      job: {
        include: {
          company: true,
        },
      },
    },
  });

  const rows = applications.map((application) => {
    const candidate = application.candidate;
    const job = application.job;
    const company = job.company;

    const fullName = [
      candidate.firstName,
      candidate.paternalSurname,
      candidate.maternalSurname,
    ]
      .filter(Boolean)
      .join(" ");

    const documentTypes = candidate.documents
      .map((document) => document.type)
      .join(", ");

    return {
      id: application.id,
      fecha: application.createdAt,
      nombre: fullName,
      telefono: candidate.mobilePhone || candidate.phone || "",
      domicilio: candidate.street || "",
      colonia: candidate.colony || "",
      alcaldiaMunicipio: candidate.municipality || "",
      estado: candidate.state || "",
      codigoPostal: candidate.postalCode || "",
      genero: candidate.gender || "",
      edad: calculateAge(candidate.birthDate),
      gradoEstudios: candidate.educationLevel || "",
      documentoObtenido:
        candidate.obtainedDocument || documentTypes || "Sin documento",
      discapacidad: candidate.hasDisability
        ? candidate.disabilityType || "Sí"
        : "No",
      tipoDiscapacidad: candidate.disabilityType || "",
      correo: candidate.user.email,
      empresa: company.businessName,
      telefonoEmpresa: company.phone || "",
      sectorEmpresa: company.businessSector || "",
      direccionEmpresa: [
        company.street,
        company.colony,
        company.municipality,
        company.state,
        company.postalCode,
      ].filter(Boolean).join(", "),
      empresaId: company.id,
      vacante: job.title,
      vacanteId: job.id,
      salario: job.salary ? String(job.salary) : "",
      tipoSalario: job.salaryType || "",
      horario: job.workSchedule || "",
      ubicacion: job.location || "",
      estatusPostulacion: application.status,
      fechaActualizacion: application.updatedAt,
    };
  });

  return {
    filters,
    total: rows.length,
    rows,
  };
};

const buildMetricRows = async (filters?: ReportFilters) => {
  const metrics = await getAdminMetrics(filters);

  const rows: MetricRow[] = [
    { section: "Filtros", indicator: "Fecha inicial", value: metrics.filters.startDate || "Sin filtro" },
    { section: "Filtros", indicator: "Fecha final", value: metrics.filters.endDate || "Sin filtro" },
    { section: "Usuarios", indicator: "Total de usuarios", value: metrics.users.total },
    { section: "Empresas", indicator: "Total de empresas", value: metrics.companies.total },
    { section: "Empresas", indicator: "Empresas pendientes", value: metrics.companies.pending },
    { section: "Empresas", indicator: "Empresas aprobadas", value: metrics.companies.approved },
    { section: "Candidatos", indicator: "Total de candidatos", value: metrics.candidates.total },
    { section: "Vacantes", indicator: "Total de vacantes", value: metrics.jobs.total },
    { section: "Vacantes", indicator: "Pendientes de revisión", value: metrics.jobs.pendingReview },
    { section: "Vacantes", indicator: "Publicadas", value: metrics.jobs.published },
    { section: "Vacantes", indicator: "Rechazadas", value: metrics.jobs.rejected },
    { section: "Postulaciones", indicator: "Total de postulaciones", value: metrics.applications.total },
  ];

  return { metrics, rows };
};

export const generateAdminMetricsExcel = async (filters?: ReportFilters) => {
  const { rows } = await buildMetricRows(filters);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Bolsa de Empleo Alcaldía Cuauhtémoc";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Métricas");

  worksheet.columns = [
    { header: "Sección", key: "section", width: 30 },
    { header: "Indicador", key: "indicator", width: 35 },
    { header: "Valor", key: "value", width: 20 },
  ];

  worksheet.addRows(rows);
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).alignment = { horizontal: "center" };

  worksheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });
  });

  return workbook.xlsx.writeBuffer();
};

export const generateAdminMetricsPdf = async (filters?: ReportFilters) => {
  const { rows } = await buildMetricRows(filters);

  const doc = new PDFDocument({
    size: "LETTER",
    margin: 50,
    info: {
      Title: "Reporte de métricas administrativas",
      Author: "Bolsa de Empleo Alcaldía Cuauhtémoc",
      Subject: "Métricas administrativas",
    },
  });

  const chunks: Buffer[] = [];
  doc.on("data", (chunk) => chunks.push(chunk));

  const logoLeftPath = path.join(process.cwd(), "src", "assets", "images", "horizontal_logo.png");
  const logoRightPath = path.join(process.cwd(), "src", "assets", "images", "logos2.png");

  doc.image(logoLeftPath, 50, 35, { width: 180 });
  doc.image(logoRightPath, 390, 35, { width: 150 });
  doc.moveTo(50, 95).lineTo(562, 95).stroke();

  doc.y = 110;

  doc.font("Helvetica-Bold").fontSize(14).text(
    "Reporte de métricas administrativas",
    50,
    doc.y,
    { align: "center", width: 512 }
  );

  doc.moveDown(0.5);

  doc.font("Helvetica").fontSize(9).text(
    `Generado: ${new Date().toLocaleString("es-MX")}`,
    { align: "right" }
  );

  doc.moveDown(1);

  const startX = 50;
  let currentY = doc.y;
  const sectionWidth = 140;
  const indicatorWidth = 270;
  const valueWidth = 90;
  const rowHeight = 24;

  const drawCell = (
    text: string,
    x: number,
    y: number,
    width: number,
    height: number,
    bold = false
  ) => {
    doc.rect(x, y, width, height).stroke();
    doc.font(bold ? "Helvetica-Bold" : "Helvetica");
    doc.fontSize(9).text(text, x + 5, y + 7, {
      width: width - 10,
      height: height - 8,
    });
  };

  drawCell("Sección", startX, currentY, sectionWidth, rowHeight, true);
  drawCell("Indicador", startX + sectionWidth, currentY, indicatorWidth, rowHeight, true);
  drawCell("Valor", startX + sectionWidth + indicatorWidth, currentY, valueWidth, rowHeight, true);

  currentY += rowHeight;

  rows.forEach((row) => {
    if (currentY > 700) {
      doc.addPage();
      currentY = 50;
    }

    drawCell(row.section, startX, currentY, sectionWidth, rowHeight);
    drawCell(row.indicator, startX + sectionWidth, currentY, indicatorWidth, rowHeight);
    drawCell(String(row.value), startX + sectionWidth + indicatorWidth, currentY, valueWidth, rowHeight);

    currentY += rowHeight;
  });

  doc.fontSize(8).text(
    "Documento generado automáticamente por el sistema Bolsa de Empleo Alcaldía Cuauhtémoc.",
    50,
    735,
    { align: "center" }
  );

  doc.end();

  return new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });
};

export const generateLaborLinkageExcel = async (
  filters: LaborLinkageFilters = {}
) => {
  const report = await getLaborLinkageReport(filters);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Bolsa de Empleo Alcaldía Cuauhtémoc";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Vinculación Laboral");

  worksheet.mergeCells("A1:N1");
  worksheet.getCell("A1").value = "VINCULACIÓN LABORAL 2026";
  worksheet.getCell("A1").font = { bold: true, size: 14 };
  worksheet.getCell("A1").alignment = { horizontal: "center" };

  worksheet.mergeCells("A2:N2");
  worksheet.getCell("A2").value = "Reporte generado desde Bolsa de Empleo Alcaldía Cuauhtémoc";
  worksheet.getCell("A2").alignment = { horizontal: "center" };

  worksheet.addRow([]);

  worksheet.columns = [
    { header: "FECHA", key: "fecha", width: 18 },
    { header: "NOMBRE", key: "nombre", width: 35 },
    { header: "TELÉFONO", key: "telefono", width: 18 },
    { header: "DOMICILIO", key: "domicilio", width: 30 },
    { header: "COLONIA", key: "colonia", width: 25 },
    { header: "ALCALDÍA / MUNICIPIO", key: "alcaldiaMunicipio", width: 28 },
    { header: "GÉNERO", key: "genero", width: 15 },
    { header: "EDAD", key: "edad", width: 10 },
    { header: "GRADO DE ESTUDIOS", key: "gradoEstudios", width: 28 },
    { header: "DOCUMENTO OBTENIDO", key: "documentoObtenido", width: 25 },
    { header: "DISCAPACIDAD", key: "discapacidad", width: 20 },
    { header: "EMPRESA", key: "empresa", width: 35 },
    { header: "VACANTE", key: "vacante", width: 35 },
    { header: "ESTATUS", key: "estatusPostulacion", width: 18 },
  ];

  worksheet.spliceRows(4, 0, worksheet.columns.map((column) => column.header));

  report.rows.forEach((row) => {
    worksheet.addRow({
      fecha: new Date(row.fecha).toLocaleDateString("es-MX"),
      nombre: row.nombre,
      telefono: row.telefono,
      domicilio: row.domicilio,
      colonia: row.colonia,
      alcaldiaMunicipio: row.alcaldiaMunicipio,
      genero: row.genero,
      edad: row.edad ?? "",
      gradoEstudios: row.gradoEstudios,
      documentoObtenido: row.documentoObtenido,
      discapacidad: row.discapacidad,
      empresa: row.empresa,
      vacante: row.vacante,
      estatusPostulacion: row.estatusPostulacion,
    });
  });

  const headerRow = worksheet.getRow(4);
  headerRow.font = { bold: true };
  headerRow.alignment = { horizontal: "center", vertical: "middle" };

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber >= 4) {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
        cell.alignment = {
          vertical: "middle",
          wrapText: true,
        };
      });
    }
  });

  worksheet.views = [{ state: "frozen", ySplit: 4 }];
  worksheet.autoFilter = "A4:N4";

  return workbook.xlsx.writeBuffer();
};

type CustomReportBase = "applications";

type CustomReportFilters = {
  base?: CustomReportBase;
  columns?: string[];
  startDate?: string;
  endDate?: string;
  companyId?: string;
  jobId?: string;
  status?: ApplicationStatus;
};

const applicationAllowedColumns = {
  candidateName: "Candidato",
  candidateEmail: "Correo",
  candidatePhone: "Teléfono",
  street: "Domicilio candidato",
  colony: "Colonia candidato",
  municipality: "Alcaldía / Municipio",
  state: "Estado",
  postalCode: "Código postal",
  gender: "Género",
  age: "Edad",
  educationLevel: "Escolaridad",
  obtainedDocument: "Documento obtenido",
  hasDisability: "Cuenta con discapacidad",
  disabilityType: "Tipo de discapacidad",
  companyName: "Empresa",
  companyPhone: "Teléfono empresa",
  companySector: "Sector empresa",
  companyAddress: "Dirección empresa",
  jobTitle: "Vacante",
  salary: "Salario",
  salaryType: "Tipo de salario",
  workSchedule: "Horario",
  location: "Ubicación vacante",
  status: "Estatus",
  createdAt: "Fecha de postulación",
  updatedAt: "Última actualización",
} as const;

export const getCustomReport = async (filters: CustomReportFilters = {}) => {
  const base = filters.base || "applications";

  if (base !== "applications") {
    throw new Error("Tipo de reporte no soportado");
  }

  const requestedColumns = filters.columns?.length
    ? filters.columns
    : ["candidateName", "companyName", "jobTitle", "status", "createdAt"];

  const safeColumns = requestedColumns.filter(
    (column) => column in applicationAllowedColumns
  );

  const report = await getLaborLinkageReport({
    startDate: filters.startDate,
    endDate: filters.endDate,
    companyId: filters.companyId,
    jobId: filters.jobId,
    status: filters.status,
  });

  const rows = report.rows.map((row) => {
    const dynamicRow: Record<string, unknown> = {};

    safeColumns.forEach((column) => {
      if (column === "candidateName") dynamicRow[column] = row.nombre;
      if (column === "candidateEmail") dynamicRow[column] = row.correo;
      if (column === "candidatePhone") dynamicRow[column] = row.telefono;
      if (column === "street") dynamicRow[column] = row.domicilio;
      if (column === "colony") dynamicRow[column] = row.colonia;
      if (column === "municipality") dynamicRow[column] = row.alcaldiaMunicipio;
      if (column === "state") dynamicRow[column] = row.estado;
      if (column === "postalCode") dynamicRow[column] = row.codigoPostal;
      if (column === "gender") dynamicRow[column] = row.genero;
      if (column === "age") dynamicRow[column] = row.edad;
      if (column === "educationLevel") dynamicRow[column] = row.gradoEstudios;
      if (column === "obtainedDocument") dynamicRow[column] = row.documentoObtenido;
      if (column === "hasDisability") dynamicRow[column] = row.discapacidad;
      if (column === "disabilityType") dynamicRow[column] = row.tipoDiscapacidad;
      if (column === "companyName") dynamicRow[column] = row.empresa;
      if (column === "companyPhone") dynamicRow[column] = row.telefonoEmpresa;
      if (column === "companySector") dynamicRow[column] = row.sectorEmpresa;
      if (column === "companyAddress") dynamicRow[column] = row.direccionEmpresa;
      if (column === "jobTitle") dynamicRow[column] = row.vacante;
      if (column === "salary") dynamicRow[column] = row.salario;
      if (column === "salaryType") dynamicRow[column] = row.tipoSalario;
      if (column === "workSchedule") dynamicRow[column] = row.horario;
      if (column === "location") dynamicRow[column] = row.ubicacion;
      if (column === "status") dynamicRow[column] = row.estatusPostulacion;
      if (column === "createdAt") {
        dynamicRow[column] = new Date(row.fecha).toLocaleDateString("es-MX");
      }
      if (column === "updatedAt") {
        dynamicRow[column] = new Date(row.fechaActualizacion).toLocaleDateString("es-MX");
      }
    });

    return dynamicRow;
  });

  return {
    base,
    columns: safeColumns.map((key) => ({
      key,
      label: applicationAllowedColumns[
        key as keyof typeof applicationAllowedColumns
      ],
    })),
    total: rows.length,
    rows,
  };
};

export const generateCustomReportExcel = async (
  filters: CustomReportFilters = {}
) => {
  const report = await getCustomReport(filters);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Bolsa de Empleo Alcaldía Cuauhtémoc";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Reporte dinámico");

  const lastColumnLetter = String.fromCharCode(64 + Math.max(report.columns.length, 1));

  worksheet.mergeCells(`A1:${lastColumnLetter}1`);
  worksheet.getCell("A1").value = "REPORTE DINÁMICO";
  worksheet.getCell("A1").font = { bold: true, size: 14 };
  worksheet.getCell("A1").alignment = { horizontal: "center" };

  worksheet.mergeCells(`A2:${lastColumnLetter}2`);
  worksheet.getCell("A2").value = "Bolsa de Empleo Alcaldía Cuauhtémoc";
  worksheet.getCell("A2").alignment = { horizontal: "center" };

  worksheet.addRow([]);

  worksheet.columns = report.columns.map((column) => ({
    header: column.label,
    key: column.key,
    width: Math.max(column.label.length + 8, 18),
  }));

  worksheet.spliceRows(4, 0, report.columns.map((column) => column.label));

  report.rows.forEach((row) => {
    worksheet.addRow(row);
  });

  const headerRow = worksheet.getRow(4);
  headerRow.font = { bold: true };
  headerRow.alignment = { horizontal: "center", vertical: "middle" };

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber >= 4) {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
        cell.alignment = {
          vertical: "middle",
          wrapText: true,
        };
      });
    }
  });

  worksheet.views = [{ state: "frozen", ySplit: 4 }];

  if (report.columns.length > 0) {
    worksheet.autoFilter = `A4:${lastColumnLetter}4`;
  }

  return workbook.xlsx.writeBuffer();
};

type AnalyticsFilters = {
  startDate?: string;
  endDate?: string;
  companyId?: string;
  jobId?: string;
  status?: ApplicationStatus;
};

export const getReportsAnalytics = async (
  filters: AnalyticsFilters = {}
) => {
  const report = await getLaborLinkageReport(filters);

  const rows = report.rows;

  const countBy = (key: keyof (typeof rows)[number]) => {
    const result: Record<string, number> = {};

    rows.forEach((row) => {
      const value = String(row[key] || "Sin dato");
      result[value] = (result[value] || 0) + 1;
    });

    return Object.entries(result)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total);
  };

  const totalApplications = rows.length;
  const hired = rows.filter((row) => row.estatusPostulacion === "HIRED").length;
  const rejected = rows.filter((row) => row.estatusPostulacion === "REJECTED").length;

  return {
    filters,
    totals: {
      applications: totalApplications,
      hired,
      rejected,
      hiredPercentage:
        totalApplications > 0 ? Number(((hired / totalApplications) * 100).toFixed(2)) : 0,
      rejectedPercentage:
        totalApplications > 0 ? Number(((rejected / totalApplications) * 100).toFixed(2)) : 0,
    },
    rankings: {
      topCompanies: countBy("empresa"),
      topJobs: countBy("vacante"),
    },
    distributions: {
      byStatus: countBy("estatusPostulacion"),
      byEducation: countBy("gradoEstudios"),
      byGender: countBy("genero"),
      byMunicipality: countBy("alcaldiaMunicipio"),
      byDisability: countBy("discapacidad"),
    },
  };
};

// ── Reporte de Vacantes ──────────────────────────────────────────────────────

type JobVacanciesFilters = {
  startDate?: string;
  endDate?: string;
  companyId?: string;
  status?: JobStatus;
};

export const getJobVacanciesReport = async (filters: JobVacanciesFilters = {}) => {
  const where: Prisma.JobVacancyWhereInput = {};

  if (filters.companyId) where.companyId = filters.companyId;
  if (filters.status) where.status = filters.status;

  if (filters.startDate || filters.endDate) {
    const createdAtFilter: Prisma.DateTimeFilter = {};
    if (filters.startDate) {
      createdAtFilter.gte = new Date(`${filters.startDate}T00:00:00.000Z`);
    }
    if (filters.endDate) {
      createdAtFilter.lte = new Date(`${filters.endDate}T23:59:59.999Z`);
    }
    where.createdAt = createdAtFilter;
  }

  const jobs = await prisma.jobVacancy.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      company: {
        include: {
          user: { select: { email: true } },
        },
      },
    },
  });

  const rows = jobs.map((job) => {
    const company = job.company;

    const direccionEmpresa = [
      company.street,
      company.colony,
      company.municipality,
      company.state,
      company.postalCode,
    ].filter(Boolean).join(", ");

    return {
      empresa:             company.businessName,
      telefonoEmpresa:     company.phone || "",
      reclutador:          job.hrContactName || job.recruiterName || company.recruiterName || "",
      horarioEntrevista:   job.interviewSchedule || company.interviewHours || "",
      direccionEntrevista: job.interviewAddress || direccionEmpresa,
      correoContacto:      company.email || company.user.email,
      puesto:              job.title,
      edad:                job.requiredAge || "",
      genero:              job.genderRequirement || "",
      escolaridad:         job.educationLevel || "",
      experiencia:         job.experience || "",
      funciones:           job.functions || "",
      jornada:             job.workSchedule || "",
      salario:             job.salary
                             ? `${String(job.salary)}${job.salaryType ? " (" + job.salaryType + ")" : ""}`
                             : "",
      prestaciones:        job.benefits || "",
      discapacidad:        job.acceptsDisability ? "Sí" : "No",
      estatusVacante:      job.status,
      fechaRegistro:       new Date(job.createdAt).toLocaleDateString("es-MX"),
      fechaPublicacion:    job.publishedAt
                             ? new Date(job.publishedAt).toLocaleDateString("es-MX")
                             : "",
    };
  });

  return { total: rows.length, rows };
};

export const generateJobVacanciesExcel = async (filters: JobVacanciesFilters = {}) => {
  const report = await getJobVacanciesReport(filters);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Bolsa de Empleo Alcaldía Cuauhtémoc";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Vacantes");

  worksheet.columns = [
    { header: "Empresa / Razón social",        key: "empresa",             width: 35 },
    { header: "Teléfono empresa",               key: "telefonoEmpresa",     width: 20 },
    { header: "Reclutador / contacto empresa",  key: "reclutador",          width: 30 },
    { header: "Horario de entrevista",          key: "horarioEntrevista",   width: 25 },
    { header: "Dirección de entrevista",        key: "direccionEntrevista", width: 35 },
    { header: "Correo de contacto",             key: "correoContacto",      width: 30 },
    { header: "Denominación del puesto",        key: "puesto",              width: 30 },
    { header: "Edad",                           key: "edad",                width: 12 },
    { header: "Género",                         key: "genero",              width: 15 },
    { header: "Escolaridad",                    key: "escolaridad",         width: 25 },
    { header: "Experiencia requerida",          key: "experiencia",         width: 25 },
    { header: "Funciones a realizar",           key: "funciones",           width: 35 },
    { header: "Jornada laboral",                key: "jornada",             width: 20 },
    { header: "Salario",                        key: "salario",             width: 18 },
    { header: "Prestaciones",                   key: "prestaciones",        width: 30 },
    { header: "Discapacidad",                   key: "discapacidad",        width: 15 },
    { header: "Estatus de vacante",             key: "estatusVacante",      width: 20 },
    { header: "Fecha de registro",              key: "fechaRegistro",       width: 18 },
    { header: "Fecha de publicación",           key: "fechaPublicacion",    width: 18 },
  ];

  report.rows.forEach((row) => worksheet.addRow(row));

  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.alignment = { horizontal: "center", vertical: "middle" };

  worksheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.border = {
        top:    { style: "thin" },
        left:   { style: "thin" },
        bottom: { style: "thin" },
        right:  { style: "thin" },
      };
      cell.alignment = { vertical: "middle", wrapText: true };
    });
  });

  worksheet.views = [{ state: "frozen", ySplit: 1 }];
  worksheet.autoFilter = "A1:S1";

  return workbook.xlsx.writeBuffer();
};

// ── Report Builder ───────────────────────────────────────────────────────────

const REPORT_BUILDER_GROUP_BY = [
  "company",
  "job",
  "applicationStatus",
] as const;

export type ReportBuilderGroupBy = (typeof REPORT_BUILDER_GROUP_BY)[number];

const REPORT_BUILDER_METRICS = [
  "totalJobs",
  "publishedJobs",
  "pendingJobs",
  "rejectedJobs",
  "closedJobs",
  "totalApplications",
  "hiredApplications",
  "rejectedApplications",
] as const;

export type ReportBuilderMetric = (typeof REPORT_BUILDER_METRICS)[number];

const VALID_METRICS_BY_GROUP: Record<
  ReportBuilderGroupBy,
  readonly ReportBuilderMetric[]
> = {
  company:           REPORT_BUILDER_METRICS,
  job:               ["totalApplications", "hiredApplications", "rejectedApplications"] as const,
  applicationStatus: ["totalApplications"] as const,
};

export const isValidReportBuilderGroupBy = (v: string): v is ReportBuilderGroupBy =>
  (REPORT_BUILDER_GROUP_BY as readonly string[]).includes(v);

export const isValidReportBuilderMetric = (v: string): v is ReportBuilderMetric =>
  (REPORT_BUILDER_METRICS as readonly string[]).includes(v);

export const isValidDate = (value?: string): value is string => {
  if (!value?.trim()) return false;
  return !Number.isNaN(new Date(value).getTime());
};

type ReportBuilderFilters = {
  startDate?: string;
  endDate?:   string;
  companyId?: string;
  jobId?:     string;
};

type ReportBuilderRow = {
  groupKey:   string;
  groupLabel: string;
  values:     Partial<Record<ReportBuilderMetric, number>>;
};

type ReportBuilderConfig = {
  groupBy:  ReportBuilderGroupBy;
  metrics:  ReportBuilderMetric[];
  filters?: ReportBuilderFilters;
};

const buildJobWhere = (
  filters?: ReportBuilderFilters
): Prisma.JobVacancyWhereInput => {
  const where: Prisma.JobVacancyWhereInput = {};
  if (filters?.companyId) where.companyId = filters.companyId;
  if (filters?.jobId)     where.id         = filters.jobId;
  if (filters?.startDate || filters?.endDate) {
    where.createdAt = {};
    if (filters?.startDate) where.createdAt.gte = new Date(`${filters.startDate}T00:00:00.000Z`);
    if (filters?.endDate)   where.createdAt.lte = new Date(`${filters.endDate}T23:59:59.999Z`);
  }
  return where;
};

const buildApplicationWhere = (
  filters?: ReportBuilderFilters
): Prisma.JobApplicationWhereInput => {
  const where: Prisma.JobApplicationWhereInput = {};
  if (filters?.companyId) where.job   = { companyId: filters.companyId };
  if (filters?.jobId)     where.jobId = filters.jobId;
  if (filters?.startDate || filters?.endDate) {
    where.createdAt = {};
    if (filters?.startDate) where.createdAt.gte = new Date(`${filters.startDate}T00:00:00.000Z`);
    if (filters?.endDate)   where.createdAt.lte = new Date(`${filters.endDate}T23:59:59.999Z`);
  }
  return where;
};

const JOB_STATUS_METRIC: Partial<Record<string, ReportBuilderMetric>> = {
  PUBLISHED:      "publishedJobs",
  PENDING_REVIEW: "pendingJobs",
  REJECTED:       "rejectedJobs",
  CLOSED:         "closedJobs",
};

const APPLICATION_STATUS_METRIC: Partial<Record<string, ReportBuilderMetric>> = {
  HIRED:    "hiredApplications",
  REJECTED: "rejectedApplications",
};

const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  SENT:      "Enviadas",
  REVIEWED:  "Revisadas",
  CONTACTED: "Contactadas",
  HIRED:     "Contratadas",
  REJECTED:  "Rechazadas",
  CANCELLED: "Canceladas",
};

const ALL_APPLICATION_STATUSES: ApplicationStatus[] = [
  "SENT",
  "REVIEWED",
  "CONTACTED",
  "HIRED",
  "REJECTED",
  "CANCELLED",
];

const JOB_METRICS: ReportBuilderMetric[] = [
  "totalJobs", "publishedJobs", "pendingJobs", "rejectedJobs", "closedJobs",
];
const APP_METRICS: ReportBuilderMetric[] = [
  "totalApplications", "hiredApplications", "rejectedApplications",
];

const fillZeros = (
  rowsMap: Map<string, ReportBuilderRow>,
  requested: ReportBuilderMetric[]
): void => {
  requested.forEach((m) => {
    rowsMap.forEach((row) => { row.values[m] = row.values[m] ?? 0; });
  });
};

const resolveCompanyGroup = async (
  metrics: ReportBuilderMetric[],
  filters?: ReportBuilderFilters
): Promise<ReportBuilderRow[]> => {
  const needsJobMetrics = metrics.some((m) => JOB_METRICS.includes(m));
  const needsAppMetrics = metrics.some((m) => APP_METRICS.includes(m));

  const companies = await prisma.companyProfile.findMany({
    where:   filters?.companyId ? { id: filters.companyId } : {},
    select:  { id: true, businessName: true, commercialName: true },
    orderBy: { businessName: "asc" },
  });

  const rowsMap = new Map<string, ReportBuilderRow>(
    companies.map((c) => [
      c.id,
      {
        groupKey:   c.id,
        groupLabel: c.commercialName || c.businessName,
        values:     {},
      },
    ])
  );

  if (needsJobMetrics) {
    const jobGroups = await prisma.jobVacancy.groupBy({
      by:     ["companyId", "status"],
      where:  buildJobWhere(filters),
      _count: { _all: true },
    });

    jobGroups.forEach((g) => {
      const row = rowsMap.get(g.companyId);
      if (!row) return;

      if (metrics.includes("totalJobs")) {
        row.values.totalJobs = (row.values.totalJobs ?? 0) + g._count._all;
      }
      const statusMetric = JOB_STATUS_METRIC[g.status];
      if (statusMetric && metrics.includes(statusMetric)) {
        row.values[statusMetric] = (row.values[statusMetric] ?? 0) + g._count._all;
      }
    });

    fillZeros(rowsMap, JOB_METRICS.filter((m) => metrics.includes(m)));
  }

  if (needsAppMetrics) {
    const allJobs = await prisma.jobVacancy.findMany({
      where:  filters?.companyId ? { companyId: filters.companyId } : {},
      select: { id: true, companyId: true },
    });
    const jobToCompany = new Map(allJobs.map((j) => [j.id, j.companyId]));

    const appGroups = await prisma.jobApplication.groupBy({
      by:     ["jobId", "status"],
      where:  buildApplicationWhere(filters),
      _count: { _all: true },
    });

    appGroups.forEach((g) => {
      const companyId = jobToCompany.get(g.jobId);
      if (!companyId) return;
      const row = rowsMap.get(companyId);
      if (!row) return;

      if (metrics.includes("totalApplications")) {
        row.values.totalApplications = (row.values.totalApplications ?? 0) + g._count._all;
      }
      const statusMetric = APPLICATION_STATUS_METRIC[g.status];
      if (statusMetric && metrics.includes(statusMetric)) {
        row.values[statusMetric] = (row.values[statusMetric] ?? 0) + g._count._all;
      }
    });

    fillZeros(rowsMap, APP_METRICS.filter((m) => metrics.includes(m)));
  }

  return Array.from(rowsMap.values());
};

const resolveJobGroup = async (
  metrics: ReportBuilderMetric[],
  filters?: ReportBuilderFilters
): Promise<ReportBuilderRow[]> => {
  const jobBaseWhere: Prisma.JobVacancyWhereInput = {};
  if (filters?.companyId) jobBaseWhere.companyId = filters.companyId;
  if (filters?.jobId)     jobBaseWhere.id         = filters.jobId;

  const jobs = await prisma.jobVacancy.findMany({
    where:   jobBaseWhere,
    select:  { id: true, title: true },
    orderBy: { title: "asc" },
  });

  const rowsMap = new Map<string, ReportBuilderRow>(
    jobs.map((j) => [
      j.id,
      { groupKey: j.id, groupLabel: j.title, values: {} },
    ])
  );

  const appGroups = await prisma.jobApplication.groupBy({
    by:     ["jobId", "status"],
    where:  buildApplicationWhere(filters),
    _count: { _all: true },
  });

  appGroups.forEach((g) => {
    const row = rowsMap.get(g.jobId);
    if (!row) return;

    if (metrics.includes("totalApplications")) {
      row.values.totalApplications = (row.values.totalApplications ?? 0) + g._count._all;
    }
    const statusMetric = APPLICATION_STATUS_METRIC[g.status];
    if (statusMetric && metrics.includes(statusMetric)) {
      row.values[statusMetric] = (row.values[statusMetric] ?? 0) + g._count._all;
    }
  });

  fillZeros(rowsMap, APP_METRICS.filter((m) => metrics.includes(m)));

  return Array.from(rowsMap.values());
};

const resolveApplicationStatusGroup = async (
  filters?: ReportBuilderFilters
): Promise<ReportBuilderRow[]> => {
  const groups = await prisma.jobApplication.groupBy({
    by:     ["status"],
    where:  buildApplicationWhere(filters),
    _count: { _all: true },
  });

  const countMap = new Map(groups.map((g) => [g.status, g._count._all]));

  return ALL_APPLICATION_STATUSES.map((status) => ({
    groupKey:   status,
    groupLabel: APPLICATION_STATUS_LABELS[status],
    values:     { totalApplications: countMap.get(status) ?? 0 },
  }));
};

export const getReportSummary = async (config: ReportBuilderConfig) => {
  const { groupBy, metrics, filters } = config;

  const validForGroup: readonly string[] = VALID_METRICS_BY_GROUP[groupBy];
  const invalidMetrics = metrics.filter((m) => !validForGroup.includes(m));

  if (invalidMetrics.length > 0) {
    throw new Error("INVALID_METRIC_FOR_GROUP_BY");
  }

  let rows: ReportBuilderRow[];

  switch (groupBy) {
    case "company":
      rows = await resolveCompanyGroup(metrics, filters);
      break;
    case "job":
      rows = await resolveJobGroup(metrics, filters);
      break;
    case "applicationStatus":
      rows = await resolveApplicationStatusGroup(filters);
      break;
    default:
      throw new Error("INVALID_GROUP_BY");
  }

  return {
    groupBy,
    metrics,
    rows,
    generatedAt: new Date().toISOString(),
  };
};
