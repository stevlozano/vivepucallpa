"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Bell, CalendarDays, ChartNoAxesColumn, ChevronLeft, Download, ExternalLink, LayoutGrid, LogOut, MapPin, Moon, Newspaper, Store, Sun, Users, type LucideIcon,
} from "lucide-react";
import { Symbol } from "../Logo";
import { logout } from "@/app/devpucallpa/actions";
import { InstallBanner, useInstall } from "../InstallApp";

type Item = { href: string; label: string; icon: LucideIcon; badge?: number };

const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;
const ROOT = "/devpucallpa";

/** Guarda una preferencia del panel en este navegador (menú abierto, tema oscuro). */
function useFlag(key: string, initial: boolean) {
  const [v, setV] = useState(initial);
  useEffect(() => {
    const s = localStorage.getItem(key);
    if (s !== null) setV(s === "1");
  }, [key]);
  const set = (n: boolean) => {
    setV(n);
    localStorage.setItem(key, n ? "1" : "0");
  };
  return [v, set] as const;
}

/** Consola de Vive Pucallpa: mismo esqueleto que la consola /dev de Jarry Style, con la paleta de la marca. */
export default function AdminShell({ children, pending, counts }: { children: React.ReactNode; pending: number; counts: { marcas: number; lugares: number; eventos: number; noticias: number; cuentas: number } }) {
  const path = usePathname();
  const [open, setOpen] = useFlag("vp-dev-side", true);
  const [dark, setDark] = useFlag("vp-dev-dark", false);
  const { canInstall, install } = useInstall();

  const sections: { title: string; items: Item[] }[] = [
    { title: "Plataforma", items: [{ href: ROOT, label: "Resumen general", icon: ChartNoAxesColumn, badge: pending }] },
    {
      title: "Contenido",
      items: [
        { href: `${ROOT}/marcas`, label: "Marcas", icon: Store, badge: counts.marcas },
        { href: `${ROOT}/lugares`, label: "Lugares y cultura", icon: MapPin, badge: counts.lugares },
        { href: `${ROOT}/eventos`, label: "Eventos", icon: CalendarDays, badge: counts.eventos },
        { href: `${ROOT}/noticias`, label: "Noticias", icon: Newspaper, badge: counts.noticias },
      ],
    },
    { title: "Comunidad", items: [{ href: `${ROOT}/cuentas`, label: "Cuentas", icon: Users, badge: counts.cuentas }] },
  ];
  const all = sections.flatMap((s) => s.items);
  const active = all
    .filter((i) => (i.href === ROOT ? path === ROOT : path === i.href || path.startsWith(i.href + "/")))
    .sort((a, b) => b.href.length - a.href.length)[0];

  return (
    <div className={`vpa ${dark ? "is-dark" : ""}`} data-lenis-prevent>
      {/* ── Menú lateral ── */}
      <aside className={`vpa__side ${open ? "" : "is-closed"}`}>
        <div className="vpa__brand">
          <Link href={ROOT} className="vpa__mark" aria-label="Resumen">
            <Symbol size={22} tone="light" />
          </Link>
          {open && (
            <span className="vpa__brandtxt">
              <b>Vive Pucallpa</b>
              <small>Consola · devpucallpa</small>
            </span>
          )}
        </div>

        <nav className="vpa__nav scroll-hidden">
          {sections.map((s) => (
            <div key={s.title} className="vpa__group">
              {open && <h3>{s.title}</h3>}
              {s.items.map((i) => (
                <NavLink key={i.href} item={i} active={i === active} open={open} pulse={i.href === ROOT} />
              ))}
            </div>
          ))}
        </nav>

        <div className="vpa__tools">
          <div className="vpa__group">
            {open && <h3>Herramientas</h3>}
            <ToolButton open={open} label={dark ? "Tema claro" : "Tema oscuro"} onClick={() => setDark(!dark)}>
              <span className="vpa__theme">
                <Sun className={dark ? "is-off" : ""} />
                <Moon className={dark ? "" : "is-off"} />
              </span>
            </ToolButton>
            {canInstall && (
              <ToolButton open={open} label="Instalar app Dev" onClick={install}>
                <Download />
              </ToolButton>
            )}
            <ToolButton open={open} label="Ver sitio" href="/">
              <ExternalLink />
            </ToolButton>
            <ToolButton open={open} label="Colapsar" onClick={() => setOpen(!open)} muted>
              <ChevronLeft style={{ transform: open ? "none" : "rotate(180deg)", transition: "transform .2s" }} />
            </ToolButton>
          </div>
          <div className="vpa__group">
            {open && <h3>Cuenta</h3>}
            <form action={logout}>
              <ToolButton open={open} label="Salir" type="submit">
                <LogOut />
              </ToolButton>
            </form>
          </div>
        </div>
      </aside>

      {/* ── Contenido ── */}
      <div className="vpa__body">
        <header className="vpa__top">
          <h1>
            <span className="vpa__mobile-only">Vive Pucallpa · </span>
            {active?.label ?? "Editar"}
          </h1>
          <div className="vpa__topr">
            <Link href={ROOT} aria-label={`Solicitudes, ${pending} pendientes`} className="vpa__bell vpa-glass">
              <Bell />
              {pending > 0 && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={SPRING}>
                  {pending}
                </motion.span>
              )}
            </Link>
            <span className="vpa__user vpa-glass">
              <i>VP</i>
              <span>Administrador</span>
              <small>Dev</small>
            </span>
          </div>
        </header>

        <main className="vpa__main scroll-hidden">
          <div className="vpa__inner">{children}</div>
        </main>

        <InstallBanner
          storageKey="vp-dev-install-later"
          icon="/icons/dev-192.png"
          tone="dark"
          text={{
            title: "Instala VP Dev",
            text: "El panel como app aparte: ábrelo directo desde tu escritorio o celular.",
            cta: "Instalar",
            later: "Ahora no",
            iosText: "Toca Compartir y luego «Añadir a pantalla de inicio».",
            iosOk: "Entendido",
          }}
        />
        <MobileNav items={all} activeHref={active?.href} dark={dark} onToggleTheme={() => setDark(!dark)} />
      </div>
    </div>
  );
}

