import test from 'node:test';
import assert from 'node:assert/strict';
import { filtrarIncidencias } from '../filtro.js';

const muestras = [
  { id: 1, title: { rendered: 'Farola apagada' }, meta: { categoria: 'Alumbrado público', estado: 'Pendiente' } },
  { id: 2, title: { rendered: 'Bache en calzada' }, meta: { categoria: 'Tráfico y señalización', estado: 'En proceso' } },
  { id: 3, title: { rendered: 'Poda en plaza' }, meta: { categoria: 'Parques y jardines', estado: 'Pendiente' } }
];

test('filtra por categoría y devuelve coincidencias', () => {
  const resultado = filtrarIncidencias(muestras, { categoria: 'Alumbrado público', estado: 'Todos' });
  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].id, 1);
});

test('devuelve array vacío cuando no hay coincidencias', () => {
  const resultado = filtrarIncidencias(muestras, { categoria: 'Parques y jardines', estado: 'Resuelta' });
  assert.deepEqual(resultado, []);
});

test('devuelve todas las incidencias con filtros por defecto', () => {
  const resultado = filtrarIncidencias(muestras, { categoria: 'Todas', estado: 'Todos' });
  assert.equal(resultado.length, 3);
});
