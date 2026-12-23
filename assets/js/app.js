/**
 * EL LABORATORIO SECRETO — Motor
 * -------------------------------------------------------------------------
 * Esta página NUNCA escribe en el Excel ni decide por sí sola que una
 * misión está completada. Solo LEE data/estado.xlsx y dibuja lo que
 * corresponde. La única forma de avanzar es que el archivo cambie
 * (y eso solo lo hace el supervisor, subiendo un nuevo estado.xlsx).
 */

const DATA_PATH = "data/estado.xlsx";
const DATA_URL = DATA_PATH + "?v=" + Date.now(); // evita caché del navegador

function normalizarEncabezado(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function localizarTabla(sheet, gruposRequeridos, nombreHoja) {
  if (!sheet) throw new Error('No existe la hoja "' + nombreHoja + '"');

  // No dependemos de que el encabezado permanezca exactamente en la fila 5.
  const filas = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: "",
    raw: false,
  });
  const limite = Math.min(filas.length, 20);

  for (let i = 0; i < limite; i++) {
    const encabezados = filas[i].map(normalizarEncabezado);
    const coincide = gruposRequeridos.every((grupo) =>
      grupo.some((alias) => encabezados.includes(alias))
    );
    if (coincide) {
      return {
        encabezados,
        filas: filas.slice(i + 1),
      };
    }
  }

  throw new Error(
    'No encontré los encabezados necesarios en la hoja "' +
    nombreHoja +
    '". Revisa los nombres de las columnas.'
  );
}

function obtenerValor(fila, encabezados, aliases) {
  const indice = encabezados.findIndex((h) => aliases.includes(h));
  return indice < 0 ? "" : (fila[indice] ?? "");
}

function textoFecha(valor) {
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return valor.toLocaleDateString("es-CO");
  }
  return String(valor ?? "").trim();
}

async function cargarEstado() {
  if (typeof XLSX === "undefined") {
    throw new Error("No se cargó la librería para leer Excel");
  }

  const res = await fetch(DATA_URL, { cache: "no-store" });
  if (!res.ok) {
    throw new Error("No se pudo leer " + DATA_PATH + " (HTTP " + res.status + ")");
  }

  const buf = await res.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array", cellDates: true });

  const tablaMisiones = localizarTabla(
    wb.Sheets["Misiones"],
    [["id", "mision_id", "numero"], ["estado", "status"]],
    "Misiones"
  );
  const tablaCanjes = wb.Sheets["Canjes"]
    ? localizarTabla(
        wb.Sheets["Canjes"],
        [["fecha", "fecha_canje", "fecha_de_canje"], ["xp_gastado", "xp", "puntos_xp"]],
        "Canjes"
      )
    : { encabezados: [], filas: [] };

  const estadoPorId = {};
  const idsDuplicados = [];

  tablaMisiones.filas.forEach((fila) => {
    const valorId = obtenerValor(fila, tablaMisiones.encabezados, ["id", "mision_id", "numero"]);
    if (String(valorId).trim() === "") return;

    const id = String(valorId).trim().padStart(2, "0");
    if (estadoPorId[id]) {
      idsDuplicados.push(id);
      return;
    }

    const valorEstado = String(
      obtenerValor(fila, tablaMisiones.encabezados, ["estado", "status"]) || "Pendiente"
    ).trim().toLowerCase();

    const estadosValidos = {
      pendiente: "Pendiente",
      completada: "Completada",
      completado: "Completada",
      omitida: "Omitida",
    };
    if (!estadosValidos[valorEstado]) {
      throw new Error('Estado "' + valorEstado + '" no válido para la misión ' + id);
    }

    const fecha = obtenerValor(
      fila,
      tablaMisiones.encabezados,
      ["fecha_aprobacion", "fecha_de_aprobacion", "fecha"]
    );

    estadoPorId[id] = {
      estado: estadosValidos[valorEstado],
      fecha: textoFecha(fecha),
    };
  });

  if (idsDuplicados.length) {
    throw new Error("Hay IDs duplicados en la hoja Misiones: " + [...new Set(idsDuplicados)].join(", "));
  }

  const idsFaltantes = MISSIONS.filter((m) => !estadoPorId[m.id]).map((m) => m.id);
  if (idsFaltantes.length) {
    throw new Error("Faltan IDs en la hoja Misiones: " + idsFaltantes.join(", "));
  }

  const idsDesconocidos = Object.keys(estadoPorId).filter(
    (id) => !MISSIONS.some((m) => m.id === id)
  );
  if (idsDesconocidos.length) {
    throw new Error("Hay IDs que no existen en missions.js: " + idsDesconocidos.join(", "));
  }

  const canjes = tablaCanjes.filas
    .map((fila) => ({
      Fecha: obtenerValor(fila, tablaCanjes.encabezados, ["fecha", "fecha_canje", "fecha_de_canje"]),
      Tipo: obtenerValor(fila, tablaCanjes.encabezados, ["tipo", "tipo_canje"]),
      XP_Gastado: obtenerValor(fila, tablaCanjes.encabezados, ["xp_gastado", "xp", "puntos_xp"]),
    }))
    .filter((canje) => textoFecha(canje.Fecha) !== "");

  const xpCanjeada = canjes.reduce((sum, canje) => {
    const valor = Number(String(canje.XP_Gastado).replace(",", "."));
    return sum + (Number.isFinite(valor) ? valor : 0);
  }, 0);

  return { estadoPorId, canjes, xpCanjeada };
}

