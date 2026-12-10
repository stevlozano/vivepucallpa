"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useLang } from "./Providers";
import { catColor, PUCALLPA, type MapCat, type MapPoint } from "@/lib/mapData";
import { ease } from "./Reveal";

// Por defecto, teselas de OpenStreetMap (sin llave). Para mucho tráfico, usa un proveedor con llave
// (MapTiler, Stadia…) poniendo su URL en NEXT_PUBLIC_MAP_TILES y su crédito en NEXT_PUBLIC_MAP_ATTR.
const TILES = process.env.NEXT_PUBLIC_MAP_TILES || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTR = process.env.NEXT_PUBLIC_MAP_ATTR || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const pinIcon = (color: string, i: number, active: boolean, registered?: boolean) =>
  L.divIcon({
    className: "vp-pin-wrap",
    html: `<span class="vp-pin${active ? " is-active" : ""}${registered ? " is-reg" : ""}" style="--c:${color};--d:${i * 40}ms"><i></i></span>`,
    iconSize: [36, 46],
    iconAnchor: [18, 44],
  });

export default function CityMap({ points }: { points: MapPoint[] }) {
  const { t, lang } = useLang();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const me = useRef<L.Marker | null>(null);
  const [cat, setCat] = useState<MapCat | "all">("all");
  const [sel, setSel] = useState<string | null>(null);
  const [geoMsg, setGeoMsg] = useState("");
  const [wheel, setWheel] = useState(false);
  const markers = useRef(new Map<string, L.Marker>());

  const cats = useMemo(() => {
    const present = new Set(points.map((p) => p.cat));
    return (Object.keys(t.map.filters) as (MapCat | "all")[]).filter((k) => k === "all" || present.has(k as MapCat));
  }, [points, t]);
  const visible = useMemo(() => points.filter((p) => cat === "all" || p.cat === cat), [points, cat]);
  const selected = points.find((p) => p.id === sel) ?? null;

  const padding = () => {
    const wide = (el.current?.clientWidth ?? 0) > 900;
    return { paddingTopLeft: [wide ? 400 : 30, 40] as L.PointExpression, paddingBottomRight: [40, 40] as L.PointExpression };
  };

  // Crear el mapa una sola vez.
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: false, scrollWheelZoom: false, attributionControl: true }).setView(PUCALLPA, 13);
    L.tileLayer(TILES, { maxZoom: 19, attribution: ATTR }).addTo(m);
    m.attributionControl.setPrefix(false);
    m.on("click", () => { m.scrollWheelZoom.enable(); setWheel(true); });
    m.on("mouseout", () => { m.scrollWheelZoom.disable(); setWheel(false); });
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // Pines según el filtro.
  useEffect(() => {
    const m = map.current, g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    markers.current.clear();
    visible.forEach((p, i) => {
      const mk = L.marker([p.lat, p.lng], { icon: pinIcon(catColor[p.cat], i, false, p.registered), riseOnHover: true, keyboard: true, title: p.name, alt: p.name });
      mk.bindTooltip(p.name, { direction: "top", offset: [0, -40], className: "vp-tip" });
      mk.on("click", () => setSel(p.id));
      mk.addTo(g);
      markers.current.set(p.id, mk);
    });
    if (visible.length) {
      const b = L.latLngBounds(visible.map((p) => [p.lat, p.lng] as [number, number]));
      m.flyToBounds(b, { ...padding(), maxZoom: 15, duration: 1.1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, lang]);

  // Resaltar el pin elegido y volar hacia él.
  useEffect(() => {
    markers.current.forEach((mk, id) => {
      mk.getElement()?.querySelector(".vp-pin")?.classList.toggle("is-active", id === sel);
      mk.setZIndexOffset(id === sel ? 1000 : 0);
    });
    if (selected && map.current) map.current.flyTo([selected.lat, selected.lng], 15, { duration: 1.2 });
  }, [sel, selected]);

  const reset = () => {
    setSel(null);
    setCat("all");
    if (map.current && points.length) {
      map.current.flyToBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { ...padding(), duration: 1.1 });
    }
  };

  const locate = () => {
    setGeoMsg("");
    if (!navigator.geolocation) return setGeoMsg(t.map.noGeo);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const m = map.current;
        if (!m) return;
        me.current?.remove();
        me.current = L.marker([coords.latitude, coords.longitude], {
          icon: L.divIcon({ className: "vp-me-wrap", html: '<span class="vp-me"></span>', iconSize: [22, 22], iconAnchor: [11, 11] }),
        })
          .bindTooltip(t.map.you, { direction: "top", offset: [0, -12], className: "vp-tip" })
          .addTo(m);
        m.flyTo([coords.latitude, coords.longitude], 15, { duration: 1.2 });
      },
      () => setGeoMsg(t.map.noGeo),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const desc = (p: MapPoint) => (lang === "en" ? p.desc_en || p.desc_es : p.desc_es);
  const filterLabel = (k: MapCat | "all") => (t.map.filters as Record<string, string>)[k];

  return (
    <div className="cmap" {...(wheel ? { "data-lenis-prevent": "" } : {})}>
      <div ref={el} className="cmap__map" aria-label={t.map.title} />

      <aside className="cmap__panel">
        <div className="cmap__filters" role="group">
          {cats.map((k) => (
            <button key={k} onClick={() => { setSel(null); setCat(k); }} aria-pressed={cat === k} className="filter filter--sm">
              {cat === k && <motion.span layoutId="cmap-pill" className="filter__pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              {k !== "all" && <i style={{ background: catColor[k as MapCat] }} />}
              <span>{filterLabel(k)}</span>
            </button>
          ))}
        </div>
        <p className="cmap__count">
          <b>{visible.length}</b> {t.map.places}
        </p>
        <ul className="cmap__list" data-lenis-prevent>
          <AnimatePresence initial={false}>
            {visible.map((p) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }}>
                <button className={`cmap__item ${sel === p.id ? "is-sel" : ""}`} onClick={() => setSel(p.id)}>
                  <i style={{ background: catColor[p.cat] }} />
                  <span>
                    <b>{p.name}</b>
                    <small>{p.registered ? t.map.registered : filterLabel(p.cat)}</small>
                  </span>
                  <em aria-hidden>→</em>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </aside>

      <div className="cmap__tools">
        <button onClick={() => map.current?.zoomIn()} aria-label="Zoom +">+</button>
        <button onClick={() => map.current?.zoomOut()} aria-label="Zoom −">−</button>
        <button onClick={locate} aria-label={t.map.near} title={t.map.near}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>
        </button>
        <button onClick={reset} aria-label={t.map.reset} title={t.map.reset}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" /></svg>
        </button>
      </div>
      {geoMsg && <p className="cmap__geo">{geoMsg}</p>}

      <AnimatePresence mode="wait">
        {selected && (
          <motion.article
            key={selected.id}
            className="cmap__card"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.5, ease }}
          >
            {selected.img && (
              <div className="cmap__photo">
                <Image src={selected.img} alt="" fill sizes="320px" unoptimized={selected.img.startsWith("http")} style={{ objectFit: "cover" }} />
              </div>
            )}
            <div className="cmap__body">
              <span className="cmap__cat" style={{ color: catColor[selected.cat] }}>
                <i style={{ background: catColor[selected.cat] }} />
                {selected.registered ? t.map.registered : filterLabel(selected.cat)}
              </span>
              <h3>{selected.name}</h3>
              {desc(selected) && <p>{desc(selected)}</p>}
              <div className="cmap__actions">
                <a className="cmap__go" href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`} target="_blank" rel="noreferrer">
                  {t.map.directions} <span aria-hidden>↗</span>
                </a>
                {selected.href && <Link href={selected.href} className="cmap__more">{t.map.details}</Link>}
              </div>
            </div>
            <button className="cmap__close" onClick={() => setSel(null)} aria-label={t.map.close}>×</button>
          </motion.article>
        )}
      </AnimatePresence>
      <span className="cmap__hint">{t.map.hint}</span>
    </div>
  );
}
