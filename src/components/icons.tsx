export function MicIcon({ className }: { className?: string }) {
  return (
    <svg
      width="26"
      height="34"
      viewBox="0 0 26 34"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="8" y="1" width="10" height="19" rx="5" fill="#fff" />
      <path
        d="M2 15a11 11 0 0 0 22 0"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M13 26v6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 1v9m0 0 3.4-3.4M8 10 4.6 6.6"
        stroke="#FBF7F1"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2 12v2h12v-2" stroke="#FBF7F1" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
