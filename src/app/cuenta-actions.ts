"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAccount, findAccount, updateAccount } from "@/lib/db";
import { currentUser, endUserSession, hashPassword, startUserSession, verifyPassword } from "@/lib/users";

export type AuthState = { error?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (fd: FormData, k: string, max = 120) => String(fd.get(k) ?? "").trim().slice(0, max);
const back = (fd: FormData) => {
  const n = str(fd, "next", 200);
  return n.startsWith("/") && !n.startsWith("//") ? n : "/cuenta";
};

export async function register(_: AuthState, fd: FormData): Promise<AuthState> {
  const en = fd.get("lang") === "en";
  const name = str(fd, "name", 60);
  const email = str(fd, "email", 120).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (name.length < 2) return { error: en ? "Write your name." : "Escribe tu nombre." };
  if (!EMAIL.test(email)) return { error: en ? "That email doesn't look right." : "Ese correo no parece válido." };
  if (password.length < 8) return { error: en ? "Use at least 8 characters for your password." : "Usa al menos 8 caracteres en tu contraseña." };
  if (fd.get("terms") !== "on") return { error: en ? "Accept the terms to continue." : "Acepta las condiciones para continuar." };
  const kind = fd.get("kind") === "residente" ? "residente" : "turista";
  const acc = await createAccount({ name, email, pass: await hashPassword(password), country: str(fd, "country", 60), kind, lang: en ? "en" : "es" });
  if (!acc) return { error: en ? "There is already an account with that email. Sign in instead." : "Ya hay una cuenta con ese correo. Mejor ingresa." };
  await startUserSession(acc.id);
  redirect(back(fd));
}

export async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const en = fd.get("lang") === "en";
  const acc = await findAccount({ email: str(fd, "email") });
  const ok = acc ? await verifyPassword(String(fd.get("password") ?? ""), acc.pass) : await verifyPassword("x", "00:00");
  if (!acc || !ok) return { error: en ? "Wrong email or password." : "Correo o contraseña incorrectos." };
  if (acc.status !== "activa") return { error: en ? "This account has been suspended. Write to us if you think it's a mistake." : "Esta cuenta fue suspendida. Escríbenos si crees que es un error." };
  await updateAccount(acc.id, { lastLogin: new Date().toISOString() });
  await startUserSession(acc.id);
  redirect(back(fd));
}

export async function logoutUser() {
  await endUserSession();
  redirect("/");
}

/** Guarda o quita un evento o una noticia de «Mi agenda». */
export async function toggleSaved(ref: string) {
  const me = await currentUser();
  if (!me || !/^(eventos|noticias):[a-z0-9-]+$/.test(ref)) return { ok: false };
  const saved = me.saved.includes(ref) ? me.saved.filter((r) => r !== ref) : [...me.saved, ref];
  await updateAccount(me.id, { saved });
  revalidatePath("/", "layout");
  return { ok: true, saved: saved.includes(ref) };
}
