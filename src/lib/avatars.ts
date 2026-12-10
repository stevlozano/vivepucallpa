// Animalitos de la Amazonía para la foto de perfil (sin subir fotos).
// Nombre regional en español, nombre en inglés, el dibujo y su fondo de la paleta de la marca.
export type Avatar = { key: string; es: string; en: string; emoji: string; bg: string };

export const AVATARS: Avatar[] = [
  { key: "guacamayo", es: "Guacamayo", en: "Macaw", emoji: "🦜", bg: "linear-gradient(140deg,#f3d98e,#e68a45)" },
  { key: "bufeo", es: "Bufeo colorado", en: "Pink dolphin", emoji: "🐬", bg: "linear-gradient(140deg,#f6c9c4,#e58f9b)" },
  { key: "otorongo", es: "Otorongo", en: "Jaguar", emoji: "🐆", bg: "linear-gradient(140deg,#f2e3b6,#c99a3c)" },
  { key: "pelejo", es: "Pelejo", en: "Sloth", emoji: "🦥", bg: "linear-gradient(140deg,#d9e6c9,#76a88a)" },
  { key: "maquisapa", es: "Maquisapa", en: "Spider monkey", emoji: "🐒", bg: "linear-gradient(140deg,#efd9bd,#b7865a)" },
  { key: "taricaya", es: "Taricaya", en: "River turtle", emoji: "🐢", bg: "linear-gradient(140deg,#cfe6d6,#3f8a6b)" },
  { key: "rana", es: "Rana dardo", en: "Dart frog", emoji: "🐸", bg: "linear-gradient(140deg,#c8ecd6,#2fa37a)" },
  { key: "paiche", es: "Paiche", en: "Paiche fish", emoji: "🐟", bg: "linear-gradient(140deg,#cfe3ec,#4f8fa8)" },
  { key: "mariposa", es: "Mariposa morpho", en: "Morpho butterfly", emoji: "🦋", bg: "linear-gradient(140deg,#d6dcf6,#5a74c9)" },
  { key: "lagarto", es: "Lagarto", en: "Caiman", emoji: "🐊", bg: "linear-gradient(140deg,#dfe8c4,#7d9a4a)" },
  { key: "boa", es: "Boa", en: "Boa", emoji: "🐍", bg: "linear-gradient(140deg,#e6efc9,#8bab3d)" },
  { key: "colibri", es: "Picaflor", en: "Hummingbird", emoji: "🐦", bg: "linear-gradient(140deg,#cdeee8,#2f9c8f)" },
];

export const avatarOf = (key?: string) => AVATARS.find((a) => a.key === key) ?? null;
