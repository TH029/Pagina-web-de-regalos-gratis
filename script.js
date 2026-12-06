/* Lógica del cuaderno personal y biblioteca de regalos — Ilianis Thais */
/* esto lo dejé así porque me funciona limpio y sin líos */

const CLAVE_TEMA = 'ilianis_tema_cuaderno';

function normalizarTexto(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function escaparHtml(texto) {
  return String(texto || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function filtrarRegalos(regalos, tipoSeleccionado, textoBusqueda) {
  const lista = Array.isArray(regalos) ? regalos : [];
  const tipoNorm = normalizarTexto(tipoSeleccionado);
  const query = normalizarTexto(textoBusqueda);

  return lista.filter((regalo) => {
    if (tipoNorm && tipoNorm !== 'todos') {
      if (normalizarTexto(regalo.tipo) !== tipoNorm) return false;
    }

    if (!query) return true;

    const enNombre = normalizarTexto(regalo.nombre).includes(query);
    const enDesc = normalizarTexto(regalo.descripcion).includes(query);
    const enTipo = normalizarTexto(regalo.tipo).includes(query);
    const enFormato = normalizarTexto(regalo.formato).includes(query);
    return enNombre || enDesc || enTipo || enFormato;
  });
}

function elegirSorpresa(regalos, idAnterior) {
  const lista = Array.isArray(regalos) ? regalos : [];
  if (lista.length === 0) return null;
  if (lista.length === 1) return lista[0];

  const candidatos = idAnterior
    ? lista.filter((r) => r.id !== idAnterior)
    : lista;
  const pool = candidatos.length > 0 ? candidatos : lista;
  return pool[Math.floor(Math.random() * pool.length)];
}

/* =========================================================
   INICIALIZACIÓN EN NAVEGADOR
   ========================================================= */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    iniciarTema();
    iniciarNavegacionActiva();
    iniciarBiblioteca();
  });
}

function iniciarTema() {
  const btnTema = document.getElementById('btn-tema');
  const iconoLuna = document.getElementById('icono-luna');
  const iconoSol = document.getElementById('icono-sol');
  if (!btnTema) return;

  let guardado = null;
  try {
    guardado = localStorage.getItem(CLAVE_TEMA);
  } catch {
    guardado = null;
  }

  const aplicar = (tema) => {
    const esOscuro = tema === 'dark';
    document.documentElement.setAttribute('data-theme', esOscuro ? 'dark' : 'light');
    btnTema.setAttribute('aria-pressed', esOscuro ? 'true' : 'false');
    btnTema.setAttribute(
      'aria-label',
      esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
    );
    if (iconoLuna) iconoLuna.hidden = esOscuro;
    if (iconoSol) iconoSol.hidden = !esOscuro;
  };

  aplicar(guardado === 'dark' ? 'dark' : 'light');

  btnTema.addEventListener('click', () => {
    const actual = document.documentElement.getAttribute('data-theme');
    const siguiente = actual === 'dark' ? 'light' : 'dark';
    aplicar(siguiente);
    try {
      localStorage.setItem(CLAVE_TEMA, siguiente);
    } catch {
      /* sin almacenamiento local disponible */
    }
  });
}

