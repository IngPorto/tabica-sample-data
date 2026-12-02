import type { CSSProperties, ReactNode } from 'react'

/**
 * Íconos de interfaz propios: rellenos, esquinas redondeadas, rejilla de 24, en el mismo lenguaje plano
 * que las ilustraciones (sin trazo). Usan currentColor, así que heredan el color del botón o del texto.
 * Los nombres de la segunda parte coinciden con los de lucide-react para que reemplazarlos sea solo cambiar el import.
 */
type GlyphProps = { size?: number; className?: string; style?: CSSProperties; 'aria-label'?: string; 'aria-hidden'?: boolean }
export type GlyphIcon = (props: GlyphProps) => JSX.Element

const wrap = (d: ReactNode, evenOdd = false): GlyphIcon => function Glyph({ size = 20, className, style, 'aria-label': label }: GlyphProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" fillRule={evenOdd ? 'evenodd' : undefined} focusable="false" {...a11y}>
      {d}
    </svg>
  )
}

// ───────── cabecera ─────────
export const BellGlyph = wrap(<>
  <path d="M12 2.5a1.6 1.6 0 0 1 1.6 1.6v.35A6.6 6.6 0 0 1 18.6 11v3.4l1.6 2.5c.55.85 0 1.9-1 1.9H4.8c-1 0-1.55-1.05-1-1.9l1.6-2.5V11a6.6 6.6 0 0 1 5-6.55V4.1A1.6 1.6 0 0 1 12 2.5z" />
  <path d="M9.4 20h5.2a2.6 2.6 0 0 1-5.2 0z" />
</>)

export const BagGlyph = wrap(<>
  <path d="M4.2 8.2h15.6l1.1 10.9a2.1 2.1 0 0 1-2.1 2.3H5.2a2.1 2.1 0 0 1-2.1-2.3z" />
  <path d="M8.2 8.4V7a3.8 3.8 0 0 1 7.6 0v1.4h-2.2V7a1.6 1.6 0 0 0-3.2 0v1.4z" />
</>)

export const SearchGlyph = wrap(
  <path fillRule="evenodd" d="M10.2 2.8a7.4 7.4 0 1 0 4.4 13.35l4.35 4.35a1.5 1.5 0 0 0 2.1-2.1l-4.35-4.35A7.4 7.4 0 0 0 10.2 2.8zm0 2.6a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6z" />,
)

export const MenuGlyph = wrap(<>
  <rect x="3" y="4.2" width="18" height="3.2" rx="1.6" />
  <rect x="3" y="10.4" width="18" height="3.2" rx="1.6" />
  <rect x="3" y="16.6" width="18" height="3.2" rx="1.6" />
</>)

export const ChevronGlyph = wrap(
  <path d="M5.6 8.4h12.8a1 1 0 0 1 .72 1.7l-6.4 6.5a1 1 0 0 1-1.44 0l-6.4-6.5a1 1 0 0 1 .72-1.7z" />,
)

export const CloseGlyph = wrap(<>
  <rect x="2.5" y="10.4" width="19" height="3.2" rx="1.6" transform="rotate(45 12 12)" />
  <rect x="2.5" y="10.4" width="19" height="3.2" rx="1.6" transform="rotate(-45 12 12)" />
</>)

// ───────── interfaz (reemplazan a lucide-react) ─────────
export const Plus = wrap(<>
  <rect x="10.4" y="4" width="3.2" height="16" rx="1.6" />
  <rect x="4" y="10.4" width="16" height="3.2" rx="1.6" />
</>)

export const Minus = wrap(<rect x="4" y="10.4" width="16" height="3.2" rx="1.6" />)

export const Check = wrap(
  <path d="M9.4 19.2a1.6 1.6 0 0 1-1.15-.48l-4.8-4.8a1.6 1.6 0 1 1 2.27-2.27l3.68 3.68 9.08-9.08a1.6 1.6 0 1 1 2.27 2.27L10.55 18.7a1.6 1.6 0 0 1-1.15.5z" />,
)

export const Star = wrap(
  <path d="M11.1 3.4a1 1 0 0 1 1.8 0l2.3 4.65 5.1.75a1 1 0 0 1 .56 1.7l-3.7 3.6.88 5.1a1 1 0 0 1-1.46 1.05L12 17.86l-4.58 2.4a1 1 0 0 1-1.46-1.06l.88-5.1-3.7-3.6a1 1 0 0 1 .55-1.7l5.12-.75z" />,
)

export const Trash2 = wrap(<>
  <path d="M9.6 2.8h4.8a1.2 1.2 0 0 1 1.2 1.2v1H8.4V4a1.2 1.2 0 0 1 1.2-1.2z" />
  <rect x="3.6" y="5" width="16.8" height="2.8" rx="1.4" />
  <path d="M5.4 9.2h13.2l-.95 10.45a2 2 0 0 1-2 1.85H8.35a2 2 0 0 1-2-1.85z" />
</>)

