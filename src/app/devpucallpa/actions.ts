"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { randomInt } from "node:crypto";
import { findAccount, remove, removeAccount, save, updateAccount } from "@/lib/db";
import { hashPassword } from "@/lib/users";
import { resources, type ResourceKey } from "@/lib/schema";

export type FormState = { error?: string; ok?: boolean; at?: number };

const isResource = (r: string): r is ResourceKey => r in resources;

// Freno simple contra adivinar la contraseña: pausa en cada intento fallido.
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const pw = String(fd.get("password") ?? "");
  if (!pw || !checkPassword(pw)) {
    await wait(900);
    return { error: "Contraseña incorrecta." };
  }
  await startSession();
  redirect("/devpucallpa");
}

export async function logout() {
  await endSession();
  redirect("/devpucallpa/login");
}

function refresh() {
  revalidatePath("/", "layout");
}

/** Guarda un elemento desde el formulario genérico del panel. */
export async function saveItem(resource: string, id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!isResource(resource)) return { error: "Recurso desconocido" };
  const data: Record<string, string | boolean> = {};
  for (const f of resources[resource].fields) {
    if (f.type === "checkbox") {
      data[f.name] = fd.get(f.name) === "on";
      continue;
    }
    const v = String(fd.get(f.name) ?? "").trim().slice(0, f.type === "textarea" ? 8000 : 300);
    if (f.required && !v) return { error: `Falta: ${f.label}` };
    if (f.type === "select" && v && f.options && !f.options.some((o) => o.value === v)) return { error: `Valor inválido en ${f.label}` };
    if (f.type === "url" && v && !/^https?:\/\//.test(v)) return { error: `${f.label} debe empezar con https://` };
    if ((f.name === "lat" || f.name === "lng") && v && !/^-?\d{1,3}(\.\d+)?$/.test(v.replace(",", "."))) return { error: `${f.label}: usa un número como -8.3832` };
    if (f.type === "date" && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return { error: `Fecha inválida` };
    data[f.name] = f.name === "whatsapp" ? v.replace(/\D/g, "") : f.name === "lat" || f.name === "lng" ? v.replace(",", ".") : v;
  }
  if (!data.status) data.status = "publicado";
  await save(resource, data, id ?? undefined);
  refresh();
  // Desde el modal no se cambia de página: se avisa y el modal se cierra solo.
  if (fd.get("_modal") === "1") return { ok: true, at: Date.now() };
  redirect(`/devpucallpa/${resource}?ok=1`);
}

export async function setStatus(resource: string, id: string, status: "publicado" | "pendiente" | "oculto") {
  await requireAdmin();
  if (!isResource(resource)) return;
  await save(resource, { status }, id);
  refresh();
}

export async function deleteItem(resource: string, id: string) {
  await requireAdmin();
  if (!isResource(resource)) return;
  await remove(resource, id);
  refresh();
}

/** Bloquea o reactiva una cuenta de visitante. Bloqueada, pierde la sesión y el acceso a lo de miembros al instante. */
export async function setAccountStatus(id: string, status: "activa" | "bloqueada") {
  await requireAdmin();
  await updateAccount(id, { status });
  refresh();
}

/* ---------- Cuentas: herramientas del equipo ---------- */
// Las contraseñas se guardan cifradas sin vuelta atrás (scrypt): nadie, ni el equipo, puede leerlas.
// Si alguien la olvidó, se le da una temporal que se muestra una sola vez.
export async function resetAccountPassword(id: string) {
  await requireAdmin();
  const acc = await findAccount({ id });
  if (!acc) return { error: "No existe" };
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  const temp = Array.from({ length: 10 }, (_, i) => (i === 5 ? "-" : abc[randomInt(abc.length)])).join("");
  await updateAccount(id, { pass: await hashPassword(temp), sv: (acc.sv ?? 0) + 1, passwordResetAt: new Date().toISOString() });
  refresh();
  return { temp };
}

/** Cierra todas sus sesiones abiertas (celular, computadora…). */
export async function revokeAccountSessions(id: string) {
  await requireAdmin();
  const acc = await findAccount({ id });
  if (!acc) return;
  await updateAccount(id, { sv: (acc.sv ?? 0) + 1 });
  refresh();
}

/** Restringe (o devuelve) el acceso a las noticias para miembros. */
export async function setMembersAccess(id: string, allowed: boolean) {
  await requireAdmin();
  await updateAccount(id, { noMembers: !allowed });
  refresh();
}

export async function setAccountNote(id: string, note: string) {
  await requireAdmin();
  await updateAccount(id, { note: note.trim().slice(0, 1000) });
  refresh();
}

/** Para quien perdió su celular: quita la verificación con huella (vuelve a entrar solo con contraseña). */
export async function clearAccountPasskeys(id: string) {
  await requireAdmin();
  await updateAccount(id, { passkeys: [] });
  refresh();
}

export async function deleteAccount(id: string) {
  await requireAdmin();
  await removeAccount(id);
  refresh();
}