function NavLink({ item, active, open, pulse }: { item: Item; active: boolean; open: boolean; pulse?: boolean }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} title={open ? undefined : item.label} className={`vpa__link ${active ? "is-active" : ""}`}>
      {active && <motion.span layoutId="vpa-pill" className="vpa__pill" transition={SPRING} />}
      <motion.span className="vpa__ico" whileTap={{ scale: 0.9 }} animate={{ scale: active ? 1.06 : 1, opacity: active ? 1 : 0.75 }} transition={{ duration: 0.25 }}>
        <Icon strokeWidth={active ? 2.3 : 2} />
      </motion.span>
      {open && <span className="vpa__label">{item.label}</span>}
      {open && !!item.badge && (
        <span className={`vpa__count ${pulse ? "is-alert" : ""}`}>
          {item.badge}
        </span>
      )}
    </Link>
  );
}

function ToolButton({ open, label, onClick, href, children, muted, type = "button" }: { open: boolean; label: string; onClick?: () => void; href?: string; children: React.ReactNode; muted?: boolean; type?: "button" | "submit" }) {
  const cls = `vpa__link vpa__tool ${muted ? "is-muted" : ""}`;
  const inner = (
    <>
      <span className="vpa__ico">{children}</span>
      {open && <span className="vpa__label">{label}</span>}
    </>
  );
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" title={open ? undefined : label} className={cls}>{inner}</a>
  ) : (
    <button type={type} onClick={onClick} title={open ? undefined : label} className={cls}>{inner}</button>
  );
}

/** Barra del celular: íconos sueltos (el activo es una gota verde que se desliza) y «Opciones», que se transforma en tarjeta. */
function MobileNav({ items, activeHref, dark, onToggleTheme }: { items: Item[]; activeHref?: string; dark: boolean; onToggleTheme: () => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(48);
  const morph = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (open && menu.current) setHeight(Math.min(menu.current.scrollHeight + (foot.current?.offsetHeight ?? 0), Math.round(window.innerHeight * 0.72)));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => morph.current && !morph.current.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div className="vpa-mnav">
      <div className="vpa-mnav__fade" />
      <motion.nav aria-label="Navegación" className="vpa-mnav__bar" initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.6, delay: 0.1 }}>
        <div className={`vpa-mnav__icons ${open ? "is-hidden" : ""}`} aria-hidden={open || undefined}>
          {items.map((i) => {
            const Icon = i.icon;
            const on = i.href === activeHref;
            return (
              <motion.button key={i.href} type="button" onClick={() => router.push(i.href)} aria-label={i.label} aria-current={on ? "page" : undefined}
                whileTap={{ scale: 0.9 }} animate={{ width: on ? 60 : 44 }} transition={SPRING} className={`vpa-mnav__btn ${on ? "is-on" : ""}`}>
                {on && <motion.span layoutId="vpa-mpill" className="vpa-mnav__pill vpa-gloss" transition={SPRING} />}
                <motion.span className="vpa-mnav__ico" animate={{ scale: on ? 1.08 : 1, opacity: on ? 1 : 0.7 }} transition={{ duration: 0.2 }}>
                  <Icon strokeWidth={on ? 2.4 : 2} />
                </motion.span>
              </motion.button>
            );
          })}
        </div>

        <div ref={morph} className="t-morph" data-open={open ? "true" : "false"} style={open ? { height } : undefined}>
          <div className="t-morph-menu" role="menu">
            <div className="t-morph-scroll scroll-hidden">
              <div ref={menu} className="t-morph-list" style={{ width: "min(288px, calc(100vw - 32px))" }}>
                <p className="t-morph-title">Opciones</p>
                {items.map((i) => {
                  const Icon = i.icon;
                  const on = i.href === activeHref;
                  return (
                    <button key={i.href} type="button" onClick={() => { setOpen(false); router.push(i.href); }} aria-current={on ? "page" : undefined} className={`t-morph-row ${on ? "is-on" : ""}`}>
                      <Icon /> <span>{i.label}</span>
                      {!!i.badge && <b>{i.badge}</b>}
                    </button>
                  );
                })}
                <a className="t-morph-row" href="/" target="_blank" rel="noreferrer"><ExternalLink /> <span>Ver sitio</span></a>
              </div>
            </div>
            <div ref={foot} className="t-morph-foot">
              <div className="t-morph-theme" role="group" aria-label="Tema">
                {([[false, "Claro", Sun], [true, "Oscuro", Moon]] as const).map(([d, l, Icon]) => (
                  <button key={l} type="button" onClick={() => dark !== d && onToggleTheme()} aria-pressed={dark === d}>
                    <Icon />{l}
                  </button>
                ))}
              </div>
              <form action={logout}>
                <button type="submit" className="t-morph-out vpa-gloss"><LogOut />Salir</button>
              </form>
            </div>
          </div>
          <button type="button" className="t-morph-plus" aria-expanded={open} aria-label="Opciones" onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}>
            <LayoutGrid />
          </button>
        </div>
      </motion.nav>
    </div>
  );
}
