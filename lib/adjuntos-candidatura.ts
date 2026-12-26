/**
 * Lo que una candidata adjunta al presentarse (REVISION, 23 dic). Lo
 * comparten el formulario, la acción y las fichas que lo enseñan. Los tipos
 * son los de `candidatura_documentos.tipo`.
 */
export const TIPOS_ADJUNTO = ["prueba", "deck", "business_plan", "otro"] as const;
export type TipoAdjunto = (typeof TIPOS_ADJUNTO)[number];

export const ADJUNTO: Record<TipoAdjunto, string> = {
  prueba: "Prueba del estadio",
  deck: "Deck",
  business_plan: "Business plan",
  otro: "Otro documento",
};

/** Uno de cada, salvo de los otros */
export const MAXIMO_ADJUNTOS: Record<TipoAdjunto, number> = { prueba: 1, deck: 1, business_plan: 1, otro: 5 };

export function esTipoAdjunto(tipo: string | null | undefined): tipo is TipoAdjunto {
  return (TIPOS_ADJUNTO as readonly string[]).includes(tipo ?? "");
}

/**
 * Con qué nombre se guarda: «Deck · ronda.pdf». El tipo va delante porque
 * «Qué ha pasado» dice «abrió «…»», y el nombre del archivo solo no dice qué
 * era. A «otro» no le añade nada.
 */
export function nombreGuardado(tipo: TipoAdjunto, nombre: string): string {
  return tipo === "otro" ? nombre : `${ADJUNTO[tipo]} · ${nombre}`;
}

/** El del archivo, sin el tipo delante: para donde el tipo ya se dice aparte */
export function nombreArchivo(nombre: string): string {
  return nombre.replace(/^(Prueba del estadio|Deck|Business plan) · /, "");
}
