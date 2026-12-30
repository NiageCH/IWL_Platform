import { Metadato } from "@/components/ui/primitivas";
import type { CopiaAnexo } from "@/lib/anexo-cambios";
import type { VersionLeida } from "@/lib/anexo-versiones";
import { estadoEquity } from "@/lib/entrada";
import { equity, euros, fecha, numero } from "@/lib/utils";

/** Las cuatro cifras del Anexo: las de hoy o las de la copia de una propuesta */
export function CifrasAnexo({
  a,
  situacion,
  materializado,
}: {
  a: Omit<CopiaAnexo, "firmantes">;
  situacion: Parameters<typeof estadoEquity>[0];
  materializado: string | null;
}) {
  return (
    <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 lg:grid-cols-4">
      <Dato
        etiqueta="Duración"
        valor={
          a.duration_months
            ? `${a.duration_months} meses`
            : "Sin fijar"
        }
        nota={
          a.starts_on
            ? `${fecha(a.starts_on)} — ${fecha(a.ends_on)}`
            : undefined
        }
      />
      <Dato
        etiqueta="Horas comprometidas"
        valor={
          a.committed_hours
            ? `${numero(Number(a.committed_hours), 0)} h`
            : "—"
        }
        nota={
          a.committed_hours_value
            ? `Valoradas en ${euros(Number(a.committed_hours_value))}${
                a.committed_hours_value_motivo
                  ? `, no con la tarifa del programa: ${a.committed_hours_value_motivo}`
                  : ""
              }`
            : undefined
        }
      />
      <Dato
        etiqueta="Financiación directa"
        // Vacía o 0 es lo mismo: no hay financiación (REVISION, 10 nov)
        valor={
          Number(a.committed_cash ?? 0) > 0
            ? euros(Number(a.committed_cash))
            : "Sin financiación"
        }
      />
      <Dato
        etiqueta="Equity"
        valor={
          equity(a.equity_pct)
        }
        /*
         * Sin sociedad no hay participaciones que comprar: el equity
         * queda comprometido y se materializa al constituirla, con el
         * hito «Constituir la sociedad». La cláusula la define
         * Luciana con asesoría legal.
         */
        nota={
          estadoEquity(situacion, materializado) === "materializado"
            ? `Materializado el ${fecha(materializado)}`
            : estadoEquity(situacion, null) === "comprometido"
              ? "Comprometido · se materializa al constituir"
              : undefined
        }
      />
    </div>
  );
}

function Dato({
  etiqueta,
  valor,
  nota,
}: {
  etiqueta: string;
  valor: string;
  nota?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Metadato>{etiqueta}</Metadato>
      <span className="cifra text-lg leading-none text-titular">{valor}</span>
      {nota ? <span className="text-xs text-secundario">{nota}</span> : null}
    </div>
  );
}

/**
 * Las copias que hace la base al proponer y al firmar (REVISION, 11 nov).
 * Solo se leen: si ella comentó unas cifras y después cambiaron, aquí se
 * ve qué decía cada propuesta.
 */
export function HistorialAnexo({ versiones }: { versiones: VersionLeida[] }) {
  if (versiones.length === 0) return null;
  return (
    <details className="border-t border-filete px-4 py-3">
      <summary className="accion cursor-pointer text-xs">
        Historial de versiones · {versiones.length}
      </summary>
      <ol className="mt-3 flex flex-col gap-3">
        {versiones.toReversed().map((v) => {
          const c = v.copia;
          const firmantes = (Array.isArray(c.firmantes) ? c.firmantes : []).map((f) => f.nombre).filter(Boolean);
          return (
            <li key={v.id} className="flex flex-col gap-1 text-xs">
              <p className="flex flex-wrap gap-x-3">
                <span className="text-titular">
                  {v.numero ? `${v.numero}.ª propuesta` : "Firmado"}
                  {c.version ? ` · versión ${c.version}` : ""}
                </span>
                <span className="cifra text-metadato">
                  {fecha(v.momento === "firmado" && c.signed_on ? c.signed_on : v.created_at)}
                </span>
                {v.autor_nombre ? <span className="text-secundario">{v.autor_nombre}</span> : null}
              </p>
              <p className="text-secundario">
                {[
                  c.equity_pct === null || c.equity_pct === undefined
                    ? "Sin equity"
                    : `Equity ${equity(c.equity_pct)}`,
                  c.committed_hours
                    ? `${numero(Number(c.committed_hours), 0)} h${
                        c.committed_hours_value ? ` valoradas en ${euros(Number(c.committed_hours_value))}` : ""
                      }`
                    : "Sin horas",
                  Number(c.committed_cash ?? 0) > 0 ? `Financiación ${euros(Number(c.committed_cash))}` : "Sin financiación",
                  c.duration_months
                    ? `${c.duration_months} meses${c.starts_on ? `, ${fecha(c.starts_on)} — ${fecha(c.ends_on)}` : ""}`
                    : "Duración sin fijar",
                ].join(" · ")}
              </p>
              {c.committed_hours_value_motivo ? (
                <p className="text-secundario">Otro valor que el calculado: {c.committed_hours_value_motivo}</p>
              ) : null}
              {c.other_commitments ? <p className="text-secundario">{c.other_commitments}</p> : null}
              {firmantes.length ? <p className="text-secundario">Firman: {firmantes.join(", ")}</p> : null}
              {v.cambios ? (
                <p className="text-secundario">
                  {v.cambios.length
                    ? `Cambió: ${v.cambios.map((x) => `${x.campo}, de ${x.antes} a ${x.despues}`).join("; ")}.`
                    : "Sin cambios respecto a la anterior."}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </details>
  );
}
