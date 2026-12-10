// Almacén de datos de Vive Pucallpa (solo servidor).
// - Con R2_DATA_BUCKET definido (producción / Vercel): guarda db.json en ese bucket PRIVADO de Cloudflare R2.
// - Sin él (tu computadora): guarda en data/db.json.
// Todo el sitio pasa por list/get/save/remove, así que cambiar a una base de datos más adelante no toca nada más.

import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { r2 } from "./r2";
import type { Item, ResourceKey } from "./schema";
import { slugify } from "./schema";

type DB = Record<ResourceKey, Item[]>;

const FILE = path.join(process.cwd(), "data", "db.json");
const now = () => new Date().toISOString();

function seedItem(data: Record<string, string | boolean>): Item {
  const t = now();
  const name = (data.name || data.title_es) as string;
  return { id: randomUUID(), slug: slugify(name), createdAt: t, updatedAt: t, status: "publicado", ...data } as Item;
}

function seed(): DB {
  return {
    lugares: [
      seedItem({ name: "Laguna Yarinacocha", type: "lugares", image: "/fotos/peke-peke-yarinacocha.webp", location: "Distrito de Yarinacocha", summary_es: "La laguna en forma de media luna junto a la ciudad. Paseos en peke peke, atardeceres y comunidades en sus orillas.", summary_en: "The crescent-shaped lagoon next to the city. Peke peke boat rides, sunsets and riverside communities.", tip_es: "Ve al final de la tarde para ver el atardecer desde el agua.", tip_en: "Go late afternoon to watch the sunset from the water." }),
      seedItem({ name: "Puerto Callao", type: "lugares", image: "/fotos/puerto-callao-aereo.webp", location: "Yarinacocha", summary_es: "El puerto y boulevard a orillas de Yarinacocha: punto de partida de los botes, restaurantes y vida de barrio.", summary_en: "The port and boulevard on the shore of Yarinacocha: boats leave from here, with restaurants and neighbourhood life." }),
      seedItem({ name: "Malecón Grau y río Ucayali", type: "lugares", image: "/fotos/puerto-pucallpa.webp", location: "Centro de Pucallpa", summary_es: "El frente de la ciudad sobre el río Ucayali, con el Reloj Público y el movimiento del puerto.", summary_en: "The city's front on the Ucayali river, with the public clock tower and the bustle of the port." }),
      seedItem({ name: "Plaza San Martín de noche", type: "lugares", image: "/fotos/plaza-noche.webp", location: "Centro de Pucallpa", summary_es: "Una de las plazas del centro, iluminada por la noche y punto de encuentro de familias.", summary_en: "One of the downtown squares, lit up at night and a meeting point for families." }),
      seedItem({ name: "Juane", type: "gastronomia", image: "/fotos/juane.webp", summary_es: "Arroz sazonado con gallina, huevo y aceituna, envuelto en hoja de bijao. El plato emblema de la selva, protagonista en la Fiesta de San Juan.", summary_en: "Seasoned rice with chicken, egg and olive, wrapped in bijao leaf. The emblematic dish of the Peruvian Amazon, star of the San Juan festival.", tip_es: "Pídelo en el mercado por la mañana.", tip_en: "Order it at the market in the morning." }),
      seedItem({ name: "Mercado minorista N°6", type: "gastronomia", image: "/fotos/productos-mercado.webp", location: "Pucallpa", summary_es: "Frutas, especias, productos amazónicos y juguerías: el lugar para entender la despensa de la región.", summary_en: "Fruit, spices, Amazonian produce and juice bars: the place to understand the region's pantry." }),
      seedItem({ name: "Plátano y frutas del río", type: "gastronomia", image: "/fotos/platanos-mercado.webp", summary_es: "El plátano es la base del tacacho y de muchos platos. Llega cada día en bote desde las chacras ribereñas.", summary_en: "Plantain is the base of tacacho and many dishes. It arrives daily by boat from riverside farms." }),
      seedItem({ name: "Arte shipibo-konibo", type: "cultura", image: "/fotos/bordado-shipibo.webp", summary_es: "Bordados, textiles y cerámica con diseños que expresan la cosmovisión del pueblo shipibo-konibo. Compra directo a sus artistas.", summary_en: "Embroidery, textiles and ceramics whose designs express the Shipibo-Konibo worldview. Buy directly from the artists." }),
      seedItem({ name: "Cerámica amazónica", type: "cultura", image: "/fotos/ceramica-shipibo.webp", summary_es: "Una tradición de piezas modeladas y pintadas a mano que se transmite entre generaciones.", summary_en: "A tradition of hand-shaped, hand-painted pieces passed down through generations." }),
      seedItem({ name: "Malocas de Yarinacocha", type: "cultura", image: "/fotos/maloca-terraza.webp", location: "Yarinacocha", summary_es: "Construcciones de techo de hoja sobre el agua, hoy convertidas en restaurantes y espacios de encuentro.", summary_en: "Leaf-roofed buildings over the water, now restaurants and gathering spaces." }),
    ],
    marcas: [
      seedItem({ name: "Sabores del Ucayali", category: "restaurante", plan: "destacada", image: "/fotos/juane.webp", summary_es: "Comida amazónica casera: juane, tacacho con cecina y patarashca.", summary_en: "Home-style Amazonian food: juane, tacacho with cecina and patarashca.", address: "Centro de Pucallpa", hours: "Lun–Sáb 12:00–22:00", whatsapp: "", english: true, verified: false, sample: true }),
      seedItem({ name: "Frutos del Río", category: "tienda", plan: "gratuita", image: "/fotos/platanos-mercado.webp", summary_es: "Frutas y productos locales traídos de las chacras ribereñas.", summary_en: "Fruit and local produce from riverside farms.", address: "Mercado N°6", hours: "Todos los días 06:00–14:00", whatsapp: "", english: false, verified: false, sample: true }),
      seedItem({ name: "Taller Hilo Vivo", category: "artesania", plan: "premium", image: "/fotos/bordado-shipibo.webp", summary_es: "Textiles y bordados hechos a mano, con envíos al extranjero.", summary_en: "Handmade textiles and embroidery, shipping abroad.", address: "Yarinacocha", hours: "Lun–Sáb 09:00–19:00", whatsapp: "", english: true, verified: false, sample: true }),
    ],
    eventos: [
      seedItem({"title_es": "Fiesta de San Juan", "title_en": "San Juan Festival", "date": "2027-06-24", "when": "24 de junio · víspera el 23", "place": "Playas de Yarinacocha y toda la ciudad", "tag": "Tradición", "summary_es": "La fiesta más grande de la Amazonía peruana: juanes, música y miles de personas en las playas de Yarinacocha.", "summary_en": "The biggest festival in the Peruvian Amazon: juanes, music and thousands of people on the beaches of Yarinacocha.", "body_es": "Cada 24 de junio Pucallpa celebra a San Juan Bautista, la fiesta más importante de la selva peruana. La víspera, las familias preparan juanes —arroz con gallina, huevo y aceituna envuelto en hoja de bijao— y la ciudad se llena de música.\n\nEl día central, miles de personas, entre vecinos y visitantes, van a las playas de la laguna Yarinacocha a bañarse, comer y bailar. Bañarse en el río o la laguna ese día es una tradición: se dice que trae buena suerte para el resto del año.\n\nLas semanas previas suelen incluir el festival del juane, la elección de Miss San Juan y conciertos. Casi coincide con el aniversario de la creación de la región Ucayali (18 de junio), así que junio es el mes más festivo del año.", "body_en": "Every 24 June Pucallpa celebrates Saint John the Baptist, the most important festival in the Peruvian jungle. On the eve, families cook juanes —rice with chicken, egg and olive wrapped in a bijao leaf— and the city fills with music.\n\nOn the main day, thousands of locals and visitors head to the beaches of Lake Yarinacocha to swim, eat and dance. Bathing in the river or the lagoon that day is a tradition said to bring good luck for the rest of the year.\n\nThe weeks before usually include a juane festival, the Miss San Juan pageant and concerts. It falls close to the anniversary of the creation of the Ucayali region (18 June), making June the most festive month of the year.", "tip_es": "Llega temprano a Yarinacocha: a mediodía las playas se llenan. Lleva bloqueador y efectivo.", "tip_en": "Get to Yarinacocha early: the beaches fill up by noon. Bring sunscreen and cash.", "image": "/fotos/peke-peke-yarinacocha.webp", "gallery": "/fotos/juane.webp, /fotos/laguna-yarinacocha.webp, /fotos/puerto-callao-aereo.webp", "lat": "-8.3515", "lng": "-74.5768", "sample": false, "status": "publicado"}),
      seedItem({"title_es": "Carnaval Ucayalino", "title_en": "Ucayali Carnival", "date": "", "when": "Febrero · fechas del carnaval", "place": "Centro de Pucallpa", "tag": "Tradición", "summary_es": "Corso de carros alegóricos, comparsas y la humisha: el carnaval más alegre de la selva.", "summary_en": "Parade floats, dance troupes and the humisha tree: the jungle's liveliest carnival.", "body_es": "En febrero Pucallpa vive su carnaval. El momento más esperado es el gran corso carnavalesco: carros alegóricos con guacamayos, abejas y otros animales gigantes recorren el centro junto a comparsas que bailan música amazónica.\n\nEl símbolo de la fiesta es la humisha: una palmera o árbol adornado con regalos, globos y serpentinas. Las parejas bailan a su alrededor y, por turnos, le dan hachazos hasta que cae; quien la derriba se encarga de la humisha del año siguiente.\n\nTambién es la temporada de jugar con agua, talco y pintura, así que ve con ropa que no te importe mojar.", "body_en": "In February Pucallpa celebrates carnival. The highlight is the great carnival parade: floats with giant macaws, bees and other animals roll through downtown alongside dance troupes playing Amazonian music.\n\nThe festival's symbol is the humisha: a palm or tree decorated with gifts, balloons and streamers. Couples dance around it and take turns striking it with an axe until it falls; whoever brings it down hosts next year's humisha.\n\nIt is also the season of playing with water, talc and paint, so wear clothes you don't mind getting wet.", "tip_es": "Las fechas cambian cada año con el calendario del carnaval: confirma el programa del Gobierno Regional de Ucayali.", "tip_en": "Dates change every year with the carnival calendar: check the Ucayali Regional Government's programme.", "image": "/fotos/carnaval-carro-alegorico.webp", "gallery": "/fotos/carnaval-guacamayo.webp, /fotos/carnaval-abeja.webp, /fotos/humisha.webp", "lat": "-8.3832", "lng": "-74.5323", "sample": false, "status": "publicado"}),
      seedItem({"title_es": "Semana Jubilar: ¡Viva Pucallpa!", "title_en": "Pucallpa Anniversary Week", "date": "2027-10-13", "when": "Primera quincena de octubre · día central 13", "place": "Plaza de Armas y calles del centro", "tag": "Tradición", "summary_es": "El aniversario de la ciudad: corsos, pasacalles, concursos de comparsas y la carrera 10K.", "summary_en": "The city's anniversary: parades, street processions, dance contests and a 10K race.", "body_es": "Pucallpa celebra su aniversario cada 13 de octubre; se considera que fue fundada en 1888, aunque algunas fuentes hablan de 1883. La Municipalidad Provincial de Coronel Portillo organiza una semana entera de actividades bajo el nombre «¡Viva Pucallpa!».\n\nHay corsos y pasacalles por el centro, concursos de comparsas, actividades costumbristas y competencias tan locales como el concurso de «motokars locos». En 2026 la carrera 10K Viva Pucallpa reunió a cerca de mil corredores.\n\nEl día central, 13 de octubre, la Plaza de Armas es el punto de encuentro.", "body_en": "Pucallpa celebrates its anniversary every 13 October; it is considered to have been founded in 1888, although some sources say 1883. The provincial municipality of Coronel Portillo organises a whole week of events under the name «¡Viva Pucallpa!».\n\nThere are parades and street processions downtown, dance-troupe contests, traditional activities and very local competitions such as the «crazy motokars» contest. In 2026 the Viva Pucallpa 10K race gathered around a thousand runners.\n\nOn the main day, 13 October, the Plaza de Armas is the meeting point.", "tip_es": "El programa sale a inicios de octubre en las redes de la Municipalidad de Coronel Portillo.", "tip_en": "The programme is published in early October on the Coronel Portillo municipality's channels.", "image": "/fotos/plaza-armas-tarde.webp", "gallery": "/fotos/plaza-armas-dia.webp, /fotos/plaza-armas-fuente.webp", "lat": "-8.3832", "lng": "-74.5323", "sample": false, "status": "publicado"}),
      seedItem({ title_es: "Intercambio de idiomas", title_en: "Language exchange", when: "Cada jueves", place: "Café del centro", tag: "Comunidad", summary_es: "Practica español e inglés con residentes y recién llegados.", summary_en: "Practise Spanish and English with locals and newcomers.", sample: true, status: "oculto" }),
    ],
  };
}

