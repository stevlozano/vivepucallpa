import { list } from "./db";
import { imageSrc } from "./schema";
import type { MapCat, MapPoint } from "./mapData";

const fromBusiness: Record<string, MapCat> = {
  restaurante: "food", cafe: "food", hospedaje: "stay", salud: "health",
  artesania: "culture", turismo: "nature", tienda: "services", servicios: "services", educacion: "services",
};
const fromPlace: Record<string, MapCat> = { gastronomia: "food", cultura: "culture", lugares: "nature" };

const num = (v: unknown) => parseFloat(String(v ?? "").replace(",", "."));

/** Negocios y lugares publicados que tienen coordenadas en el panel. */
export async function dbMapPoints(): Promise<MapPoint[]> {
  const [marcas, lugares] = await Promise.all([list("marcas"), list("lugares")]);
  const out: MapPoint[] = [];
  for (const [items, kind] of [[marcas, "m"], [lugares, "l"]] as const) {
    for (const i of items) {
      const lat = num(i.lat), lng = num(i.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) continue;
      out.push({
        id: `${kind}-${i.id}`,
        name: String(i.name),
        cat: (kind === "m" ? fromBusiness[String(i.category)] : fromPlace[String(i.type)]) ?? "services",
        lat, lng,
        desc_es: String(i.summary_es ?? ""),
        desc_en: String(i.summary_en || i.summary_es || ""),
        img: i.image ? imageSrc(i.image) : undefined,
        href: kind === "m" ? `/marcas/${i.slug}` : `/lugar/${i.slug}`,
        registered: kind === "m",
      });
    }
  }
  return out;
}
