import { ics } from "@/lib/reuniones";

/**
 * Las plantillas de los correos de la plataforma, en la voz de IWL: texto
 * corto, un botón con el enlace y la misma cosa en texto plano.
 *
 * Puro: sin envío ni base de datos, para probar cada plantilla sola. Solo
 * transaccional —algo que ha pasado y la persona necesita saber—; nada de
 * boletines.
 */

export const EVENTOS = [
  "enlace_candidatura",
  "reunion_propuesta",
  "reunion_confirmada",
  "reunion_cambiada",
  "reunion_cancelada",
  "reunion_contrapropuesta",
  "acceso_dado",
  "respuesta_comentario",
  "acuerdo_propuesto",
  "descarte",
  "recordatorio",
  "resumen_avisos",
  "sesion_registrada",
  "sesion_de_vuelta",
  "sesion_decidida",
  "recuperar_contrasena",
  "nda_aceptado",
  "filtro_no_pasa",
  "acceso_mentor",
  "mentor_firmado",
  "acuerdo_firmado",
  "reunion_enlace",
] as const;
export type Evento = (typeof EVENTOS)[number];

/** Para qué es cada evento, como se lee en la ficha */
export const NOMBRE_EVENTO: Record<Evento, string> = {
  enlace_candidatura: "Enlace de su candidatura",
  reunion_propuesta: "Reunión propuesta",
  reunion_confirmada: "Reunión confirmada",
  reunion_cambiada: "Reunión cambiada",
  reunion_cancelada: "Reunión cancelada",
  reunion_contrapropuesta: "Otras fechas propuestas por ella",
  acceso_dado: "Su cuenta en la plataforma",
  respuesta_comentario: "Respuesta a su comentario",
  acuerdo_propuesto: "Acuerdo propuesto",
  descarte: "Mensaje de descarte",
  recordatorio: "Recordatorio",
  resumen_avisos: "Resumen de avisos",
  sesion_registrada: "Horas por confirmar",
  sesion_de_vuelta: "Horas que vuelven a ella",
  sesion_decidida: "Sesión cerrada por dirección",
  recuperar_contrasena: "Contraseña olvidada",
  nda_aceptado: "NDA aceptado, con su PDF",
  filtro_no_pasa: "No pasa el filtro",
  acceso_mentor: "Cuenta de mentor",
  mentor_firmado: "Acuerdo de mentor, firmado por IWL",
  acuerdo_firmado: "Acuerdo firmado, con su PDF",
  reunion_enlace: "Enlace de la reunión cambiado",
};

export type DatosCorreo = Record<string, string | number | null | undefined>;

export interface Adjunto {
  nombre: string;
  tipo: string;
  /** En base64 */
  contenido: string;
}

export interface Correo {
  asunto: string;
  texto: string;
  html: string;
  adjuntos?: Adjunto[];
}

/** Un enlace dentro del texto: en HTML, `<a>`; en texto plano, la dirección en su línea */
interface Enlace {
  texto: string;
  url: string;
}

/** Un párrafo: texto, o texto con enlaces dentro */
type Parrafo = string | Array<string | Enlace>;

interface Pieza {
  asunto: string;
  parrafos: Parrafo[];
  boton?: Enlace;
  /** Lo que va después del botón: el mismo enlace escrito, por si el botón no se ve */
  trasBoton?: Parrafo[];
  adjuntos?: Adjunto[];
}

const s = (v: DatosCorreo[string]) => (v === null || v === undefined ? "" : String(v));
const pila = (nombre: string) => nombre.trim().split(/\s+/)[0] || nombre;
const saludo = (d: DatosCorreo) => (s(d.nombre) ? `Hola, ${pila(s(d.nombre))}:` : "Hola:");

// -----------------------------------------------------------------------------
// Lo que llevan los correos de reunión (REVISION, 13 nov)
//
// Los datos los prepara `datosReunion` en `lib/reuniones.ts`, y se guardan
// con el correo: al reintentar se vuelve a escribir igual, con su `.ics`.
// -----------------------------------------------------------------------------