function estaCompletada(estadoPorId, id) {
  return Boolean(estadoPorId[id] && estadoPorId[id].estado === "Completada");
}

// Evalúa un requisito (o una lista de requisitos, todos deben cumplirse)
function requisitoCumplido(estadoPorId, canjes, requiere) {
  return (requiere || []).every((req) => {
    if (typeof req === "string") {
      return estaCompletada(estadoPorId, req);
    }
    if (req && Array.isArray(req.anyOf)) {
      return req.anyOf.some((id) => estaCompletada(estadoPorId, id));
    }
    if (req && typeof req.countAtLeast === "number" && Array.isArray(req.ids)) {
      const completadas = req.ids.filter((id) => estaCompletada(estadoPorId, id)).length;
      return completadas >= req.countAtLeast;
    }
    if (req && req.canjeTipo) {
      if (req.canjeTipo === "cualquiera") return canjes.length > 0;
      return canjes.some((c) => String(c.Tipo || "").trim() === req.canjeTipo);
    }
    return true;
  });
}

function calcularProgreso(estadoPorId, xpCanjeada) {
  let xpTotal = 0;
  let xpGastadaEnDesbloqueos = 0;

  MISSIONS.forEach((m) => {
    if (estaCompletada(estadoPorId, m.id)) {
      xpTotal += m.recompensaXP || 0;
      xpGastadaEnDesbloqueos += m.costoXP || 0;
    }
  });

  const xpDisponible = xpTotal - xpGastadaEnDesbloqueos - xpCanjeada;
  return { xpTotal, xpDisponible: Math.max(0, xpDisponible) };
}

function estadoVisualDeMision(estadoPorId, canjes, m) {
  const info = estadoPorId[m.id];
  if (info && info.estado === "Completada") return "completada";
  if (info && info.estado === "Omitida") return "omitida";
  return requisitoCumplido(estadoPorId, canjes, m.requiere) ? "disponible" : "bloqueada";
}

function nombreRequisito(requiere) {
  if (!requiere || requiere.length === 0) return null;
  const partes = requiere.map((req) => {
    if (typeof req === "string") return `Misión ${req}`;
    if (req && req.anyOf) return `(Misión ${req.anyOf.join(" o ")})`;
    if (req && typeof req.countAtLeast === "number") return `al menos ${req.countAtLeast} misiones de un grupo`;
    if (req && req.canjeTipo) return req.canjeTipo === "cualquiera" ? "haber usado un canje" : `un canje de tipo ${req.canjeTipo}`;
    return "";
  });
  return partes.join(" y ");
}

function crearElemento(tag, className, contenido) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (contenido !== undefined) el.innerHTML = contenido;
  return el;
}

function renderCabecera(xpTotal, xpDisponible, completadas, totalMisiones) {
  const cabecera = document.getElementById("cabecera-xp");
  cabecera.innerHTML = "";
  const bloque = (valor, etiqueta) => {
    const c = crearElemento("div", "xp-bloque");
    c.appendChild(crearElemento("span", "xp-valor", String(valor)));
    c.appendChild(crearElemento("span", "xp-etiqueta", etiqueta));
    return c;
  };
  cabecera.appendChild(bloque(xpTotal, "XP total"));
  cabecera.appendChild(bloque(xpDisponible, "XP disponible"));
  cabecera.appendChild(bloque(`${completadas}/${totalMisiones}`, "Misiones superadas"));
  cabecera.appendChild(bloque(totalMisiones - completadas, "Misiones pendientes"));
}

function renderInsignias(estadoPorId) {
  const cont = document.getElementById("insignias");
  cont.innerHTML = "";
  const conseguidas = MISSIONS.filter((m) => estaCompletada(estadoPorId, m.id) && m.insignia);

  if (conseguidas.length === 0) {
    cont.appendChild(crearElemento("p", "insignias-vacio", "Todavía no hay insignias en la vitrina. La primera se gana al validar una misión."));
    return;
  }
  conseguidas.forEach((m) => {
    const badge = crearElemento("div", "insignia");
    badge.appendChild(crearElemento("span", "insignia-icono", "🔶"));
    badge.appendChild(crearElemento("span", "insignia-nombre", m.insignia));
    cont.appendChild(badge);
  });
}

