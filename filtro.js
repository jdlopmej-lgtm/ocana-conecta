function coincideConFiltro(incidencia, categoriaSeleccionada, estadoSeleccionado) {
  const categoria = (incidencia?.meta?.categoria || 'General').trim();
  const estado = (incidencia?.meta?.estado || 'Pendiente').trim();

  const coincideCategoria =
    categoriaSeleccionada === 'Todas' || categoria === categoriaSeleccionada;
  const coincideEstado =
    estadoSeleccionado === 'Todos' || estado === estadoSeleccionado;

  return coincideCategoria && coincideEstado;
}

export function filtrarIncidencias(incidencias, filtros = {}) {
  if (!Array.isArray(incidencias)) {
    return [];
  }

  const categoriaSeleccionada = (filtros.categoria || 'Todas').trim();
  const estadoSeleccionado = (filtros.estado || 'Todos').trim();

  return incidencias.filter((incidencia) =>
    coincideConFiltro(incidencia, categoriaSeleccionada, estadoSeleccionado)
  );
}
