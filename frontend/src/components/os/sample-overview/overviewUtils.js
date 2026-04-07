export function dash(v) {
  if (v === null || v === undefined) return "—";
  const s = String(v).trim();
  return s.length ? s : "—";
}

export function filesForStep(attachments, steps) {
  const set = Array.isArray(steps) ? steps : [steps];
  return (attachments || []).filter((a) => set.includes(a.step));
}
