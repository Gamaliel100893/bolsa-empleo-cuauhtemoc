type KpiCardProps = {
  title: string;
  value: number;
  description?: string;
};

export function KpiCard({
  title,
  value,
  description,
}: KpiCardProps) {
  return (
    <article className="bg-white rounded-2xl shadow-md border border-slate-200 p-6">
      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <h3 className="text-4xl font-bold text-slate-800">
          {value}
        </h3>

        {description && (
          <p className="text-sm text-slate-500">
            {description}
          </p>
        )}
      </div>
    </article>
  );
}