const DATA_KEY = "vivepucallpa/db.json";
const remote = () => {
  const bucket = process.env.R2_DATA_BUCKET;
  const s3 = r2();
  return bucket && s3 ? { bucket, s3 } : null;
};

async function load(): Promise<DB> {
  const r = remote();
  if (r) {
    try {
      const res = await r.s3.send(new GetObjectCommand({ Bucket: r.bucket, Key: DATA_KEY }));
      return JSON.parse(await res.Body!.transformToString("utf-8")) as DB;
    } catch (e) {
      if ((e as { name?: string }).name !== "NoSuchKey") throw e;
      const db = seed(); // primera vez: crea los datos iniciales en el bucket
      // Si el token no puede escribir, el sitio igual se muestra con los datos iniciales.
      await persist(db).catch((err) => console.error("[db] No se pudieron guardar los datos iniciales en R2:", (err as Error).name));
      return db;
    }
  }
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as DB;
  } catch {
    const db = seed();
    if (!process.env.VERCEL) await persist(db);
    return db;
  }
}

async function persist(db: DB) {
  const r = remote();
  if (r) {
    await r.s3.send(new PutObjectCommand({ Bucket: r.bucket, Key: DATA_KEY, Body: JSON.stringify(db), ContentType: "application/json" }));
    return;
  }
  if (process.env.VERCEL) throw new Error("Falta configurar R2_DATA_BUCKET: en Vercel los cambios no se pueden guardar en disco.");
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, FILE);
}