function iniciarNavegacionActiva() {
  const links = Array.from(document.querySelectorAll('.nav-link'));
  const secciones = ['inicio', 'sobre-mi', 'regalos']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (secciones.length === 0) return;

  const actualizar = () => {
    let activaId = 'inicio';
    if (window.scrollY > 80) {
      const marcaY = window.scrollY + 140;
      for (const sec of secciones) {
        if (sec.offsetTop <= marcaY) {
          activaId = sec.id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        activaId = 'regalos';
      }
    }

    links.forEach((link) => {
      link.classList.toggle('activo', link.getAttribute('href') === `#${activaId}`);
    });
  };

  window.addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}

function iniciarBiblioteca() {
  const gridEl = document.getElementById('grid-regalos');
  const buscadorEl = document.getElementById('buscador');
  const selectEl = document.getElementById('filtro-tipo');
  const btnSorpresa = document.getElementById('btn-sorpresa');
  const estadoVacioEl = document.getElementById('estado-vacio');
  const btnReset = document.getElementById('btn-reset-filtros');

  // Elementos del modal único (sirve para "disponible pronto" y para "Sorpréndeme")
  const modalEl = document.getElementById('modal-overlay');
  const modalKickerEl = document.getElementById('modal-kicker');
  const modalTituloEl = document.getElementById('modal-titulo');
  const modalMensajeEl = document.getElementById('modal-mensaje');
  const modalPrimariaEl = document.getElementById('modal-accion-primaria');
  const modalCorreoEl = document.getElementById('modal-correo');
  const btnCerrarModal = document.getElementById('btn-cerrar-modal');

  let regalos = [];
  let ultimoSorpresaId = null;

  fetch('datos.json')
    .then((res) => {
      if (!res.ok) throw new Error('No se pudo leer datos.json');
      return res.json();
    })
    .then((datos) => {
      regalos = Array.isArray(datos) ? datos : [];
      pintarRegalos();
    })
    .catch(() => {
      if (gridEl) {
        gridEl.innerHTML =
          '<p class="estado-mensaje">No pude cargar los regalos ahora mismo.</p>';
      }
    });

  function pintarRegalos() {
    if (!gridEl) return;
    const tipo = selectEl ? selectEl.value : 'todos';
    const texto = buscadorEl ? buscadorEl.value : '';
    const filtrados = filtrarRegalos(regalos, tipo, texto);

    if (filtrados.length === 0) {
      gridEl.innerHTML = '';
      if (estadoVacioEl) estadoVacioEl.hidden = false;
      return;
    }

    if (estadoVacioEl) estadoVacioEl.hidden = true;
    gridEl.innerHTML = filtrados
      .map(
        (regalo) => `
          <article class="tarjeta-regalo" data-testid="tarjeta-regalo">
            <div class="regalo-icono" aria-hidden="true">${escaparHtml(regalo.emoji)}</div>
            <h3 class="regalo-titulo">${escaparHtml(regalo.nombre)}</h3>
            <p class="regalo-descripcion">${escaparHtml(regalo.descripcion)}</p>
            <div class="regalo-pie">
              <span class="regalo-formato">${escaparHtml(regalo.formato)}</span>
              <a
                href="${escaparHtml(regalo.archivo)}"
                class="enlace-descarga"
                data-archivo="${escaparHtml(regalo.archivo)}"
                data-nombre="${escaparHtml(regalo.nombre)}"
              >descargar →</a>
            </div>
          </article>
        `
      )
      .join('');
  }

  if (buscadorEl) {
    buscadorEl.addEventListener('input', pintarRegalos);
  }

  if (selectEl) {
    selectEl.addEventListener('change', pintarRegalos);
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (buscadorEl) buscadorEl.value = '';
      if (selectEl) selectEl.value = 'todos';
      pintarRegalos();
    });
  }

  if (btnSorpresa) {
    btnSorpresa.addEventListener('click', () => {
      const elegido = elegirSorpresa(regalos, ultimoSorpresaId);
      if (!elegido) return;
      ultimoSorpresaId = elegido.id;
      abrirModalSorpresa(elegido);
    });
  }

  async function intentarDescargar(archivo, nombre) {
    if (!archivo) {
      abrirModalNoDisponible(nombre);
      return;
    }

    try {
      const res = await fetch(archivo, { method: 'GET' });
      if (!res.ok) {
        abrirModalNoDisponible(nombre);
        return;
      }

      // En entornos SPA de desarrollo una ruta inexistente puede devolver index.html con 200 OK
      const contentType = res.headers.get('content-type') || '';
      const esHtml = /\.html?$/i.test(archivo);
      if (!esHtml && contentType.includes('text/html')) {
        abrirModalNoDisponible(nombre);
        return;
      }
      if (esHtml) {
        const html = await res.text();
        if (html.includes('id="grid-regalos"')) {
          abrirModalNoDisponible(nombre);
          return;
        }
      }

      const enlace = document.createElement('a');
      enlace.href = archivo;
      enlace.setAttribute('download', archivo.split('/').pop() || 'regalo');
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
    } catch {
      abrirModalNoDisponible(nombre);
    }
  }

  document.addEventListener('click', async (e) => {
    const enlace = e.target.closest('.enlace-descarga');
    if (!enlace) return;
    e.preventDefault();
    await intentarDescargar(enlace.dataset.archivo, enlace.dataset.nombre);
  });

  function abrirModalNoDisponible(nombre) {
    if (!modalEl) return;
    if (modalKickerEl) {
      modalKickerEl.textContent = nombre || '';
      modalKickerEl.hidden = !nombre;
    }
    modalTituloEl.textContent = 'Regalo en camino';
    modalMensajeEl.textContent =
      'Este regalo estará disponible pronto. Escríbeme y te lo envío.';
    if (modalPrimariaEl) modalPrimariaEl.hidden = true;
    if (modalCorreoEl) modalCorreoEl.hidden = false;
    mostrarModal();
  }

  function abrirModalSorpresa(regalo) {
    if (!modalEl) return;
    if (modalKickerEl) {
      modalKickerEl.textContent = regalo.formato;
      modalKickerEl.hidden = false;
    }
    modalTituloEl.textContent = regalo.nombre;
    modalMensajeEl.textContent = regalo.descripcion;
    if (modalPrimariaEl) {
      modalPrimariaEl.href = regalo.archivo;
      modalPrimariaEl.dataset.archivo = regalo.archivo;
      modalPrimariaEl.dataset.nombre = regalo.nombre;
      modalPrimariaEl.hidden = false;
    }
    if (modalCorreoEl) modalCorreoEl.hidden = true;
    mostrarModal();
  }

  function mostrarModal() {
    modalEl.classList.add('abierto');
    modalEl.setAttribute('aria-hidden', 'false');
    if (btnCerrarModal) btnCerrarModal.focus();
  }

  function cerrarModal() {
    if (!modalEl) return;
    modalEl.classList.remove('abierto');
    modalEl.setAttribute('aria-hidden', 'true');
  }

  if (btnCerrarModal) {
    btnCerrarModal.addEventListener('click', cerrarModal);
  }

  if (modalEl) {
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) cerrarModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl && modalEl.classList.contains('abierto')) {
      cerrarModal();
    }
  });
}

/* Exportación para pruebas unitarias */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    normalizarTexto,
    escaparHtml,
    filtrarRegalos,
    elegirSorpresa,
  };
}
