import "./kp.css";
import { SiteFooter } from "./_components/SiteFooter";
import { SiteHeader } from "./_components/SiteHeader";
import { getPromociones } from "./_content/promociones";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const promos = await getPromociones();
  return (
    <>
      <a href="#contenido" className="skip">
        Saltar al contenido
      </a>
      <SiteHeader hayPromos={promos.length > 0} />
      <main id="contenido">{children}</main>
      <SiteFooter />
    </>
  );
}
