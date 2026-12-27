interface AHLogoProps {
  className?: string;
  showWordmark?: boolean;
  subtitle?: string;
}

export function AHLogo({
  className = 'w-9 h-9',
  showWordmark = false,
  subtitle,
}: AHLogoProps) {
  return (
    <span className="inline-flex items-center gap-3 shrink-0">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="11"
          fill="#070809"
          stroke="url(#ahGoldStroke)"
          strokeWidth="2.8"
        />
        <path
          d="M15 47L25.5 17H31L26.5 32.5H33.5L35 28H39L32 47H27.5L30.5 38H24.5L21 47H15Z"
          fill="url(#ahGoldFill)"
        />
        <path
          d="M35.5 17H41V47H35.5V35H29.5V30H35.5V17Z"
          fill="url(#ahGoldFill)"
        />
        <path
          d="M44.5 47V22L41 25.5L38 22.5L47 13.5L56 22.5L53 25.5L49.5 22V47H44.5Z"
          fill="url(#ahGoldBright)"
        />
        <defs>
          <linearGradient
            id="ahGoldStroke"
            x1="4"
            y1="4"
            x2="60"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#F3D36A" />
            <stop offset="0.55" stopColor="#D8B33F" />
            <stop offset="1" stopColor="#8D7025" />
          </linearGradient>
          <linearGradient
            id="ahGoldFill"
            x1="15"
            y1="17"
            x2="42"
            y2="47"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#F3D36A" />
            <stop offset="1" stopColor="#B8922E" />
          </linearGradient>
          <linearGradient
            id="ahGoldBright"
            x1="38"
            y1="13.5"
            x2="56"
            y2="47"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#F9E28C" />
            <stop offset="0.6" stopColor="#D8B33F" />
            <stop offset="1" stopColor="#9C7B24" />
          </linearGradient>
        </defs>
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display font-bold tracking-[0.06em] text-[17px] whitespace-nowrap">
            <span className="text-[#F5F5F7]">AH</span>{' '}
            <span className="text-[#D8B33F]">TRADING</span>
          </span>
          {subtitle && (
            <span className="text-[10px] tracking-[0.22em] text-[#A0A4AB] mt-1 whitespace-nowrap">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
