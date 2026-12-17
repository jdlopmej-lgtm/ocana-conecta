import { filtrarIncidencias } from './filtro.js';

let incidenciasCargadas = [];

const WP_BASE_URL = 'http://localhost:8000/wp-json/wp/v2';
const WP_API_URL = `${WP_BASE_URL}/incidencias`;
const WP_MEDIA_URL = `${WP_BASE_URL}/media`;

// Cambia este valor por uno genérico antes de subir a GitHub
const WP_USER = 'Joe';
const WP_APP_PASSWORD = 'TU_CONTRASEÑA_DE_APLICACION';

function getAuthHeader() {
  return 'Basic ' + btoa(`${WP_USER}:${WP_APP_PASSWORD}`);
}

// Vista previa de la fotografía seleccionada
const inputFoto = document.getElementById('foto');
const previewContainer = document.getElementById('preview-container');
const previewImg = document.getElementById('preview-img');
const fileLabel = document.getElementById('file-label');
const btnRemoveFoto = document.getElementById('remove-foto');

inputFoto?.addEventListener('change', () => {
  const file = inputFoto.files[0];
  if (file) {
    previewImg.src = URL.createObjectURL(file);
    previewContainer.classList.remove('hidden');
    fileLabel.textContent = file.name;
  }
});

btnRemoveFoto?.addEventListener('click', () => {
  inputFoto.value = '';
  previewImg.src = '';
  previewContainer.classList.add('hidden');
  fileLabel.textContent = 'Haz clic para adjuntar una fotografía (JPG, PNG)';
});

// Subir fotografía a la Biblioteca de Medios de WordPress
async function subirImagen(archivo) {
  const formData = new FormData();
  formData.append('file', archivo);

  const response = await fetch(WP_MEDIA_URL, {
    method: 'POST',
    headers: {
      'Authorization': getAuthHeader()
    },
    body: formData
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'No se pudo subir la imagen');
  }

  const mediaData = await response.json();
  return mediaData.id;
}

// Cargar listado de incidencias desde WordPress
async function cargarIncidencias() {
  try {
    const respuesta = await fetch(`${WP_API_URL}?per_page=50&_embed`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }
    const datos = await respuesta.json();
    incidenciasCargadas = Array.isArray(datos) ? datos : [];
    aplicarFiltrosYRenderizar();
  } catch (error) {
    console.error('Error al cargar incidencias:', error);
  }
}

// Aplicar filtros seleccionados y pintar el resultado
function aplicarFiltrosYRenderizar() {
  const categoria = document.getElementById('filtro-categoria')?.value || 'Todas';
  const estado = document.getElementById('filtro-estado')?.value || 'Todos';
  const filtradas = filtrarIncidencias(incidenciasCargadas, { categoria, estado });

  renderizarIncidencias(filtradas, incidenciasCargadas.length > 0);
}

// Renderizar tarjetas visuales y aviso sin coincidencias
function renderizarIncidencias(incidencias, hayDatosPrevios = false) {
  const contenedor = document.getElementById('listado-incidencias');
  const contador = document.getElementById('contador-incidencias');

  if (contador) {
    contador.textContent = `${incidencias.length} ${incidencias.length === 1 ? 'reporte' : 'reportes'}`;
  }

  if (!contenedor) return;

  if (incidencias.length === 0) {
    const mensaje = hayDatosPrevios
      ? 'No hay incidencias que coincidan con el filtro seleccionado.'
      : 'Aún no hay incidencias registradas. ¡Sé el primero en colaborar!';
    contenedor.innerHTML = `<p class="empty-msg">${mensaje}</p>`;
    return;
  }

  contenedor.innerHTML = '';

  incidencias.forEach((inc) => {
    const categoria = inc.meta?.categoria || 'General';
    const ubicacion = inc.meta?.ubicacion || 'Ocaña';
    const estado = inc.meta?.estado || 'Pendiente';
    const claseEstado = estado.toLowerCase().replace(/\s+/g, '-');
    const fecha = inc.date
      ? new Date(inc.date).toLocaleDateString('es-ES', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        })
      : '';

    const imagenHtml = inc.imagen_url
      ? `<div class="card-image"><img src="${inc.imagen_url}" alt="${inc.title?.rendered || 'Incidencia'}" loading="lazy"></div>`
      : `<div class="card-image placeholder-img"><span>📍 Sin fotografía adjunta</span></div>`;

    const tarjeta = document.createElement('article');
    tarjeta.className = 'incidencia-card';
    tarjeta.innerHTML = `
      ${imagenHtml}
      <div class="card-body">
        <div class="card-tags">
          <span class="tag-categoria">${categoria}</span>
          <span class="badge-estado estado-${claseEstado}">${estado}</span>
        </div>
        <h3>${inc.title?.rendered || 'Sin título'}</h3>
        <p class="ubicacion-text">📍 ${ubicacion}</p>
        <div class="descripcion-text">${inc.content?.rendered || '<p>Sin descripción adicional.</p>'}</div>
        <div class="card-footer">
          <span>Publicado el ${fecha}</span>
        </div>
      </div>
    `;
    contenedor.appendChild(tarjeta);
  });
}

// Crear incidencia (con subida previa de imagen si existe)
async function crearIncidencia(evento) {
  evento.preventDefault();

  const btnSubmit = document.getElementById('btn-submit');
  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Publicando...';
  }

  try {
    let mediaId = null;
    const archivoFoto = inputFoto?.files?.[0];

    if (archivoFoto) {
      if (btnSubmit) btnSubmit.textContent = 'Subiendo fotografía...';
      mediaId = await subirImagen(archivoFoto);
    }

    if (btnSubmit) btnSubmit.textContent = 'Guardando reporte...';

    const nuevaIncidencia = {
      title: document.getElementById('titulo').value,
      content: document.getElementById('descripcion').value,
      status: 'publish',
      featured_media: mediaId || 0,
      meta: {
        categoria: document.getElementById('categoria').value,
        ubicacion: document.getElementById('ubicacion').value,
        estado: 'Pendiente'
      }
    };

    const response = await fetch(WP_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': getAuthHeader()
      },
      body: JSON.stringify(nuevaIncidencia)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Error al registrar la incidencia');
    }

    document.getElementById('form-incidencia')?.reset();
    btnRemoveFoto?.click();
    await cargarIncidencias();
  } catch (error) {
    console.error('Error al enviar:', error);
    alert('Error: ' + error.message);
  } finally {
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Publicar incidencia';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  cargarIncidencias();

  document.getElementById('filtro-categoria')?.addEventListener('change', aplicarFiltrosYRenderizar);
  document.getElementById('filtro-estado')?.addEventListener('change', aplicarFiltrosYRenderizar);

  const formulario = document.getElementById('form-incidencia');
  if (formulario) {
    formulario.addEventListener('submit', crearIncidencia);
  }
});
