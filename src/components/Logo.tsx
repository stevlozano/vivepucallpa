/* Vive Pucallpa · tres rutas de símbolo para elegir la línea gráfica definitiva.
   A · El encuentro      — ríos y caminos que se cruzan dentro de un círculo (la ciudad).
   B · Naturaleza viva   — una hoja atravesada por el curso del río.
   C · Identidad         — una flor geométrica de rombos: diversidad que se encuentra en un centro.
   Ninguna copia diseños kené: si la marca quiere incorporar arte shipibo-konibo, debe hacerse
   con artistas y representantes de la comunidad, con crédito y acuerdo. */

export type Concept = "A" | "B" | "C";
export type Tone = "color" | "light" | "dark" | "mono";

const C = {
  selva: "#174C3C",
  hoja: "#76A88A",
  arena: "#F2EBDD",
  achiote: "#E68A45",
  sol: "#E8C56D",
  carbon: "#26332E",
};

/** Colores del símbolo según el fondo donde va. */
function inks(tone: Tone) {
  switch (tone) {
    case "light": // sobre verde selva u oscuro
      return { a: C.arena, b: C.sol, c: C.achiote, d: C.hoja };
    case "dark": // sobre arena / blanco, sin acentos
      return { a: C.selva, b: C.selva, c: C.selva, d: C.selva };
    case "mono":
      return { a: C.carbon, b: C.carbon, c: C.carbon, d: C.carbon };
    default:
      return { a: C.selva, b: C.hoja, c: C.achiote, d: C.sol };
  }
}

export function Symbol({ concept = "A", tone = "color", size = 40, title }: { concept?: Concept; tone?: Tone; size?: number; title?: string }) {
  const k = inks(tone);
  const id = `clip-${concept}-${tone}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {concept === "A" && (
        <>
          <defs>
            <clipPath id={id}><circle cx="32" cy="32" r="28" /></clipPath>
          </defs>
          <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round">
            {/* dos corrientes que vienen de lados opuestos y se encuentran en el centro */}
            <path d="M-2 20c10 0 14 8 24 8s14-10 24-10 14 6 20 6" stroke={k.a} strokeWidth="7" />
            <path d="M-2 33c10 0 12-6 22-6s14 12 24 12 14-6 22-6" stroke={k.c} strokeWidth="7" />
            <path d="M-2 46c8 0 14-6 24-6s14 8 24 8 12-4 20-4" stroke={k.a} strokeWidth="7" />
          </g>
          <circle cx="32" cy="32" r="28" fill="none" stroke={k.a} strokeWidth="3.5" />
        </>
      )}
      {concept === "B" && (
        <>
          <path d="M32 4C48 14 56 26 56 38a24 24 0 0 1-48 0C8 26 16 14 32 4z" fill={k.a} />
          {/* el río que atraviesa la hoja */}
          <path d="M33 8c-8 10 6 16-2 26s6 14-1 26" stroke={tone === "light" ? C.selva : k.c} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M33 8c-8 10 6 16-2 26s6 14-1 26" stroke={tone === "light" ? k.b : C.arena} strokeWidth="2" fill="none" strokeLinecap="round" opacity=".9" />
        </>
      )}
      {concept === "C" && (
        <g transform="translate(32 32)">
          {[0, 90, 180, 270].map((r) => (
            <g key={r} transform={`rotate(${r})`}>
              <path d="M0-6 L8-16 L0-28 L-8-16Z" fill={k.a} />
              <path d="M0-18 L3-22 L0-25 L-3-22Z" fill={tone === "color" ? k.d : tone === "light" ? C.selva : C.arena} />
            </g>
          ))}
          {[45, 135, 225, 315].map((r) => (
            <path key={r} transform={`rotate(${r})`} d="M0-9 L5-15 L0-21 L-5-15Z" fill={k.b} />
          ))}
          <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" fill={k.c} />
        </g>
      )}
    </svg>
  );
}

/** Logotipo completo. layout: horizontal (símbolo + nombre) o vertical (símbolo sobre el nombre). */
export function Logo({
  concept = "A",
  tone = "color",
  layout = "horizontal",
  city = "PUCALLPA",
  size = 36,
}: {
  concept?: Concept;
  tone?: Tone;
  layout?: "horizontal" | "vertical";
  city?: string;
  size?: number;
}) {
  const ink = tone === "light" ? C.arena : tone === "mono" ? C.carbon : C.selva;
  return (
    <span className={`logo logo--${layout}`} style={{ color: ink }} aria-label={`Vive ${city.toLowerCase()}`}>
      <Symbol concept={concept} tone={tone} size={size} />
      <span className="logo__word" style={{ fontSize: size * 0.5 }}>
        <b>VIVE</b>
        <span className="logo__city" style={{ color: ink }}>{city}</span>
      </span>
    </span>
  );
}
