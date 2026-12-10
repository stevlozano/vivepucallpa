"use server";

import { revalidatePath } from "next/cache";
import { save } from "@/lib/db";
import { businessCategories } from "@/lib/schema";

export type RegisterState = { ok: boolean; error?: string };

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

/** Solicitud pública de registro: queda «pendiente» hasta que la apruebes en /devpucallpa. */
export async function registerBusiness(_prev: RegisterState, fd: FormData): Promise<RegisterState> {
  const en = fd.get("lang") === "en";
  if (clean(fd.get("website_hp"), 10)) return { ok: true }; // bot: fingimos éxito y no guardamos

  const name = clean(fd.get("name"), 80);
  const category = clean(fd.get("category"), 30);
  const summary = clean(fd.get("summary"), 600);
  const whatsapp = clean(fd.get("whatsapp"), 20).replace(/[^\d]/g, "");
  const plan = clean(fd.get("plan"), 20);

  if (!name || !summary || !businessCategories.some((c) => c.value === category)) {
    return { ok: false, error: en ? "Please fill in the required fields." : "Completa los campos obligatorios." };
  }
  if (whatsapp.length < 8 || whatsapp.length > 15) {
    return { ok: false, error: en ? "Check the WhatsApp number." : "Revisa el número de WhatsApp." };
  }

  await save("marcas", {
    name,
    category,
    plan: ["gratuita", "destacada", "premium"].includes(plan) ? plan : "gratuita",
    status: "pendiente",
    [en ? "summary_en" : "summary_es"]: summary,
    ...(en ? { summary_es: summary } : {}),
    address: clean(fd.get("address"), 120),
    hours: clean(fd.get("hours"), 80),
    whatsapp,
    english: fd.get("english") === "on",
    verified: false,
    sample: false,
    source: "formulario",
  });
  revalidatePath("/devpucallpa", "layout");
  return { ok: true };
}
