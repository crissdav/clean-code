/** Pantalla de inicio de sesión del personal del gimnasio. */
import { type FormEvent, useState } from 'react';

import { BarraSuperior } from '../componentes/BarraSuperior.tsx';
import { Campo } from '../componentes/Campo.tsx';
import { iniciarSesion } from '../servicios/apiAutenticacion.ts';
import { RUTAS, navegar } from '../servicios/navegacion.ts';

/** Pide usuario y contraseña; si son correctos, lleva a la pantalla de socios. */
export function PaginaLogin() {
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string>();

  const ingresar = async (evento: FormEvent) => {
    evento.preventDefault();
    try {
      await iniciarSesion(usuario, contrasena);
      navegar(RUTAS.socios);
    } catch (causa) {
      setError((causa as Error).message);
    }
  };

  return (
    <>
      <BarraSuperior alIrAlInicio={() => navegar(RUTAS.inicio)} />
      <main className="pagina-login">
        <form className="tarjeta-login" onSubmit={ingresar}>
          <h1>Iniciar sesión</h1>
          <p className="texto-suave">Acceso para el personal de FitSelva Gym.</p>
          {error && <p className="error">{error}</p>}
          <CamposDeAcceso
            usuario={usuario}
            contrasena={contrasena}
            alCambiarUsuario={setUsuario}
            alCambiarContrasena={setContrasena}
          />
          <button type="submit" className="boton-primario">
            Ingresar
          </button>
        </form>
      </main>
    </>
  );
}

interface PropiedadesCamposDeAcceso {
  usuario: string;
  contrasena: string;
  alCambiarUsuario: (usuario: string) => void;
  alCambiarContrasena: (contrasena: string) => void;
}

/** Campos de usuario y contraseña; autoComplete deja que el navegador los recuerde. */
function CamposDeAcceso(propiedades: PropiedadesCamposDeAcceso) {
  return (
    <>
      <Campo
        etiqueta="Usuario"
        autoComplete="username"
        value={propiedades.usuario}
        onChange={(e) => propiedades.alCambiarUsuario(e.target.value)}
      />
      <Campo
        etiqueta="Contraseña"
        type="password"
        autoComplete="current-password"
        value={propiedades.contrasena}
        onChange={(e) => propiedades.alCambiarContrasena(e.target.value)}
      />
    </>
  );
}
