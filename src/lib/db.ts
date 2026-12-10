// Almacén de datos de Vive Pucallpa (solo servidor). Elige solo dónde guardar:
// 1. DATABASE_URL (Neon / Postgres): tablas «items» y «accounts». Es lo recomendado en producción.
//    La primera vez crea las tablas y trae los datos que hubiera en R2 o en data/db.json.
// 2. R2_DATA_BUCKET: un db.json en un bucket PRIVADO de Cloudflare R2.
// 3. Ninguno (tu computadora): data/db.json.
// Todo el sitio pasa por list/get/save/remove, así que cambiar a una base de datos más adelante no toca nada más.

import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { neon } from "@neondatabase/serverless";
import { r2 } from "./r2";
import { pgStore } from "./store-pg";
import type { Item, ResourceKey } from "./schema";
import { slugify } from "./schema";

/** Cuenta de visitante (turista o residente). La contraseña solo se guarda como huella scrypt. */
export type Account = {
  id: string;
  name: string;
  email: string;
  pass: string;
  country?: string;
  kind?: "turista" | "residente";
  lang?: "es" | "en";
  status: "activa" | "bloqueada";
  saved: string[]; // «eventos:slug», «noticias:slug»
  createdAt: string;
  lastLogin?: string;
  avatar?: string; // clave de un animalito (src/lib/avatars.ts)
  noMembers?: boolean; // restringida desde el panel: no puede leer las noticias para miembros
  note?: string; // nota interna del equipo (no la ve la persona)
  sv?: number; // versión de sesión: subirla cierra todas sus sesiones abiertas
  passwordResetAt?: string; // última vez que el equipo le dio una contraseña temporal
  passkeys?: Passkey[]; // huella / Face ID / llave de seguridad: segundo paso al ingresar
};

export type Passkey = { id: string; publicKey: string; counter: number; transports?: string[]; device: string; createdAt: string; lastUsed?: string };

type DB = Record<ResourceKey, Item[]> & { cuentas: Account[] };

const FILE = path.join(process.cwd(), "data", "db.json");

/** La conexión de Neon. Vercel puede guardarla con prefijo (p. ej. VIVEPUCALLPA_DB_DATABASE_URL). */
const DB_URL =
  process.env.DATABASE_URL ||
  Object.entries(process.env).find(([k, v]) => k.endsWith("_DATABASE_URL") && v)?.[1] ||
  process.env.POSTGRES_URL;

