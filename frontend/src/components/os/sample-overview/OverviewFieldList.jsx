function renderValue(value) {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" || typeof value === "number") {
    const s = String(value).trim();
    return s.length ? s : "—";
  }
  return value;
}

export function FieldList({ rows }) {
  return (
    <dl className="space-y-3">
      {rows.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-xs font-medium text-neutral-500">{label}</dt>
          <dd className="mt-0.5 text-[15px] text-neutral-900">{renderValue(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
