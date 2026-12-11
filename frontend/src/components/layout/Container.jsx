export default function Container({ children, className = "" }) {
  return (
    <div
      className={`mx-auto w-full max-w-[980px] px-4 md:px-3 ${className}`}
    >
      {children}
    </div>
  );
}
