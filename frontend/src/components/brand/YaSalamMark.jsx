export default function YaSalamMark({ size = 40, className = "", ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path
        d="M19.2 14.4c-2.3-2.3 1.2-4-.3-6.2-.6-1-1.6-1.7-2.7-2.1"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M29 14.2c-2.3-2.3 1.2-4-.3-6.2-.6-1-1.6-1.7-2.7-2.1"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M6.4 18.4h35.2"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M8.4 18.4c0 9.8 6.5 17 15.6 18.4 9.1-1.4 15.6-8.6 15.6-18.4"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