const pg = DB_URL
  ? (() => {
      const sql = neon(DB_URL);
      return pgStore((text, params) => sql.query(text, params ?? []) as Promise<Record<string, unknown>[]>, () => load(), (t) => slugify(t), () => randomUUID());
    })()
  : null;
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
    noticias: [
      seedItem({"title_es": "ExpoAmazónica 2026 reunió a la región en Yarinacocha", "title_en": "ExpoAmazónica 2026 brought the region together in Yarinacocha", "date": "2026-10-25", "tag": "Negocios", "access": "publico", "summary_es": "La XV edición de la feria amazónica se realizó del 22 al 25 de octubre en el Campo Ferial de Yarinacocha, con más de 400 stands.", "summary_en": "The 15th edition of the Amazon fair took place from 22 to 25 October at the Yarinacocha fairground, with more than 400 stands.", "body_es": "Pucallpa fue sede de la XV ExpoAmazónica, organizada por el Gobierno Regional de Ucayali junto a la Mancomunidad Regional Amazónica. La feria se instaló del 22 al 25 de octubre en el Campo Ferial de Yarinacocha.\n\nLos organizadores proyectaron más de 400 stands y unos 60 000 visitantes, con productores, emprendimientos y regiones amazónicas mostrando su oferta. También se anunció una meta de más de 7 millones de dólares en expectativas de negocio.\n\nPara quienes viven o llegan a la ciudad, la feria es una buena ocasión para conocer productos de la región y contactar proveedores locales.", "body_en": "Pucallpa hosted the 15th ExpoAmazónica, organised by the Ucayali Regional Government together with the Amazon Regional Commonwealth. The fair ran from 22 to 25 October at the Yarinacocha fairground.\n\nOrganisers expected more than 400 stands and around 60,000 visitors, with producers, small businesses and Amazon regions showcasing their offer. A target of more than US$7 million in business expectations was also announced.\n\nFor people living in or arriving to the city, the fair is a good chance to discover regional products and meet local suppliers.", "image": "/fotos/puerto-callao-aereo.webp", "source": "https://andina.pe/ingles/noticia-expoamazonica-2026-in-pucallpa-over-400-stands-and-60000-visitors-expected-1096940.aspx", "source_name": "Andina"}),
      seedItem({"title_es": "Mil corredores en la Carrera 10K Viva Pucallpa", "title_en": "A thousand runners at the Viva Pucallpa 10K", "date": "2026-10-11", "tag": "Deporte", "access": "publico", "summary_es": "La carrera por el aniversario de la ciudad reunió a cerca de mil participantes el domingo 11 de octubre.", "summary_en": "The race for the city's anniversary gathered around a thousand participants on Sunday 11 October.", "body_es": "Como parte de la Semana Jubilar, la Municipalidad Provincial de Coronel Portillo organizó la Carrera 10K Viva Pucallpa 2026. Cerca de mil competidores se reunieron desde las 6:30 de la mañana del domingo 11 de octubre.\n\nLa carrera se sumó a los corsos, pasacalles y concursos de comparsas con los que la ciudad celebró su aniversario, cuyo día central es el 13 de octubre.", "body_en": "As part of Anniversary Week, the provincial municipality of Coronel Portillo organised the Viva Pucallpa 10K 2026. Around a thousand runners gathered from 6:30 a.m. on Sunday 11 October.\n\nThe race joined the parades, street processions and dance-troupe contests with which the city celebrated its anniversary, whose main day is 13 October.", "image": "/fotos/plaza-armas-dia.webp", "source": "https://www.gob.pe/institucion/municoronelportillo/noticias/1456831-mil-competidores-congrego-carrera-10k-viva-pucallpa-2026", "source_name": "Municipalidad de Coronel Portillo"}),
      seedItem({"title_es": "El malecón del Reloj Público reabrirá con stands y más seguridad", "title_en": "The Public Clock waterfront will reopen with stalls and more security", "date": "2026-09-01", "tag": "Ciudad", "access": "miembros", "summary_es": "La Municipalidad de Coronel Portillo anunció la reapertura del malecón del Reloj Público con módulos de venta y mayor seguridad.", "summary_en": "The Coronel Portillo municipality announced the reopening of the Public Clock waterfront with stalls and more security.", "body_es": "La Municipalidad Provincial de Coronel Portillo anunció que el malecón del Reloj Público, frente al río Ucayali, volverá a abrirse al público con stands de venta y un refuerzo de la seguridad en la zona.\n\nEl malecón es uno de los paseos más visitados del centro de Pucallpa, sobre todo al atardecer. Revisa los canales oficiales de la municipalidad para conocer la fecha y el horario de reapertura.", "body_en": "The provincial municipality of Coronel Portillo announced that the Public Clock waterfront, facing the Ucayali river, will reopen to the public with vendor stalls and stronger security in the area.\n\nThe waterfront is one of the most visited walks in downtown Pucallpa, especially at sunset. Check the municipality's official channels for the reopening date and hours.", "image": "/fotos/puerto-pucallpa.webp", "source": "https://www.gob.pe/institucion/municoronelportillo/noticias/1400479-malecon-del-reloj-publico-en-pucallpa-reabrira-con-stands-y-mayor-seguridad", "source_name": "Municipalidad de Coronel Portillo"}),
      seedItem({"title_es": "Así se vivió la Semana Jubilar de Pucallpa", "title_en": "How Pucallpa celebrated its Anniversary Week", "date": "2026-10-13", "tag": "Cultura", "access": "miembros", "summary_es": "Del 5 al 13 de octubre la ciudad celebró su aniversario con comparsas, corsos y el concurso de «motokars locos».", "summary_en": "From 5 to 13 October the city celebrated its anniversary with dance troupes, parades and the «crazy motokars» contest.", "body_es": "La alcaldía provincial dio inicio a la Semana Jubilar de Pucallpa, que se extendió del lunes 5 al martes 13 de octubre. Hubo actividades costumbristas, corsos, pasacalles y concursos de comparsas por las calles del centro.\n\nUno de los momentos más comentados fue el concurso de «motokars locos», con mototaxis decorados de todas las formas posibles. El 13 de octubre, día central, la Plaza de Armas volvió a ser el punto de encuentro.", "body_en": "The provincial mayor's office opened Pucallpa's Anniversary Week, which ran from Monday 5 to Tuesday 13 October. There were traditional activities, parades, street processions and dance-troupe contests through downtown.\n\nOne of the most talked-about moments was the «crazy motokars» contest, with motorcycle taxis decorated in every possible way. On 13 October, the main day, the Plaza de Armas was once again the meeting point.", "image": "/fotos/carnaval-guacamayo.webp", "source": "https://www.gob.pe/institucion/municoronelportillo/noticias/1453656-pucallpa-inicia-su-semana-jubilar-a-ritmo-de-comparsas-y-concurso-de-motokars-locos", "source_name": "Municipalidad de Coronel Portillo"}),
    ],
    cuentas: [],
  };
}

