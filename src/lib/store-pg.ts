// Almacén en Postgres (Neon). Cada marca, lugar, evento o noticia es una fila de «items»;
// cada visitante, una fila de «accounts». Los campos variables van en JSONB, así que agregar
// campos nuevos en el panel no requiere migraciones.
// Sin imports de valores a propósito: se puede probar aislado con cualquier cliente Postgres.
import type { Item, ResourceKey } from "./schema";
import type { Account } from "./db";

export type Query = (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;
type Seed = Record<ResourceKey, Item[]> & { cuentas: Account[] };

export function pgStore(q: Query, initialData: () => Promise<Seed>, slugify: (s: string) => string, uuid: () => string) {
  let ready: Promise<void> | null = null;

  /** Crea las tablas la primera vez y, si están vacías, carga los datos que ya existían (R2, archivo o iniciales). */
  const init = () =>
    (ready ??= (async () => {
      await q(`create table if not exists items (
        resource text not null,
        id text primary key,
        slug text not null,
        status text not null default 'pendiente',
        data jsonb not null,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`);
      await q(`create unique index if not exists items_resource_slug on items (resource, slug)`);
      await q(`create index if not exists items_resource_status on items (resource, status)`);
      await q(`create table if not exists accounts (
        id text primary key,
        email text not null unique,
        status text not null default 'activa',
        data jsonb not null,
        created_at timestamptz not null default now()
      )`);
      const [{ n }] = await q(`select count(*)::int as n from items`);
      if (Number(n) > 0) return;
      const db = await initialData();
      for (const key of ["marcas", "lugares", "eventos", "noticias"] as const) {
        for (const it of db[key] ?? []) await insertItem(key, it);
      }
      for (const a of db.cuentas ?? []) await insertAccount(a);
    })().catch((e) => {
      ready = null; // si falla (p. ej. sin conexión), se reintenta en la próxima petición
      throw e;
    }));

  const insertItem = (key: ResourceKey, it: Item) =>
    q(
      `insert into items (resource, id, slug, status, data, created_at, updated_at) values ($1,$2,$3,$4,$5,$6,$7) on conflict do nothing`,
      [key, it.id, it.slug, it.status, JSON.stringify(it), it.createdAt, it.updatedAt]
    );
  const insertAccount = (a: Account) =>
    q(`insert into accounts (id, email, status, data, created_at) values ($1,$2,$3,$4,$5) on conflict do nothing`, [a.id, a.email, a.status, JSON.stringify(a), a.createdAt]);

  const rowsToItems = (rows: Record<string, unknown>[]) => rows.map((r) => r.data as Item);
  const now = () => new Date().toISOString();

  return {
    async list(key: ResourceKey, opts: { all?: boolean; where?: Record<string, string> } = {}) {
      await init();
      const rows = await q(
        `select data from items where resource = $1 ${opts.all ? "" : "and status = 'publicado'"} ${opts.where ? "and data @> $2::jsonb" : ""} order by created_at desc`,
        opts.where ? [key, JSON.stringify(opts.where)] : [key]
      );
      return rowsToItems(rows);
    },

    async get(key: ResourceKey, idOrSlug: string, opts: { all?: boolean } = {}) {
      await init();
      const rows = await q(`select data from items where resource = $1 and (id = $2 or slug = $2) limit 1`, [key, idOrSlug]);
      const it = rowsToItems(rows)[0];
      if (!it || (!opts.all && it.status !== "publicado")) return null;
      return it;
    },

    async save(key: ResourceKey, data: Record<string, string | boolean>, id?: string) {
      await init();
      const current = id ? (await q(`select data from items where id = $1`, [id]))[0]?.data as Item | undefined : undefined;
      if (id && !current) throw new Error("No existe");
      const title = data.name || data.title_es;
      let slug = current?.slug ?? "";
      if (title || !current) {
        const base = slugify(String(title || "item")) || "item";
        const taken = new Set(
          (await q(`select slug from items where resource = $1 and slug like $2 and id <> $3`, [key, `${base}%`, id ?? ""])).map((r) => String(r.slug))
        );
        slug = base;
        for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      }
      const t = now();
      if (current) {
        const item = { ...current, ...data, slug, updatedAt: t } as Item;
        await q(`update items set slug = $2, status = $3, data = $4, updated_at = $5 where id = $1`, [id, slug, item.status, JSON.stringify(item), t]);
        return item;
      }
      const item = { status: "pendiente", ...data, id: uuid(), slug, createdAt: t, updatedAt: t } as Item;
      await insertItem(key, item);
      return item;
    },

    async remove(_key: ResourceKey, id: string) {
      await init();
      await q(`delete from items where id = $1`, [id]);
    },

    async counts() {
      await init();
      const rows = await q(`select resource, status, count(*)::int as n from items group by resource, status`);
      const by = (k: ResourceKey) => {
        const r = rows.filter((x) => x.resource === k);
        const of = (s: string) => Number(r.find((x) => x.status === s)?.n ?? 0);
        return { total: r.reduce((a, x) => a + Number(x.n), 0), publicado: of("publicado"), pendiente: of("pendiente") };
      };
      const [acc] = await q(`select count(*)::int as total, count(*) filter (where status = 'bloqueada')::int as bloqueadas from accounts`);
      return {
        marcas: by("marcas"),
        lugares: by("lugares"),
        eventos: by("eventos"),
        noticias: by("noticias"),
        cuentas: { total: Number(acc.total), bloqueadas: Number(acc.bloqueadas) },
      };
    },

    /* ---------- Cuentas ---------- */
    async listAccounts() {
      await init();
      return (await q(`select data from accounts order by created_at desc`)).map((r) => r.data as Account);
    },
    async findAccount(by: { id?: string; email?: string }) {
      await init();
      const rows = by.id
        ? await q(`select data from accounts where id = $1`, [by.id])
        : await q(`select data from accounts where email = $1`, [String(by.email ?? "").trim().toLowerCase()]);
      return (rows[0]?.data as Account | undefined) ?? null;
    },
    async findAccountByPasskey(credId: string) {
      await init();
      const rows = await q(`select data from accounts where data->'passkeys' @> $1::jsonb limit 1`, [JSON.stringify([{ id: credId }])]);
      return (rows[0]?.data as Account | undefined) ?? null;
    },
    async createAccount(data: Omit<Account, "id" | "createdAt" | "status" | "saved">) {
      await init();
      const acc: Account = { ...data, email: data.email.trim().toLowerCase(), id: uuid(), status: "activa", saved: [], createdAt: now() };
      const rows = await q(
        `insert into accounts (id, email, status, data, created_at) values ($1,$2,$3,$4,$5) on conflict (email) do nothing returning id`,
        [acc.id, acc.email, acc.status, JSON.stringify(acc), acc.createdAt]
      );
      return rows.length ? acc : null;
    },
    async updateAccount(id: string, patch: Partial<Account>) {
      await init();
      const cur = (await q(`select data from accounts where id = $1`, [id]))[0]?.data as Account | undefined;
      if (!cur) return null;
      const acc = { ...cur, ...patch, id, email: String(patch.email ?? cur.email).trim().toLowerCase() };
      await q(`update accounts set email = $2, status = $3, data = $4 where id = $1`, [id, acc.email, acc.status, JSON.stringify(acc)]);
      return acc;
    },
    async removeAccount(id: string) {
      await init();
      await q(`delete from accounts where id = $1`, [id]);
    },
  };
}
