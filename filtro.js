export function filtrarIncidencias(incidencias, filtros = {}) {
  const categoriaSeleccionada = filtros.categoria || 'Todas';
  const estadoSeleccionado = filtros.estado || 'Todos';

  if (!Array.isArray(incidencias)) {
    return [];
  }

  return incidencias.filter((incidencia) => {
    const categoria = incidencia?.meta?.categoria || 'General';
    const estado = incidencia?.meta?.estado || 'Pendiente';

    const coincideCategoria =
      categoriaSeleccionada === 'Todas' || categoria === categoriaSeleccionada;
    const coincideEstado =
      estadoSeleccionado === 'Todos' || estado === estadoSeleccionado;

    return coincideCategoria && coincideEstado;
  });
}