function iconoTipo(tipo) {
  const iconos = {
    Bonus: "🎁", Secreta: "🗝️", Especial: "⚙️",
    "Final": "🏆", "Final secreto": "✨",
    "Ruta A": "🔀", "Ruta B": "🔀",
  };
  return iconos[tipo] || "🔧";
}

function tarjetaMision(m, estadoVisual, estadoPorId) {
  const card = crearElemento("article", `mision mision--${estadoVisual} mision--tipo-${m.tipo.replace(/\s+/g, "-")}`);
  card.id = `mision-${m.id}`;

  const encabezado = crearElemento("div", "mision-encabezado");
  encabezado.appendChild(crearElemento("span", "mision-id", `${iconoTipo(m.tipo)} #${m.id}`));
  encabezado.appendChild(crearElemento("span", "mision-tipo", m.tipo));
  card.appendChild(encabezado);

  card.appendChild(crearElemento("h3", "mision-nombre", m.nombre));

  if (estadoVisual === "completada") {
    const info = estadoPorId[m.id];
    card.appendChild(crearElemento("p", "mision-estado-texto", "✅ Superada" + (info && info.fecha ? ` · ${info.fecha}` : "")));
    card.appendChild(crearElemento("p", "mision-detalle", m.descubrimiento || "¡Buen trabajo, ingeniero!"));
    if (m.elementoAdquiere) card.appendChild(crearElemento("p", "mision-recompensa", `Obtuviste: ${m.elementoAdquiere}`));
  } else if (estadoVisual === "omitida") {
    card.appendChild(crearElemento("p", "mision-estado-texto", "↩️ Ruta no elegida esta vez"));
  } else if (estadoVisual === "disponible") {
    card.appendChild(crearElemento("p", "mision-estado-texto", "🎯 Pendiente · primera misión disponible"));
    card.appendChild(crearElemento("p", "mision-detalle", m.historia || "Esta aventura todavía se está escribiendo — pronto tendrá su historia completa."));
    if (m.objetivo) card.appendChild(crearElemento("p", "mision-objetivo", `<strong>Objetivo:</strong> ${m.objetivo}`));
    if (m.prediccion) card.appendChild(crearElemento("p", "mision-pregunta", `<strong>Antes de empezar:</strong> ${m.prediccion}`));
    if (m.equipo) card.appendChild(crearElemento("p", "mision-equipo", `<strong>Equipo autorizado:</strong> ${m.equipo}`));
    card.appendChild(crearElemento("p", "mision-recompensa", `Recompensa: +${m.recompensaXP} XP${m.elementoAdquiere ? " · " + m.elementoAdquiere : ""}`));
  } else {
    const req = nombreRequisito(m.requiere);
    card.appendChild(crearElemento("p", "mision-estado-texto", "🔒 Pendiente · aún no disponible"));
    card.appendChild(crearElemento("p", "mision-detalle", req ? `Se habilita cuando completes: ${req}` : "Todavía no se puede abrir esta puerta."));
  }
  return card;
}

function renderMisiones(estadoPorId, canjes) {
  const cont = document.getElementById("mapa-misiones");
  cont.innerHTML = "";
  MISSIONS.forEach((m) => {
    const estadoVisual = estadoVisualDeMision(estadoPorId, canjes, m);
    cont.appendChild(tarjetaMision(m, estadoVisual, estadoPorId));
  });
}

function renderError(mensaje) {
  const cont = document.getElementById("mapa-misiones");
  cont.innerHTML = "";
  cont.appendChild(crearElemento("p", "estado-error", `⚠️ El laboratorio no pudo leer su registro (${mensaje}). Pídele al supervisor que revise el archivo data/estado.xlsx.`));
}

async function iniciar() {
  try {
    const { estadoPorId, canjes, xpCanjeada } = await cargarEstado();
    const { xpTotal, xpDisponible } = calcularProgreso(estadoPorId, xpCanjeada);
    const completadas = MISSIONS.filter((m) => estaCompletada(estadoPorId, m.id)).length;

    renderCabecera(xpTotal, xpDisponible, completadas, MISSIONS.length);
    renderInsignias(estadoPorId);
    renderMisiones(estadoPorId, canjes);

    if (typeof renderMapaRecorrido === "function") {
      renderMapaRecorrido(estadoPorId, canjes);
    }
  } catch (err) {
    console.error(err);
    renderError(err.message);
  }
}

document.getElementById("btn-recargar").addEventListener("click", iniciar);
iniciar();
