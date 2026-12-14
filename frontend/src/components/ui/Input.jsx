export default function Input({ label, id, error, className = "", ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-[14px] font-semibold text-[#1D1D1F]">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={error ? "true" : "false"}
        className={`min-h-[44px] w-full rounded-[8px] border bg-[#FFFFFF] px-3 text-[17px] text-[#1D1D1F] outline-none placeholder:text-[#86868B] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0071E3] disabled:opacity-[0.42] ${
          error ? "border-[#B64400]" : "border-[#D2D2D7]"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-[12px] font-semibold text-[#B64400]">{error}</p>}
    </div>
  );
}
