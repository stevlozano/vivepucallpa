// Modelo de contenido de Vive Pucallpa. Lo usan el sitio público y el panel /devpucallpa.
// Cada recurso declara sus campos; el panel arma los formularios a partir de esta lista.

export type FieldType = "text" | "textarea" | "select" | "checkbox" | "image" | "date" | "url";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
};

export type ResourceKey = "marcas" | "lugares" | "eventos" | "noticias";

export const businessCategories = [
  { value: "restaurante", label: "Restaurante" },
  { value: "cafe", label: "Cafetería" },
  { value: "hospedaje", label: "Hospedaje" },
  { value: "tienda", label: "Tienda" },
  { value: "centro-comercial", label: "Centro comercial" },
  { value: "artesania", label: "Artesanía" },
  { value: "servicios", label: "Servicios" },
  { value: "turismo", label: "Turismo" },
  { value: "salud", label: "Salud" },
  { value: "educacion", label: "Educación e idiomas" },
];

export const placeTypes = [
  { value: "lugares", label: "Lugares" },
  { value: "gastronomia", label: "Gastronomía" },
  { value: "cultura", label: "Cultura" },
];

export const newsTags = ["Ciudad", "Cultura", "Turismo", "Negocios", "Deporte", "Servicios"];

export const accessOptions = [
  { value: "publico", label: "Todo el mundo" },
  { value: "miembros", label: "Solo miembros (cuenta gratis)" },
];

export const statusOptions = [
  { value: "publicado", label: "Publicado" },
  { value: "pendiente", label: "Pendiente de revisión" },
  { value: "oculto", label: "Oculto" },
];