export const Pencil = wrap(<>
  <path d="M15.3 3.7a2 2 0 0 1 2.83 0l2.17 2.17a2 2 0 0 1 0 2.83L9.1 19.9l-4.7 1.1a.6.6 0 0 1-.72-.72l1.1-4.7z" />
</>)

export const ArrowUp = wrap(
  <path d="M12 3a1.4 1.4 0 0 1 1 .4l6 6a1.4 1.4 0 0 1-2 2l-3.6-3.6v11.8a1.4 1.4 0 0 1-2.8 0V7.8L7 11.4a1.4 1.4 0 0 1-2-2l6-6a1.4 1.4 0 0 1 1-.4z" />,
)

export const ArrowDown = wrap(
  <path transform="rotate(180 12 12)" d="M12 3a1.4 1.4 0 0 1 1 .4l6 6a1.4 1.4 0 0 1-2 2l-3.6-3.6v11.8a1.4 1.4 0 0 1-2.8 0V7.8L7 11.4a1.4 1.4 0 0 1-2-2l6-6a1.4 1.4 0 0 1 1-.4z" />,
)

export const Eye = wrap(
  <path d="M12 5c5.4 0 9 4.6 9.9 6.2a1.6 1.6 0 0 1 0 1.6C21 14.4 17.4 19 12 19S3 14.4 2.1 12.8a1.6 1.6 0 0 1 0-1.6C3 9.6 6.6 5 12 5zm0 3.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z" />,
  true,
)

export const EyeOff = wrap(<>
  <path fillRule="evenodd" d="M12 5c5.4 0 9 4.6 9.9 6.2a1.6 1.6 0 0 1 0 1.6C21 14.4 17.4 19 12 19S3 14.4 2.1 12.8a1.6 1.6 0 0 1 0-1.6C3 9.6 6.6 5 12 5zm0 3.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z" opacity=".55" />
  <rect x="1.5" y="10.6" width="21" height="2.8" rx="1.4" transform="rotate(38 12 12)" />
</>)

export const ImageUp = wrap(<>
  <path fillRule="evenodd" d="M5 7h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3zm-.6 11.6 3.2-3.7a1 1 0 0 1 1.5 0l1.8 2.1.9-1a1 1 0 0 1 1.5 0l1.6 1.9v.7H4.4zM7 9.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
  <path d="M19.5 2.2l3.3 3.4a.9.9 0 0 1-.65 1.55H20.8v4.1a1.3 1.3 0 0 1-2.6 0V7.15h-1.35a.9.9 0 0 1-.65-1.55z" />
</>)

export const BadgeCheck = wrap(
  <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm-1.6 13.7 7.1-7.1-1.8-1.8-5.3 5.3-2.6-2.6-1.8 1.8z" />,
  true,
)

export const CircleAlert = wrap(
  <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm-1.2 4.3.3 7h1.8l.3-7zm1.2 8.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z" />,
  true,
)

export const MapPin = wrap(
  <path d="M12 2a7.5 7.5 0 0 1 7.5 7.5c0 5.2-6 11.4-6.6 12a1.3 1.3 0 0 1-1.8 0c-.6-.6-6.6-6.8-6.6-12A7.5 7.5 0 0 1 12 2zm0 4.6a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8z" />,
  true,
)

export const Phone = wrap(
  <path d="M6.6 2.6h2.1a1.4 1.4 0 0 1 1.35 1l.95 3.4a1.4 1.4 0 0 1-.4 1.4L9 10a12 12 0 0 0 5 5l1.6-1.6a1.4 1.4 0 0 1 1.4-.36l3.4.95a1.4 1.4 0 0 1 1 1.35v2.1a2.4 2.4 0 0 1-2.6 2.4C10.5 19.2 4.8 13.5 4.2 5.2a2.4 2.4 0 0 1 2.4-2.6z" />,
)

export const Smartphone = wrap(
  <path d="M8 2h8a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zM7.6 5.2v12.2h8.8V5.2zM12 18.4a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z" />,
  true,
)

export const CreditCard = wrap(<>
  <path fillRule="evenodd" d="M5 4.5h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3zm-.4 6.7v5.3c0 .22.18.4.4.4h14a.4.4 0 0 0 .4-.4v-5.3z" />
  <rect x="6.2" y="13.4" width="4.4" height="1.9" rx=".9" />
</>)

export const Banknote = wrap(
  <path d="M4 5.5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />,
  true,
)

export const Send = wrap(
  <path d="M3.4 10.2 19.8 3.1a1 1 0 0 1 1.3 1.3L14 20.8a1 1 0 0 1-1.85-.06l-2.1-5.6 4.4-5.1-5.6 3.8-5.4-2.2a1 1 0 0 1-.05-1.44z" />,
)

export const Play = wrap(
  <path d="M8 4.6v14.8a1.2 1.2 0 0 0 1.8 1l11.6-7.4a1.2 1.2 0 0 0 0-2L9.8 3.6A1.2 1.2 0 0 0 8 4.6z" />,
)

export const Pause = wrap(<>
  <rect x="5.8" y="4" width="4.4" height="16" rx="1.4" />
  <rect x="13.8" y="4" width="4.4" height="16" rx="1.4" />
</>)
