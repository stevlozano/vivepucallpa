// Sesión de los visitantes (turistas y residentes): cookie firmada con HMAC, distinta de la del panel.
// Las contraseñas se guardan solo como huella scrypt con sal propia.
import { createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { findAccount, type Account } from "./db";

const scrypt = promisify(_scrypt) as (p: string, s: string, n: number) => Promise<Buffer>;
const COOKIE = "vp_user";
const DAYS = 30;

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("Falta SESSION_SECRET (mínimo 32 caracteres)");
  return s;
};
const sign = (v: string) => createHmac("sha256", secret()).update("user:" + v).digest("hex");
const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scrypt(pw, salt, 64)).toString("hex")}`;
}
export async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  return same((await scrypt(pw, salt, 64)).toString("hex"), hash);
}

export async function startUserSession(id: string, sv = 0) {
  const exp = Date.now() + DAYS * 864e5;
  const body = `${id}.${sv}.${exp}`;
  (await cookies()).set(COOKIE, `${body}.${sign(body)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}
export async function endUserSession() {
  (await cookies()).delete(COOKIE);
}

/**
 * La cuenta con sesión abierta, o null.
 * Una cuenta suspendida, o a la que el equipo le cerró las sesiones (sv distinto), pierde el acceso al instante.
 */
export async function currentUser(): Promise<Omit<Account, "pass"> | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const parts = v.split(".");
  // Formato anterior (id.exp.firma) = versión 0, para no sacar a nadie al actualizar.
  const [id, sv, exp, mac] = parts.length === 3 ? [parts[0], "0", parts[1], parts[2]] : parts;
  const body = parts.length === 3 ? `${id}.${exp}` : `${id}.${sv}.${exp}`;
  if (!id || !exp || !mac || Number(exp) < Date.now() || !same(mac, sign(body))) return null;
  const acc = await findAccount({ id });
  if (!acc || acc.status !== "activa" || String(acc.sv ?? 0) !== sv) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { pass, ...pub } = acc;
  return pub;
}

/* ---------- Cookies firmadas de corta vida (huella) ---------- */
const mac = (purpose: string, v: string) => createHmac("sha256", secret()).update(purpose + ":" + v).digest("base64url");

/** Guarda un valor firmado por unos minutos (reto de la huella o «falta el segundo paso»). */
export async function setShort(name: string, value: string, minutes = 5) {
  const exp = Date.now() + minutes * 60_000;
  const body = Buffer.from(JSON.stringify({ v: value, exp })).toString("base64url");
  (await cookies()).set(name, `${body}.${mac(name, body)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: minutes * 60,
  });
}
export async function readShort(name: string): Promise<string | null> {
  const raw = (await cookies()).get(name)?.value;
  if (!raw) return null;
  const [body, sig] = raw.split(".");
  if (!body || !sig || !same(sig, mac(name, body))) return null;
  try {
    const { v, exp } = JSON.parse(Buffer.from(body, "base64url").toString());
    return Number(exp) > Date.now() ? String(v) : null;
  } catch {
    return null;
  }
}
export async function clearShort(name: string) {
  (await cookies()).delete(name);
}

/* ---------- «Este celular ya tiene cuenta» ---------- */
// Solo el primer nombre y el animalito, para saludar y mostrar «Ingresar» en vez de «Únete».
// No abre la sesión ni guarda nada secreto. Se queda aunque cierre sesión; se borra si elige «No soy yo».
const KNOWN = "vp_known";
export type Known = { name: string; avatar?: string };

export async function rememberDevice(acc: { name: string; avatar?: string }) {
  const v: Known = { name: acc.name.trim().split(/\s+/)[0]?.slice(0, 30) ?? "", avatar: acc.avatar };
  (await cookies()).set(KNOWN, Buffer.from(JSON.stringify(v)).toString("base64url"), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 400 * 86400,
  });
}
export async function knownDevice(): Promise<Known | null> {
  const raw = (await cookies()).get(KNOWN)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(Buffer.from(raw, "base64url").toString());
    return typeof v?.name === "string" && v.name ? { name: v.name, avatar: typeof v.avatar === "string" ? v.avatar : undefined } : null;
  } catch {
    return null;
  }
}
export async function forgetDevice() {
  (await cookies()).delete(KNOWN);
}
