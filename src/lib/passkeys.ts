// Verificación en 2 pasos con huella / Face ID / llave (WebAuthn, «passkeys»).
// Lo biométrico nunca sale del celular: el dispositivo solo firma un reto y aquí se comprueba la firma.
import { headers } from "next/headers";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type AuthenticatorTransport,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import type { Account, Passkey } from "./db";

/** Dominio y origen de la petición (sirve igual en localhost y en Vercel). */
export async function relyingParty() {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000").split(",")[0].trim();
  const proto = (h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")).split(",")[0].trim();
  return { rpID: host.split(":")[0], origin: `${proto}://${host}`, ua: h.get("user-agent") ?? "" };
}

/** «Android · Chrome», «iPhone · Safari»… para reconocer cada dispositivo en la lista. */
export function deviceName(ua: string) {
  const os = /iphone/i.test(ua) ? "iPhone" : /ipad/i.test(ua) ? "iPad" : /android/i.test(ua) ? "Android" : /mac os/i.test(ua) ? "Mac" : /windows/i.test(ua) ? "Windows" : /linux/i.test(ua) ? "Linux" : "Dispositivo";
  const br = /edg\//i.test(ua) ? "Edge" : /firefox|fxios/i.test(ua) ? "Firefox" : /samsungbrowser/i.test(ua) ? "Samsung Internet" : /chrome|crios/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "";
  return br ? `${os} · ${br}` : os;
}

const tr = (t?: string[]) => t as AuthenticatorTransport[] | undefined;

export async function registrationOptions(acc: Account) {
  const { rpID } = await relyingParty();
  return generateRegistrationOptions({
    rpName: "Vive Pucallpa",
    rpID,
    userName: acc.email,
    userDisplayName: acc.name,
    userID: new TextEncoder().encode(acc.id),
    attestationType: "none",
    excludeCredentials: (acc.passkeys ?? []).map((p) => ({ id: p.id, transports: tr(p.transports) })),
    authenticatorSelection: { residentKey: "required", requireResidentKey: true, userVerification: "required" },
  });
}

export async function checkRegistration(response: RegistrationResponseJSON, challenge: string): Promise<Passkey | null> {
  const { rpID, origin, ua } = await relyingParty();
  const r = await verifyRegistrationResponse({ response, expectedChallenge: challenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true });
  if (!r.verified) return null;
  const c = r.registrationInfo.credential;
  return {
    id: c.id,
    publicKey: Buffer.from(c.publicKey).toString("base64url"),
    counter: c.counter,
    transports: c.transports,
    device: deviceName(ua),
    createdAt: new Date().toISOString(),
  };
}

/** Ingreso solo con huella: sin lista de llaves, el celular muestra las cuentas que tiene guardadas. */
export async function discoverableOptions() {
  const { rpID } = await relyingParty();
  return generateAuthenticationOptions({ rpID, userVerification: "required" });
}

export async function authenticationOptions(acc: Account) {
  const { rpID } = await relyingParty();
  return generateAuthenticationOptions({
    rpID,
    userVerification: "required",
    allowCredentials: (acc.passkeys ?? []).map((p) => ({ id: p.id, transports: tr(p.transports) })),
  });
}

/** Comprueba la firma; devuelve la lista de llaves con el contador al día, o null si no vale. */
export async function checkAuthentication(acc: Account, response: AuthenticationResponseJSON, challenge: string) {
  const pk = (acc.passkeys ?? []).find((p) => p.id === response.id);
  if (!pk) return null;
  const { rpID, origin } = await relyingParty();
  const r = await verifyAuthenticationResponse({
    response,
    expectedChallenge: challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true,
    credential: { id: pk.id, publicKey: new Uint8Array(Buffer.from(pk.publicKey, "base64url")), counter: pk.counter, transports: tr(pk.transports) },
  }).catch(() => null);
  if (!r?.verified) return null;
  const now = new Date().toISOString();
  return (acc.passkeys ?? []).map((p) => (p.id === pk.id ? { ...p, counter: r.authenticationInfo.newCounter, lastUsed: now } : p));
}
