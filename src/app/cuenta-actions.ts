"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAccount, findAccount, findAccountByPasskey, removeAccount, updateAccount } from "@/lib/db";
import { clearShort, currentUser, endUserSession, forgetDevice, hashPassword, readShort, rememberDevice, setShort, startUserSession, verifyPassword } from "@/lib/users";
import { authenticationOptions, checkAuthentication, checkRegistration, discoverableOptions, registrationOptions } from "@/lib/passkeys";
import { AVATARS } from "@/lib/avatars";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";

export type AuthState = { error?: string; twoStep?: boolean; at?: number };

const TWO_STEP = "vp_2fa";
const CHALLENGE = "vp_wa";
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
  await startUserSession(acc.id, acc.sv ?? 0);
  await rememberDevice(acc);
  redirect(back(fd));
}

export async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const en = fd.get("lang") === "en";
  const acc = await findAccount({ email: str(fd, "email") });
  const ok = acc ? await verifyPassword(String(fd.get("password") ?? ""), acc.pass) : await verifyPassword("x", "00:00");
  if (!acc || !ok) return { error: en ? "Wrong email or password." : "Correo o contraseña incorrectos." };
  if (acc.status !== "activa") return { error: en ? "This account has been suspended. Write to us if you think it's a mistake." : "Esta cuenta fue suspendida. Escríbenos si crees que es un error." };
  // Con huella activada, la contraseña sola no basta: falta el segundo paso.
  if (acc.passkeys?.length) {
    await setShort(TWO_STEP, acc.id, 5);
    return { twoStep: true, at: Date.now() };
  }
  await updateAccount(acc.id, { lastLogin: new Date().toISOString() });
  await startUserSession(acc.id, acc.sv ?? 0);
  await rememberDevice(acc);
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

/* ---------- Ajustes de la cuenta ---------- */
export type SettingsState = { error?: string; ok?: boolean; at?: number; email?: string };
const checkPass = async (id: string, fd: FormData) => {
  const acc = await findAccount({ id });
  return acc ? verifyPassword(String(fd.get("password") ?? ""), acc.pass) : false;
};
const done = (): SettingsState => ({ ok: true, at: Date.now() });

/** Nombre, país, si es turista o residente, e idioma preferido. */
export async function updateProfile(_: SettingsState, fd: FormData): Promise<SettingsState> {
  const en = fd.get("ui") === "en";
  const me = await currentUser();
  if (!me) return { error: en ? "Your session ended. Sign in again." : "Tu sesión terminó. Vuelve a ingresar." };
  const name = str(fd, "name", 60);
  if (name.length < 2) return { error: en ? "Write your name." : "Escribe tu nombre." };
  await updateAccount(me.id, {
    name,
    country: str(fd, "country", 60),
    kind: fd.get("kind") === "residente" ? "residente" : "turista",
    lang: fd.get("lang") === "en" ? "en" : "es",
  });
  await rememberDevice({ name, avatar: me.avatar });
  revalidatePath("/", "layout");
  return done();
}

/** Cambiar correo: pide la contraseña actual. */
export async function changeEmail(_: SettingsState, fd: FormData): Promise<SettingsState> {
  const en = fd.get("ui") === "en";
  const me = await currentUser();
  if (!me) return { error: en ? "Your session ended. Sign in again." : "Tu sesión terminó. Vuelve a ingresar." };
  const email = str(fd, "email", 120).toLowerCase();
  const fail = (error: string): SettingsState => ({ error, email, at: Date.now() });
  if (!EMAIL.test(email)) return fail(en ? "That email doesn't look right." : "Ese correo no parece válido.");
  if (!(await checkPass(me.id, fd))) return fail(en ? "Your current password is not correct." : "Tu contraseña actual no es correcta.");
  if (email === me.email) return done();
  const other = await findAccount({ email });
  if (other) return fail(en ? "Another account already uses that email." : "Otra cuenta ya usa ese correo.");
  await updateAccount(me.id, { email });
  revalidatePath("/cuenta");
  return done();
}

/** Cambiar contraseña: pide la actual. */
export async function changePassword(_: SettingsState, fd: FormData): Promise<SettingsState> {
  const en = fd.get("ui") === "en";
  const me = await currentUser();
  if (!me) return { error: en ? "Your session ended. Sign in again." : "Tu sesión terminó. Vuelve a ingresar." };
  const next = String(fd.get("next_password") ?? "");
  if (!(await checkPass(me.id, fd))) return { error: en ? "Your current password is not correct." : "Tu contraseña actual no es correcta." };
  if (next.length < 8) return { error: en ? "Use at least 8 characters." : "Usa al menos 8 caracteres." };
  if (next !== String(fd.get("confirm_password") ?? "")) return { error: en ? "The new passwords don't match." : "Las contraseñas nuevas no coinciden." };
  await updateAccount(me.id, { pass: await hashPassword(next) });
  return done();
}

