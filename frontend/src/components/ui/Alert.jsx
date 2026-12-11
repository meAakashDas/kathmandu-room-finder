export default function Alert({ type = "error", children, className = "" }) {
  if (!children) return null;

  const accentClass =
    type === "success" ? "text-[#0066CC]" : "text-[#B64400]";
  const prefix = type === "success" ? "Confirmed" : "Notice";

  return (
    <div
      role="alert"
      className={`border border-[#D2D2D7] bg-[#F5F5F7] px-4 py-3 text-[14px] leading-[1.29] text-[#1D1D1F] ${className}`}
    >
      <span className={`mr-1.5 font-semibold ${accentClass}`}>{prefix}:</span>
      <span>{children}</span>
    </div>
  );
}
