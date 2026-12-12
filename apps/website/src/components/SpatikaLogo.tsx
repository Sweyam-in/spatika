type SpatikaLogoProps = {
  size?: number;
  className?: string;
};

/**
 * Spatika mark — three overlapping glass shapes (violet, cyan, pink).
 * Keep in step with public/favicon.svg and public/favicon-spatika.svg.
 */
export function SpatikaLogo({ size = 32, className }: SpatikaLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <rect x="6" y="6" width="58" height="58" rx="15" fill="#7C5CF0" fillOpacity="0.9" />
      <circle cx="64" cy="42" r="30" fill="#22C3DD" fillOpacity="0.72" />
      <rect x="18" y="54" width="68" height="40" rx="20" fill="#F2609B" fillOpacity="0.72" />
      <path d="M14 24C14 18 18 14 24 14H44" stroke="#fff" strokeOpacity="0.7" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