/** Borrar la cuenta para siempre (con la contraseña). */
export async function deleteMyAccount(_: SettingsState, fd: FormData): Promise<SettingsState> {
  const en = fd.get("ui") === "en";
  const me = await currentUser();
  if (!me) return { error: en ? "Your session ended. Sign in again." : "Tu sesión terminó. Vuelve a ingresar." };
  if (!(await checkPass(me.id, fd))) return { error: en ? "Your password is not correct." : "Tu contraseña no es correcta." };
  await removeAccount(me.id);
  await endUserSession();
  await forgetDevice();
  redirect("/");
}

/* ---------- Verificación en 2 pasos con huella ---------- */
const safeNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/cuenta");

/** Paso 2 del ingreso: el reto que el celular debe firmar con la huella. */
export async function passkeyLoginOptions() {
  const id = await readShort(TWO_STEP);
  const acc = id ? await findAccount({ id }) : null;
  if (!acc?.passkeys?.length) return null;
  const opts = await authenticationOptions(acc);
  await setShort(CHALLENGE, opts.challenge, 5);
  return opts;
}

export async function passkeyLoginVerify(response: AuthenticationResponseJSON, next: string): Promise<{ ok?: boolean; next?: string; error?: string }> {
  const [id, challenge] = [await readShort(TWO_STEP), await readShort(CHALLENGE)];
  const acc = id ? await findAccount({ id }) : null;
  if (!acc || !challenge) return { error: "expired" };
  if (acc.status !== "activa") return { error: "blocked" };
  const passkeys = await checkAuthentication(acc, response, challenge);
  if (!passkeys) return { error: "invalid" };
  await updateAccount(acc.id, { passkeys, lastLogin: new Date().toISOString() });
  await clearShort(TWO_STEP);
  await clearShort(CHALLENGE);
  await startUserSession(acc.id, acc.sv ?? 0);
  await rememberDevice(acc);
  return { ok: true, next: safeNext(next) };
}

/** «Ingresar con mi huella»: sin correo ni contraseña. La huella ya cuenta como dos pasos (el celular + tu dedo o cara). */
export async function passkeyDirectOptions() {
  const opts = await discoverableOptions();
  await setShort(CHALLENGE, opts.challenge, 5);
  return opts;
}

export async function passkeyDirectVerify(response: AuthenticationResponseJSON, next: string): Promise<{ ok?: boolean; next?: string; error?: string }> {
  const challenge = await readShort(CHALLENGE);
  if (!challenge) return { error: "expired" };
  const acc = await findAccountByPasskey(response.id);
  if (!acc) return { error: "unknown" };
  if (acc.status !== "activa") return { error: "blocked" };
  const passkeys = await checkAuthentication(acc, response, challenge);
  if (!passkeys) return { error: "invalid" };
  await updateAccount(acc.id, { passkeys, lastLogin: new Date().toISOString() });
  await clearShort(CHALLENGE);
  await clearShort(TWO_STEP);
  await startUserSession(acc.id, acc.sv ?? 0);
  await rememberDevice(acc);
  return { ok: true, next: safeNext(next) };
}

/** Ajustes: registrar la huella de este dispositivo. */
export async function passkeyAddOptions() {
  const me = await currentUser();
  const acc = me ? await findAccount({ id: me.id }) : null;
  if (!acc) return null;
  const opts = await registrationOptions(acc);
  await setShort(CHALLENGE, opts.challenge, 5);
  return opts;
}

export async function passkeyAddVerify(response: RegistrationResponseJSON): Promise<{ ok?: boolean; error?: string }> {
  const me = await currentUser();
  const challenge = await readShort(CHALLENGE);
  const acc = me ? await findAccount({ id: me.id }) : null;
  if (!acc || !challenge) return { error: "expired" };
  const pk = await checkRegistration(response, challenge).catch(() => null);
  if (!pk) return { error: "invalid" };
  await updateAccount(acc.id, { passkeys: [...(acc.passkeys ?? []).filter((p) => p.id !== pk.id), pk] });
  await clearShort(CHALLENGE);
  revalidatePath("/cuenta");
  return { ok: true };
}

/** Quitar un dispositivo: pide la contraseña para que nadie con la sesión abierta la desactive. */
export async function passkeyRemove(_: SettingsState, fd: FormData): Promise<SettingsState> {
  const en = fd.get("ui") === "en";
  const me = await currentUser();
  if (!me) return { error: en ? "Your session ended. Sign in again." : "Tu sesión terminó. Vuelve a ingresar." };
  if (!(await checkPass(me.id, fd))) return { error: en ? "Your password is not correct." : "Tu contraseña no es correcta.", at: Date.now() };
  const pid = String(fd.get("id") ?? "");
  await updateAccount(me.id, { passkeys: (me.passkeys ?? []).filter((p) => p.id !== pid) });
  revalidatePath("/cuenta");
  return done();
}

/** Elegir el animalito del perfil. */
export async function setAvatar(key: string) {
  const me = await currentUser();
  if (!me || !AVATARS.some((a) => a.key === key)) return { ok: false };
  await updateAccount(me.id, { avatar: key });
  await rememberDevice({ name: me.name, avatar: key });
  revalidatePath("/", "layout");
  return { ok: true };
}

/** «¿No eres tú?»: este celular olvida a quién saludar y vuelve a mostrar «Únete». */
export async function notMe() {
  await forgetDevice();
  revalidatePath("/", "layout");
}
