import type { Metadata } from "next";
import { PageHero, RegisterForm } from "@/components/Pages";
import Btn from "@/components/Btn";
import { Plans } from "@/components/Sections";

export const metadata: Metadata = { title: "Para empresas · Vive Pucallpa", description: "Registra tu negocio en Vive Pucallpa y conecta con nuevos clientes." };

export default function EmpresasPage() {
  return (
    <main>
      <PageHero page="empresas">
        <Btn href="#registro" variant="achiote" arrow>Registrar mi negocio</Btn>
      </PageHero>
      <Plans />
      <RegisterForm />
    </main>
  );
}
