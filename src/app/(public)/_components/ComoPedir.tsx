import { fotos } from "../_content/fotos";
import { comoPedir, datosPedido } from "../_content/textos";
import { Foto } from "./Foto";
import { FormularioPedido } from "./pedido/FormularioPedido";

/**
 * Cómo pedir: cuatro estaciones sobre un canal y el formulario. En teléfono los
 * pasos van antes; lado a lado, a la izquierda. Al bajar, el agua recorre cada
 * tramo y llena la estación (CSS con línea de tiempo de scroll).
 */
export function ComoPedir() {
  return (
    <section id="pedir" className="section section--nube bloque como-seccion" aria-labelledby="como-pedir-titulo">
      <div className="container bloque__marco">
        <div className="como">
          <h2 id="como-pedir-titulo" className="section__title como__titulo reveal">
            {comoPedir.titulo}
          </h2>

          <div className="como__pasos">
            <ol className="canal">
              {comoPedir.pasos.map((paso, n) => (
                <li key={paso.titulo} className="canal__paso">
                  <span className="canal__marca" aria-hidden="true">
                    <span className="canal__numero">{n + 1}</span>
                  </span>
                  <h3 className="canal__titulo">{paso.titulo}</h3>
                  {paso.texto && <p className="canal__texto">{paso.texto}</p>}
                  {paso.nota && <p className="canal__nota">{paso.nota}</p>}
                </li>
              ))}
            </ol>
            <Foto espacio="entrega" foto={fotos.entrega} className="como__foto" />
          </div>

          <FormularioPedido {...datosPedido} />
        </div>
      </div>
    </section>
  );
}
