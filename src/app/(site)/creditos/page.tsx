import type { Metadata } from "next";
import Image from "next/image";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Créditos de fotos · Vive Pucallpa",
  description: "Autores y licencias de las fotografías usadas en Vive Pucallpa.",
};

const licenseUrl: Record<string, string> = {
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/deed.es",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/deed.es",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/deed.es",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/deed.es",
};

export default function CreditosPage() {
  return (
    <>
      <main className="container credits">
        <p className="kicker">Créditos</p>
        <h1 className="h2">Fotos de Pucallpa y Ucayali</h1>
        <p className="lead" style={{ marginTop: 16 }}>
          Todas las fotos vienen de Wikimedia Commons y se usan bajo su licencia libre. Fueron redimensionadas y
          convertidas a WebP; no se alteró su contenido.
        </p>
        <ul className="credits__list">
          {photos.map((p) => (
            <li key={p.slug}>
              <div className="credits__thumb">
                <Image src={`/fotos/${p.slug}.webp`} alt={p.alt} fill sizes="120px" style={{ objectFit: "cover" }} />
              </div>
              <div>
                <b>{p.alt}</b>
                <span>
                  Foto: {p.author} ·{" "}
                  {licenseUrl[p.license] ? <a href={licenseUrl[p.license]} target="_blank" rel="noreferrer">{p.license}</a> : p.license} ·{" "}
                  <a href={p.source} target="_blank" rel="noreferrer">Ver original</a>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
