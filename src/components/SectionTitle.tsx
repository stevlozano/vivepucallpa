"use client";

import { useLang } from "./Providers";
import Reveal, { SplitTitle } from "./Reveal";

const copy = {
  food: { es: ["Dónde comer", "Restaurantes y cafés registrados."], en: ["Where to eat", "Registered restaurants and cafés."] },
};

/** Título de sección bilingüe para páginas del servidor. */
export function SectionTitle({ k }: { k: keyof typeof copy }) {
  const { lang } = useLang();
  const [kicker, title] = copy[k][lang];
  return (
    <div className="container">
      <div className="section__head" style={{ marginBottom: -40 }}>
        <Reveal><p className="kicker">{kicker}</p></Reveal>
        <SplitTitle className="h2" text={title} key={title} />
      </div>
    </div>
  );
}
