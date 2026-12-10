"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import Reveal, { SplitTitle, ease } from "./Reveal";
import { Logo, Symbol, type Concept } from "./Logo";
import { photo } from "@/lib/photos";

const concepts: { id: Concept; name: string; idea: string; pros: string; fav?: boolean }[] = [
  { id: "A", name: "El encuentro", idea: "Dos corrientes que llegan de lados opuestos y se cruzan dentro de un círculo: personas, ríos, caminos y oportunidades que se encuentran en la ciudad.", pros: "Geométrico, se reconoce sin el nombre y escala a cualquier ciudad.", fav: true },
  { id: "B", name: "La naturaleza viva", idea: "Una hoja atravesada por el curso del río. La Amazonía como algo que se mueve y respira.", pros: "Cálido y orgánico; muy claro para un público internacional." },
  { id: "C", name: "La identidad amazónica", idea: "Una flor geométrica de rombos que convergen en un centro: diversidad de culturas que se encuentran.", pros: "Fuerte en aplicaciones culturales y de temporada." },
];

const palette = [
  { n: "01", name: "Verde selva", hex: "#174C3C", use: "Marca, navegación, fondos", text: "#F2EBDD", pct: 20 },
  { n: "02", name: "Verde hoja", hex: "#76A88A", use: "Elementos secundarios", text: "#174C3C", pct: 7 },
  { n: "03", name: "Arena amazónica", hex: "#F2EBDD", use: "Fondos y superficies", text: "#174C3C", pct: 45 },
  { n: "04", name: "Naranja achiote", hex: "#E68A45", use: "Botones y destacados", text: "#26332E", pct: 5 },
  { n: "05", name: "Amarillo sol", hex: "#E8C56D", use: "Detalles y etiquetas", text: "#26332E", pct: 3 },
  { n: "06", name: "Carbón", hex: "#26332E", use: "Texto y contraste", text: "#F2EBDD", pct: 0 },
];

const dna = [
  ["Nombre", "Vive Pucallpa"],
  ["Categoría", "Plataforma digital de ciudad"],
  ["Personalidad", "Moderna, cultural, cercana e internacional"],
  ["Esencia", "Conectar personas con la vida amazónica"],
  ["Público", "Residentes, extranjeros, turistas y empresas"],
  ["Territorio", "Pucallpa, Ucayali → ciudades amazónicas"],
];

const photoDo = ["peke-peke-yarinacocha", "juane", "productos-mercado", "maloca-terraza", "plaza-noche", "bordado-shipibo"];

