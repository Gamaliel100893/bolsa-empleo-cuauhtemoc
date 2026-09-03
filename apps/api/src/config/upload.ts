import fs from "fs";
import path from "path";
import multer from "multer";

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const allowedMimeTypes = ["application/pdf"];
const uploadRoot = path.join(process.cwd(), "uploads");

function ensureDirectoryExists(directoryPath: string) {
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
}

function createPdfUpload(folderName: string) {
  const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
      const destinationPath = path.join(uploadRoot, folderName);
      ensureDirectoryExists(destinationPath);
      callback(null, destinationPath);
    },
    filename: (_req, file, callback) => {
      const safeOriginalName = file.originalname
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9.-]/g, "_");

      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;

      callback(null, `${uniqueSuffix}-${safeOriginalName}`);
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: MAX_FILE_SIZE_BYTES,
    },
    fileFilter: (_req, file, callback) => {
      if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(new Error("Solo se permiten archivos PDF."));
      }

      callback(null, true);
    },
  });
}

export const uploadCompanyDocument = createPdfUpload("companies");

export const uploadCandidateDocument = createPdfUpload("candidates");