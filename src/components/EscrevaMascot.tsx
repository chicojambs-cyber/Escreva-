import React from 'react';

interface EscrevaMascotProps {
  className?: string;
  size?: number;
  variant?: 'color' | 'bw';
}

/**
 * Mascote único oficial do Escreva+: coruja pedagógica com lápis e livro aberto.
 * Traço flat em SVG limpo para alta legibilidade em tela e impressão P&B econômica.
 */
export const EscrevaMascot: React.FC<EscrevaMascotProps> = ({
  className = '',
  size = 64,
  variant = 'color',
}) => {
  const isBw = variant === 'bw';

  const bodyFill = isBw ? '#FFFFFF' : '#ECFDF5';
  const wingFill = isBw ? '#F8FAFC' : '#A7F3D0';
  const accentFill = isBw ? '#000000' : '#047857';
  const pencilFill = isBw ? '#FFFFFF' : '#FDE68A';
  const strokeColor = isBw ? '#000000' : '#065F46';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Livro aberto na base */}
      <path
        d="M16 68C16 64 24 62 48 64C72 62 80 64 80 68V82C80 84 72 82 48 84C24 82 16 84 16 82V68Z"
        fill={isBw ? '#FFFFFF' : '#FFFFFF'}
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M48 64V84" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />

      {/* Corpo da coruja */}
      <ellipse
        cx="48"
        cy="45"
        rx="24"
        ry="24"
        fill={bodyFill}
        stroke={strokeColor}
        strokeWidth="3"
      />

      {/* Orelhas / Penas */}
      <path
        d="M27 28L22 16L36 23"
        fill={wingFill}
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M69 28L74 16L60 23"
        fill={wingFill}
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Asas */}
      <path
        d="M24 46C18 48 16 58 24 62"
        fill={wingFill}
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M72 46C78 48 80 58 72 62"
        fill={wingFill}
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Óculos / Olhos expressivos */}
      <circle cx="38" cy="41" r="8" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.8" />
      <circle cx="58" cy="41" r="8" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.8" />
      <path d="M46 41H50" stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="39" cy="41" r="3.2" fill={accentFill} />
      <circle cx="57" cy="41" r="3.2" fill={accentFill} />

      {/* Bico */}
      <path
        d="M44 47L48 53L52 47H44Z"
        fill={isBw ? '#000000' : '#D97706'}
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Lápis apoiado */}
      <g transform="translate(66 36) rotate(24)">
        <rect
          x="0"
          y="0"
          width="8"
          height="28"
          rx="2"
          fill={pencilFill}
          stroke={strokeColor}
          strokeWidth="2.4"
        />
        <path
          d="M0 28L4 36L8 28H0Z"
          fill="#FFFFFF"
          stroke={strokeColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <rect x="0" y="0" width="8" height="6" rx="1.5" fill={accentFill} />
      </g>
    </svg>
  );
};
