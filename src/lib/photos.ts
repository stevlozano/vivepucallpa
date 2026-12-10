import data from "./photos.json";

export type Photo = {
  slug: string;
  alt: string;
  author: string;
  license: string;
  source: string;
  width: number;
  height: number;
};

export const photos = data as Photo[];

/** Datos de una foto por su nombre de archivo (sin extensión). */
export function photo(slug: string) {
  const p = photos.find((x) => x.slug === slug);
  if (!p) throw new Error(`Foto no encontrada: ${slug}`);
  return { ...p, src: `/fotos/${p.slug}.webp` };
}
