"use client";

import { useEffect, useRef } from "react";
import { abrirCandidatura } from "@/lib/acciones/candidaturas";

/**
 * Apunta que alguien ha abierto la ficha, y con eso empieza la revisión.
 *
 * En el navegador y no al pintar la página: Next precarga enlaces, y una
 * candidatura pasaría a «En revisión» sin que nadie la hubiera mirado.
 */
export function AlAbrir({ id }: { id: string }) {
  const hecho = useRef(false);
  useEffect(() => {
    if (hecho.current) return;
    hecho.current = true;
    void abrirCandidatura(id);
  }, [id]);
  return null;
}
