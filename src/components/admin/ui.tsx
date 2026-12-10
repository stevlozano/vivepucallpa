import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

/** Título de página: 22 px, apretado, con subtítulo tenue y acciones a la derecha. */
export function PageHeader({ title, description, action, back }: { title: string; description?: React.ReactNode; action?: React.ReactNode; back?: React.ReactNode }) {
  return (
    <div className="vpa-ph">
      <div>
        {back}
        <h2>{title}</h2>
        {description && <div className="vpa-ph__desc">{description}</div>}
      </div>
      {action && <div className="vpa-ph__act">{action}</div>}
    </div>
  );
}

/** Tarjeta suave: sin borde, redondeada y con sombra casi invisible. */
export const Card = ({ className = "", ...p }: React.ComponentProps<"div">) => <div className={`vpa-card ${className}`} {...p} />;

export function CardHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="vpa-ch">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export type Stat = { label: string; value: React.ReactNode; icon: LucideIcon; hint?: string; tone?: "alert" };

export function StatGrid({ items }: { items: Stat[] }) {
  return (
    <div className="vpa-stats">
      {items.map((m, i) => {
        const Icon = m.icon;
        return (
          <div key={m.label} className={`vpa-card vpa-stat ${m.tone === "alert" ? "is-alert" : ""}`} style={{ animationDelay: `${100 + i * 40}ms` }}>
            <Icon className="vpa-stat__ico" />
            <div>
              <p className="vpa-stat__label">{m.label}</p>
              <div className="vpa-stat__value">{m.value}</div>
              {m.hint && <p className="vpa-stat__hint">{m.hint}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** «Ver todo», «Editar»…: enlace con forma y animación de botón. */
export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="vbtn vbtn--glass vbtn--sm">
      {children} <ArrowRight />
    </Link>
  );
}

const STATUS: Record<string, string> = { publicado: "Publicado", pendiente: "Pendiente", oculto: "Oculto" };
export function StatusChip({ status }: { status: string }) {
  return <span className={`vchip-st is-${status}`}>{STATUS[status] ?? status}</span>;
}

export function ago(iso: string) {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "hace un momento";
  const m = Math.round(s / 60);
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ayer" : `hace ${d} días`;
}
