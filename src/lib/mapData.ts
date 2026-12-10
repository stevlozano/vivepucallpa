// Puntos del mapa de Vive Pucallpa. Coordenadas tomadas de OpenStreetMap (© colaboradores de OSM).
// Los negocios y lugares del panel con latitud/longitud se suman a estos puntos automáticamente.

export type MapCat = "food" | "stay" | "culture" | "nature" | "health" | "move" | "services";

export type MapPoint = {
  id: string;
  name: string;
  cat: MapCat;
  lat: number;
  lng: number;
  desc_es?: string;
  desc_en?: string;
  img?: string;
  href?: string;
  registered?: boolean;
};

export const catColor: Record<MapCat, string> = {
  food: "#E68A45",
  stay: "#174C3C",
  culture: "#C9A23F",
  nature: "#76A88A",
  health: "#B9503A",
  move: "#26332E",
  services: "#3E8E9E",
};

export const PUCALLPA: [number, number] = [-8.3791, -74.5539];

export const landmarks: MapPoint[] = [
  { id: "yarinacocha", name: "Laguna Yarinacocha", cat: "nature", lat: -8.3017, lng: -74.6058, img: "/fotos/peke-peke-yarinacocha.webp", href: "/lugar/laguna-yarinacocha",
    desc_es: "La laguna en media luna: paseos en peke peke y atardeceres sobre el agua.", desc_en: "The crescent lagoon: peke peke rides and sunsets over the water." },
  { id: "puerto-callao", name: "Malecón de Puerto Callao", cat: "food", lat: -8.3515, lng: -74.5768, img: "/fotos/puerto-callao-aereo.webp", href: "/lugar/puerto-callao",
    desc_es: "Restaurantes y malocas frente a la laguna; de aquí salen los botes.", desc_en: "Restaurants and malocas on the lagoon; boats leave from here." },
  { id: "parque-natural", name: "Parque Natural de Pucallpa", cat: "nature", lat: -8.3926, lng: -74.5566,
    desc_es: "Zoológico y bosque en la ciudad, con fauna amazónica.", desc_en: "Zoo and forest inside the city, with Amazonian wildlife." },
  { id: "plaza-armas", name: "Plaza de Armas", cat: "culture", lat: -8.3832, lng: -74.5323,
    desc_es: "El corazón del centro, junto a la catedral.", desc_en: "The heart of downtown, next to the cathedral." },
  { id: "reloj", name: "Reloj Público y Malecón Grau", cat: "culture", lat: -8.3869, lng: -74.5287, img: "/fotos/puerto-pucallpa.webp", href: "/lugar/malecon-grau-y-rio-ucayali",
    desc_es: "El frente de la ciudad sobre el río Ucayali.", desc_en: "The city's front on the Ucayali river." },
  { id: "mercado-1", name: "Mercado N°1", cat: "food", lat: -8.3851, lng: -74.528,
    desc_es: "Mercado tradicional cerca del río: frutas, pescado y desayunos.", desc_en: "Traditional market by the river: fruit, fish and breakfasts." },
  { id: "mercado-2", name: "Mercado N°2", cat: "food", lat: -8.3847, lng: -74.5337,
    desc_es: "Juguerías, comida al paso y productos amazónicos en pleno centro.", desc_en: "Juice bars, street food and Amazonian produce downtown." },
  { id: "hoteles-centro", name: "Zona hotelera del centro", cat: "stay", lat: -8.3836, lng: -74.5302,
    desc_es: "Hoteles y hospedajes para todo presupuesto alrededor de la Plaza de Armas.", desc_en: "Hotels and guesthouses for every budget around the main square." },
  { id: "hospedajes-callao", name: "Hospedajes de Puerto Callao", cat: "stay", lat: -8.3625, lng: -74.5752,
    desc_es: "Dormir cerca de la laguna, más tranquilo que el centro.", desc_en: "Stay near the lagoon, quieter than downtown." },
  { id: "hospital-regional", name: "Hospital Regional de Pucallpa", cat: "health", lat: -8.3764, lng: -74.532,
    desc_es: "Hospital público con emergencias las 24 horas.", desc_en: "Public hospital with 24-hour emergency care." },
  { id: "hospital-amazonico", name: "Hospital Amazónico", cat: "health", lat: -8.3557, lng: -74.5728,
    desc_es: "Hospital de Yarinacocha.", desc_en: "Yarinacocha's hospital." },
  { id: "aeropuerto", name: "Aeropuerto Cap. FAP David Abensur Rengifo", cat: "move", lat: -8.3774, lng: -74.574,
    desc_es: "Vuelos diarios a Lima: unos 50 minutos.", desc_en: "Daily flights to Lima: about 50 minutes." },
  { id: "terminal", name: "Terminal terrestre", cat: "move", lat: -8.4041, lng: -74.5787,
    desc_es: "Buses hacia Lima, Huánuco y Tingo María (km 6 de la Federico Basadre).", desc_en: "Buses to Lima, Huánuco and Tingo María (km 6, Federico Basadre road)." },
  { id: "puerto", name: "Puerto fluvial", cat: "move", lat: -8.376, lng: -74.525,
    desc_es: "Lanchas por el Ucayali; rutas hacia Iquitos y comunidades ribereñas.", desc_en: "Riverboats on the Ucayali; routes to Iquitos and riverside villages." },
];
