import { generarPdfMentor } from "@/lib/mentor-pdf";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";

/**
 * Lo que firmó un mentor, en PDF. Con la sesión de quien lo pide: RLS deja
 * leerlo a él y a dirección, y a nadie más le dice ni que existe.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await personaActual())) return new Response("Tu sesión ha caducado. Vuelve a entrar.", { status: 401 });
  const noEsta = () => new Response("Ese documento no está, o no lo puedes ver.", { status: 404 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return noEsta();

  const supabase = await clienteServidor();
  const { data: d } = await supabase.from("mentor_documentos").select("*").eq("id", id).maybeSingle();
  if (!d) return noEsta();

  // De un sustitutivo, el Anexo I que valía cuando se firmó
  const { data: anterior } =
    d.tipo === "anexo_i"
      ? await supabase
          .from("mentor_documentos")
          .select("contrafirmado_at")
          .eq("profile_id", d.profile_id)
          .lt("numero", d.numero)
          .not("contrafirmado_at", "is", null)
          .order("numero", { ascending: false })
          .limit(1)
          .maybeSingle()
      : { data: null };

  const pdf = await generarPdfMentor({
    id: d.id,
    texto: d.texto,
    hash: d.texto_hash,
    version: d.plantilla_version,
    documento: d.firmante_documento,
    mentor: { nombre: d.firmante_nombre, correo: d.firmante_correo, cuando: d.firmado_at, ip: d.firmado_ip, navegador: d.firmado_ua },
    iwl: d.contrafirmado_at
      ? {
          nombre: d.contrafirmante_nombre ?? "",
          cargo: d.contrafirmante_cargo,
          correo: d.contrafirmante_correo,
          cuando: d.contrafirmado_at,
          ip: d.contrafirmado_ip,
          navegador: d.contrafirmado_ua,
        }
      : null,
    sustituyeAlDel: anterior?.contrafirmado_at ?? null,
    generado: new Date().toISOString(),
  });
  // Una cabecera solo admite ASCII
  const quien = d.firmante_nombre.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "");
  const nombre = `IWL_${d.tipo === "acuerdo" ? "AcuerdoMentor" : "AnexoI_Mentor"}_${quien}.pdf`;
  return new Response(Buffer.from(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${nombre}"`,
      "cache-control": "private, no-store",
    },
  });
}
