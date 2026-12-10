/** Cambio de pantalla: los bloques suben en cascada solo con CSS (.vpa-page). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="vpa-page">{children}</div>;
}
