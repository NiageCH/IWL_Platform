import "server-only";
import { redirect } from "next/navigation";
import { leerMiSituacionMentor } from "@/lib/datos/mentor";

/**
 * Sin su Acuerdo firmado por las dos partes, un mentor solo tiene una
 * pantalla: la de firmarlo (REVISION, 28 dic). La base ya no le enseña
 * nada; esto evita que dé vueltas por pantallas vacías sin saber por qué.
 */
export async function exigirAcuerdoMentor(): Promise<void> {
  const s = await leerMiSituacionMentor();
  if (s && !s.acceso) redirect("/tu-acuerdo");
}