export const resources: Record<ResourceKey, { label: string; singular: string; fields: Field[] }> = {
  marcas: {
    label: "Marcas registradas",
    singular: "marca",
    fields: [
      { name: "name", label: "Nombre del negocio", type: "text", required: true },
      { name: "category", label: "Categoría", type: "select", options: businessCategories, required: true },
      { name: "plan", label: "Plan", type: "select", options: [{ value: "gratuita", label: "Gratuita" }, { value: "destacada", label: "Destacada" }, { value: "premium", label: "Premium" }] },
      { name: "status", label: "Estado", type: "select", options: statusOptions },
      { name: "summary_es", label: "Descripción (español)", type: "textarea", required: true },
      { name: "summary_en", label: "Descripción (inglés)", type: "textarea" },
      { name: "image", label: "Foto principal", type: "image" },
      { name: "address", label: "Dirección", type: "text" },
      { name: "lat", label: "Latitud (mapa)", type: "text", help: "Ej.: -8.3832 · En Google Maps: clic derecho sobre el lugar y copia los números." },
      { name: "lng", label: "Longitud (mapa)", type: "text", help: "Ej.: -74.5323 · Sin coordenadas no aparece en el mapa." },
      { name: "hours", label: "Horario", type: "text", help: "Ej.: Lun–Sáb 12:00–22:00" },
      { name: "whatsapp", label: "WhatsApp", type: "text", help: "Con código de país, solo números. Ej.: 51987654321" },
      { name: "website", label: "Web o red social", type: "url" },
      { name: "english", label: "Atiende en inglés", type: "checkbox" },
      { name: "body_es", label: "Texto detallado (español)", type: "textarea", help: "Historia, qué ofrece, qué lo hace especial. Separa párrafos con una línea en blanco." },
      { name: "body_en", label: "Texto detallado (inglés)", type: "textarea" },
      { name: "highlights_es", label: "Lo que encuentras (español)", type: "textarea", help: "Uno por línea. Ej.: Café de Atalaya y Villa Rica" },
      { name: "highlights_en", label: "Lo que encuentras (inglés)", type: "textarea" },
      { name: "image_credit", label: "Crédito de la foto principal", type: "text", help: "Autor y licencia, o «Foto referencial»." },
      { name: "photos", label: "Más fotos", type: "textarea", help: "Una por línea: enlace o ruta | descripción · autor · licencia" },
      { name: "source", label: "Fuente (enlace)", type: "url", help: "Dónde se confirmó la información. Con fuente se muestra el sello «Verificado»." },
      { name: "source_name", label: "Nombre de la fuente", type: "text" },
      { name: "verified_at", label: "Verificado el", type: "date" },
      { name: "photos_link", label: "Enlace a sus fotos", type: "url", help: "Su Instagram, Facebook o página de reseñas, mientras no haya fotos propias." },
      { name: "listed", label: "Ficha preparada por Vive Pucallpa (el negocio aún no la reclama)", type: "checkbox" },
      { name: "verified", label: "Datos verificados", type: "checkbox" },
      { name: "sample", label: "Es un ejemplo (no es un negocio real)", type: "checkbox" },
    ],
  },
  lugares: {
    label: "Lugares, sabores y cultura",
    singular: "lugar",
    fields: [
      { name: "name", label: "Nombre", type: "text", required: true },
      { name: "type", label: "Sección", type: "select", options: placeTypes, required: true },
      { name: "status", label: "Estado", type: "select", options: statusOptions },
      { name: "summary_es", label: "Texto (español)", type: "textarea", required: true },
      { name: "summary_en", label: "Texto (inglés)", type: "textarea" },
      { name: "image", label: "Foto", type: "image" },
      { name: "location", label: "Ubicación", type: "text" },
      { name: "lat", label: "Latitud (mapa)", type: "text", help: "Ej.: -8.3832 · En Google Maps: clic derecho sobre el lugar y copia los números." },
      { name: "lng", label: "Longitud (mapa)", type: "text", help: "Ej.: -74.5323 · Sin coordenadas no aparece en el mapa." },
      { name: "tip_es", label: "Consejo para visitantes (español)", type: "text" },
      { name: "tip_en", label: "Consejo para visitantes (inglés)", type: "text" },
      { name: "image_credit", label: "Crédito de la foto principal", type: "text", help: "Autor y licencia. Ej.: Mayimbú · CC BY-SA 4.0" },
      { name: "photos", label: "Más fotos", type: "textarea", help: "Una por línea: enlace o ruta | descripción · autor · licencia" },
      { name: "recipe_time", label: "Receta: tiempo", type: "text", help: "Solo para platos. Ej.: 1 h 30 min" },
      { name: "recipe_serves", label: "Receta: porciones", type: "text", help: "Ej.: 4 personas" },
      { name: "ingredients_es", label: "Receta: ingredientes (español)", type: "textarea", help: "Uno por línea." },
      { name: "ingredients_en", label: "Receta: ingredientes (inglés)", type: "textarea" },
      { name: "steps_es", label: "Receta: pasos (español)", type: "textarea", help: "Un paso por línea." },
      { name: "steps_en", label: "Receta: pasos (inglés)", type: "textarea" },
      { name: "body_es", label: "Texto completo (español)", type: "textarea", help: "Opcional. Se ve en la página del lugar. Separa los párrafos con una línea en blanco." },
      { name: "body_en", label: "Texto completo (inglés)", type: "textarea" },
      { name: "source", label: "Fuente (enlace)", type: "url", help: "Dónde se confirmó la información (web oficial, medio). Con fuente se muestra el sello «Verificado»." },
      { name: "source_name", label: "Nombre de la fuente", type: "text", help: "Ej.: Municipalidad de Coronel Portillo, Andina" },
      { name: "verified_at", label: "Verificado el", type: "date" },
    ],
  },
  eventos: {
    label: "Eventos",
    singular: "evento",
    fields: [
      { name: "title_es", label: "Título (español)", type: "text", required: true },
      { name: "title_en", label: "Título (inglés)", type: "text" },
      { name: "date", label: "Fecha", type: "date", help: "Déjala vacía si es recurrente y usa «Cuándo»" },
      { name: "when", label: "Cuándo (texto libre)", type: "text", help: "Ej.: Cada jueves" },
      { name: "place", label: "Lugar", type: "text" },
      { name: "tag", label: "Etiqueta", type: "select", options: [{ value: "Tradición", label: "Tradición" }, { value: "Comunidad", label: "Comunidad" }, { value: "Cultura", label: "Cultura" }, { value: "Gastronomía", label: "Gastronomía" }, { value: "Negocios", label: "Negocios" }] },
      { name: "status", label: "Estado", type: "select", options: statusOptions },
      { name: "summary_es", label: "Resumen corto (español)", type: "textarea", help: "Una o dos líneas: se ve en la lista." },
      { name: "summary_en", label: "Resumen corto (inglés)", type: "textarea" },
      { name: "body_es", label: "Texto completo (español)", type: "textarea", help: "Se ve en la página del evento. Separa los párrafos con una línea en blanco." },
      { name: "body_en", label: "Texto completo (inglés)", type: "textarea" },
      { name: "tip_es", label: "Consejo para ir (español)", type: "text" },
      { name: "tip_en", label: "Consejo para ir (inglés)", type: "text" },
      { name: "image", label: "Imagen principal", type: "image" },
      { name: "gallery", label: "Galería (más fotos)", type: "text", help: "Rutas o URLs separadas por coma. Ej.: /fotos/juane.webp, /fotos/humisha.webp" },
      { name: "lat", label: "Latitud (mapa)", type: "text", help: "Para el botón «Cómo llegar»." },
      { name: "lng", label: "Longitud (mapa)", type: "text" },
      { name: "source", label: "Fuente (enlace)", type: "url", help: "Dónde se confirmó la información (web oficial, medio). Con fuente se muestra el sello «Verificado»." },
      { name: "source_name", label: "Nombre de la fuente", type: "text", help: "Ej.: Municipalidad de Coronel Portillo, Andina" },
      { name: "verified_at", label: "Verificado el", type: "date" },
      { name: "sample", label: "Es un ejemplo", type: "checkbox" },
    ],
  },
  noticias: {
    label: "Noticias",
    singular: "noticia",
    fields: [
      { name: "title_es", label: "Titular (español)", type: "text", required: true },
      { name: "title_en", label: "Titular (inglés)", type: "text" },
      { name: "date", label: "Fecha", type: "date", required: true },
      { name: "tag", label: "Sección", type: "select", options: newsTags.map((t) => ({ value: t, label: t })) },
      { name: "access", label: "Quién puede leerla", type: "select", options: accessOptions, help: "«Solo miembros»: los visitantes ven el resumen y se les invita a crear su cuenta gratis." },
      { name: "status", label: "Estado", type: "select", options: statusOptions },
      { name: "summary_es", label: "Resumen (español)", type: "textarea", help: "Una o dos líneas. Lo ve todo el mundo." },
      { name: "summary_en", label: "Resumen (inglés)", type: "textarea" },
      { name: "body_es", label: "Nota completa (español)", type: "textarea", help: "Separa los párrafos con una línea en blanco." },
      { name: "body_en", label: "Nota completa (inglés)", type: "textarea" },
      { name: "image", label: "Imagen", type: "image" },
      { name: "source", label: "Fuente (enlace)", type: "url", help: "La nota o comunicado original." },
      { name: "source_name", label: "Nombre de la fuente", type: "text", help: "Ej.: Andina, Municipalidad de Coronel Portillo" },
      { name: "verified_at", label: "Verificado el", type: "date" },
    ],
  },
};

