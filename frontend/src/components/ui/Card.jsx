export default function Card({
  children,
  surface = false,
  className = "",
}) {
  const tone = surface
    ? "rounded-[28px] bg-[#F5F5F7] text-[#1D1D1F]"
    : "rounded-none border border-[#D2D2D7] bg-[#FFFFFF] text-[#1D1D1F]";

  return <div className={`${tone} ${className}`}>{children}</div>;
}
