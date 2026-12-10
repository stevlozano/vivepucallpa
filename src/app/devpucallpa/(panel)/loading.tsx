/** Esqueleto instantáneo mientras llega la página. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Cargando" className="vpa-skel">
      <div className="vpa-skel__bar" style={{ width: 200, height: 24 }} />
      <div className="vpa-skel__bar" style={{ width: 300, height: 12 }} />
      <div className="vpa-stats">{Array.from({ length: 4 }, (_, i) => <div key={i} className="vpa-card vpa-skel__card" style={{ height: 112 }} />)}</div>
      <div className="vpa-card vpa-skel__card" style={{ height: 260 }} />
    </div>
  );
}