/** Lista elementos. Por defecto solo los publicados (lo que ve el público). */
export async function list(key: ResourceKey, opts: { all?: boolean; where?: Record<string, string> } = {}) {
  const db = await load();
  return db[key]
    .filter((i) => opts.all || i.status === "publicado")
    .filter((i) => !opts.where || Object.entries(opts.where).every(([k, v]) => i[k] === v))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function get(key: ResourceKey, idOrSlug: string, opts: { all?: boolean } = {}) {
  const db = await load();
  const it = db[key].find((i) => i.id === idOrSlug || i.slug === idOrSlug);
  if (!it || (!opts.all && it.status !== "publicado")) return null;
  return it;
}

/** Crea o actualiza. Garantiza un slug único dentro del recurso. */
export async function save(key: ResourceKey, data: Record<string, string | boolean>, id?: string) {
  const db = await load();
  const t = now();
  const current = id ? db[key].find((i) => i.id === id) : undefined;
  const title = data.name || data.title_es;
  let slug = current?.slug ?? "";
  if (title || !current) {
    const base = slugify(String(title || "item")) || "item";
    slug = base;
    for (let n = 2; db[key].some((i) => i.slug === slug && i.id !== id); n++) slug = `${base}-${n}`;
  }

  if (id) {
    const idx = db[key].findIndex((i) => i.id === id);
    if (idx < 0) throw new Error("No existe");
    db[key][idx] = { ...db[key][idx], ...data, slug, updatedAt: t } as Item;
    await persist(db);
    return db[key][idx];
  }
  const item = { status: "pendiente", ...data, id: randomUUID(), slug, createdAt: t, updatedAt: t } as Item;
  db[key].push(item);
  await persist(db);
  return item;
}

export async function remove(key: ResourceKey, id: string) {
  const db = await load();
  db[key] = db[key].filter((i) => i.id !== id);
  await persist(db);
}

export async function counts() {
  const db = await load();
  const by = (k: ResourceKey) => ({
    total: db[k].length,
    publicado: db[k].filter((i) => i.status === "publicado").length,
    pendiente: db[k].filter((i) => i.status === "pendiente").length,
  });
  return { marcas: by("marcas"), lugares: by("lugares"), eventos: by("eventos") };
}
