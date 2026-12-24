import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

/**
 * La tipografía de titulares de inceptionwomanlab.es.
 *
 * Expandida y pesada, en mayúsculas y muy apretada: es lo que da a la marca
 * su cara, más que el color, que la plataforma ya compartía. Se usa solo en
 * los titulares grandes —el nombre de un proyecto, el título de un informe—
 * porque en un texto largo o en una tabla densa cansa la vista.
 *
 * Las tres fuentes van en `app/fuentes/`, con su licencia (SIL OFL), y no se
 * descargan de Google al compilar: una compilación en Vercel falló dos veces
 * porque no llegó a bajarlas. Son variables, con el mismo eje de peso que
 * servía Google.
 *
 * Zalando va entera, solo pasada a woff2: tiene «Zalando» como nombre
 * reservado y la OFL cuenta recortarla como modificarla, lo que obligaría a
 * renombrarla. Montserrat y Roboto Mono van recortadas a los mismos rangos
 * que servía Google: latín, latín extendido, vietnamita y cirílico, y griego
 * en la monoespaciada.
 *
 * Se regeneran con `scripts/fuentes.sh`, nunca a mano: con las opciones de
 * recorte por defecto el texto se pinta distinto, aunque nada lo parezca.
 */
const zalando = localFont({
  src: "./fuentes/ZalandoSansExpanded.woff2",
  variable: "--font-titular",
  // Google solo servía 600 y 700: con el rango, un 800 sigue saliendo en 700
  weight: "600 700",
  display: "swap",
  // Google no tenía métricas de reserva para ella, así que no se ajustaba
  adjustFontFallback: false,
});

const montserrat = localFont({
  src: "./fuentes/Montserrat.woff2",
  variable: "--font-montserrat",
  weight: "100 900",
  display: "swap",
});

const robotoMono = localFont({
  src: "./fuentes/RobotoMono.woff2",
  variable: "--font-roboto-mono",
  weight: "100 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Plataforma IWL",
  description:
    "Business plan vivo, due diligence vivo y seguimiento de la cohorte de Inception Woman Lab.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${zalando.variable} ${montserrat.variable} ${robotoMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
