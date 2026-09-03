"use client";

import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
} from "recharts";

type JobsChartProps = {
  published: number;
  pending: number;
  rejected: number;
};

export function JobsChart({
  published,
  pending,
  rejected,
}: JobsChartProps) {
  const data = [
    {
      name: "Vacantes",
      Publicadas: published,
      Pendientes: pending,
      Rechazadas: rejected,
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6">
      <div className="mb-5">
        <h3 className="text-xl font-bold text-slate-800">
          Estado de Vacantes
        </h3>

        <p className="text-sm text-slate-500 mt-1">
          Distribución de vacantes en la plataforma
        </p>
      </div>

      <div className="h-[350px] w-full min-w-0">
        <ResponsiveContainer width="99%" height={320}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="name" />

            <YAxis />

            <Tooltip />

            <Legend />

            <Bar dataKey="Publicadas" fill="#0f9f6e" radius={[8, 8, 0, 0]} />

            <Bar dataKey="Pendientes" fill="#f59e0b" radius={[8, 8, 0, 0]} />

            <Bar dataKey="Rechazadas" fill="#dc2626" radius={[8, 8, 0, 0]} />

          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
