"use client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

export function ReportActions() {
  const downloadReport = async (type: "excel" | "pdf") => {
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "admin@alcaldiacuauhtemoc.mx",
        password: "Admin123!",
      }),
    });

    const loginData = await loginRes.json();
    const token = loginData?.data?.token;

    if (!token) {
      alert("No se pudo obtener token administrativo");
      return;
    }

    const extension = type === "excel" ? "xlsx" : "pdf";

    const reportRes = await fetch(`${API_URL}/admin/metrics/${type}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!reportRes.ok) {
      alert("No se pudo descargar el reporte");
      return;
    }

    const blob = await reportRes.blob();
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `metricas-admin.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => downloadReport("excel")}
        className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-emerald-700"
      >
        Descargar Excel
      </button>

      <button
        onClick={() => downloadReport("pdf")}
        className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-red-700"
      >
        Descargar PDF
      </button>
    </div>
  );
}
