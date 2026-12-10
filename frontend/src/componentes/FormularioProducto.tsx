/** Formulario para registrar o editar un producto. */
import { type FormEvent, useState } from 'react';

import { CATEGORIAS, type Categoria, type Producto } from '../tipos/producto.ts';
import { Campo } from './Campo.tsx';

const PRODUCTO_VACIO: Producto = {
  codigo: '',
  nombre: '',
  categoria: 'semillas',
  precioUnitario: 0,
  stock: 0,
};

interface PropiedadesFormulario {
  productoInicial?: Producto;
  alGuardar: (producto: Producto) => void;
  alCancelar: () => void;
}

/** Captura los datos del producto; las reglas del negocio las valida el backend. */
export function FormularioProducto({
  productoInicial,
  alGuardar,
  alCancelar,
}: PropiedadesFormulario) {
  const esNuevo = productoInicial === undefined;
  const [producto, setProducto] = useState<Producto>(productoInicial ?? PRODUCTO_VACIO);
  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    alGuardar(producto);
  };

  return (
    <form onSubmit={enviar}>
      <h2>{esNuevo ? 'Registrar' : 'Editar'} producto</h2>
      <CamposDeProducto producto={producto} esNuevo={esNuevo} alCambiar={setProducto} />
      <button type="submit">Guardar</button>
      <button type="button" onClick={alCancelar}>
        Cancelar
      </button>
    </form>
  );
}

interface PropiedadesCampos {
  producto: Producto;
  esNuevo: boolean;
  alCambiar: (producto: Producto) => void;
}

/** Los cinco campos del producto; el código solo se edita al registrar. */
function CamposDeProducto({ producto, esNuevo, alCambiar }: PropiedadesCampos) {
  const cambiar = (campo: keyof Producto, valor: string | number) =>
    alCambiar({ ...producto, [campo]: valor });
  return (
    <>
      <Campo
        etiqueta="Código"
        value={producto.codigo}
        disabled={!esNuevo}
        onChange={(e) => cambiar('codigo', e.target.value)}
      />
      <Campo
        etiqueta="Nombre"
        value={producto.nombre}
        onChange={(e) => cambiar('nombre', e.target.value)}
      />
      <SelectorCategoria
        valor={producto.categoria}
        alCambiar={(categoria) => cambiar('categoria', categoria)}
      />
      <Campo
        etiqueta="Precio unitario (S/)"
        type="number"
        step="0.01"
        value={producto.precioUnitario}
        onChange={(e) => cambiar('precioUnitario', e.target.valueAsNumber)}
      />
      <Campo
        etiqueta="Stock"
        type="number"
        value={producto.stock}
        onChange={(e) => cambiar('stock', e.target.valueAsNumber)}
      />
    </>
  );
}

interface PropiedadesSelector {
  valor: Categoria;
  alCambiar: (categoria: Categoria) => void;
}

/** Lista desplegable con las categorías válidas. */
function SelectorCategoria({ valor, alCambiar }: PropiedadesSelector) {
  return (
    <label>
      Categoría
      <select value={valor} onChange={(e) => alCambiar(e.target.value as Categoria)}>
        {CATEGORIAS.map((categoria) => (
          <option key={categoria}>{categoria}</option>
        ))}
      </select>
    </label>
  );
}