export default function BrandGuide() {
  const [sel, setSel] = useState<Concept>("A");
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopied(hex);
    setTimeout(() => setCopied(null), 1400);
  };
  const cover = photo("mirador-puerto-callao");

  return (
    <div className="board">
      {/* Portada */}
      <header className="board__cover">
        <Image src={cover.src} alt={cover.alt} fill priority sizes="100vw" style={{ objectFit: "cover" }} />
        <div className="board__cover-in container">
          <Reveal><p className="hero__kicker">Brand board · v1 · Amazon Urban Living</p></Reveal>
          <Reveal delay={0.1}><Logo concept={sel} tone="light" size={88} /></Reveal>
          <Reveal delay={0.25}><p className="board__claim serif-i">La Amazonía se vive.</p></Reveal>
          <Reveal delay={0.35}><p className="board__sub">Amazonía + ciudad + cultura + tecnología</p></Reveal>
        </div>
      </header>

      {/* 01 ADN */}
      <section className="section container">
        <div className="brand__label"><span>01</span> ADN de la marca</div>
        <div className="dna">
          <div>
            <SplitTitle className="h2" text="Una ciudad. Miles de historias." />
            <Reveal delay={0.1}>
              <p className="lead" style={{ marginTop: 20 }}>
                No somos otra guía turística. Una guía te dice qué visitar; Vive Pucallpa te ayuda a conocer la ciudad, vivirla,
                encontrar servicios, descubrir negocios y formar parte de su comunidad.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <ul className="avoid">
                <li><b>Evitamos</b> la web turística llena de palmeras y fotos genéricas.</li>
                <li><b>Evitamos</b> la plataforma corporativa fría que podría ser de cualquier ciudad.</li>
                <li><b>Evitamos</b> lo folclórico que limita la proyección internacional.</li>
              </ul>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <dl className="dna__table">
              {dna.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* 02 Logotipo: tres propuestas */}
      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="brand__label"><span>02</span> Tres propuestas de logotipo</div>
        <div className="concepts">
          {concepts.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.08}>
              <motion.button
                className={`concept ${sel === c.id ? "is-sel" : ""}`}
                onClick={() => setSel(c.id)}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.5, ease }}
                aria-pressed={sel === c.id}
              >
                <div className="concept__mark">
                  <motion.div animate={{ scale: sel === c.id ? 1.06 : 1 }} transition={{ duration: 0.6, ease }}>
                    <Symbol concept={c.id} size={132} />
                  </motion.div>
                  {c.fav && <span className="concept__fav">Recomendado</span>}
                </div>
                <div className="concept__body">
                  <span className="concept__id">Concepto {c.id}</span>
                  <h3>{c.name}</h3>
                  <p>{c.idea}</p>
                  <p className="concept__pros">{c.pros}</p>
                </div>
              </motion.button>
            </Reveal>
          ))}
        </div>
        <Reveal><p className="brand__note">Toca una propuesta: todo el tablero (versiones, aplicaciones y la portada) se actualiza con ella. El concepto C no copia diseños kené; si la marca quiere incorporar arte shipibo-konibo, debe hacerse con artistas de la comunidad, con crédito y acuerdo.</p></Reveal>

        <AnimatePresence mode="wait">
          <motion.div key={sel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease }}>
            <h3 className="h3 board__h3">Versiones · Concepto {sel}</h3>
            <div className="versions">
              <div className="ver ver--sand"><Logo concept={sel} size={56} /><span>Horizontal</span></div>
              <div className="ver ver--forest"><Logo concept={sel} tone="light" layout="vertical" size={72} /><span>Vertical</span></div>
              <div className="ver ver--white"><Symbol concept={sel} size={96} /><span>Isotipo</span></div>
              <div className="ver ver--white"><Logo concept={sel} tone="mono" size={48} /><span>Monocromática</span></div>
              <div className="ver ver--achiote"><Symbol concept={sel} tone="dark" size={88} /><span>Una tinta</span></div>
              <div className="ver ver--sand ver--sizes">
                <div className="sizes">
                  {[16, 24, 32, 48].map((s) => <Symbol key={s} concept={sel} size={s} />)}
                </div>
                <span>Prueba de tamaño · favicon</span>
              </div>
            </div>

            <h3 className="h3 board__h3">Aplicaciones</h3>
            <div className="apps">
              {/* Ícono de app */}
              <div className="app app--phone">
                <div className="phone">
                  <div className="phone__grid">
                    {Array.from({ length: 8 }).map((_, i) => <i key={i} />)}
                    <div className="phone__icon"><Symbol concept={sel} tone="light" size={40} /></div>
                  </div>
                  <span className="phone__label">Vive</span>
                </div>
                <span className="app__cap">Ícono de app</span>
              </div>
              {/* Tarjeta de presentación */}
              <div className="app app--card">
                <div className="bcard bcard--front"><Logo concept={sel} tone="light" size={40} /></div>
                <div className="bcard bcard--back">
                  <b>Ana Ríos</b>
                  <span>Alianzas con negocios</span>
                  <span className="bcard__url">vivepucallpa.com</span>
                  <Symbol concept={sel} size={26} />
                </div>
                <span className="app__cap">Tarjeta de presentación (nombre de ejemplo)</span>
              </div>
              {/* Post para redes */}
              <div className="app app--post">
                <div className="post">
                  <Image src={photo("juane").src} alt="" fill sizes="320px" style={{ objectFit: "cover" }} />
                  <div className="post__shade" />
                  <div className="post__top"><Symbol concept={sel} tone="light" size={28} /><span>vivepucallpa</span></div>
                  <p className="post__t">El juane se come <span className="serif-i">en junio</span> y todo el año.</p>
                </div>
                <span className="app__cap">Publicación en redes</span>
              </div>
              {/* Sticker para negocios */}
              <div className="app app--sticker">
                <motion.div className="sticker" animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
                  <Symbol concept={sel} tone="light" size={54} />
                  <b>Estamos en</b>
                  <strong>VIVE PUCALLPA</strong>
                </motion.div>
                <span className="app__cap">Sticker para vitrinas de negocios</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* 03 Color */}
      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="brand__label"><span>03</span> Sistema de color</div>
        <div className="swatches swatches--6">
          {palette.map((c, i) => (
            <Reveal key={c.hex} delay={i * 0.05}>
              <motion.button
                className="swatch"
                style={{ background: c.hex, color: c.text }}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.5, ease }}
                onClick={() => copy(c.hex)}
                aria-label={`Copiar ${c.hex}`}
              >
                <span className="swatch__n">{c.n}</span>
                <span className="swatch__name">{c.name}</span>
                <span className="swatch__hex">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={copied === c.hex ? "ok" : "hex"} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.3 }}>
                      {copied === c.hex ? "¡Copiado!" : c.hex}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="swatch__role">{c.use}</span>
              </motion.button>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1}>
          <div className="ratio">
            <div style={{ flex: 45, background: "#F2EBDD" }}>Arena 45%</div>
            <div style={{ flex: 20, background: "#FFFFFF" }}>Blanco 20%</div>
            <div style={{ flex: 20, background: "#174C3C", color: "#F2EBDD" }}>Verde selva 20%</div>
            <div style={{ flex: 7, background: "#76A88A" }}>Hoja 7%</div>
            <div style={{ flex: 5, background: "#E68A45" }} title="Achiote 5%" />
            <div style={{ flex: 3, background: "#E8C56D" }} title="Sol 3%" />
          </div>
          <p className="brand__note">El verde identifica, no inunda. Los espacios claros hacen que las fotos brillen; el achiote solo aparece donde hay una acción importante.</p>
        </Reveal>
      </section>

      {/* 04 Tipografía */}
      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="brand__label"><span>04</span> Tipografía</div>
        <div className="type3">
          <Reveal className="type-card">
            <div className="type-card__meta"><b>Manrope</b><span>Titulares · 700–800</span></div>
            <p className="type-card__big" style={{ fontFamily: "var(--f-display)" }}>Aa</p>
            <p style={{ fontFamily: "var(--f-display)", fontWeight: 800, fontSize: 32, letterSpacing: "-0.04em", lineHeight: 1.05 }}>Descubre una nueva forma de vivir.</p>
            <p className="type-card__why">Moderna, contundente y tecnológica.</p>
          </Reveal>
          <Reveal className="type-card" delay={0.08}>
            <div className="type-card__meta"><b>DM Sans</b><span>Interfaz y textos · 400–600</span></div>
            <p className="type-card__big" style={{ fontFamily: "var(--f-body)", fontWeight: 400 }}>Aa</p>
            <p style={{ fontSize: 19, lineHeight: 1.5 }}>Encuentra lugares, servicios, experiencias y negocios en Pucallpa.</p>
            <p className="type-card__why">Legible y cómoda en el celular.</p>
          </Reveal>
          <Reveal className="type-card type-card--dark" delay={0.16}>
            <div className="type-card__meta"><b>Playfair Display</b><span>Detalles editoriales · itálica</span></div>
            <p className="type-card__big serif-i">Aa</p>
            <p className="serif-i" style={{ fontSize: 30, lineHeight: 1.15 }}>Historias que nacen en la Amazonía.</p>
            <p className="type-card__why">Solo para frases, historias y cultura.</p>
          </Reveal>
        </div>
      </section>

      {/* 05 Fotografía */}
      <section className="section section--forest">
        <div className="container">
          <div className="brand__label brand__label--light"><span>05</span> Dirección fotográfica</div>
          <div className="photo-dir">
            <div>
              <SplitTitle className="h2" text="Fotos reales, luz real." />
              <Reveal delay={0.1}>
                <ul className="rules rules--light">
                  <li><b>Lugares reconocibles</b> de Pucallpa y Ucayali, nunca bancos de imágenes genéricos.</li>
                  <li><b>Luz natural</b>: mañana dorada y atardecer sobre el agua. Tonos cálidos, verdes profundos.</li>
                  <li><b>Personas haciendo</b> (cocinar, vender, remar), con permiso y sin posar.</li>
                  <li><b>Detalle y textura</b>: hojas de bijao, fibras, cerámica, frutas del mercado.</li>
                  <li><b>Crédito siempre</b> al fotógrafo y a los artistas cuyas obras aparecen.</li>
                </ul>
              </Reveal>
            </div>
            <div className="photo-grid">
              {photoDo.map((s, i) => {
                const ph = photo(s);
                return (
                  <Reveal key={s} delay={i * 0.05} className={`photo-grid__item photo-grid__item--${i + 1}`}>
                    <Image src={ph.src} alt={ph.alt} fill sizes="(max-width: 860px) 50vw, 22vw" style={{ objectFit: "cover" }} />
                    <span>{ph.alt}</span>
                  </Reveal>
                );
              })}
            </div>
          </div>
          <Reveal><p className="muted-light" style={{ maxWidth: "none" }}>Fotos de muestra de Wikimedia Commons con licencias libres (ver Créditos). Para el lanzamiento conviene una sesión propia con un fotógrafo local.</p></Reveal>
        </div>
      </section>

      {/* 06 Voz */}
      <section className="section container">
        <div className="brand__label"><span>06</span> Voz y frases</div>
        <div className="voice-grid">
          <Reveal>
            <p className="board__big serif-i">“La Amazonía se vive.”</p>
            <p className="brand__note">Frase principal. Hablamos como alguien que conoce la ciudad y te invita a descubrirla: ni institución, ni agencia de viajes.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="phrases">
              {["Descubre. Conecta. Vive.", "Pucallpa tiene mucho por contar.", "Conecta con lo que hace única a la Amazonía.", "Más que conocer una ciudad, vive su esencia.", "Tu punto de encuentro con Pucallpa."].map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 07 Arquitectura */}
      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="brand__label"><span>07</span> Arquitectura de marca · VIVE + CIUDAD</div>
        <div className="arch">
          {["PUCALLPA", "IQUITOS", "LETICIA", "MANAOS"].map((c, i) => (
            <Reveal key={c} delay={i * 0.07} className={`arch__item ${i === 0 ? "arch__item--now" : ""}`}>
              <Logo concept={sel} tone={i === 0 ? "light" : "color"} layout="vertical" city={c} size={56} />
            </Reveal>
          ))}
        </div>
        <Reveal><p className="brand__note">Ciudades de ejemplo, no alianzas existentes. El símbolo y el sistema se comparten; cada ciudad aporta su fotografía y su contenido.</p></Reveal>
      </section>
    </div>
  );
}
