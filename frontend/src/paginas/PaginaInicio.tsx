/** Landing pública del gimnasio: presentación, planes y acceso al sistema. */
import { BarraSuperior } from '../componentes/BarraSuperior.tsx';
import { TarjetaPlan } from '../componentes/TarjetaPlan.tsx';
import { RUTAS, navegar } from '../servicios/navegacion.ts';
import { usePlanes } from '../servicios/usePlanes.ts';

/** Primera pantalla que ve cualquier visitante, sin iniciar sesión. */
export function PaginaInicio() {
  const planes = usePlanes();
  return (
    <>
      <BarraSuperior alIrAlInicio={() => navegar(RUTAS.inicio)}>
        <button className="boton-primario" onClick={() => navegar(RUTAS.login)}>
          Ingresar
        </button>
      </BarraSuperior>
      <main className="pagina-inicio">
        <Portada />
        <section id="planes" className="planes" aria-labelledby="titulo-planes">
          <h2 id="titulo-planes">Planes de membresía</h2>
          <ul className="lista-planes">
            {planes.map((plan) => (
              <TarjetaPlan key={plan.plan} plan={plan} />
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}

/** Portada con el nombre del gimnasio, su lema y la foto de entrenamiento. */
function Portada() {
  return (
    <section className="portada">
      <div className="portada-texto">
        <p className="portada-etiqueta">Tingo María · Perú</p>
        <h1 className="portada-titulo">FitSelva Gym</h1>
        <p className="portada-lema">Haz tu cuerpo más fuerte</p>
        <p>
          Entrenamiento funcional, pesas y planes para cada meta. El personal del gimnasio ingresa
          aquí para registrar socios, renovar membresías y ver quién debe renovar.
        </p>
        <a className="boton-primario" href="#planes">
          Ver planes
        </a>
      </div>
      <img
        className="portada-imagen"
        src="/imagenes/entrenamiento-funcional.jpg"
        alt="Tres personas entrenan con balones medicinales en un gimnasio"
      />
    </section>
  );
}