/** Datos guardados antes de que existieran noticias o cuentas: completa lo que falte sin tocar lo demás. */
function normalize(db: Partial<DB>): DB {
  const base = seed();
  for (const k of ["marcas", "lugares", "eventos", "noticias", "cuentas"] as const) {
    if (!Array.isArray(db[k])) (db as Record<string, unknown>)[k] = base[k];
  }
  return db as DB;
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
      return normalize(JSON.parse(await res.Body!.transformToString("utf-8")));
    } catch (e) {
      if ((e as { name?: string }).name !== "NoSuchKey") throw e;
      const db = seed(); // primera vez: crea los datos iniciales en el bucket
      // Si el token no puede escribir, el sitio igual se muestra con los datos iniciales.
      await persist(db).catch((err) => console.error("[db] No se pudieron guardar los datos iniciales en R2:", (err as Error).name));
      return db;
    }
  }
  try {
    return normalize(JSON.parse(await fs.readFile(FILE, "utf8")));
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
  if (pg) return pg.list(key, opts);
  const db = await load();
  return db[key]
    .filter((i) => opts.all || i.status === "publicado")
    .filter((i) => !opts.where || Object.entries(opts.where).every(([k, v]) => i[k] === v))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function get(key: ResourceKey, idOrSlug: string, opts: { all?: boolean } = {}) {
  if (pg) return pg.get(key, idOrSlug, opts);
  const db = await load();
  const it = db[key].find((i) => i.id === idOrSlug || i.slug === idOrSlug);
  if (!it || (!opts.all && it.status !== "publicado")) return null;
  return it;
}

/** Crea o actualiza. Garantiza un slug único dentro del recurso. */
export async function save(key: ResourceKey, data: Record<string, string | boolean>, id?: string) {
  if (pg) return pg.save(key, data, id);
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
  if (pg) return pg.remove(key, id);
  const db = await load();
  db[key] = db[key].filter((i) => i.id !== id);
  await persist(db);
}

export async function counts() {
  if (pg) return pg.counts();
  const db = await load();
  const by = (k: ResourceKey) => ({
    total: db[k].length,
    publicado: db[k].filter((i) => i.status === "publicado").length,
    pendiente: db[k].filter((i) => i.status === "pendiente").length,
  });
  return {
    marcas: by("marcas"),
    lugares: by("lugares"),
    eventos: by("eventos"),
    noticias: by("noticias"),
    cuentas: { total: db.cuentas.length, bloqueadas: db.cuentas.filter((a) => a.status === "bloqueada").length },
  };
}

/* ---------- Cuentas de visitantes ---------- */
const clean = (email: string) => email.trim().toLowerCase();

export async function listAccounts() {
  if (pg) return pg.listAccounts();
  const db = await load();
  return [...db.cuentas].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export async function findAccount(by: { id?: string; email?: string }) {
  if (pg) return pg.findAccount(by);
  const db = await load();
  return db.cuentas.find((a) => (by.id ? a.id === by.id : a.email === clean(by.email ?? ""))) ?? null;
}
/** La cuenta dueña de una huella (para «Ingresar con mi huella», sin escribir correo). */
export async function findAccountByPasskey(credId: string) {
  if (pg) return pg.findAccountByPasskey(credId);
  const db = await load();
  return db.cuentas.find((a) => a.passkeys?.some((p) => p.id === credId)) ?? null;
}

export async function createAccount(data: Omit<Account, "id" | "createdAt" | "status" | "saved" | "email"> & { email: string }) {
  if (pg) return pg.createAccount(data);
  const db = await load();
  const email = clean(data.email);
  if (db.cuentas.some((a) => a.email === email)) return null;
  const acc: Account = { ...data, email, id: randomUUID(), status: "activa", saved: [], createdAt: now() };
  db.cuentas.push(acc);
  await persist(db);
  return acc;
}
export async function updateAccount(id: string, patch: Partial<Account>) {
  if (pg) return pg.updateAccount(id, patch);
  const db = await load();
  const i = db.cuentas.findIndex((a) => a.id === id);
  if (i < 0) return null;
  db.cuentas[i] = { ...db.cuentas[i], ...patch, id };
  await persist(db);
  return db.cuentas[i];
}
export async function removeAccount(id: string) {
  if (pg) return pg.removeAccount(id);
  const db = await load();
  db.cuentas = db.cuentas.filter((a) => a.id !== id);
  await persist(db);
}