const mapa = (direccion: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;

/** Las franjas, una por línea */
const listaFranjas = (d: DatosCorreo): Parrafo => s(d.franjas).split("\n").filter(Boolean).map((f) => `· ${f}`).join("\n");

/** Dónde: el enlace de la videollamada, o la dirección con su mapa */
function donde(d: DatosCorreo, tambienEnLaQueElijas = false): Parrafo | null {
  if (d.formato === "videollamada" && s(d.enlace_reunion)) {
    return [
      "Por videollamada. Enlace de la videollamada: ",
      { texto: s(d.enlace_reunion), url: s(d.enlace_reunion) },
      ...(tambienEnLaQueElijas ? [" Es el mismo para la fecha que elijas."] : []),
    ];
  }
  // Sin fecha todavía no hay enlace: sale al confirmarse (REVISION, 30 dic)
  if (d.formato === "videollamada" && tambienEnLaQueElijas) {
    return "Será por videollamada. El enlace te llega al confirmarse la fecha.";
  }
  if (d.formato === "presencial" && s(d.direccion)) {
    return ["En persona, en ", { texto: s(d.direccion), url: mapa(s(d.direccion)) }, "."];
  }
  return null;
}

const quienVa = (d: DatosCorreo): Parrafo[] => (s(d.personas_iwl) ? [`De IWL estaremos: ${s(d.personas_iwl)}.`] : []);

/** Base64 de un texto en UTF-8, sin depender de Node */
function base64(texto: string): string {
  let binario = "";
  for (const b of new TextEncoder().encode(texto)) binario += String.fromCharCode(b);
  return btoa(binario);
}

/** La invitación de calendario de una reunión confirmada, con el enlace dentro */
function invitacion(d: DatosCorreo): Adjunto[] {
  if (!s(d.inicio) || !s(d.fin)) return [];
  const lugar = d.formato === "videollamada" ? s(d.enlace_reunion) : s(d.direccion);
  const descripcion = [
    d.formato === "videollamada" && s(d.enlace_reunion) ? `Enlace de la videollamada: ${s(d.enlace_reunion)}` : "",
    d.formato === "presencial" && s(d.direccion) ? `Dirección: ${s(d.direccion)}` : "",
    s(d.personas_iwl) ? `De IWL: ${s(d.personas_iwl)}` : "",
    s(d.enlace) ? `En la plataforma: ${s(d.enlace)}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const contenido = ics({
    uid: s(d.reunion_id) || `${s(d.inicio)}-${s(d.startup)}`,
    franja: { inicio: s(d.inicio), fin: s(d.fin) },
    titulo: `Inception Woman Lab · ${s(d.startup)}`,
    descripcion,
    lugar: lugar || null,
  });
  return [{ nombre: "reunion-iwl.ics", tipo: "text/calendar", contenido: base64(contenido) }];
}

/** El botón de una reunión confirmada: unirse, o cómo llegar */
function botonReunion(d: DatosCorreo): Enlace | undefined {
  if (d.formato === "videollamada" && s(d.enlace_reunion)) {
    return { texto: "Unirse a la videollamada", url: s(d.enlace_reunion) };
  }
  if (d.formato === "presencial" && s(d.direccion)) {
    return { texto: "Cómo llegar", url: mapa(s(d.direccion)) };
  }
  return undefined;
}

const PIEZAS: Record<Evento, (d: DatosCorreo) => Pieza> = {
  /*
   * El NDA aceptado con la casilla, el primer paso (REVISION, 22 nov). El
   * PDF no va en los datos: se adjunta al enviarlo, desde el que guardó la
   * plataforma (`lib/correo/index.ts`), y así sale igual si se reintenta.
   */
  nda_aceptado: (d) => ({
    asunto: `Tu NDA con Inception Woman Lab · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      "Has aceptado el acuerdo de confidencialidad con Inception Woman Lab. Te lo adjuntamos en PDF, con el registro de tu aceptación.",
      `Ahora, cuéntanos ${s(d.startup)} desde tu enlace privado. Guárdalo: es solo tuyo, y con él puedes volver cuando quieras.`,
    ],
    boton: { texto: "Presentar el proyecto", url: s(d.enlace) },
  }),
  /** Lo que no pasa el filtro: con su motivo, que es lo que lo explica */
  filtro_no_pasa: (d) => ({
    asunto: `Tu candidatura a Inception Woman Lab · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      `Gracias por presentar ${s(d.startup)}. Hemos revisado la candidatura con las condiciones de entrada de la convocatoria y esta vez no puede seguir adelante:`,
      s(d.motivo),
      "Si alguno de los datos no es correcto, respóndenos a este correo y lo miramos.",
    ],
    boton: { texto: "Ver mi candidatura", url: s(d.enlace) },
  }),
  enlace_candidatura: (d) => ({
    asunto: `Hemos recibido tu candidatura · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      `Gracias por presentar ${s(d.startup)} a Inception Woman Lab. Tu candidatura está recibida.`,
      "Desde este enlace privado puedes verla y añadir documentos mientras la revisamos. Guárdalo: es solo tuyo.",
    ],
    boton: { texto: "Ver mi candidatura", url: s(d.enlace) },
  }),
  reunion_propuesta: (d) => ({
    asunto: `Te proponemos fecha para reunirnos · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      "Te proponemos estas fechas para reunirnos (hora de Madrid):",
      listaFranjas(d),
      ...[donde(d, true)].filter((p): p is Parrafo => p !== null),
      ...quienVa(d),
      ...(s(d.nota) ? [s(d.nota)] : []),
      "Elige la que te venga bien, o propón otras si ninguna te va.",
    ],
    boton: { texto: "Elegir fecha", url: s(d.enlace) },
  }),
  reunion_confirmada: (d) => ({
    asunto: `Reunión confirmada: ${s(d.cuando)} · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      `Nos vemos el ${s(d.cuando)} (hora de Madrid)${d.formato === "presencial" ? ", en persona" : d.formato === "videollamada" ? ", por videollamada" : ""}.`,
      ...quienVa(d),
      "Te adjuntamos la invitación para tu calendario, con el enlace dentro.",
    ],
    boton: botonReunion(d),
    trasBoton: [
      ...[donde(d)].filter((p): p is Parrafo => p !== null),
      ["También la tienes en la plataforma: ", { texto: "ver la reunión", url: s(d.enlace) }, "."],
    ],
    adjuntos: invitacion(d),
  }),
  /** La misma reunión, con otro enlace. La invitación nueva sustituye a la anterior: lleva el mismo identificador */
  reunion_enlace: (d) => ({
    asunto: `Nuevo enlace para la reunión del ${s(d.cuando)} · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      `Ha cambiado el enlace de la videollamada del ${s(d.cuando)} (hora de Madrid). La fecha sigue igual. Usa este, el anterior ya no vale.`,
      "Te adjuntamos otra vez la invitación para tu calendario, con el enlace nuevo dentro.",
    ],
    boton: botonReunion(d),
    trasBoton: [
      ...[donde(d)].filter((p): p is Parrafo => p !== null),
      ["También la tienes en la plataforma: ", { texto: "ver la reunión", url: s(d.enlace) }, "."],
    ],
    adjuntos: invitacion(d),
  }),
  /*
   * Cambiar una reunión confirmada es proponer fechas nuevas: hasta que
   * elija no hay fecha, así que no lleva invitación ni «Unirse». Esas van
   * en la confirmación que le llega al elegir.
   */
  reunion_cambiada: (d) => ({
    asunto: `Hemos cambiado la reunión · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      "Tenemos que mover la reunión que teníamos. Te proponemos fechas nuevas (hora de Madrid):",
      listaFranjas(d),
      ...(s(d.motivo) ? [`El motivo: ${s(d.motivo)}`] : []),
      ...[donde(d, true)].filter((p): p is Parrafo => p !== null),
      ...quienVa(d),
      "Elige la que te venga bien.",
    ],
    boton: { texto: "Elegir fecha", url: s(d.enlace) },
  }),
  reunion_cancelada: (d) => ({
    asunto: `Reunión cancelada · ${s(d.startup)}`,
    parrafos: [saludo(d), `Hemos cancelado la reunión del ${s(d.cuando)}.`, ...(s(d.motivo) ? [s(d.motivo)] : [])],
    boton: { texto: "Ver tu candidatura", url: s(d.enlace) },
  }),
  // A IWL, cuando ella no puede en ninguna y propone las suyas
  reunion_contrapropuesta: (d) => ({
    asunto: `${s(d.contacto) || "La candidata"} propone otras fechas · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      `${s(d.contacto) || "La candidata"}, de ${s(d.startup)}, no puede en las fechas que le propusimos y propone estas (hora de Madrid):`,
      listaFranjas(d),
      ...(s(d.nota) ? [`Su nota: ${s(d.nota)}`] : []),
    ],
    boton: { texto: "Elegir una", url: s(d.enlace) },
  }),
  // Al crearse su cuenta, y cada vez que se le vuelve a enviar el acceso
  acceso_dado: (d) => ({
    asunto: `Tu cuenta en la plataforma de IWL · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      "Ya tienes cuenta en la plataforma de Inception Woman Lab. Desde ella seguiremos lo que viene: la revisión de entrada, el Acuerdo y el programa. La revisión es un diagnóstico si sois una idea, y un due diligence si ya tenéis MVP o facturáis.",
      `Entra con este enlace y elige tu contraseña. Tu usuario es ${s(d.correo)}. El enlace vale una vez; si caduca, pídelo en la entrada, en «¿Has olvidado tu contraseña?».`,
    ],
    boton: { texto: "Entrar y elegir mi contraseña", url: s(d.enlace) },
  }),
  // Al darlo de alta como mentor, y cada vez que se le vuelve a enviar el acceso
  acceso_mentor: (d) => ({
    asunto: "Tu cuenta de mentor en Inception Woman Lab",
    parrafos: [
      saludo(d),
      "Ya tienes cuenta en la plataforma de Inception Woman Lab, desde donde se acompaña a los proyectos de la cohorte.",
      "Lo primero es tu Acuerdo de colaboración: completas tus datos, lo lees y lo firmas ahí mismo. Cuando lo firme también IWL, se te podrán asignar proyectos.",
      `Entra con este enlace y elige tu contraseña. Tu usuario es ${s(d.correo)}. El enlace vale una vez; si caduca, pídelo en la entrada, en «¿Has olvidado tu contraseña?».`,
    ],
    boton: { texto: "Entrar y elegir mi contraseña", url: s(d.enlace) },
  }),
  mentor_firmado: (d) => ({
    asunto: d.tipo === "anexo_i" ? "Tu nuevo Anexo I está firmado" : "Tu Acuerdo de colaboración con IWL está firmado",
    parrafos: [
      saludo(d),
      d.tipo === "anexo_i"
        ? "IWL ha firmado tu nuevo Anexo I. Desde ahora es el que vale, y sustituye al anterior."
        : "IWL ha firmado tu Acuerdo de colaboración: ya lo tenéis firmado las dos partes. Cuando se te asigne un proyecto, lo verás en tu Cartera.",
      "Lo tienes en PDF, con el registro de las firmas, en Mi cuenta → Mis documentos.",
    ],
    boton: { texto: "Ver mis documentos", url: s(d.enlace) },
  }),
  /*
   * La de Supabase Auth, con su texto (`supabase/templates/recovery.html`):
   * ahora sale por la plataforma para respetar el modo pruebas.
   */
  recuperar_contrasena: (d) => ({
    asunto: "Elige tu nueva contraseña de la plataforma de IWL",
    parrafos: [
      "Hola:",
      "Has pedido poner una contraseña nueva en la plataforma de IWL. Con este enlace eliges la que quieras. Caduca en una hora y vale para un solo uso.",
      "Si no lo has pedido tú, ignora este correo: tu contraseña sigue siendo la misma.",
    ],
    boton: { texto: "Elegir mi contraseña", url: s(d.enlace) },
  }),
  respuesta_comentario: (d) => ({
    asunto: `Te hemos respondido · ${s(d.sobre)}`,
    parrafos: [saludo(d), `Hemos respondido a tu comentario sobre ${s(d.sobre)}:`, s(d.respuesta)],
    boton: { texto: "Verlo en la plataforma", url: s(d.enlace) },
  }),
  sesion_registrada: (d) => ({
    asunto: `${s(d.quien)} ha registrado ${s(d.horas)} h · ¿Lo confirmas?`,
    parrafos: [
      saludo(d),
      `${s(d.quien)} ha registrado ${s(d.horas)} h de ${s(d.que)} del ${s(d.fecha)}: «${s(d.titulo)}».`,
      "Revisa el acta y confirma las horas, o di qué no cuadra. Si en 7 días no respondes, se dan por confirmadas.",
    ],
    boton: { texto: "Revisar y confirmar", url: s(d.enlace) },
  }),
  // Vuelve a sus manos: corregida, mantenida, o con el acta cambiada después de confirmada
  sesion_de_vuelta: (d) => ({
    asunto: `${s(d.quien)} ${s(d.que_paso)} · ¿Lo confirmas?`,
    parrafos: [
      saludo(d),
      `${s(d.quien)} ${s(d.que_paso)} de la sesión del ${s(d.fecha)}: «${s(d.titulo)}».`,
      s(d.antes) === s(d.despues)
        ? `Las horas siguen en ${s(d.despues)} h.`
        : `Antes: ${s(d.antes)} h. Ahora: ${s(d.despues)} h.`,
      `Por qué: ${s(d.motivo)}`,
      "Revísala y confirma las horas, o di qué no cuadra. Si en 7 días no respondes, se dan por confirmadas.",
    ],
    boton: { texto: "Revisar", url: s(d.enlace) },
  }),
  sesion_decidida: (d) => ({
    asunto: `Dirección ha cerrado «${s(d.titulo)}»`,
    parrafos: [
      saludo(d),
      `Dirección ha decidido sobre las horas de la sesión del ${s(d.fecha)}: «${s(d.titulo)}».`,
      s(d.antes) === s(d.despues)
        ? `Las horas se quedan en ${s(d.despues)} h.`
        : `Antes: ${s(d.antes)} h. Ahora: ${s(d.despues)} h.`,
      `Por qué: ${s(d.motivo)}`,
    ],
    boton: { texto: "Revisar", url: s(d.enlace) },
  }),
  // Desde la segunda propuesta, dice que hay cambios y dónde se ven (REVISION, 23 dic)
  acuerdo_propuesto: (d) => ({
    asunto: `${Number(d.propuesta) > 1 ? "Hemos cambiado tu propuesta de Acuerdo" : "Tu propuesta de Acuerdo"} · ${s(d.startup)}`,
    parrafos: [
      saludo(d),
      Number(d.propuesta) > 1
        ? `Tienes una propuesta nueva del Acuerdo de ${s(d.startup)}, que sustituye a la anterior. En la plataforma verás qué ha cambiado. Puedes comentarla antes de aceptarla.`
        : `Te hemos propuesto el Acuerdo de ${s(d.startup)}. Léelo con calma: puedes comentarlo antes de aceptarlo.`,
    ],
    boton: { texto: "Ver la propuesta", url: s(d.enlace) },
  }),
  // Al contrafirmar IWL. El PDF se adjunta al enviarlo (`adjuntosDe`)
  acuerdo_firmado: (d) => ({
    asunto: "Acuerdo firmado: ya formáis parte del programa de IWL",
    parrafos: [
      saludo(d),
      `Inception Woman Lab ha firmado el Acuerdo de ${s(d.startup)}: ya está firmado por las dos partes. Te lo adjuntamos en PDF, con el registro de las firmas.`,
      `Con la firma, ${s(d.startup)} pasa a Seleccionada: ya formáis parte del programa. Tu hoja de ruta está en marcha, y el plazo cuenta desde hoy.`,
    ],
    boton: { texto: "Ver mi proyecto", url: s(d.enlace) },
  }),
  // El mensaje ya lo ha escrito IWL: va tal cual, sin botón
  descarte: (d) => ({
    asunto: `${s(d.startup)} · Inception Woman Lab`,
    // El mensaje ya viene firmado, y el correo firma al final: una vez basta
    parrafos: s(d.mensaje)
      .replace(/\s*\n\s*Equipo de Inception Woman Lab\s*$/, "")
      .split(/\n\s*\n/),
  }),
  recordatorio: (d) => ({
    asunto: s(d.asunto) || "Un recordatorio de Inception Woman Lab",
    parrafos: s(d.cuerpo).split(/\n\s*\n/),
    boton: s(d.enlace) ? { texto: "Entrar en la plataforma", url: s(d.enlace) } : undefined,
  }),
  /*
   * Dos listas: los avisos abiertos, que se repiten mientras sigan abiertos,
   * y lo calculado que aparece o vence hoy, que sale una sola vez
   * (REVISION, 21 nov). Cualquiera de las dos puede venir vacía.
   */
  resumen_avisos: (d) => {
    const abiertos = Number(d.cuantos) || 0;
    const nuevos = Number(d.nuevos) || 0;
    const deAbiertos = `${abiertos} ${abiertos === 1 ? "aviso abierto" : "avisos abiertos"}`;
    const deNuevos = `${nuevos} ${nuevos === 1 ? "cosa nueva que te toca" : "cosas nuevas que te tocan"}`;
    return {
      asunto: abiertos ? `${deAbiertos} en la plataforma` : `${deNuevos} en la plataforma`,
      parrafos: [
        saludo(d),
        ...(abiertos ? [`Tienes ${deAbiertos}:`, s(d.lista)] : []),
        ...(nuevos ? [abiertos ? "Y desde ayer:" : "Desde ayer:", s(d.lista_nuevos)] : []),
        "Este resumen llega una vez al día cuando hay algo. Puedes dejar de recibirlo en Mi cuenta.",
      ],
      boton: { texto: "Ver lo que te toca", url: s(d.enlace) },
    };
  },
};

