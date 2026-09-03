const FILES_BASE_URL =
  process.env.NEXT_PUBLIC_FILES_URL || "http://192.168.10.24:4000";

export function getFileUrl(filePath: string) {
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }

  return `${FILES_BASE_URL}${filePath}`;
}