export type Item = {
  id: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  status: "publicado" | "pendiente" | "oculto";
  [k: string]: string | boolean | undefined;
};

/** Texto en el idioma pedido, con respaldo en español. */
export function tr(item: Item, base: string, lang: "es" | "en") {
  return ((lang === "en" && (item[`${base}_en`] as string)) || (item[`${base}_es`] as string) || "") as string;
}

/** Ruta pública de una imagen: archivo local de /public, clave de R2 o URL completa. */
export function imageSrc(v?: string | boolean) {
  if (!v || typeof v !== "string") return "/fotos/mirador-puerto-callao.webp";
  if (v.startsWith("http") || v.startsWith("/")) return v;
  const base = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
  return base ? `${base.replace(/\/$/, "")}/${v}` : `/fotos/${v}.webp`;
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

/** Las fotos externas (URL pegada o R2) se muestran tal cual, sin pasar por el optimizador de Next. */
export function isRemote(v?: string | boolean) {
  return imageSrc(v).startsWith("http");
}

export const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Orden de la agenda: la fecha exacta o, si no hay, el mes escrito en «Cuándo». */
export function eventSortKey(e: Item) {
  if (e.date) return String(e.date).slice(5);
  const m = MONTHS.findIndex((x) => String(e.when || "").toLowerCase().startsWith(x));
  return m >= 0 ? `${String(m + 1).padStart(2, "0")}-00` : "99";
}


/** «Nueva marca», «Nuevo lugar», «Nuevo evento». */
export function newLabel(resource: ResourceKey) {
  const s = resources[resource].singular;
  return `${s === "marca" ? "Nueva" : "Nuevo"} ${s}`;
}
