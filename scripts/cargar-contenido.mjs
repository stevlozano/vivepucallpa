// Carga scripts/contenido-verificado.json sin borrar nada:
// - completa fuente y fecha de verificación en lo que ya existe (por slug);
// - agrega lo nuevo solo si ese slug no existe todavía.
// Uso:  node scripts/cargar-contenido.mjs            → data/db.json (tu computadora)
//       DATABASE_URL=... node scripts/cargar-contenido.mjs  → Neon (producción)
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const C = JSON.parse(fs.readFileSync(new URL(process.argv[2] ? `./${process.argv[2]}` : "./contenido-verificado.json", import.meta.url)));
const now = new Date().toISOString();
const resourceOf = (k) => (k === "cultura" || k === "gastronomia" ? "lugares" : k);
const fresh = (it) => ({ status: "publicado", ...it, verified_at: C.revisado, id: randomUUID(), createdAt: now, updatedAt: now });
const log = [];

if (process.env.DATABASE_URL) {
  const sql = neon(process.env.DATABASE_URL);
  for (const [res, bySlug] of Object.entries(C.actualizar))
    for (const [slug, patch] of Object.entries(bySlug)) {
      const r = await sql.query(`update items set data = data || $3::jsonb, updated_at = now() where resource = $1 and slug = $2 returning slug`, [res, slug, JSON.stringify({ ...patch, verified_at: C.revisado })]);
      log.push(`${r.length ? "✓ actualizado" : "· no existe "} ${res}/${slug}`);
    }
  for (const [k, list] of Object.entries(C.nuevos))
    for (const it of list) {
      const res = resourceOf(k);
      const item = fresh(it);
      const r = await sql.query(
        `insert into items (resource, id, slug, status, data, created_at, updated_at) values ($1,$2,$3,$4,$5,$6,$6) on conflict do nothing returning slug`,
        [res, item.id, item.slug, item.status, JSON.stringify(item), now]
      );
      log.push(`${r.length ? "+ agregado  " : "· ya estaba "} ${res}/${it.slug}`);
    }
} else {
  const file = new URL("../data/db.json", import.meta.url);
  const db = JSON.parse(fs.readFileSync(file));
  for (const [res, bySlug] of Object.entries(C.actualizar))
    for (const [slug, patch] of Object.entries(bySlug)) {
      const it = db[res]?.find((x) => x.slug === slug);
      if (it) Object.assign(it, patch, { verified_at: C.revisado, updatedAt: now });
      log.push(`${it ? "✓ actualizado" : "· no existe "} ${res}/${slug}`);
    }
  for (const [k, list] of Object.entries(C.nuevos))
    for (const it of list) {
      const res = resourceOf(k);
      const exists = db[res].some((x) => x.slug === it.slug);
      if (!exists) db[res].unshift(fresh(it));
      log.push(`${exists ? "· ya estaba " : "+ agregado  "} ${res}/${it.slug}`);
    }
  fs.writeFileSync(file, JSON.stringify(db, null, 2));
}
console.log(log.join("\n"));
