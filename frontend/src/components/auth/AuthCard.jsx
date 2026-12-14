export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-44px)] items-start justify-center bg-[#F5F5F7] px-4 py-12 sm:items-center sm:py-16">
      <div className="w-full max-w-[440px] bg-[#FFFFFF] p-7 sm:p-9">
        <p className="mb-3 text-[12px] font-semibold text-[#6E6E73]">KATHMANDU ROOM FINDER</p>
        <h1 className="text-[32px] leading-[1.08] font-semibold tracking-[-0.6px] text-[#000000]">
          {title}
        </h1>
        <p className="mt-2 text-[14px] leading-[1.29] tracking-[-0.22px] text-[#6E6E73]">
          {subtitle}
        </p>
        <div className="mt-6">{children}</div>
        {footer && (
          <p className="mt-6 border-t border-[#D2D2D7] pt-4 text-center text-[14px] text-[#6E6E73]">
            {footer}
          </p>
        )}
      </div>
    </div>
  );
}
