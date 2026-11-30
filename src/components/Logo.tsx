export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#2446D8" />
      <path d="M10 7h8.5L23 11.5V25H10z" fill="#fff" />
      <path d="M18.5 7v4.5H23" fill="#C9D3FB" />
      <path d="M13 15.5h7M13 18.5h7" stroke="#2446D8" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M13 21.5h4" stroke="#B8892B" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em]">
      <LogoMark />
      Quotely
    </span>
  );
}
