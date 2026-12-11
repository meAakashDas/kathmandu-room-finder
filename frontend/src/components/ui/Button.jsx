const variants = {
  primary:
    "rounded-full bg-[#0071E3] px-5 text-[17px] text-white hover:bg-[#0066CC]",
  outline:
    "rounded-full border border-[#2997FF] px-5 text-[17px] text-[#2997FF] hover:border-[#0066CC] hover:text-[#0066CC]",
  secondary:
    "rounded-full bg-[#F5F5F7] px-5 text-[14px] text-[#000000] hover:bg-[#EBEBED]",
  dark:
    "rounded-[11px] border-[3px] border-white/10 bg-[#161617] px-3.5 text-[17px] text-white/92 hover:opacity-90",
  ghost:
    "rounded-full px-4 text-[14px] text-[#1D1D1F] hover:bg-[#F5F5F7]",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center font-normal transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] disabled:cursor-not-allowed disabled:opacity-[0.36] ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
