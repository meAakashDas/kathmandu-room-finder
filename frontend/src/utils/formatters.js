export function formatNpr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "NPR 0";
  return `NPR ${num.toLocaleString("en-IN")}`;
}

export function formatDate(value) {
  if (!value) return "Immediate / Flexible";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function toInputDate(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}
