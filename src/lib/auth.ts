// Sesión del panel /devpucallpa: una contraseña (ADMIN_PASSWORD) y una cookie firmada con HMAC.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "vp_admin";
const DAYS = 7;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("Falta SESSION_SECRET (mínimo 32 caracteres) en .env.local");
  return s;
}

const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) throw new Error("Falta ADMIN_PASSWORD en .env.local");
  // compara huellas de igual largo para no filtrar la longitud
  return safeEqual(sign(input), sign(real));
}

export async function startSession() {
  const exp = Date.now() + DAYS * 864e5;
  const value = `${exp}.${sign(String(exp))}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, mac] = v.split(".");
  if (!exp || !mac || Number(exp) < Date.now()) return false;
  return safeEqual(mac, sign(exp));
}

/** Úsalo al inicio de cada página y acción del panel. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/devpucallpa/login");
}
