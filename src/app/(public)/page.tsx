import type { Metadata } from "next";
import { Alianzas } from "./_components/alianzas/Alianzas";
import { ComoPedir } from "./_components/ComoPedir";
import { Hero } from "./_components/Hero";
import { Promociones } from "./_components/Promociones";
import { PruebaGratis } from "./_components/PruebaGratis";
import { getAliados } from "./_content/aliados";
import { getPromociones } from "./_content/promociones";
import { sitio } from "./_content/textos";
import { mostrarPruebaGratis } from "./_content/visibles";

export const metadata: Metadata = {
  title: sitio.titulo,
  description: sitio.descripcion,
};

// La página se regenera como mucho cada minuto: así una promo vencida también
// sale del HTML (en el navegador desaparece al instante).
export const revalidate = 60;

export default async function Home() {
  const [promos, aliados] = await Promise.all([getPromociones(), getAliados()]);
  return (
    <>
      <Hero />
      <ComoPedir />
      <Promociones promos={promos} />
      {mostrarPruebaGratis && <PruebaGratis />}
      <Alianzas aliados={aliados} />
    </>
  );
}
