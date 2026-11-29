import type { Metadata } from "next";
import { ComoPedir } from "./_components/ComoPedir";
import { FranjaConfianza } from "./_components/FranjaConfianza";
import { Hero } from "./_components/Hero";
import { Partner } from "./_components/Partner";
import { Promociones } from "./_components/Promociones";
import { PruebaGratis } from "./_components/PruebaGratis";
import { sitio } from "./_content/textos";

export const metadata: Metadata = {
  title: sitio.titulo,
  description: sitio.descripcion,
};

export default function Home() {
  return (
    <>
      <Hero />
      <FranjaConfianza />
      <ComoPedir />
      <Promociones />
      <PruebaGratis />
      <Partner />
    </>
  );
}
