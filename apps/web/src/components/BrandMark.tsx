import type { SVGProps } from "react";

/** StripMall's mark: a storefront under a striped awning. */
export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="2.5" width="18" height="2.5" rx="1.25" fill="currentColor" />
      <path
        d="M2 6.5H22V9.25A2.5 2.5 0 0 1 17 9.25A2.5 2.5 0 0 1 12 9.25A2.5 2.5 0 0 1 7 9.25A2.5 2.5 0 0 1 2 9.25Z"
        fill="currentColor"
      />
      <path
        d="M4 12.5V20A1.5 1.5 0 0 0 5.5 21.5H18.5A1.5 1.5 0 0 0 20 20V12.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="10" y="15" width="4" height="6.5" rx="1" fill="currentColor" />
    </svg>
  );
}