const escapar = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Un párrafo en texto plano: cada enlace, con su dirección entera en su propia línea */
function enTexto(p: Parrafo): string {
  if (typeof p === "string") return p;
  const conSaltos = p
    .map((t) => (typeof t === "string" ? t : `${t.texto === t.url ? "" : t.texto}\n${t.url}\n`))
    .join("");
  return conSaltos
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");
}

/** Un párrafo en HTML: los enlaces, `<a>` con el color de acento sobre papel */
function enHtml(p: Parrafo): string {
  const trozos = typeof p === "string" ? [p] : p;
  const dentro = trozos
    .map((t) =>
      typeof t === "string"
        ? escapar(t).replace(/\n/g, "<br>")
        : `<a href="${escapar(t.url)}" style="color:#c4005c;text-decoration:underline;word-break:break-all">${escapar(t.texto)}</a>`,
    )
    .join("");
  return `<p style="margin:0 0 16px">${dentro}</p>`;
}

/** El correo de un evento, en texto plano y en HTML */
export function escribirCorreo(evento: Evento, datos: DatosCorreo): Correo {
  const p = PIEZAS[evento](datos);
  const firma = "Equipo de Inception Woman Lab";
  const trasBoton = p.trasBoton ?? [];
  const texto = [
    ...p.parrafos.map(enTexto),
    ...(p.boton ? [`${p.boton.texto}: ${p.boton.url}`] : []),
    ...trasBoton.map(enTexto),
    firma,
  ].join("\n\n");

  const boton = p.boton
    ? `<p style="margin:24px 0"><a href="${escapar(p.boton.url)}" style="display:inline-block;background:#e6006e;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:999px">${escapar(p.boton.texto)}</a></p>`
    : "";
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f4f5f7"><div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:Montserrat,Arial,sans-serif;font-size:15px;line-height:1.55;color:#18181b"><p style="margin:0 0 24px;font-size:11px;font-weight:600;letter-spacing:.12em;color:#18181b">INCEPTION WOMAN LAB</p>${p.parrafos.map(enHtml).join("")}${boton}${trasBoton.map(enHtml).join("")}<p style="margin:24px 0 0;color:#52525b">${firma}</p></div></body></html>`;

  return { asunto: p.asunto, texto, html, ...(p.adjuntos?.length ? { adjuntos: p.adjuntos } : {}) };
}
