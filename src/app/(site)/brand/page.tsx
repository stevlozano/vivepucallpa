import type { Metadata } from "next";
import BrandGuide from "@/components/BrandGuide";

export const metadata: Metadata = {
  title: "Brand board · Vive Pucallpa",
  description: "Tres propuestas de logotipo, sistema de color, tipografía, dirección fotográfica y voz de Vive Pucallpa.",
};

export default function MarcaPage() {
  return (
    <>
      <main>
        <BrandGuide />
      </main>
    </>
  );
}
