# Revisión

Respuestas y encargos para Claude Code. La entrada más reciente arriba. Se trabaja sobre la última.

---

## 2026-12-30 · IWL usa Google Workspace en inceptionwlab.es: enlaces de Meet automáticos

Rodrigo lo confirma. Con esto, **el enlace de la reunión lo crea Google** al confirmarse la fecha, y es la primera opción. La sala fija y Jitsi quedan de reserva, en ese orden, por si la integración falla o no está configurada.

**Cómo**
1. **Una sola cuenta organizadora en inceptionwlab.es**, por ejemplo `iwl@inceptionwlab.es` (o una `reuniones@` si Rodrigo prefiere crearla). En su calendario se crean todos los eventos. Ojo: las cuentas del equipo en la plataforma son `@niage.es`, otro Workspace, así que no se puede crear el evento en el calendario de cada uno. Van como invitados.
2. **Cuenta de servicio de Google Cloud con delegación de dominio**, limitada al alcance `https://www.googleapis.com/auth/calendar.events` y usada **solo** en nombre de esa cuenta organizadora.
3. **Al confirmarse la franja**: evento en ese calendario con título «Reunión IWL · {startup}», la hora elegida en hora de Madrid, la descripción con el enlace a la ficha (solo para IWL) y **`conferenceData.createRequest` de Meet**. El enlace que devuelve Google se guarda en la reunión.
   · Invitados: la candidata y las personas de IWL de esa reunión.
   · **Quién manda la invitación:** decide entre el correo de la plataforma con su `.ics` o la invitación de Google (`sendUpdates`), pero que no lleguen dos. Propón uno y explícalo.
4. **Si cambia la hora o se cancela**, se actualiza o se borra el evento.
5. **Si Google falla**, no se bloquea nada: se usa la sala fija o Jitsi, queda en «Qué ha pasado» y dirección recibe un aviso.
6. **Claves:** el JSON de la cuenta de servicio va **solo en las variables de entorno de Vercel**. Nunca en el repositorio, en la bitácora ni en el chat.

**Lo que tiene que hacer Rodrigo** (dale los pasos exactos, en orden y con los nombres de los menús, en la bitácora):
· en Google Cloud, crear el proyecto, activar la API de Calendar y crear la cuenta de servicio con su clave;
· en la consola de administración de Google Workspace de inceptionwlab.es, autorizar la delegación de dominio para ese cliente y ese alcance;
· confirmar qué cuenta organizadora se usa;
· pegar las variables en Vercel y desplegar.

Constrúyelo con la integración apagada por defecto. Se enciende sola cuando existen las variables. Prueba con Google simulado en local y una prueba manual en producción que hará Rodrigo.

---

## 2026-12-30 · Propuesta visible: bien. Tus tres preguntas

1. **El texto del Acuerdo de incorporación** lo valida Luciana, también la variante para quien todavía no tiene sociedad. Hasta entonces, la propuesta dice que el Acuerdo va aparte, como lo dejaste. No uses el borrador de Drive.
2. **Contrafirma** la misma persona que los Acuerdos de mentor, la elegida en Programa: sí.
3. **Correo a la fundadora cuando IWL contrafirma: sí.** «Acuerdo firmado: ya formáis parte del programa de IWL», con el PDF firmado por las dos partes y el enlace a su proyecto. Si al contrafirmar la compañía pasa a «Seleccionada», que el correo lo diga así.

Después, la entrada de Reuniones.

---

## 2026-12-30 · URGENTE: la fundadora recibe «Acuerdo propuesto» y no encuentra la propuesta en ningún sitio

Rodrigo, en producción: propone el Acuerdo a una preseleccionada. El correo «Acuerdo propuesto» llega, el enlace abre su cuenta (`/proyecto`), pero **no hay nada del Acuerdo ni de la propuesta**: ni en el inicio ni en ninguna pestaña.

El correo sale para las fundadoras de la compañía (`fundadorasDe`), así que está enlazada. Por el código, en `/proyecto` solo aparece `EntradaFundadora` con el estado del último Anexo, y la propuesta en sí vive en «Programa y Anexo». **Lee producción sin tocar nada** (la compañía, el estado de su Anexo, `anexo_versiones` y qué deja leer RLS a esa fundadora) y dime en la bitácora qué pasa. Posibles causas: RLS no le deja leer el Anexo propuesto mientras es preseleccionada, la pestaña no se le enseña en preselección o `EntradaFundadora` no lo dice.

Lo que tiene que pasar:
1. **El enlace del correo lleva directo a la propuesta** (`/proyecto/programa#propuesta` o donde viva), no al inicio.
2. **En su inicio, arriba, en «Te toca»: «Revisa la propuesta de Acuerdo de IWL»**, con el botón que lleva a ella. Mientras esté sin responder, no se va.
3. **La propuesta se ve entera**: el Acuerdo, el Anexo (horas, financiación, equity) y la hoja de ruta, cada uno en PDF y en pantalla. Con «Qué ha cambiado» desde la segunda versión. Con **«Comentar»** y **«Aceptar la propuesta»**, y después la **firma**.
4. **Su menú enseña la sección** donde está la propuesta también cuando es preseleccionada. Si hoy esa pestaña solo existe después de firmar, ábrela en preselección para la propuesta y lo que necesite.
5. **Prueba e2e de punta a punta, con la sesión de la fundadora**: dirección propone, ella abre el enlace del correo, ve la propuesta, comenta, IWL saca una versión 2, ella ve qué cambió, acepta y firma, IWL contrafirma. Hoy no hay ninguna prueba que lo vea desde su lado, y por eso ha llegado roto.

Va antes que lo demás. Rodrigo despliega en cuanto esté.

---

## 2026-12-30 · Reuniones: el enlace de la videollamada no se pide al proponer, y sale solo al confirmar

Rodrigo: al proponer una reunión con varias franjas, la plataforma exige ya el enlace de Meet (`proponerReunion`: «Falta el enlace de la videollamada»). Con la hora sin decidir no tiene sentido crear un enlace, y crearlo a mano es trabajo de más.

1. **Al proponer, el enlace no se pide.** Se proponen las franjas y el formato (videollamada o presencial; si es presencial, la dirección). Nada más.
2. **Al confirmarse la franja** (la elige ella o IWL acepta una contrapropuesta), **el enlace se pone solo**, en este orden:
   a. **La sala fija de quien organiza.** En Mi cuenta, cada persona de IWL puede guardar **«Mi sala de reuniones»**: su enlace permanente de Google Meet, Zoom o Teams. Si quien propuso la reunión la tiene, se usa esa.
   b. **Si no tiene sala fija**, la plataforma **genera una sala de Jitsi** única para esa reunión (`https://meet.jit.si/IWL-<algo aleatorio difícil de adivinar>`). Sin cuentas ni configuración, y se abre en el navegador.
   c. Quien organiza puede **cambiar el enlace a mano** después, si prefiere otro. Si lo cambia, se avisa a ella con el nuevo.
3. **El correo de confirmación** a ella y a las personas de IWL lleva el enlace y el `.ics` (eso ya existe). Así cada uno lo tiene en su calendario con el enlace dentro.
4. En la ficha, la reunión confirmada enseña el enlace con «Unirse» y «Copiar».
5. **Google Meet automático**, con un evento en el calendario de IWL y el enlace creado por Google, solo si IWL usa Google Workspace en inceptionwlab.es. Rodrigo lo confirmará. **No lo construyas ahora**: pon en la bitácora qué haría falta (cuenta de servicio, delegación, calendario de quién) para decidir después.

Revisa las guías y `docs/AVISOS.md`. Prueba e2e: proponer sin enlace, ella elige franja y aparecen el enlace de Jitsi o la sala fija y el `.ics`.

---

## 2026-12-28 · Alta de mentores: cuenta, Acuerdo de colaboración firmado en la plataforma y sus documentos

IWL da de alta al mentor, y el mentor firma en la plataforma su **Acuerdo de Colaboración de Mentor/a**. El Acuerdo queda en su sección, visible para él y para dirección.

**Plantilla:** `Drive › 11- INCEPTION WOMAN LAB › PLANTILLAS › IWL_AcuerdoMentor_PlantillaPlataforma_ES_v1_20261228.md`. Está en el mismo formato de marcas que el NDA y sale del docx v12 con tres correcciones:
· NIF B27646355 (el docx traía el erróneo B27646559);
· la comparecencia de IWL, la misma del NDA;
· protección de datos a iwl@inceptionwlab.es.
Sin «por duplicado», y la fecha va en el registro de firmas. Lleva el Acuerdo y su **Anexo I** (perfil del mentor). **El texto lo valida Luciana.**

Marcas: `{{lugar}}`, `{{nombre_apellidos}}`, `{{documento}}`, `{{domicilio}}`, `{{correo}}`, `{{telefono}}`, `{{trayectoria}}`, `{{areas}}`, `{{sectores}}`, `{{disponibilidad}}`, `{{relaciones}}`, `{{perfil_publico}}`.

### Primera fase: el Acuerdo marco y el Anexo I

1. **Plantilla en Administración → Programa**: «Plantilla del Acuerdo de mentor», con el mismo editor, las mismas versiones y la misma validación que el NDA (corchetes que bloquean el envío, marcas desconocidas). Cárgala desde el fichero de Drive en la semilla local. En producción la carga Rodrigo desde la pantalla.
2. **Alta**: en Personas y accesos → Internos, **«Dar de alta a un mentor»**, con nombre, apellidos y correo. Se crea la cuenta y le llega el correo para elegir contraseña, con el modo pruebas como siempre. Estado: **«Invitado · Acuerdo pendiente»**.
3. **Al entrar por primera vez**, el mentor solo ve una cosa: **«Tu Acuerdo de colaboración con IWL»**.
   · Completa los datos del Anexo I: documento, domicilio, teléfono, trayectoria, áreas de especialización, sectores (las cuatro líneas de la tesis más «Otros»), disponibilidad, relaciones de la cláusula 10.1 (puede decir «Ninguna») y LinkedIn u otro perfil público. Con foto si quiere, como el resto de cuentas.
   · Ve el Acuerdo y el Anexo I completados con sus datos, y una línea para dudas: iwl@inceptionwlab.es.
   · **Firma** con el mismo mecanismo que el Acuerdo de una compañía: registro de firma con nombre, documento, fecha y hora, versión de la plantilla y hash.
4. **Contrafirma de IWL**: aviso a dirección, «Contrafirma el Acuerdo de mentor de X», que lleva al botón. Firma IWL como «María Luciana Patiño, Administradora», que es quien aparece en el texto. Decide tú si solo puede contrafirmar Luciana o cualquiera de dirección en su nombre, y explícalo en la bitácora.
5. **Hasta que firmen las dos partes, el mentor no tiene acceso a nada de ninguna compañía.** No se le puede asignar como mentor (principal ni secundario) ni ve fichas ni adjuntos. Lo impone la base. Es la confidencialidad de la cláusula 9. En el alta paso a paso: «Cuenta creada · Acuerdo firmado por él · Contrafirmado por IWL».
6. **Documentos**:
   · **El mentor**, en Mi cuenta → «Mis documentos»: su Acuerdo y su Anexo I en PDF, con el registro de firmas.
   · **Dirección**, en Personas → la ficha del mentor: los mismos documentos, el estado y la fecha de cada firma.
   · Mismo formato de PDF que el NDA y el Anexo de las compañías.
7. **Cambiar el perfil después de firmar**: si edita datos del Anexo I, se genera un **Anexo I sustitutivo** que firman los dos. Mientras tanto vale el firmado. El historial se conserva.
8. **Mentores que ya existen** (con cuenta y sin Acuerdo en la plataforma): la próxima vez que entren, el mismo flujo. Si ya tienen compañías asignadas, no se les corta el acceso de golpe: aviso a dirección con la lista, y una semana de margen. Dilo en la bitácora antes de hacerlo.

### Segunda fase: el Anexo II por proyecto (solo el plan, sin código)

El Anexo II se firma por cada proyecto asignado: proyecto, sociedad, condición (Principal o Especialista), dedicación por periodos, tarifa (60 €/h por defecto), modalidad que elige el mentor (en metálico, en participación o mixta) y porcentaje. El texto está en el docx v12, en Drive › PLANTILLAS. Pon en la bitácora un plan para:
· generarlo al asignar un mentor a una compañía y firmarlo los dos;
· enlazar la dedicación con las horas de sus sesiones, para su factura mensual en metálico;
· usar la columna reservada para el equity de mentores con el porcentaje del Anexo II. **Ojo:** el contrato dice que el derecho se reconoce **íntegro desde la firma del Anexo II, sin consolidación** (5.10), con prorrata solo si cesa (7.3). No va ligado a hitos.
· **Nombres:** la plataforma dice «mentor principal / secundario» y el contrato dice «Mentor Principal / Mentor Especialista». Propón cómo casarlos. Rodrigo decide.

Capturas del flujo del mentor (datos, vista previa, firma), de la contrafirma y de «Mis documentos», en escritorio y móvil. Va **antes** que la entrada del 28 dic sobre el acceso de la fundadora; después, esa.

---

## 2026-12-28 · «Crear su cuenta y enviar el acceso» no dice nada: el estado del acceso tiene que quedarse a la vista

Luciana, desde su cuenta de dirección, pulsó «Crear su cuenta y enviar el acceso» en una preseleccionada. **No salió ningún mensaje**, y a la fundadora no le llegó nada.

`volverAEnviarAcceso` devuelve un mensaje para cada caso (enviado, retenido, sin enviar), pero llama a `refrescar(id)` y `revalidatePath`. Lo más probable es que, al refrescar, el bloque cambie (ya `tieneCuenta`) y el formulario se desmonte con su mensaje, que es lo que el comentario de `EnviarAcceso` intentaba evitar. Compruébalo con la prueba e2e en la compilación de producción, no en `next dev`.

Arreglo:
1. **El estado del acceso no puede depender de un mensaje efímero.** En el bloque de acceso de la ficha (y en el alta paso a paso), una línea fija que se lee del último correo de acceso en `correos`:
   · «Acceso enviado el 28 dic a las 11:02 a fundadora@… · **Enviado**»;
   · «… · **Retenido por el modo pruebas**», con «Ver el correo», que lo abre como habría llegado, y el enlace para copiarlo;
   · «… · **No ha salido**: {error}», con «Reintentar».
   Y si tiene cuenta, si ya entró y si cambió la contraseña.
2. Además, que el mensaje de la acción se vea; si el árbol cambia, como aviso que no se desmonta.
3. **Si no hay ningún correo de acceso en `correos`** para esa candidatura después de pulsar, es un fallo: compruébalo y dime en la bitácora qué pasaba.
4. Lee producción sin tocar nada: la última preseleccionada, si tiene cuenta, y qué hay en `correos` para ella (estado y error). Ponlo en la bitácora.

Prueba e2e sobre la compilación de producción: crear la cuenta y ver la línea de estado sin recargar.

---

## 2026-12-26 · Versiones y adjuntos: bien. Tus dos preguntas

1. **Proponer el Acuerdo sin hoja de ruta: no.** La propuesta lleva las tres cosas: Acuerdo, Anexo y hoja de ruta. El botón de proponer queda desactivado con «Falta generar la hoja de ruta» y enlace al asistente, y la base tampoco lo deja.
2. **Vídeo como prueba: mejor como enlace que como archivo.** Un vídeo de demostración rara vez cabe en 25 MB. Añade a /presentarse un campo opcional **«Enlace a una demo»** (YouTube, Vimeo, Loom, Drive o cualquier `https://`), que cuenta como prueba del estadio igual que un documento: con un documento **o** un enlace basta. En Embudo se ve con «Abrir» y queda en «Qué ha pasado» como los adjuntos. No subas vídeos al almacenamiento.

Commit aparte. Después, nada más pendiente de la parte 2. Pon en la bitácora un resumen de todo lo que queda por desplegar.

---

## 2026-12-25 · Pasos y cuenta automáticos: bien. Tus dos preguntas

1. **Plazos del aviso «¿La llevamos a comité o la descartamos?»:** sí, 7 días para el aviso y 14 para vencido. Que se puedan cambiar en Administración → Programa, como el tope del diagnóstico.
2. **Candidaturas del proceso anterior en producción:** compruébalo tú leyendo la nube, sin tocar nada. Después de la limpieza del 21 dic todas deberían ser del proceso nuevo, con el NDA aceptado. Si no queda ninguna, **quita la firma desde la ficha** y lo que solo servía a ese proceso (el estado «NDA enviado» en pantallas, «Registrar el NDA firmado fuera» y similares), en un commit aparte. Si queda alguna, dime cuál antes de quitarlo.

Después, en commits aparte: Personas y accesos, versiones de la propuesta y adjuntos múltiples.

---

## 2026-12-25 · Cada paso del embudo avanza solo, con la acción que lo cumple

Rodrigo: pasar de una etapa a otra tiene que ocurrir **solo**, en cuanto se cumple lo que la define, no con un «Pasar a» manual. Regla general: **el paso cambia con la acción que lo cumple.** Las únicas decisiones humanas son las que de verdad lo son: descartar, y lo que decide un comité.

| De | A | Cuándo, solo |
|---|---|---|
| NDA aceptado, sin enviar | Presentada | Al enviar la candidatura y pasar el filtro (ya es así) |
| Presentada | En revisión | La primera vez que alguien de IWL abre la ficha o un adjunto |
| En revisión | Reunión | Al proponer la primera reunión |
| Reunión | Comité de preselección | Al guardar el acta del comité de preselección |
| Comité de preselección | Preseleccionada | Al cerrarse el acta con «preseleccionada»: se crea la cuenta y sale el correo (entrada anterior) |
| Comité de preselección | Descartada | Al cerrarse el acta con «descartada»: sale el mensaje |
| Preseleccionada | Comité de selección | Al guardar el acta del comité de selección |
| Comité de selección | Propuesta de Acuerdo | Al cerrarse el acta con «entra» (ya es así) |
| Comité de selección | Descartada | Al cerrarse el acta con «no entra» |
| Propuesta de Acuerdo | Seleccionada | Al firmar las dos partes (ya es así) |

Y además:
1. **Avisos cuando algo está listo para el paso siguiente**, que llevan al botón:
   · a dirección, cuando una preseleccionada tiene **todo el due diligence obligatorio validado**: «Lista para el comité de selección»;
   · cuando una reunión ya se celebró y tiene notas, y lleva tiempo sin acta de comité: «¿La llevamos a comité o la descartamos?». Elige un plazo razonable y dilo.
2. **Descartar** sigue siendo manual en cualquier paso, con motivo y mensaje.
3. **Fuera «Pasar a» y «Moverla a» como forma normal de avanzar.** Queda un **«Corregir el paso»** solo para dirección, con motivo obligatorio, que queda en «Qué ha pasado». Sirve para arreglar un error, no para avanzar. No puede llevar a Preseleccionada, Propuesta de Acuerdo ni Seleccionada, porque esos pasos los dan las actas y las firmas.
4. «Qué ha pasado» dice por qué cambió cada paso: «Pasó a En revisión: Laura Gleizer abrió la ficha».
5. Las guías y `docs/AVISOS.md`, al día.

Va en la parte 2, con la cuenta automática. Prueba de punta a punta del recorrido sin un solo «Pasar a».

---

## 2026-12-25 · La cuenta de la preseleccionada se crea sola al cerrarse el acta

Rodrigo, probando con «hola hola» (en comité): ve «Cuenta creada · Por hacer» y no sabe qué tiene que pasar para que la fundadora pueda cargar el due diligence. Hoy hacen falta tres cosas que nadie le cuenta: guardar el acta, que **firmen todos los miembros**, y después pulsar **«Dar acceso»** en la ficha.

El proceso dice que la preseleccionada ya tiene cuenta. Así que:

1. **Al cerrarse el acta de preselección** (con la última firma), la plataforma **crea la cuenta de la fundadora y le manda el correo** con el enlace para elegir su contraseña, sin más clics. Respeta el modo pruebas: con una dirección de fuera de la lista, la cuenta se crea y el correo queda retenido, como siempre.
2. **«Dar acceso» se queda solo para repetir el envío** si el correo no llegó, con el texto «Volver a enviar el acceso». La contraseña temporal no se enseña en pantalla. Si hace falta una, sale por `cuentas:nube -- --reponer`, como ahora.
3. **El alta paso a paso dice qué falta y quién lo hace**, en cada estado:
   · en comité, sin acta: «Falta el acta del comité de preselección» y el botón para redactarla;
   · acta guardada, sin todas las firmas: «Faltan las firmas de N y M», con sus nombres;
   · acta cerrada: «Cuenta creada · Acceso enviado el 25 dic a {correo}»;
   · y después, «Primer acceso» y «Contraseña cambiada», como ahora.
4. A cada miembro del comité con firma pendiente le llega un aviso que lleva al botón exacto: «Firma el acta del comité de preselección de «hola hola»».
5. Guías de dirección y equipo: cuenta este camino en tres líneas.

Va en la parte 2.

---

## 2026-12-25 · Administración → Personas y accesos: dos pestañas, Internos y Fundadoras

Rodrigo: con varios proyectos, una sola lista de personas no se gestiona. Hoy la página tiene dos bloques, «con acceso» y «sin acceso», con todo el mundo mezclado.

**Dos pestañas:**

**1 · Internos**: la gente de IWL y de su red. Dirección, equipo, revisores de Niage y mentores.
· Filtro por papel arriba, con chips y su número: Dirección (2) · Equipo (2) · Niage (1) · Mentores (N).
· Cada fila: nombre, correo, papel, de qué compañías es mentor o revisor (si lo es), último acceso y estado (activa, sin entrar todavía, sin acceso). Acciones en el menú ⋯, las mismas de hoy.
· «Dar de alta a una persona» se queda aquí: es donde se crean internos.

**2 · Fundadoras**: las cuentas de los proyectos, **agrupadas por proyecto**.
· Un grupo por proyecto, con su nombre y su estado: preseleccionada, seleccionada (en el programa), descartada o cerrada. Dentro, sus personas: fundadoras y lectores externos, cada una con correo, último acceso y estado.
· Filtro por estado del proyecto, con chips y su número. Por defecto, «En curso» (preseleccionadas y seleccionadas). Las descartadas y cerradas, a un clic.
· Una persona sin proyecto (por ejemplo, una fundadora cuya preseleccionada se descartó) sale en un grupo «Sin proyecto», al final, para poder decidir qué hacer con ella.
· Las candidatas que todavía no tienen cuenta no salen aquí: están en el Embudo.

**Las dos pestañas:**
· Buscador por nombre o correo arriba, que busca en la pestaña abierta.
· El número de personas en la etiqueta de cada pestaña.
· La pestaña abierta queda en la dirección (`#internos`, `#fundadoras`), para poder enlazarla, y se abre en Internos por defecto.
· Mismo estilo que Compañías y la hoja de ruta: tarjetas por grupo, filas con menú ⋯, sin formularios sueltos.

Va en la parte 2, con lo demás. Capturas de las dos pestañas, con la semilla, en escritorio y móvil.

---

## 2026-12-24 · Dos comités, primera parte: bien. Tus dos preguntas

Bien la primera parte, la simulación de la migración y las fuentes con sus licencias. Rodrigo despliega ahora (d57f9fb y b26e989).

1. **Firmar desde la ficha de la candidatura, solo para las del proceso anterior: sí.** Las nuevas pasan por los dos comités. Después de la limpieza no queda ninguna del proceso anterior en producción. Si lo confirmas, quita esa vía en un commit posterior: menos caminos viejos.
2. **El mensaje de descarte de una preseleccionada sale solo al confirmar «Descartar».** Dirección lo escribe en el mismo formulario, ve una vista previa del correo y confirma. Así no hay mensajes olvidados. El «no entra» del comité de selección hace lo mismo: el mensaje se escribe en el acta y sale al firmarla. Si eso cambia cómo funcionan hoy los mensajes de las actas de preselección, iguálalos: el mismo comportamiento en los dos comités.

Sigue con las versiones de la propuesta, los adjuntos múltiples y las guías. Los despliegues los ejecuta Rodrigo.

---

## 2026-12-24 · Plan de los dos comités: aprobado. Respuestas a tus seis preguntas

El plan está bien, y bien visto el agujero de `puede_ver_expediente`. Adelante, en el orden que propones. Respuestas:

1. **La mentora y sus preseleccionadas:** sí, un bloque aparte en su Cartera, «Preseleccionadas que mentorizas», que no cuenta en nada. Desde ahí entra a la ficha.
2. **Los adjuntos para la mentora:** **todo lo que adjuntó la candidata** (prueba, deck, business plan, otros), desde que es su mentora, es decir, desde la preselección. Lo necesita para preparar la hoja de ruta, y está bajo su acuerdo de colaboración. El NDA, las actas y la due diligence societaria siguen fuera de su alcance, como ahora. Queda constancia de lo que abre, igual que con IWL.
3. **Comité de selección sin el due diligence completo:** se celebra con la advertencia «Faltan N documentos sin validar» y un motivo obligatorio. **Solo dirección.**
4. **Miembros del comité de selección:** por defecto, los mismos del de preselección de esa candidatura, editables.
5. **Altas a mano sin NDA: no hay más.** Toda candidatura entra por /presentarse con el NDA. Si IWL quiere invitar a alguien, le manda el enlace. Quita la vía de alta a mano en el Embudo, o, si sirve para algo que no veo, que genere una invitación a /presentarse con sus datos rellenos. En producción, después de la limpieza, no hay ninguna de ese tipo.
6. **`decisiones_incorporacion`:** en producción está vacía. **Bórrala en la misma migración**, siempre que la prueba de punta a punta (preselección → due diligence → comité de selección → propuesta → firma) pase. Menos caminos viejos.

**La candidatura de producción en «Preseleccionada»:** no la toques ni la devuelvas a «En entrada». Con el modelo nuevo, ese es justo su sitio. Que la migración la deje bien y lo compruebes en el simulacro.

**Despliegue de 4f9a66f:** lo hace Rodrigo ahora, antes de que empieces. Guarda también `docs/REVISION.md` con tu próximo commit.

Para las pasadas largas, `caffeinate -dimsu`.

---

## 2026-12-23 · El proceso de candidatas, como lo quiere IWL: dos comités y la preseleccionada no es compañía hasta que firma

Rodrigo ha repasado el proceso entero. La primera mitad coincide con la plataforma; la segunda no. **Este es el proceso**, y manda sobre lo que diga cualquier entrada anterior:

**A · Candidatura** (sin cuenta)
1. Dirección abre la convocatoria; el enlace es /presentarse.
2. La candidata acepta el NDA y presenta el proyecto, con el filtro automático como hasta ahora. **Puede adjuntar varios documentos**: la prueba del estadio (obligatoria salvo en idea) y, si quiere, deck, business plan y otros. Cada uno con su tipo y un límite de tamaño razonable.
3. IWL revisa lo adjunto (ver la entrada de los adjuntos) y **descarta una parte**.
4. Con las que quedan, **reunión** (o más de una). **Se descarta otra parte.**
5. **Comité de preselección**, con su acta: preseleccionada o descartada.

**B · Preseleccionada** (con cuenta provisional)
6. Al preseleccionarla tiene **cuenta** y mentor principal, y carga lo que se le pide: due diligence y, si es idea, el diagnóstico, más «Lo que ya tenéis».
7. IWL revisa lo que entrega y **tiene más reuniones con ella**. El mismo módulo de reuniones que en la candidatura (proponer franjas, elegir, notas) tiene que funcionar en esta fase.
8. **Comité de selección**, con su acta, **cuando el due diligence está completo y revisado**: «entra» o «no entra». Sin todo lo obligatorio validado, el comité no se puede celebrar (o se celebra con la advertencia «Faltan N documentos sin validar» y un motivo). **Sustituye a la «decisión de incorporación»**, que desaparece como paso aparte.

**C · Acuerdo**
9. Con «entra», dirección prepara la **propuesta** (Acuerdo, Anexo y hoja de ruta). Hay **reunión de negociación** y la propuesta puede cambiar: **versiones**. Ella ve la versión vigente, comenta, y ve qué ha cambiado respecto a la anterior.
10. **Si firman las dos partes, queda seleccionada** y es compañía de la cohorte. **Si no, descartada.**

**En cualquier momento desde la preselección, «Descartar»** (solo dirección, con motivo y mensaje para ella): se le cierra el acceso, sale de las listas y queda en el embudo como descartada en el paso donde estaba. Conserva la descarga de su NDA.

**Lo que cambia en pantalla**
· **«Compañía» solo después de firmar.** Antes es **preseleccionada**: aparece en el Embudo, no en Cartera, y no cuenta en las cifras de la cohorte. El objeto de la base puede seguir siendo el mismo (la hoja de ruta y el due diligence lo necesitan); lo que cambia es dónde se ve y cómo se llama.
· **El recorrido del Embudo:** Presentada → En revisión → Reunión → Comité de preselección → Preseleccionada (due diligence) → Comité de selección → Propuesta de Acuerdo → Seleccionada. Descartada, aparte, con el paso en que se cayó.
· Las guías (dirección, equipo, candidata y fundadora) y `docs/AVISOS.md` cuentan este proceso.

**Antes de escribir código**, pon en la bitácora un plan: qué tablas, estados y pantallas cambian, qué migración hace falta, qué se queda igual y qué riesgos ves, en particular al mover las preseleccionadas fuera de Cartera y al quitar `decisiones_incorporacion`. **Para ahí.** Rodrigo lo revisa antes de que empieces. Los dos arreglos pendientes (adjuntos y NDA en el recorrido) puedes hacerlos ya, porque encajan con esto.

---

## 2026-12-23 · El recorrido del Embudo todavía cuenta el NDA como un paso

Rodrigo, en producción: el recorrido enseña una candidatura «En revisión» y **«NDA aceptado: 0»**, aunque esa candidata aceptó el NDA. Y al final sale **«NDA enviado»**, que no tiene sentido desde que el NDA es lo primero.

La causa está en `lib/embudo.ts`:
· «NDA aceptado» es el código `borrador`: cuenta las que aceptaron y **no han enviado** la candidatura. Puesto como primera casilla del recorrido, se lee como «cuántas han aceptado el NDA». Como cada casilla cuenta dónde está cada una *ahora*, la que ya está en revisión no cuenta ahí.
· «NDA enviado» (`nda`) es del proceso de antes del 22 nov y sigue en `PASOS_ABIERTOS`.

Arreglo:
1. **El NDA deja de ser un paso del recorrido.** Todas las candidaturas lo tienen aceptado, porque sin él no existen. En la ficha y en cada fila del Embudo va como dato: «NDA aceptado el 22 dic», con su PDF.
2. **Las que aceptaron el NDA y no han enviado** salen fuera del recorrido, en una línea aparte: «2 han aceptado el NDA y no han enviado la candidatura», con su lista plegada. No son candidaturas todavía: no van al recorrido ni a los totales.
3. **Fuera «NDA enviado»** del recorrido, de `PASOS_ABIERTOS`, de los desplegables para mover de paso y de los avisos. Si queda alguna en ese estado, dilo en la bitácora; después de la limpieza no debería quedar ninguna. No hace falta tocar el enum si quitarlo complica la migración, pero desde ninguna pantalla se puede llevar a nadie ahí.
4. **«Preseleccionada»:** con el modelo nuevo, preseleccionar crea la compañía y pasa a entrada. Si «Preseleccionada» ya no es un sitio donde nadie se quede, quítala del recorrido también. Si sí lo es, cambia su descripción: ya no tiene sentido hablar de «registrar el NDA firmado fuera».
5. **Que se entienda qué cuenta cada casilla:** encima del recorrido, «Dónde está cada una ahora». El recorrido queda así: Presentada → En revisión → Reunión → Comité → En entrada → Acuerdo propuesto → Firmada. Descartada, aparte.
6. Revisa la guía de dirección y la de equipo, `docs/AVISOS.md` y los correos por si nombran «NDA enviado» o el NDA como paso.

Capturas del Embudo con una candidata en cada caso: sin enviar, en revisión y en entrada. Va en el mismo paquete que los adjuntos de la candidatura, y se despliega todo junto.

---

## 2026-12-23 · La candidatura: IWL tiene que poder abrir lo que ella adjunta

Rodrigo, probando en producción: una candidata adjunta un archivo al presentarse y, desde Embudo, IWL no lo puede abrir. Es justo lo que hace falta para decidir si pasa a revisión.

Lo que hay hoy en el código:
· `BloqueFiltro` enseña «Prueba del estadio» **solo con el nombre** (`leerFiltro` lee `candidatura_documentos(nombre)`), sin forma de abrirlo.
· La lista de documentos (`ExpedienteCandidata`) solo sale **si hay `peticiones`**, que es el flujo de antes del 10 nov. Una candidatura nueva no tiene, así que no se ve ningún adjunto.
· `abrirDocumentoCandidata` ya existe (URL firmada de 5 minutos, solo IWL). Falta usarla aquí.

Arreglo:
1. **En la ficha de la candidatura en Embudo, un bloque «Lo que ha adjuntado»**, siempre visible para IWL en cuanto haya algún documento, sea cual sea el estado: nombre, tipo, tamaño, fecha y para qué es («Prueba del estadio»). Cada uno con **«Abrir»**, que usa `abrirDocumentoCandidata` y lo abre en una pestaña nueva. Si el navegador puede enseñarlo (PDF, imagen), se ve sin descargar.
2. **En el bloque del filtro**, el nombre de la prueba del estadio pasa a ser un enlace que la abre igual, porque es ahí donde se decide «pasa / no pasa».
3. **Quién puede abrirlo:** dirección y equipo IWL. Una mentora no hasta la preselección. Desde la preselección ve lo que presentó la candidata, según lo decidido el 23 nov; revisa que eso incluye la prueba del estadio. Comprueba que la política de Storage del bucket `candidaturas` deja leer a esos papeles y a nadie más, con su prueba RLS.
4. **Queda constancia** en «Qué ha pasado» de quién abrió qué y cuándo. Es documentación de terceros bajo NDA.
5. Revisa si en el resto del recorrido (comité, entrada, due diligence) hay otro sitio donde se ve un nombre de archivo sin poder abrirlo, y arréglalo igual. Ponlo en la bitácora.

Prueba e2e: una candidata se presenta con un PDF y alguien de dirección lo abre desde Embudo. Capturas del bloque y del filtro. Después, los pasos para desplegar; Rodrigo despliega.

---

## 2026-12-22 · `--borrar-revision`: bien. Cierra el riesgo de `db:reset`

Bien hecho, y bien que no escribieras a mano una línea que hoy sería falsa. Rodrigo ejecuta el `--confirmar`.

Lo que contaste en el punto 3 hay que cerrarlo: **`db:reset` no puede tocar la nube nunca**, tenga quien lo ejecute las claves que tenga exportadas. Que `cuentas:revision`, cuando lo llama `db:reset`, compruebe que la URL es local (`127.0.0.1` o `localhost`) y, si no lo es, pare con error sin crear nada. A la nube solo se llega con `-- --nube` escrito a mano. Con su prueba: con la URL de la nube y sin `--nube`, falla sin tocar nada.

Commit aparte. Sigue en tu rama de trabajo.

---

## 2026-12-22 · Cuentas: fuera las de revisión; las de nonage.es se quedan

Rodrigo decide: **se borran solo las 8 cuentas de revisión** (`rodrigo+rev-admin`, `-equipo`, `-niage`, `-mentor1`, `-mentor2`, `-fundadora`, `-lector`, `-candidata`, todas `@niage.es`). **Se quedan las del equipo, también `rodrigo@nonage.es` y `luciana@nonage.es`.**

`--limpiar` hace justo lo contrario (borra las de nonage.es y conserva las de revisión), así que no sirve tal cual:

1. Añade a `cuentas:nube` la opción **`--borrar-revision`**: simulacro por defecto y `--confirmar` para borrar. Borra exactamente las cuentas de `REVISION` en `cuentas-lista.mjs`, por correo exacto y no por prefijo, con su perfil y sus vínculos, y deja constancia en `docs/constancia/`. No toca ninguna otra cuenta.
2. Antes de borrar, el simulacro dice qué deja cada cuenta (acciones, comentarios, actas) y si algo impide borrarla.
3. **Para que no vuelvan solas:** mira si algún script o despliegue (`cuentas:revision`, `sembrar:nube`, pruebas contra la nube) las recrea, y dilo en la bitácora. Se podrán volver a crear con `npm run cuentas:revision` cuando Rodrigo lo pida.
4. `.accesos-revision.md` se queda, pero con una línea arriba: «Cuentas borradas en la nube el 22 dic; vuelven con `npm run cuentas:revision`».
5. Ejecuta solo el simulacro contra la nube y dale a Rodrigo el comando con `--confirmar`. **Lo ejecuta él.**

---

## 2026-12-22 · Desplegado. Fuentes en el repositorio, y la limpieza la ejecuta Rodrigo

Bien el despliegue y bien comprobado en producción. Dos cosas:

1. **Fuentes: sí.** Pon Zalando Sans Expanded, y cualquier otra fuente que hoy se descargue de Google al compilar, en el repositorio con `next/font/local`. Antes comprueba que su licencia permite incluirla (si es SIL OFL, sí) y deja el fichero de la licencia junto a la fuente. Que la compilación no dependa de ningún servicio externo. Y que no cambie nada visible: mismas variantes y mismos pesos.
2. **Producción la toca Rodrigo.** El despliegue de hoy lo has hecho tú. Si te lo pidió él, vale, pero la regla sigue siendo la misma: `db push`, `vercel --prod` y cualquier `--confirmar` contra la nube los ejecuta Rodrigo, salvo que en ese momento te diga expresamente que lo hagas tú. **`nube:vaciar --confirmar` en concreto, no.**

Sigue en tu rama de trabajo. El commit cc0d3a1 sube con el próximo push.

---

## 2026-12-21 · Convocatoria y limpieza: bien. Tus cinco preguntas

Bien las dos, y bien que pararas antes de borrar en la nube. Respuestas:

1. **`luciana@nonage.es` y `rodrigo@nonage.es`:** lo decide Rodrigo. Hasta que conteste, **no se borran**.
2. **Cuentas de revisión** (candidata, fundadora, lector): se quedan sin vínculo. No las reenganches ahora. Cuando Rodrigo termine su prueba desde cero, ya se verá si se vuelven a enganchar a una compañía nueva.
3. **`muestras.mjs`: se retira**, con lo que dependa de él en `cuentas-revision.mjs`. Las muestras del flujo antiguo ya no sirven, y para probar está la prueba de Rodrigo. Si `cuentas-revision.mjs` necesita algo, que lo cree con el flujo nuevo o que no lo cree.
4. **El texto de la convocatoria** lo escribe Luciana desde el Embudo. Tú no lo rellenes.
5. **«Qué falta»: sí**, todos los hitos pendientes del tramo en curso, no solo los que condicionan invertible, más los que arrastra de tramos anteriores. Los «Para invertible» del tramo 4 llevan su chip cuando toque.

Despliegue: lo hace Rodrigo cuando pasen las dos pasadas de interfaz, con la otra pila de Docker parada. Ojo: estos commits van directos en `main`, no en la rama de trabajo. A partir de ahora vuelve a trabajar en `worktree-limpiar-cuentas-nube` (o en una rama nueva) y deja `main` para lo desplegado.

---

## 2026-12-21 · Limpieza de producción: fuera todas las candidaturas y compañías, sin muestras

La convocatoria era la fecha: Luciana puso una pasada. El arreglo de la entrada URGENTE sigue haciendo falta, para que no vuelva a pasar.

Rodrigo quiere probar el recorrido entero desde cero con los distintos usuarios. Decidido:
· **Se borran todas las candidaturas y todas las compañías**, también las de demostración (`is_demo`). **Sin muestras.**
· **Se queda** todo lo demás: cuentas, cohortes, hoja de ruta del programa (tramos e hitos), plantillas (NDA, Acuerdo, Anexo), tarifas, configuración y el modo pruebas del correo.

Usa `scripts/nube-vaciar.mjs`, pero es del 5 de noviembre y **no conoce el modelo nuevo**: habla de fases y recorridos, que ya no existen, y crea muestras con el flujo antiguo. Antes de usarlo:

1. **Ponlo al día con el esquema actual.** Aceptaciones del NDA y sus PDF, filtro y recomendaciones, listas de entrada, hojas de ruta de cada compañía y sus hitos y evidencias, sesiones y actas, aportación y horas, avisos, cierres e histórico, y todo lo que guarde ficheros en Storage. Lo que no caiga en cascada se borra explícitamente, en el orden que pida la base. Nada de borrar a ciegas tablas de configuración.
2. **Opción `--sin-muestras`:** no crea las muestras y borra también lo `is_demo`.
3. **Cuentas.** En el simulacro, lista aparte las cuentas de candidatas y fundadoras que se quedarían sin candidatura ni compañía. Si Rodrigo vuelve a presentarse con el mismo correo, una cuenta vieja puede estorbar. **No las borres en este script.** Rodrigo decide con la lista, y se borrarían con `cuentas:nube -- --limpiar`. Las de dirección, equipo y mentores no se tocan nunca.
4. **Copia en Drive.** Si la copia en la unidad compartida ya está activa, di en el simulacro qué quedaría allí. El script no borra nada de Drive.
5. **Seguros:** los que ya tiene (se niega en local sin `--local`, se niega si `rodrigo@niage.es` no funciona), la constancia en `docs/constancia/` antes de borrar y la fila en el registro de actividad.
6. Pruébalo en local con `--local` contra una copia de la semilla y con pruebas, y después **ejecuta solo el simulacro contra la nube** (sin `--confirmar`). Pon en la bitácora los totales por tabla y la lista de cuentas del punto 3.

**No ejecutes `--confirmar` contra la nube.** Lo ejecuta Rodrigo cuando haya visto los números. Dale el comando exacto.

---

## 2026-12-21 · URGENTE: Luciana abre la convocatoria y /presentarse dice que no hay ninguna

Luciana abre la convocatoria en Embudo, pulsa Guardar, comparte el enlace de /presentarse y la página dice «Ahora mismo no hay ninguna convocatoria abierta».

**Causa más probable (compruébala):** Embudo y /presentarse no usan la misma regla.
· `app.convocatoria_abierta()` (la de /presentarse) exige `convocatoria_abierta` **y** `convocatoria_cierra is null or >= current_date`.
· Embudo (`cohortes.find((c) => c.convocatoria_abierta)`) solo mira la casilla y dice «está abierta hasta el {fecha}» aunque esa fecha ya haya pasado.
· El formulario rellena «Cierra el» con la fecha que ya tenía la cohorte (`defaultValue={cohorte?.cierra}`). Si la cohorte conserva una fecha de cierre de la convocatoria anterior, Luciana pone «Sí», guarda sin tocar la fecha, Embudo le dice que está abierta y la página pública la ve cerrada.

Antes de arreglar, mira en producción (solo lectura) la `convocatoria_cierra` de la cohorte y dilo en la bitácora. Si no es eso, busca la causa real y no apliques este arreglo a ciegas.

Arreglo:
1. **Una sola regla.** Embudo, el desplegable de cohortes («· abierta») y /presentarse usan la misma función, `convocatoria_abierta()` u otra común, para decidir si está abierta. Si está marcada pero la fecha ya pasó, Embudo lo dice: «Marcada como abierta, pero cerró el 30 sept: cambia la fecha de cierre».
2. **Guardar no puede dejarla abierta con una fecha pasada.** Si «Admite candidaturas» es Sí y «Cierra el» es anterior a hoy, el guardado falla con ese mensaje en el campo de la fecha. Usa la fecha de Madrid, no la UTC: una convocatoria que cierra hoy admite hasta las 23:59 de hoy en Madrid. Revisa también `current_date` en la función.
3. **Después de guardar, la pantalla enseña el enlace** a /presentarse con «Copiar enlace» y una comprobación: «La página pública admite candidaturas: sí/no», leída con la misma función que usa la página.
4. **«Qué lee quien se presenta» se borra al guardar:** el `AreaTexto` no tiene `defaultValue`, así que cada guardado pone el texto a vacío. Que cargue el texto actual de la cohorte.
5. Una prueba e2e con una cohorte que tiene fecha de cierre pasada: abrirla sin cambiar la fecha tiene que fallar con el mensaje, y con la fecha en el futuro /presentarse tiene que enseñar el formulario.

Commit aparte, con los pasos para que Rodrigo despliegue. Si lleva migración, con `db push`.

---

## 2026-11-24 · Fases, un solo invertible y guía en su marco: aprobado. Se despliega con las suites en verde

He visto las capturas: Vega con su borrador, «Invertible 0 de 4 hitos», «Recomendado» frente a «Para invertible» y la guía con el menú lateral, como dirección y como fundadora. Bien. Cuando acaben las suites, dale a Rodrigo los pasos, con `db push` para las dos migraciones (20261129100000 y 20261130100000).

Para después del despliegue, en otro commit:
1. **«Qué falta» de una compañía en el tramo 1 enseña los cuatro hitos del tramo 4** («Cumplir el hito del Anexo: Clientes que repiten…»). Para alguien que está empezando es ruido. Las tareas de hitos salen solo del tramo en curso. Las de «Para invertible» aparecen cuando la compañía llega al tramo 4. En el Resumen ya se ve «Invertible: N de M».
2. **La guía de la fundadora** dice «Todo se mide contra la etapa en la que estás». Cambia «etapa» por «tramo». Busca «etapa» en las siete guías y en las pantallas («Sin avances registrados en esta etapa todavía», por ejemplo) y cámbialo donde se refiera a los tramos.

---

## 2026-11-24 · Fases fuera: aprobado, con dos arreglos. Y falta la guía dentro de su marco

Bien la retirada: 15 sitios, la migración y la prueba de que el Resumen y la Hoja de ruta dicen la misma frase. Bien también las dos decisiones tuyas: la firma desde el embudo con sesión y la etapa de inversión, que se queda.

Antes de desplegar:

1. **Vega se contradice.** En el Resumen dice «Todavía no tiene hoja de ruta: se prepara con el Acuerdo», pero la pestaña Hoja de ruta de la misma Vega enseña un borrador con el tramo 1, sus 5 hitos y fechas. Si hay borrador, «Por dónde va» enseña las mismas tarjetas con «Borrador hasta la firma». La frase de «no tiene» queda solo para cuando no hay nada generado.

2. **Hay dos «invertible» distintos.** El Resumen dice «Invertible: No», y en «Qué falta» las tareas «Subir el score de preparación de 26.7 a 80» y «Llevar el runway de 3,9 a 6 meses» llevan el chip «Para invertible». Ese es el cálculo antiguo, por umbrales de score, runway y hallazgos críticos. **Desde el 23 nov, invertible es otra cosa: los hitos marcados «Condiciona invertible» validados, más la confirmación de la dirección.**
   · «Invertible» (el dato del Resumen, de la Cartera y de la comparativa) sale solo de la regla nueva: «Sí» cuando la compañía está graduada; si no, «N de M hitos».
   · Los umbrales antiguos se quedan como **señales**, sin decidir nada. Sus tareas pasan de «Para invertible» a **«Recomendado»**, y al graduar se le enseñan a la dirección como «Antes de graduar, revisa:», sin bloquear.
   · Las tareas de «Cumplir el hito del Anexo: …» sí son de invertible cuando el hito lleva la marca: mantén el chip ahí.
   · De paso: «26.7» lleva coma decimal, «26,7».
   Revisa la Cartera y la comparativa con el mismo criterio, y pon en la bitácora dónde se usaba el cálculo antiguo.

3. **La entrada «La guía saca a la persona de su pantalla» (24 nov) no está hecha.** Es la de abrir la guía dentro del marco de cada rol. Va en este mismo paquete, con sus capturas como dirección y como fundadora.

Después: suites, capturas (Resumen de Vega y Raíz, Guía) y paras. Este paquete lleva `db push` por `20261129100000_fuera_fases.sql`.

---

## 2026-11-24 · La guía saca a la persona de su pantalla: que se abra dentro de su marco

La guía ya carga. Pero Rodrigo entra en Guía y desaparece el menú lateral: sale una barra arriba. Es porque `app/guia` está fuera de los grupos `(iwl)` y `(fundadora)`, y pinta su propio `Marco` con `BarraSuperior`.

Arreglo: **la guía se abre dentro del marco del rol**, con su menú y con «Guía» marcada como sección activa.
· IWL (dirección, equipo, mentor, revisor, lector): con la barra lateral de `(iwl)`.
· Fundadora: con su marco de `(fundadora)`.
· Candidata, que no tiene marco propio: como hasta ahora.

Puede ser una ruta dentro de cada grupo que use el mismo componente, o el marco elegido según el rol. Lo que te resulte más limpio. La URL `/guia` sigue funcionando para todos, y la primera vez se sigue abriendo sola.

Revisa si alguna otra pantalla está igual de suelta: `perfil`, `cambiar-contrasena`, `anexo`. Si alguien llega a ellas desde el menú, también van dentro de su marco. Pon la lista en la bitácora.

Va **junto con lo de las fases antiguas**, no como urgencia. Captura de la Guía como dirección y como fundadora, en escritorio y móvil.

---

## 2026-11-24 · URGENTE: la guía sigue sin cargar en producción. La causa es `.vercelignore`

En producción, después de desplegar cd7c300, sale «No hemos podido cargar la guía». La causa está en `.vercelignore`:

```
# Documentación del proyecto
*.md
!README.md
```

Eso deja fuera de la subida a Vercel **todos** los `.md`, también `contenido/guia/*.md`. Vercel ejecuta `prebuild` y `scripts/guia-generar.mjs` encuentra la carpeta vacía. Entonces **sobrescribe** el módulo versionado con `TEXTOS_GUIA = {}` y en tiempo de ejecución sale «error». Es la misma causa del primer fallo: el arreglo cambió dónde se lee la guía, pero el fichero sigue sin llegar a Vercel.

Arreglo:
1. En `.vercelignore`, añade debajo de `!README.md` la línea `!contenido/**/*.md`. Comprueba que no quede excluido ningún otro `.md` o fichero que la aplicación necesite en la compilación (fuentes, plantillas, `contenido/`).
2. **El generador tiene que fallar, no generar vacío.** Si no encuentra la carpeta, o encuentra menos ficheros de los que pide `FICHERO_GUIA`, que pare la compilación con un error claro. Una compilación rota se ve; una guía vacía en producción no.
3. **La prueba que no lo vio.** La prueba sobre la compilación no reproducía lo que sube Vercel. Añade una comprobación que lea `.vercelignore` y verifique que no excluye nada de `contenido/` ni las fuentes y plantillas que se leen al compilar.
4. Commit aparte. A Rodrigo le das `git merge --ff-only`, `git push` y `npx vercel --prod`, sin `db push`. Después tiene que salir «Tu guía · Dirección IWL».

Después sigue con la entrada de las fases antiguas.

---

## 2026-11-24 · Desplegado lo de la hoja de ruta. Siguiente: fuera las fases antiguas

Bien la verificación, y bien explicado lo de la segunda pasada. Rodrigo despliega ahora.

Tus dos preguntas: **sí a las dos**, en un mismo encargo.
1. **Resumen → «Por dónde va»:** pásalo a los tramos. Las cuatro tarjetas pequeñas, o una línea si no caben, con el tramo actual, la siguiente fecha y el plazo. Usa la misma función que el resumen de la pestaña Hoja de ruta, para que las cifras coincidan.
2. **Administración → Compañías: quita el campo «Fase».** El tramo sale de la hoja de ruta y el estadio, de la candidatura. Si la columna de la base la usa algo más (cálculos, filtros de Cartera, comparativa), dilo en la bitácora antes de borrarla. Si no la usa nada, retírala con su migración.

Busca también cualquier otro sitio donde queden las fases antiguas (Cartera, comparativa, PDF, correos, guía) y quítalas. Haz una lista en la bitácora.

Suites, capturas del Resumen de Vega y Raíz, y para.

---

## 2026-11-24 · Pestaña Hoja de ruta de la compañía: aprobada. Respuestas y despliegue

He visto las capturas: los ocho arreglos están bien. Antes de desplegar:

1. **Un retoque pequeño.** En Vega (borrador), la tarjeta del tramo 1 dice «En curso» y la cabecera del mismo tramo dice «Planificada». Antes de la firma, los dos tienen que decir lo mismo: **«Borrador»**.
2. **«Reabrir el hito»: sí**, en el menú ⋯ de un hito cumplido. Solo el mentor de la compañía o la dirección, con un motivo obligatorio que queda en el registro. El hito vuelve a «Pendiente» y conserva su evidencia anterior. Si es un hito «Condiciona invertible» de una compañía ya graduada, no se puede reabrir: hay que reabrir antes la compañía.
3. **El bloque de fases antiguas en Programa: retíralo en este mismo encargo.** No puede convivir con los tramos. Si algo de ese bloque sigue haciendo falta (fechas del programa, por ejemplo), dilo en la bitácora antes de quitarlo.
4. **Verificación.** Cuando acabes con 1 a 3, lanza las suites completas: unit, RLS y las dos pasadas de e2e. Rodrigo cerrará aplicaciones para que haya memoria. Si la segunda pasada vuelve a quedarse sin memoria, lánzala sola, sin unit ni RLS en paralelo.
5. Después, los pasos para desplegar la rama entera, con `db push` (va la migración 20261127100000 y la de lo que añadas ahora).

---

## 2026-11-23 · Pestaña Hoja de ruta de la compañía: todavía no. Ocho arreglos

La barra de móvil y lo de invertible, bien. **Tu pregunta 2: sí**, sin hitos marcados no se gradúa.

La pestaña de la compañía ha mejorado, pero con las capturas de Vega y Raíz delante hay cosas que se contradicen. No se despliega hasta arreglarlas.

1. **Dos resúmenes que dicen cosas distintas.** Arriba está la tarjeta del seguimiento y debajo el bloque «Hoja de ruta» (Recorrido, Tramo que toca, Horas, Tramos cerrados, cuadritos y barra). En Vega, el primero dice «tramo 1 en curso» y el segundo «Tramo que toca: De MVP a piloto, por calendario». **Deja uno solo**: las cuatro tarjetas de tramo, una línea de avance, el plazo y las horas de IWL. Fuera «Tramo que toca por calendario», los cuadritos y la barra repetida.
2. **Antes de firmar no puede haber retraso.** Vega está en borrador («el plazo empieza a contar con la firma») y aun así sale «7 semanas de retraso» y «6 vencidos», con fechas desde abril de 2026. Antes de la firma: ni retraso ni vencidos, y una línea «Borrador: las fechas son orientativas hasta la firma». Si la fecha prevista de firma ya pasó, un aviso: «La fecha prevista de firma ya ha pasado: actualízala».
3. **Lo cumplido al entrar, plegado.** En Raíz salen 15 filas mezcladas: las 9 que ya traía, con fecha anterior al tramo, van detrás de las pendientes. Haz lo mismo que en el asistente: primero lo pendiente, con la etiqueta «del tramo 2» o «del tramo 3» en lo que viene de tramos anteriores (aquí no sale), y al final una línea plegada «9 hitos cumplidos al entrar».
4. **El desplegable de estado en cada hito** (Pendiente / En curso / Cumplido) deja marcar un hito como cumplido sin evidencia y sin que lo valide el mentor. Cámbialo por acciones según el estado: ella «Entregar» (con archivo); el mentor «Validar» o «Pedir cambios» (con comentario). Que la base tampoco deje pasar a cumplido sin entrega y validación. Si hay una razón para el desplegable, explícala en la bitácora.
5. **Fuera «Añadir un tramo».** Los tramos son cuatro y fijos.
6. **Etiquetas de la cabecera:** Raíz factura y dice «Incubación»; tiene que decir **Aceleración**. Vega es una idea y dice «Due diligence conjunto»; tiene que decir **Diagnóstico**. Revisa que todas las etiquetas de estado salgan del estadio, no de las vías antiguas.
7. **La casilla «Condiciona invertible»** del panel sale como un cuadrado negro relleno y parece marcada. Hazle lo mismo que a los radios: vacía si no está marcada. Y en el panel de una compañía, solo la ve la dirección.
8. **Retoques:** un solo texto para el botón del tramo (ahora salen «Hitos y diario del tramo» y «Ver los hitos y el diario»). Las fechas y las horas en la letra normal con cifras tabulares, no en monoespaciada.

Capturas otra vez de Vega y Raíz, en escritorio y móvil, más el panel. Para y espera.

---

## 2026-11-23 · Invertible: decidido. El chip «Condiciona invertible» se queda, con efecto

Rodrigo lo ha decidido: **un proyecto es invertible cuando tiene validados los cuatro hitos del tramo 4 y la dirección lo confirma al graduarlo.** Esto sustituye al punto 2 de la entrada anterior: el chip se queda y con efecto.

· «Condiciona invertible» lo llevan, por defecto, los cuatro hitos fundamentales del tramo 4. Se marca y se desmarca en Administración → Hoja de ruta, solo la dirección.
· **«Graduada» solo se puede elegir cuando están validados todos los hitos con esa marca** de su hoja de ruta. Si falta alguno, el botón sale desactivado con «Faltan N hitos para poder graduarla», y solo queda «Finalizada». Que lo imponga también la base, no solo la pantalla.
· Ya existe el aviso a la dirección al cerrar el tramo 4: el texto pasa a ser «Lista para graduar: confirma si es invertible».
· Los textos de criterio y evidencia de los 15 hitos los está revisando IWL y los cargará Rodrigo en Administración. Tú no los cargues.

---

## 2026-11-23 · Administración → Hoja de ruta: aprobado, con tres arreglos. Y pasa a la pestaña de cada compañía

El rediseño está bien: los tramos de un vistazo, las cabeceras con «Añadir hito», el menú ⋯ y el panel. Es justo lo que se pedía. Antes de desplegarlo:

1. **En móvil, la barra de arriba está rota.** En `admin-hoja-despues-movil.png` el menú sale cortado y montado sobre la cabecera («rtera», «nbudo», «ministración»). Puede venir de antes, pero arréglalo ya: en móvil, el menú va en un botón que lo despliega, o en una fila que se desliza entera, sin recortes. Compruébalo en todas las pantallas de IWL, no solo en esta.
2. **El chip «Condiciona invertible»** en los hitos del tramo 4: explica en la bitácora de dónde sale y qué hace. Lo de qué hace invertible a un proyecto está pendiente de decidir. Si con ese chip la plataforma decide algo sola (bloquear el cierre «Graduada», por ejemplo), quítale el efecto hasta que Rodrigo lo confirme. Puede quedar como marca visible.
3. **Criterio repetido y evidencia vacía.** En la semilla, el criterio de cada hito es igual que el título y la evidencia está vacía, así que en las filas no se ve nada debajo del título. Cuando el criterio sea igual que el título, no lo repitas en la fila. Los textos buenos los va a escribir IWL en esta misma pantalla. No los inventes.

Hecho eso, **aplica el mismo patrón a la pestaña Hoja de ruta de cada compañía** (seguimiento, hitos y asistente): tarjetas por tramo, filas con menú ⋯, edición en panel y botones con jerarquía. Capturas de escritorio y móvil de una compañía en idea y otra facturando, y espera a que las apruebe antes de desplegar.

---

## 2026-11-23 · Administración → Hoja de ruta: que no parezca un Word

Rodrigo: «demasiado texto plano; quiero el diseño parecido a Compañías y Cohorte, que se vean claros los botones y las secciones». La pausa en lo visual se levanta **solo para esta pantalla**. Hazlo después del arreglo urgente de la guía.

Mira cómo están hechas `admin/companias` y `cartera`, y usa los mismos componentes: `MenuAcciones`, `PanelLateral` (que está sin usar desde el paso 3), chips y botones. No inventes otro estilo.

1. **Arriba, los cuatro tramos de un vistazo**, como en el seguimiento: cuatro tarjetas con el número grande, el nombre, los meses y el número de hitos. Pulsar una baja a su tramo. El párrafo explicativo se queda en una línea («Lo que cambies aquí vale para las hojas de ruta nuevas, no para las que están en marcha ni para las firmadas»), con el resto plegado en una ayuda.
2. **Cada tramo, una tarjeta con su cabecera**: «Tramo 2 · De MVP a piloto», con chips de meses y número de hitos, y a la derecha el botón principal **«Añadir hito»**, relleno y con el color de la marca. Ahora «Añadir hito» queda al final, como un formulario más.
3. **Cada hito, una fila como las de Compañías**: número de orden, título en negrita, el criterio en una línea gris (truncado; el texto completo en el panel) y un chip «Evidencia» si la tiene. A la derecha, un **menú de acciones (⋯)** con Editar, Subir, Bajar y Retirar. Fuera de la fila los formularios en línea y los botones sueltos.
4. **Editar y añadir se abren en el panel lateral**, con título, criterio y evidencia esperada, y «Guardar» y «Cancelar» abajo.
5. **Retirar** va en rojo dentro del menú, con confirmación en la propia pantalla. Los retirados se ven al final del tramo, plegados, con el chip «Retirado» y la opción «Recuperar».
6. **Botones con jerarquía**: uno principal relleno por tramo (Añadir hito), los secundarios con borde y lo destructivo en rojo. Que no haya ningún enlace de texto haciendo de botón.

Capturas antes y después, en escritorio y móvil. Para aquí y no despliegues hasta que Rodrigo las apruebe. Si se aprueba, el mismo criterio se aplicará después a la pestaña Hoja de ruta de cada compañía.

---

## 2026-11-23 · URGENTE en producción: la guía de dirección sale vacía

Desplegado (8d2a9ed). Rodrigo entra como dirección, abre Guía y ve: «Todavía no hay guía para tu papel». Y encima la franja le dice «¿Es tu primera vez? Tu guía te explica cómo funciona».

`FICHERO_GUIA` sí tiene `admin_iwl: "direccion"`, y `contenido/guia/direccion.md` existe. Así que lo más probable es que **el Markdown no viaje en el despliegue de Vercel**. `leerGuiaDe` lo lee del disco en tiempo de ejecución y el `catch` se traga el error y devuelve `null`. La otra posibilidad es que el rol de Rodrigo no sea `admin_iwl`. Compruébalo antes de arreglar nada.

Arreglo:
1. **Que la guía no dependa del disco en tiempo de ejecución.** Mete los `.md` en el código al compilar, con un módulo generado o importados como texto. Corregir el Markdown y desplegar tiene que seguir bastando para cambiarla.
2. **El `catch` no puede ser silencioso.** Si un fichero que debería existir no se lee, se registra el error. Y la pantalla dice «No hemos podido cargar la guía», no «todavía no hay guía», porque eso es mentira.
3. **Si de verdad no hay guía para un rol, la franja no ofrece abrirla.**
4. **Una prueba sobre la compilación de producción** (`next build` + `next start`) que abra /guia con cada uno de los siete roles y compruebe que sale el título de su guía. Las suites pasaron en verde y esto llegó roto, así que hoy no lo cubre nada.
5. Mira si hay **otras lecturas del disco en tiempo de ejecución** con el mismo riesgo: fuentes del PDF, plantillas. Dime en la bitácora cuáles has revisado.

Commit aparte, con la bitácora, y dale a Rodrigo solo `git merge --ff-only`, `git push` y `npx vercel --prod`, más `db push` si hay migración.

---

## 2026-11-23 · Bloques 5, 8 y 9: aprobados. Tus cinco preguntas, y se despliega

Bien los tres bloques, y bien que encontraras la prueba que borraba el Anexo.

1. **Documentos firmados tras el cierre:** sí, la fundadora los conserva para descargar. Déjalo como está.
2. **Reabrir una compañía cerrada:** sí. Solo la dirección, con motivo. Vuelve al estado que tenía al cerrarse, con su hoja de ruta, su equipo y sus accesos, y queda en el registro. Los avisos que se cerraron al cerrarla no se reabren. Borrarla entera se queda como está.
3. **Reglas de acceso con la compañía cerrada:** sí, ciérralo también en la base. Una compañía cerrada solo la lee la dirección, venga la consulta de donde venga. Añade una prueba RLS por tabla.
4. **Hitos fundamentales en Administración:** sí, que se puedan añadir, retirar y ordenar, además de editar el texto. Retirar un hito no lo borra: deja de salir en las hojas de ruta nuevas. Las que ya están firmadas no cambian en ningún caso.
5. **La prueba del estadio:** sí, el mentor puede abrir el archivo. Lo necesita para verificar.

**Despliegue.** Haz los puntos 2 a 5 en un commit, con su bitácora, y después se despliega todo junto: los bloques 1 a 9 y el modo pruebas. Cuando termines, dale a Rodrigo los pasos y la lista de comprobación después de desplegar:
· la franja del modo pruebas visible para la dirección;
· /presentarse completo con una cuenta @niage.es;
· un correo a otro dominio, retenido;
· la plantilla de NDA de producción (versión 6, todavía con `::: firma`) funcionando.

---

## 2026-11-23 · Bloque 5, primera parte: aprobada. Cuatro retoques y tus tres preguntas

Aprobada. Los diez arreglos están bien, y bien también lo que decidiste por tu cuenta, sobre todo que una renovación del Anexo no mueva una hoja de ruta en marcha. Haz estos retoques al empezar la segunda parte:

1. **En «Ajustar» todos los hitos salen con la fecha del final del plazo (30/04/2027).** Así no hay ritmo: todo vence el último día. Por defecto, reparte las fechas a lo largo del tramo en el orden de la lista: primero lo pendiente de tramos anteriores, después lo del tramo. El mentor las mueve si quiere.
2. **Cada fila de «Ajustar» ocupa demasiado.** Título, fecha y «Quitar» en una sola línea. Sobra el triángulo rojo delante de «Quitar el hito»: si al quitar se abre el motivo, que se abra debajo al pulsar. «Añadir un hito a esta etapa» pasa a decir **«tramo»**; revisa que «etapa» no quede en ningún otro sitio. El rango de fechas de la cabecera del tramo va en la letra normal, no en monoespaciada.
3. **Diagnóstico: «Cambiar el archivo · Ningún archivo elegido» cuando ya hay un archivo** se contradice. Cuando ya hay archivo, pon «Evidencia 1.2.pdf · Cambiar». Al subir otro tras un «No basta», vuelve a «Por verificar».
4. **Cuadre de cifras.** El asistente dice «6 hitos ya cumplidos al entrar» y el seguimiento, «9 cumplidos al entrar». Si son compañías distintas de la semilla, vale. Si es la misma, las dos pantallas tienen que contar con la misma función.

**Tus preguntas**
1. **¿El mentor ve la ficha de entrada?** Sí, pero solo lo que presentó ella (sector, estadio, socios y prueba) y el resultado del comité con el estadio confirmado. No ve las notas de la reunión, la deliberación ni la due diligence.
2. **¿Elegir mentor en la decisión de incorporación?** No es obligatorio. La decisión enseña el mentor actual con un «Cambiar» al lado, para que la dirección lo confirme a la vez. Lo de Equipo se queda como está.
3. **Las tres cosas que faltan** (sección I en el PDF del Anexo, reglas para cambiar después de firmar y textos de los hitos en Administración) van en la **segunda parte del bloque 5, ahora**, antes del bloque 8.

**Despliegue: todavía no.** Se despliega todo junto al terminar los bloques 8 y 9, con el modo pruebas del correo activo. Si el modo pruebas no está hecho y desplegado, dilo en la bitácora y lo metemos antes.

Sigue: bloque 5, segunda parte → 8 → 9.

---

## 2026-11-23 · Bloque 5, primera parte: la base vale; diez arreglos antes de seguir

He visto las capturas. El modelo de datos y la lógica están bien. Lo que falla es sobre todo cómo se ve y una incoherencia de fechas. Arregla esto, rehaz las capturas y para otra vez.

**Diagnóstico y «Lo que ya tenéis» (ella)**
1. **Los radios no seleccionados parecen marcados**: salen como un punto negro relleno. El no seleccionado tiene que ser un círculo vacío, y el seleccionado, el punto del color de la marca.
2. **«Choose File / No file chosen» está en inglés y es el control del navegador.** Usa el componente de subida de la plataforma, en español, el mismo de los hitos.
3. **Un «Guardar» por hito es demasiado.** Guarda solo al elegir «Todavía no» y al terminar de subir el archivo con «Ya lo tenemos», con un «Guardado» discreto. Si «Ya lo tenemos» no tiene archivo, se queda sin guardar con el aviso «Falta el archivo».

**Verificar (IWL)**
4. **«VERIFICADO» en mayúsculas y relleno, junto a «No basta» en otro estilo**: los dos botones tienen que ir en el mismo estilo y con verbo: «Verificar» y «No basta». «No basta» abre un comentario **obligatorio**.

**Asistente**
5. **«Paso 2 de 3» enseña los tres pasos a la vez.** Que se vea solo el paso actual, con los anteriores plegados en una línea de resumen y un botón para volver.
6. **«Ajustar» no deja ajustar nada**: es una lista de solo lectura que te manda a otra pestaña. En este paso tienen que poderse cambiar las fechas de los hitos, añadir hitos propios y quitar uno (lo fundamental, solo dirección, con motivo). Si eso ya existe en la pestaña Hoja de ruta, reutiliza el mismo componente aquí.
7. **Lo ya cumplido no va mezclado con lo pendiente.** En el tramo de entrada, los hitos verificados van en una línea plegada («6 hitos ya cumplidos al entrar») y debajo solo lo pendiente: primero lo que viene de tramos anteriores, con su etiqueta, y después lo del tramo.
8. **No se puede pasar al paso 3 con hitos «por verificar».** Hoy cuentan como pendientes sin que nadie los haya mirado. El paso 3 queda bloqueado con «Faltan 2 por verificar» y un enlace a la lista.

**Fechas (esto es un fallo, no un retoque)**
9. **Las fechas de los tramos no cuadran con el plazo.** En la captura, el tramo 4 va del 1 dic 2026 al 30 abr 2027, pero el plazo máximo «venció hace 150 días» (26 jun 2026), y el siguiente hito es para el 31 ene 2027. Las fechas de los tramos tienen que salir de la **fecha de firma** (o, antes de firmar, de la fecha prevista de firma), igual que el plazo. Ningún hito puede caer más allá del plazo máximo: si alguien lo intenta, aviso «Fuera del plazo del programa» y solo dirección puede guardarlo. Revisa también la semilla: la compañía de ejemplo no puede tener el plazo vencido sin que tenga sentido.

**Seguimiento**
10. **«9 de 15 hitos de este tramo cumplidos» mezcla lo que trajo con lo que ha hecho.** Pon «6 cumplidos al entrar · 3 de 9 pendientes hechos». Lo que mide el avance es lo segundo.

**Tu pregunta: ¿el mentor principal entra en la compañía durante la entrada?** Sí. Asígnalo al **preseleccionar** en el comité, no en la decisión de incorporación, porque es quien verifica la lista y prepara la hoja de ruta. Mientras la compañía está en entrada, el mentor ve la ficha, la lista y el asistente, y verifica. **La due diligence (documentos de la sociedad) sigue siendo solo de dirección.** Si en la decisión se cambia de mentor, el nuevo hereda lo hecho. Dirección puede seguir verificando en lugar del mentor, y queda registrado quién lo hizo.

---

## 2026-11-23 · Bloques 7 y 6: bien. Para el diseño del bloque 5, siete cosas

Revisados el arreglo del filtro (f2c9fac), las actas y el equity: bien. Bien también que la columna quede reservada para mentores sin construir nada. El plan del bloque 5 es el correcto, y bien que pares en las capturas. Antes de cerrar el diseño de datos, comprueba que cabe esto:

1. **Plazo.** El plazo máximo sale del tramo de entrada (18, 12, 8 o 5 meses), contado desde la firma del Acuerdo. En el seguimiento se ve, junto a «dónde estamos», el plazo que queda y si el tramo actual va con retraso respecto a su duración (6, 4, 3 o 5 meses). Si vence el plazo, **no se cierra nada sola**: aviso a la dirección para decidir el cierre (bloque 8).
2. **Idea: los cuatro tramos.** Una idea lleva en su hoja de ruta los tramos 1 a 4. Quien entra más arriba lleva su tramo de entrada y los siguientes, más los hitos de tramos anteriores que «Lo que ya tenéis» haya dejado pendientes.
3. **Hitos pendientes de tramos anteriores.** Van **dentro de su tramo de entrada**, marcados con el tramo de donde vienen. Ese tramo no se cierra hasta validarlos. No se abre un tramo viejo.
4. **Un hito, un sitio.** Cada hito lleva su evidencia, su fecha, su estado (pendiente, entregado, validado, «no basta») y las marcas que ya existen, como «Libera financiación». Un hito propio funciona igual que uno fundamental, pero se puede quitar sin pasar por la dirección.
5. **El Anexo lleva la hoja de ruta.** La sección I del Anexo (pantalla y PDF) enseña los tramos con sus hitos y el plazo máximo. Lo firmado queda congelado. Cambiar un hito después de la firma: lo fundamental, solo la dirección y con motivo, y queda registrado quién, cuándo y por qué. Lo propio, el mentor.
6. **Cerrar un tramo.** Cuando el mentor valida el último hito de un tramo, el tramo se cierra solo y se abre el siguiente. Avisa a ella y a la dirección. Al cerrar el tramo 4, aviso a la dirección: «Proyecto listo para valorar si es invertible» (enlaza con el bloque 8).
7. **Los textos de los hitos se editan en un solo sitio** (Administración). Un cambio no toca las hojas de ruta ya firmadas.

Capturas que necesito, en claro y en oscuro: el diagnóstico de una idea, «Lo que ya tenéis» de una compañía facturando, el asistente en el paso «ajustar» y el seguimiento con un tramo a medias.

---

## 2026-11-22 · Bloque 4: bien. El diagnóstico es la lista de hitos del tramo 1

Bien el bloque 4, y bien que no la inventaras. Tienes razón: esa lista no existe. Esta es:

**El diagnóstico de una idea es la lista de los hitos fundamentales del tramo 1, contestada por ella.** No es una lista nueva, son los mismos cinco hitos de la hoja de ruta:
1. Problema validado con entrevistas a clientes potenciales
2. Cliente y propuesta de valor definidos
3. Modelo de negocio y business plan inicial
4. Sociedad constituida y pacto de socias
5. MVP construido y probado por alguien ajeno al equipo

Para cada uno, ella dice **«Ya lo tenemos»** (con su archivo, que es obligatorio) o **«Todavía no»**. El mentor verifica cada «ya lo tenemos»: verificado o «no basta», con un comentario. Las tres comprobaciones de IWL que ya tienes (reunión, ficha y situación societaria) se quedan y van junto a la lista.

**Para qué sirve:** lo verificado entra en su hoja de ruta como hito cumplido. Lo demás entra como pendiente. Es la misma mecánica del bloque 5, así que **constrúyelo dentro del bloque 5**, no aparte.

**La misma pieza vale para MVP y facturando.** En su revisión de entrada, además de la due diligence (los documentos de la sociedad, que revisa la dirección), ella contesta la misma lista con los hitos fundamentales de **los tramos anteriores a su entrada**:
· MVP sin piloto: tramo 1.
· MVP con piloto: tramos 1 y 2.
· Facturando: tramos 1, 2 y 3.

El mentor la verifica igual, y lo que falte se añade a su hoja de ruta. Es lo que la entrada del modelo llama «el mentor revisa los hitos de los tramos anteriores y añade los que falten». Así se hace sin que el mentor tenga que adivinarlo.

Nombres en pantalla:
· En idea, la pieza se llama **«Diagnóstico»**.
· En los demás estadios se llama **«Lo que ya tenéis»** y va dentro de la revisión de entrada, junto a la due diligence. No la llames diagnóstico.

Orden: 7 (actas) → 6 (equity) → 5 (hoja de ruta, con esta lista) → 8 → 9.

---

## 2026-11-22 · Bloques 2 y 3: aprobados. Respuestas a tus cuatro preguntas

Bien. El filtro está donde tiene que estar, en la base, y cerrar la puerta de la clave pública era necesario. Sigue con el bloque 4.

**1. Plantilla del NDA.** Sí dice «firma». Luciana va a cambiar el texto en tres sitios: la fecha de efecto (será la de la aceptación electrónica), «La firma de este acuerdo» y el bloque `### FIRMAS` con su «por duplicado» y los dos `::: firma`. Ese bloque pasará a llamarse `### ACEPTACIÓN`, sin bloques `::: firma`. Prepara la plataforma para eso:
· Una plantilla sin `::: firma` tiene que ser válida, no quedarse «sin plantilla».
· En el PDF, en lugar de las firmas va el registro de aceptación: nombre, documento, fecha y hora, versión de la plantilla y hash.
· Mientras siga la versión 6, no rompas nada.

**2. Comentar el NDA antes de aceptarlo: fuera.** Con la casilla, el NDA es estándar y no se negocia. Encima de la casilla pon una línea: «¿Alguna duda sobre el NDA? Escríbenos a iwl@inceptionwlab.es antes de aceptarlo.» Quita lo que quede de los comentarios del NDA: tablas, avisos y guía.

**3. Recomendar una idea: solo el equipo y la dirección**, no los mentores. Es lo que acordaron Rodrigo y Luciana («que el equipo IWL conozca o recomiende»). Si cambia, te llegará en otra entrada.

**4. «Otro»: sí, siempre a revisión manual.** Y en Embudo, que se vea el texto que escribió en «¿Cuál?».

**Un fallo en `app.filtro_candidatura`.** Cuando el sector es «Otro», la función sale con `revision_manual` antes de mirar el estadio. Así, una idea sin recomendación, o un MVP sin prueba, acaba en revisión manual cuando tendría que ser «no pasa». El sector «Otro» no puede saltarse las otras reglas:
· Primero se comprueban mujeres, estadio y prueba (o la recomendación). Si algo falla, no pasa.
· Solo si todo eso está bien y el sector es «Otro», queda en revisión manual.
· Una idea con «Otro» primero espera la recomendación. Si se confirma, pasa a revisión manual, no a «pasa». Ahora `responder_recomendacion` pone `pasa` sin mirar el sector.
Añade las pruebas de esos tres casos.

---

## 2026-11-22 · Modelo nuevo: estadios, NDA al inicio, hoja de ruta en cuatro tramos y cierre

Rodrigo y Luciana han cerrado el modelo. **Esta entrada sustituye a la del 20 nov «Hoja de ruta: en revisión de fondo, no toques el contenido»**: ya puedes tocar el contenido. La mecánica de las entradas del 20 nov sobre la hoja de ruta (asistente en tres pasos, cada «sí» o cada hito con su archivo) sigue valiendo; las 8 etapas, el núcleo y los nombres, no.

Referencia completa: «Proceso IWL · el equipo de IWL, paso a paso» (v2) y el gráfico «Recorrido por estadio IWL» (v3), en Drive › 11- INCEPTION WOMAN LAB › IWL_PLATFORM. Si algo de aquí choca con lo que hay, **pregunta en la bitácora antes de decidir**.

Hay dos momentos: **antes del Acuerdo** (IWL evalúa) y **después** (IWL acompaña). Todo lo de producción son datos de prueba: migra como sea más limpio.

### 1. Estadios en lugar de vías

· Desaparecen las vías Construcción y Aceleración. En su lugar, **cuatro estadios**: `idea`, `mvp_sin_piloto`, `mvp_con_piloto`, `facturando` (empresa o autónoma).
· El programa de la Fase 3 sale del estadio: **Incubación** para idea y MVP sin piloto; **Aceleración** para MVP con piloto y facturando.
· La candidata declara el estadio; el comité lo **confirma o lo cambia** en el acta.
· Datos de prueba: Construcción → `mvp_sin_piloto`, Aceleración → `facturando`.

### 2. El NDA es el primer paso, con una casilla

· Antes de presentar nada, la candidata completa sus datos (nombre y apellidos, persona o sociedad, y si es sociedad sus datos) y **acepta el NDA con una casilla electrónica**. El texto completo está a la vista antes de la casilla.
· Se guarda quién, cuándo, la versión de la plantilla y el hash del texto aceptado. Se genera el PDF del NDA aceptado y se le envía.
· **Sin contrafirma de IWL** y sin esperar a nadie. Desaparece el paso de NDA después de la preselección.
· Sin NDA aceptado no se puede enviar ninguna información a IWL.
· La plantilla y sus marcas se mantienen. Si el texto dice «firma» donde ahora es aceptación, avisa en la bitácora: lo ajusta Luciana, no tú.

### 3. Candidatura y filtro automático

**Campos nuevos:** sector (HealthTech, AgroTech, RetailTech, EdTech u «Otro»), estadio, **socios con su % del capital y si es mujer** (la suma debe dar 100 %), prueba del estadio (adjunto obligatorio salvo en idea), y en idea, **«Recomendada por»**: una persona del equipo IWL.

**Filtro, al enviar:**
1. Sector de la tesis. «Otro» → revisión manual.
2. **Más del 50 % del capital en manos de mujeres.** Si no → no pasa.
3. Estadio con prueba adjunta. En idea, la recomendación: la persona de IWL elegida recibe un aviso y **la confirma o la rechaza**; hasta que confirma, la candidatura queda en espera.

**Resultado:** pasa / no pasa (mensaje con el motivo, no llega al comité) / revisión manual. En Embudo se ve el resultado y el motivo. La dirección puede sacar una candidatura del «no pasa» con un motivo, que queda registrado.

### 4. Revisión de entrada: un nombre para cada cosa

· **Diagnóstico** solo para `idea`: la lista con evidencia que verifica el mentor (lo que ya existe).
· **Due diligence** para los otros tres estadios: documentos que pide y revisa la dirección.
· Revisa textos, menús, avisos y guía para que no se usen como sinónimos.

### 5. Hoja de ruta: cuatro tramos

Una sola hoja de ruta, en cuatro tramos, con **pocos hitos fundamentales**, cada uno con su evidencia:

| Tramo | Duración | Hitos fundamentales |
|---|---|---|
| 1 · De idea a MVP | 6 meses | Problema validado con entrevistas a clientes potenciales · Cliente y propuesta de valor definidos · Modelo de negocio y business plan inicial · Sociedad constituida y pacto de socias · MVP construido y probado por alguien ajeno al equipo |
| 2 · De MVP a piloto | 4 meses | Usuarios externos usando el MVP, con métricas · Piloto acordado por escrito con un cliente (alcance, duración y criterio de éxito) · Producto ajustado con lo aprendido |
| 3 · De piloto a facturación | 3 meses | Piloto cerrado con resultados medidos · Precio validado y primera factura · Empresa en regla para facturar (contratos, protección de datos, contabilidad) |
| 4 · De facturación a invertible | 5 meses | Clientes que repiten · Margen por cliente conocido · Data room completo · Plan de inversión: cuánto, para qué y con quién |

**Tres plantillas** según el estadio: Idea empieza en el tramo 1; MVP sin piloto, en el 2; MVP con piloto, en el 3; facturando, en el 4.

**Plazo máximo** desde la firma = suma de los tramos que le quedan: **18 / 12 / 8 / 5 meses**. Se muestra el plazo restante y el tramo en el que está.

**Editable por proyecto**, al preparar la propuesta:
· El mentor ve los hitos fundamentales de los tramos **anteriores** a su entrada y marca los que le faltan: se añaden a su hoja de ruta. Entrar en un estadio no da nada por cumplido.
· Puede añadir hitos propios.
· Solo la dirección puede quitar un hito fundamental, con motivo.
· Un tramo se cierra cuando el mentor valida todos sus hitos; entonces se pasa al siguiente.

**Fuera:** las 8 etapas, el núcleo y los hitos que dependen de terceros (term sheet, inversores en conversación).

### 6. Equity: desde la firma, no por hitos

· Quita la marca **«Devenga equity»** de los hitos de la compañía. El equity de IWL es un porcentaje del Anexo que existe desde la firma.
· La marca «Libera financiación» no cambia.
· El equity de mentores no pagados se definirá más adelante. **No lo construyas todavía.**

### 7. Actas: solo el mentor

· Solo el mentor de la compañía crea y edita el acta. Quita esa opción al equipo.
· Las fundadoras comentan y aceptan. El mentor responde y corrige antes de cerrarla.
· Sigue valiendo: aceptada automáticamente a los 7 días, versiones guardadas y escalado a la dirección.

### 8. Cierre: Graduada o Finalizada

· Acción solo de la dirección, con motivo y fecha:
  · **Graduada:** el proyecto es invertible.
  · **Finalizada · Salida:** termina el plazo y no es invertible.
  · **Finalizada · Baja:** fracasa o IWL la da de baja.
· Al cerrar, la compañía **desaparece de todas las listas, menús, avisos y resúmenes** para todos, mentores y equipo incluidos. Solo los administradores la ven en **Administración → Histórico**, en solo lectura.
· La fundadora pierde el acceso a la compañía. Conserva solo la descarga de sus documentos firmados (NDA, Acuerdo, Anexo); Rodrigo confirmará si se mantiene.
· Se cierran solos los avisos abiertos de esa compañía.

### 9. Guía y avisos

Actualiza `contenido/guia/*` y `docs/AVISOS.md` con todo lo anterior: NDA al inicio, filtro, estadios, diagnóstico y due diligence, tramos, actas y cierre.

### Orden y entrega

1 → 2 y 3 → 4 → 7 → 6 → 5 → 8 → 9. Un commit por bloque, con pruebas, y una entrada en la bitácora por bloque con lo que decidiste tú.

Antes de desplegar, recuérdale a Rodrigo: `npx supabase db push`, `git push` y **`npx vercel --prod`**.

---

## 2026-11-20 · Hoja de ruta: en revisión de fondo, no toques el contenido

Rodrigo ha revisado la hoja de ruta y no le convence: títulos ambiguos, no se ve qué diferencia una etapa de otra ni qué hace falta para pasar, no se adjunta nada, y hay hitos que dependen de terceros. Está preparando con Luciana un modelo nuevo (una escalera común de etapas, cada una con un núcleo obligatorio y hitos propios por sector).

· **No cambies el contenido de los recorridos** (etapas, hitos, textos) ni empieces la propuesta del asistente de la hoja de ruta hasta que llegue la entrada con el modelo aprobado.
· Las entradas del 20 nov sobre la hoja de ruta (asistente en tres pasos y requisitos de salida) siguen valiendo como mecánica; el contenido y algunos nombres cambiarán.
· Sigue con lo que tienes: modo pruebas del correo, despliegue y el menú lateral.

---

## 2026-11-21 · Antes de desplegar: modo pruebas para el correo

Bien las correcciones. A tu pregunta: **sí**, cerrar la línea cuenta como guía vista.

**Pero no se despliega todavía.** Todo lo que hay en producción son datos de prueba, y el día después del despliegue el resumen diario sale a todas las personas con avisos abiertos. Eso incluye al equipo real (Luciana, Laura, Juan, David) con avisos de compañías falsas, y a cualquier cuenta de prueba creada con un correo real de fuera de IWL. Nadie de fuera debe recibir un correo de la plataforma hasta que empiece la carga real.

**Modo pruebas**, en Administración → Programa, **activado por defecto** al desplegar:
1. **Lista de dominios permitidos** para enviar (por defecto `inceptionwlab.es` y `niage.es`). Un correo a cualquier otra dirección no sale: queda en el registro como **«Retenido: modo pruebas»**, con todo su contenido visible, y se puede ver como si hubiera llegado.
2. **Resumen diario desactivado** mientras esté en modo pruebas, salvo para quien lo active a mano en Mi cuenta (Rodrigo, para probarlo).
3. Una franja fija para dirección: «Modo pruebas: los correos solo salen a @inceptionwlab.es y @niage.es».
4. Quitar el modo pruebas pide confirmarlo escribiendo «ACTIVAR CORREOS», y queda en el registro quién y cuándo. Los retenidos **no se envían** al quitarlo.
5. Aplica a todo lo que sale por `notificar` y también se lo dice a Supabase Auth en lo que podamos controlar (invitaciones y recuperación las pide la plataforma: que respeten la lista).
6. Añade a la lista de salida («Antes de cargar la primera startup real») el paso de quitar el modo pruebas.

Con eso, los pasos de despliegue. Recuerda: Vercel no está conectado a Git, el despliegue es `npx vercel --prod`.

---

## 2026-11-21 · La guía: revisada. Correcciones antes de desplegar

He leído los siete textos. Están bien escritos, cortos y con los botones reales. Corrige esto antes del despliegue:

**Todos**
· **Sin rayas** (voz de IWL: coma o frase nueva). Hay dos en `fundadora.md` («—equity o financiación—») y dos en `equipo.md` («—la incorporación, las firmas, las sesiones en discusión—»).

**`fundadora.md`**
· «Es donde IWL sigue tu proyecto **desde que firmas el Acuerdo**»: ella usa la plataforma antes, en la entrada (situación societaria, propuesta de Acuerdo). Que diga «desde que firmáis el NDA».
· «IWL ve todas, **con los mismos datos que tú**»: no es cierto, IWL ve además sus notas internas, la decisión de incorporación y las actas. Que diga: «IWL ve tu compañía con lo mismo que tú, más sus notas de trabajo».
· Añade arriba, en «Cómo se hace», **«Decir tu situación societaria»** (lo primero que hace tras el NDA), y una línea en «Tu papel»: **«Tu equipo IWL»** está en tu Resumen, con el correo de tu mentor para escribirle.

**`candidata.md`**
· Quita «Cuando te pida documentos: súbelos» y «Subir un documento»: desde el 10 nov a la candidatura no se le piden documentos; se piden a la compañía, después del NDA.
· Añade que **puede comentar el NDA antes de firmarlo** («Si algo no te encaja, escríbelo debajo del NDA y te respondemos») y que, si se lo piden, dice si firma como persona o como sociedad.

**`equipo.md`**
· «Las compañías en entrada dependen de ti para validar su due diligence: hasta que lo obligatorio esté validado, dirección no puede decidir»: solo en **Aceleración**. Que lo diga; en Construcción no hay due diligence de entrada.

**`mentor.md`**
· Bien. Cuando hagas el menú lateral («Mis proyectos») y el asistente de la hoja de ruta, actualiza «Tu inicio es la Cartera» y «Planificar la hoja de ruta». Deja una nota en la bitácora para no olvidarlo.

**A tus preguntas**
1. **Primera entrada desde un aviso**: bien que vaya a lo suyo. Pero esa vez, una línea discreta arriba: «¿Es tu primera vez? Tu guía te explica cómo funciona · Abrir la guía», que no vuelve a salir al cerrarla o al abrir la guía.
2. **Avance del mes: del día 25 al 10 del mes siguiente**, de acuerdo, configurable en Programa como ya está. Si Rodrigo prefiere otras fechas, las cambia ahí.
3. **Avisos calculados en el resumen diario: sí**, pero sin repetir: los que **aparecen ese día** y los que **pasan a vencidos**, no todos los pendientes cada mañana.

Con esto, despliegue y después el menú lateral, empezando por «Por hacer».

---

## 2026-11-20 · El menú lateral: las secciones que faltan

Rodrigo ha visto el menú de otra plataforma (un portal de eventos e inversión) y quiere esas piezas en el nuestro, **con otros nombres y otro orden**, no copiado. Hoy `lib/navegacion.ts` tiene Cartera o Mi compañía, Embudo y Administración, y Mi cuenta abajo. Es **estructura y contenido**, no el aspecto visual, que sigue en pausa: el menú se rehace con el estilo de hoy y se repinta cuando se retome lo visual.

**El menú, de arriba abajo** (por capacidad, como ahora; cada rol ve lo suyo):

| Entrada | Quién | Qué es |
|---|---|---|
| **Inicio** | Todos | Su página de entrada: dónde está y qué le toca. Hoy cada rol cae en un sitio distinto; que sea siempre `/`. |
| **Por hacer** (con contador) | Todos | **Todo lo que le toca a esa persona en una lista**, sacada del inventario de `docs/AVISOS.md`: firmas, reuniones por elegir o anotar, horas por confirmar, hitos por entregar o revisar, documentos pedidos, decisiones. Filtros por tipo y por compañía. Cada fila, con su botón y la franja «Has venido a…». Los avisos de Cartera pasan a vivir aquí. |
| **Mis proyectos** | Mentores | Las compañías que tiene asignadas, con su papel en cada una y su paso actual. Una fila por compañía: paso actual, lo pendiente suyo y entrar. |
| **Mi compañía** | Fundadora | Como ahora. |
| **Cartera**, **En entrada**, **Embudo** | IWL | Como ahora. |
| **Agenda** | Todos | Lo que tiene fecha: reuniones y sesiones confirmadas de esa persona, y **eventos de IWL**, propios o de terceros (talleres en Niage Garage, demo day, ferias, convocatorias). Vista de lista por mes, con «Añadir a mi calendario». |
| **Novedades** | Todos | Lo que ha pasado y no pide nada: el historial que antes eran avisos informativos (eligió fecha, primer acceso, firmas hechas). Marcar como leído. |
| *(separador)* | | |
| **Guía** | Todos | La guía de su rol (ya pedida). |
| **Administración** | Dirección | Como ahora. |
| **Mi cuenta** | Todos | Datos, foto, LinkedIn, contraseña **y las preferencias**: resumen diario por correo, qué avisos quiere por correo. Un solo sitio, no dos. |

**Eventos de IWL, lo nuevo de verdad:**
· Los crea dirección o el equipo: título, tipo (propio o de terceros), fecha y hora, lugar o enlace, descripción, organizador, enlace de inscripción si es de fuera, y **a quién va dirigido** (todas las fundadoras, una cohorte, mentores, todo el equipo).
· Quien lo ve puede marcar **«Voy»** o «No voy»; IWL ve la lista de asistentes.
· Aviso en Novedades al publicarse y recordatorio la víspera a quien dijo «Voy».

**Orden de trabajo**: va después de la guía y antes de la hoja de ruta. «Por hacer» puede adelantarse si te resulta natural con la guía, porque usa lo mismo.

---

## 2026-11-20 · Hoja de ruta: cada etapa con sus requisitos de salida, y cada «sí» con su archivo

Precisa la entrada anterior. Rodrigo:
· En el checklist del punto de partida, **cada «sí» lleva su archivo**, para que el mentor lo verifique. Ejemplo: «¿Tienes manual de marca?» → si dice que sí, lo adjunta.
· **Cada fase tiene que decir qué debe tener resuelto para darse por completa**, y eso tiene que estar muy claro para ella y para IWL.

### Una sola pieza para las dos cosas: los requisitos de salida de cada etapa
Cada etapa de cada recorrido lleva una lista de **requisitos de salida**: lo que tiene que estar resuelto, y demostrado, para dar la etapa por completa. Cada requisito tiene:
· el texto, como pregunta y como hecho («¿Tenéis manual de marca?» / «Manual de marca»);
· **la evidencia que pide** (un archivo, un documento del data room, un enlace o un dato), y si es obligatoria;
· si es **obligatorio para cerrar la etapa** o recomendable;
· el pilar o materia a la que pertenece.

Esa misma lista sirve en dos momentos:
1. **Diagnóstico, antes del Acuerdo.** Ella contesta requisito a requisito: **«Sí» exige adjuntar la evidencia** (no se puede guardar un «sí» sin ella), «No» o «En curso». El mentor (o dirección) revisa cada «sí»: **«Verificado»** o **«No basta»** con un comentario. **La hoja de ruta empieza en la primera etapa con algún requisito obligatorio sin verificar.** Lo verificado ya cuenta como hecho en la hoja de ruta; lo demás pasa a ser trabajo.
2. **Seguimiento, durante la incubación.** Cada etapa enseña sus requisitos con su estado (por hacer, entregado, verificado, no basta). **Una etapa se cierra cuando todos sus obligatorios están verificados**, no por fecha. Los hitos de la etapa son la forma de llegar a esos requisitos: al validarse un hito, verifica los requisitos que tenga enlazados.

Así, en cualquier momento, ella y IWL ven lo mismo: **«Para cerrar esta etapa te falta: manual de marca, pacto de socios»**.

### Quién define los requisitos
La lista base de cada etapa la escribe IWL y se edita en **Programa → Recorridos** (añadir, quitar, marcar obligatorio, qué evidencia pide). Al generar la hoja de ruta de una compañía se copia y se puede ajustar para ella, con motivo. **No inventes el contenido**: deja los requisitos de la semilla como ejemplo marcado «Por revisar», que la lista real la prepara IWL.

Va dentro de la propuesta de la hoja de ruta: inclúyelo en las capturas (el diagnóstico de ella, la verificación del mentor y una etapa con sus requisitos).

---

## 2026-11-20 · La hoja de ruta: generarla en tres pasos, desde un punto de partida verificado

Rodrigo: generar la hoja de ruta de cada startup es fundamental. Tiene que ser **simple de generar**, **empezar según el estado real del proyecto sin dar nada por sentado hasta que IWL lo verifique**, y **simple de seguir**: en qué punto está y cómo sigue, a primera vista.

Hoy hay tres recorridos en la semilla (desde la idea, desde el MVP, con facturación) con sus etapas e hitos, y la hoja de ruta se crea al firmar si se elige recorrido. Faltan el punto de partida verificado, ajustar antes de publicar, y una vista de seguimiento clara.

### Un hecho que ordena todo
La hoja de ruta **es el apartado I del Anexo** («Hitos y calendario»): los hitos que devengan equity o liberan financiación salen de ahí. Así que **se genera como parte de la propuesta de Acuerdo**: ella la ve y la acepta con el Anexo, y al firmar queda viva. En la versión del Anexo queda la hoja de ruta tal como se aceptó.

### Generarla: un asistente de tres pasos (dirección o mentor principal)
1. **Punto de partida, verificado.** Una lista corta de comprobaciones por escalón, sacada de las etapas de los tres recorridos: problema validado, prototipo viable, sociedad constituida, MVP con usuarios, primeros ingresos, ingreso recurrente… Cada una: **«Verificado»** (con evidencia: documento del data room, acta de reunión o enlace) o **«Sin verificar»**. Lo que ella declaró en la candidatura sale como **dato declarado**, en gris, nunca como verificado. **La hoja de ruta empieza en el primer escalón sin verificar.** El recorrido se sugiere solo con eso.
2. **Ajustar.** Sale el recorrido sugerido con sus etapas e hitos, desde ese escalón. En una sola pantalla:
   · quitar, añadir, reordenar y renombrar etapas e hitos; cada hito con su **criterio de cumplido** y la **evidencia esperada**;
   · fechas **repartidas solas** según la duración del Anexo y las semanas previstas de cada etapa; se pueden mover;
   · marcar los hitos que **devengan equity** (%) o **liberan financiación** (€), con lo que queda por repartir a la vista;
   · también «Empezar en blanco», sin recorrido.
3. **Revisar y proponer.** Un resumen de una pantalla: etapas, hitos, fechas y reparto de equity. «Incluir en la propuesta de Acuerdo». Hasta firmar es borrador y se puede rehacer.

### Seguirla: una sola vista, para IWL y para ella
· Arriba, **las etapas en una línea**, la actual marcada: «Etapa 2 de 4 · Encaje producto-mercado».
· Debajo, **«Dónde estamos»** en una frase: «3 de 5 hitos de esta etapa cumplidos. Siguiente: "Retención a 8 semanas medida" · vence el 27 nov · lo entrega ella».
· Los hitos de la etapa actual, abiertos; las etapas pasadas y futuras, plegadas.
· **Plan frente a real**: si va por detrás de las fechas, se dice en una línea («2 semanas de retraso en esta etapa»), con los cinco estados de siempre.
· Cada hito enlaza a su historia: entregas, evidencias, cambios pedidos, validación, y lo que devengó.

### Cambiarla después de firmar
· Fechas y textos: mentor principal o dirección, **con motivo**, que queda en el registro y lo ve ella.
· Hitos con equity o financiación: solo con versión nueva del Anexo (ya decidido).
· Añadir hitos sin efecto económico: sí, con motivo.

### Cómo hacerlo
**Primero propón, con capturas**: el asistente en sus tres pasos y la vista de seguimiento, con una compañía de la demostración (una desde la idea y otra con facturación), en escritorio y móvil, en `docs/constancia/`. El aspecto final se ajustará cuando se retome lo visual; aquí cuenta la estructura y el recorrido. Rodrigo lo prueba y lo aprueba antes de construir el resto.

Va después de la guía. Si la guía espera a lo visual, esto va antes.

---

## 2026-11-20 · Sesiones: aprobadas. Respuestas y lo de ella

A tus preguntas:

1. **Sí, correo a ella también cuando la sesión vuelve a sus manos**: tras una corrección de horas del mentor, y cuando dirección cierra una discusión. En los dos casos, con la cifra anterior, la nueva y el motivo, y el botón «Revisar».
2. **Sí, rastro de las ediciones del acta.** Mientras la sesión no esté confirmada, cada guardado del acta deja versión (quién, cuándo y qué apartado cambió); se ven en la historia de la sesión, plegadas. **Confirmada, el acta queda fija**: corregirla pide motivo, queda como versión nueva y, si cambian las horas, vuelve a «Por confirmar» con aviso a ella.
3. **Proponerle el Acuerdo: sí, aviso calculado a dirección**, como «Decidir la incorporación»: aparece cuando la decisión es «sí» y no hay Anexo propuesto, y lleva a `/cartera/<slug>/programa#anexo`. Y bien la firma en `#anexo`, donde está el botón.
4. **«Lo que le toca a ella»: aprobado**, con dos filas más:
   · **Avance del mes y KPI**: a partir del día que fije Programa, si no lo ha cargado, «Carga el avance de noviembre · Cargar», hasta que lo cargue.
   · **Entregar un hito**: siete días antes de su fecha, si no está entregado, «"20 entrevistas" vence el 27 nov · Entregar». Vencido, pasa a Vencido y avisa también al mentor principal.

Después, la guía de cada rol. Lo visual sigue en pausa.

---

## 2026-11-19 · Inventario de avisos: aprobado, con huecos que faltan

He revisado `docs/AVISOS.md`. Las reglas y las filas que hay están bien. A tus preguntas:

1. **Cambio de vía: déjalo como está**, como aviso con acción («Revisar lo que pasa a por entregar») y «Revisado».
2. **Correos sin enviar: sí, aviso a dirección**, agrupado («3 correos sin enviar desde el 12 nov · Reintentar»), uno solo aunque haya varios. Se cierra cuando no queda ninguno sin enviar.
3. **Validar hitos: dirección y el mentor principal; el técnico o revisor, solo si está encargado de ese hito.** Como lo tienes.
4. **Hito sin revisar: a los 7 días**, no a los 8. Es el plazo que se fijó el 13 nov.

**Faltan avisos que piden acción y no están en el inventario.** Añádelos con las mismas reglas:

| Aviso | Lo recibe | Qué te toca · botón | Lleva a | Se cierra cuando |
|---|---|---|---|---|
| **Candidatura nueva** (desde «Presentarse») | Dirección y equipo | Revisarla · **Abrir** | `/embudo/<id>` | Pasa a «En revisión» o se descarta |
| **Acta pendiente de tu firma** | Cada miembro del comité que falta | Firmarla · **Firmar el acta** | `/embudo/<id>#comite` | Firma; se descarta el borrador |
| **Propuesta de Acuerdo aceptada** | Dirección | Firmar el Acuerdo · **Firmar** | `/cartera/<slug>#acuerdo` | Se firma; vuelve a borrador |
| **Decidir la incorporación** (Aceleración con lo obligatorio validado, y Construcción sin tope vencido) | Dirección | Decidir · **Decidir la incorporación** | `/cartera/<slug>#incorporacion` | Hay decisión; se archiva |
| **Documento entregado** (due diligence o petición) | Quien lo pidió; si nadie, equipo | Revisarlo · **Validar** / **Pedir cambios** | `/cartera/<slug>/diligencia#punto-<id>` | Se valida o se piden cambios |
| **Correos sin enviar** | Dirección | Reintentar · **Reintentar** | bloque «Correos» de Administración | No queda ninguno |

**Y el lado de ella.** El inventario es solo de IWL. La fundadora y la candidata tienen las mismas necesidades: firmar el NDA, decir su situación, aceptar la propuesta, elegir fecha, rehacer un hito con cambios pedidos, subir un documento pedido y, cuando lleguen las sesiones, confirmar horas. Añade al inventario una sección **«Lo que le toca a ella»**, con las mismas columnas. Con las mismas reglas: la franja «Has venido a…» al llegar, y el «Después» al terminar. Será la base de «Tu siguiente paso» cuando se retome lo visual.

Después, sesiones y horas. Lo visual, en pausa.

---

## 2026-11-18 · Avisos: cada uno lleva al botón exacto, caduca cuando ya no toca y enlaza con el paso siguiente

Va **antes que los hitos**. No es aspecto visual (eso sigue en pausa): es coherencia y trazabilidad.

**Dos casos de Rodrigo, en producción, en Cartera:**
1. «Alba ha dicho la situación societaria. Falta confirmarla · PORONGO · Confirmarla» lleva a `/cartera/porongo`, una página entera donde no se ve qué hay que pulsar.
2. «Marta Robela ha elegido fecha para la reunión · TARULO · 13 nov · Ver la reunión» sigue ahí después del 13: lleva a algo que ya pasó. Ese aviso no pide nada (la reunión ya quedó confirmada al elegir) y, pasada la fecha, lo que toca es **anotarla**, y eso no se avisa.

**Las reglas, para todos los avisos:**
1. **Un aviso es una acción pendiente de quien lo ve.** Si no pide nada a esa persona, no es un aviso: va al historial. «Ha elegido fecha» deja de ser aviso.
2. **Tres partes, siempre:** qué pasó («Alba dijo su situación: sin constituir, el 10 nov»), qué te toca («Confirmarla») y **un botón con ese verbo**.
3. **El botón lleva al sitio exacto**: enlace con ancla al bloque (`/cartera/porongo#situacion`). Al llegar, arriba de la página, una franja **«Has venido a: confirmar la situación societaria de Porongo»** con el dato y los botones de la acción ahí mismo (en este caso «Confirmar» y «Cambiarla»). El bloque de destino queda resaltado y a la vista, sin buscar.
4. **Al hacerlo, la franja dice qué viene después**: «Hecho. Siguiente: decidir la incorporación · lo hace dirección», con su botón si te toca a ti.
5. **Se cierra solo cuando deja de tocar**: cuando alguien hace la acción (quien sea) o cuando la acción ya no tiene sentido (fecha pasada, candidatura descartada, compañía archivada). Nada de avisos de cosas pasadas.
6. **Lo que viene después de una fecha se avisa al llegar la fecha**: el día después de una reunión confirmada, «Anota la reunión del 13 nov con Tarulo · Anotarla», al que la propuso y a quien fue de IWL. Lo mismo para cualquier evento con fecha (sesiones, vencimientos).
7. **Trazabilidad en el propio aviso**: una línea pequeña «Viene de: … · Después: …», sacada del recorrido (`pasoEntrada` y sus equivalentes), no escrita a mano en cada aviso.

**Cómo hacerlo:**
1. **Inventario**: una tabla en `docs/` con **cada tipo de aviso** que existe hoy (situación dicha, reunión elegida, contrapropuesta, caducada, comentario del NDA, NDA firmado, comentario del Anexo, primer acceso, revisión del comité, tope de Construcción, cambio de vía, correos sin enviar…): quién lo recibe, qué acción pide, a qué ancla lleva, cuándo se cierra y qué aviso sigue. Los que no piden acción, fuera de avisos.
2. Aplica las reglas a cada fila. **Los avisos viejos que ya no tocan se cierran** con una migración (con su constancia), empezando por los de reuniones pasadas.
3. **Pruebas**: por cada tipo, una de interfaz que pulsa el aviso, comprueba que la franja y el botón de la acción están visibles sin desplazarse, hace la acción y comprueba que el aviso desaparece y aparece el siguiente si toca. Y una de reunión: tras su fecha, el aviso de elegida no está y el de «Anótala» sí.

Rodrigo revisará la tabla del inventario antes de que lo des por hecho.

---

## 2026-11-18 · Hitos con efecto económico: sí a la marca

A tu pregunta: **sí**, con esta forma.

1. **Dos marcas en el hito**, que solo pone dirección:
   · **«Devenga equity»**, con el **porcentaje que devenga** ese hito (por ejemplo 2,5 %). La suma de los hitos marcados no puede pasar del equity del Anexo; la pantalla enseña cuánto queda por repartir.
   · **«Libera financiación»**, con el **importe** que libera. La suma no puede pasar de la financiación directa del Anexo.
2. Con cualquiera de las dos, **la validación del mentor es obligatoria y no se puede quitar**, como ya decía la entrada de los hitos. «Condiciona invertible» sigue aparte y también la obliga.
3. **Con el Anexo firmado, esas marcas y sus cifras quedan fijas.** Son parte de lo pactado: cambiarlas pide una versión nueva del Anexo (propuesta y aceptación), y queda en su historial. Un hito marcado no se borra ni cambia de fecha sin motivo, que va al registro.
4. **Al validarse** un hito marcado: queda en el registro **«Devengado X % el <fecha>, validado por <quién>»** o **«Liberados N € el <fecha>»**, y en Aportación aparece el equity devengado acumulado frente al pactado.
5. Los porcentajes, con la función `equity()`, sin redondear.

Con esto, sigue con los hitos con evidencia.

---

## 2026-11-18 · Limpieza: sí a borrar subidas a medias · y pausa en lo visual

1. **A tu pregunta: que las subidas a medias sí se borren.** Protege solo lo que de verdad hay que conservar: lo que está bajo una **candidatura descartada** o una **compañía archivada**. En las demás carpetas, un fichero sin documento que lo apunte y con más de 24 horas es una subida abandonada y se borra. Las tres pruebas siguen valiendo; añade una con un fichero suelto de hace 2 días en la carpeta de una compañía activa (se borra).
2. **Pausa en lo visual.** Rodrigo está comparando con otras plataformas para decidir el aspecto. **No empieces ni el contraste del tema oscuro ni la propuesta del camino claro** hasta nueva entrada. Mientras tanto, sigue con lo que no depende del aspecto: **hitos con evidencia**, después sesiones y horas.

---

## 2026-11-17 · Limpieza: los ficheros de candidaturas descartadas no se tocan

A tu pregunta: **sí, protégelos.** La limpieza diaria es para ficheros sueltos de subidas a medias, no para decidir qué se conserva. Cuánto tiempo se guardan los datos de una candidatura descartada está pendiente de Luciana (protección de datos); hasta que lo decida, **no se borra nada de una candidatura descartada**, ni sus documentos ni sus ficheros.

· La limpieza solo borra ficheros que no apunta ningún documento **y** que no están bajo la ruta de ninguna candidatura o compañía existente, sea cual sea su estado.
· Cuando haya plazo de conservación, irá en un proceso aparte, con su constancia, no en esta limpieza.
· Una prueba con un fichero de una candidatura descartada de hace 30 días: no se borra.

---

## 2026-11-13 · Correos de reunión: fechas y enlace de la videollamada, clicables

Rodrigo: el correo de la propuesta tiene que llevar el enlace de la reunión, y que se pueda pulsar. Hoy (`lib/correo/plantillas.ts`) `reunion_propuesta` solo dice «Te proponemos varias fechas» con el botón «Elegir fecha»: ni las fechas, ni el formato, ni el enlace. `reunion_confirmada` pone el enlace como texto en un párrafo, que según el programa de correo se puede pulsar o no.

1. **Las plantillas aceptan enlaces dentro del texto**, no solo el botón. En HTML, `<a>` con el color de acento; en texto plano, la dirección completa en su línea.
2. **`reunion_propuesta`**:
   · las franjas, una por línea, con día de la semana, fecha y hora de Madrid;
   · el formato, y si es videollamada, **«Enlace de la videollamada:»** con el enlace clicable (el mismo se usará en la fecha que elija); si es presencial, la dirección como enlace a Google Maps;
   · quién va de IWL;
   · el botón «Elegir fecha», como ahora.
3. **`reunion_confirmada`** y **`reunion_cambiada`**: un botón principal **«Unirse a la videollamada»** (o «Cómo llegar» si es presencial), el enlace también escrito debajo, y el **`.ics` adjunto** con el enlace en la ubicación y en la descripción, para que salga en su calendario.
4. A IWL le llega lo mismo cuando ella elige o propone otra fecha.
5. Prueba unitaria de cada plantilla que compruebe que el enlace está como `<a href>` en el HTML y entero en el texto plano.

Va con los urgentes (enlace de la videollamada y ver la contraseña).

---

## 2026-11-13 · Más contraste en oscuro, y un camino claro para cada rol

### 1. Contraste (corto, ya)
Rodrigo: sobre fondo oscuro los grises casi no se leen. Sube los tonos de texto del tema oscuro, en `app/globals.css` (los dos bloques, `:root` y `[data-tema="oscuro"]`):

| Token | Ahora | Pasa a |
|---|---|---|
| `--color-cuerpo` | `#e4e4e7` | `#f4f4f5` |
| `--color-secundario` | `#a1a1aa` | `#d4d4d8` |
| `--color-metadato` | `#8b8b94` | `#b4b4bc` |

Comprueba que nada queda por debajo de 7:1 para secundario y 4,5:1 para metadato sobre el fondo y sobre las tarjetas. Revisa en Safari y Chrome las pantallas con más texto gris (Resumen, Recorrido, ficha de candidatura) y deja capturas antes y después en `docs/constancia/`.

### 2. Un camino claro (lo más importante ahora)
Rodrigo: aunque todo funciona, cada página tiene mucha información y no se sabe **en qué punto estás ni qué toca después**. Tiene que ser esquemático para dirección, mentor y fundadora. Esto sustituye y amplía «Qué te toca» de la entrada de la guía.

**Tres preguntas que cada inicio responde en cinco segundos:** dónde estoy, qué hago ahora, qué viene después.

1. **«Estás aquí»**: una línea de pasos arriba, con el paso actual marcado.
   · Fundadora: Candidatura → NDA → Entrada → Acuerdo → Incubación (mes N de M).
   · En cada compañía, para IWL: el mismo recorrido, con el paso de esa compañía.
   · Mentor: por cada compañía asignada, su recorrido en pequeño.
2. **«Tu siguiente paso»**: **una sola** tarjeta grande con una acción, una frase de por qué y el botón que lo hace. Ejemplos: «Entrega el hito "Primeras 20 entrevistas" · vence el 20 nov · Entregar»; «Confirma las 2 h de la sesión del 12 nov · Revisar»; «Firma el acta de Siren · te faltan tú y Laura · Firmar».
3. **«Después»**: las dos o tres siguientes, en una línea cada una. Y «Todo lo pendiente (n)», plegado.
4. **Dirección**: su inicio es una bandeja única de **decisiones y firmas pendientes**, ordenada por urgencia, con la compañía y el botón. El embudo y la cartera, aparte.
5. **Menos en cada página.** Regla: **un solo botón principal por pantalla**, el del paso actual. Lo que no hace falta para ese paso va plegado en «Más información». Revisa Resumen, Recorrido, Programa y la ficha de la candidatura con esta regla.
6. **Una sola fuente**: el paso actual y el siguiente salen de una función por rol que lee el mismo estado que los avisos y `pasoEntrada`. Los hitos con evidencia y las sesiones, cuando lleguen, se enchufan ahí.

**Antes de construir, propón.** Haz primero las tres pantallas de inicio (fundadora, mentor, dirección) con datos de la demostración, y deja capturas en escritorio y móvil en `docs/constancia/` con una nota corta de qué cambia. Rodrigo las aprueba y entonces lo aplicas al resto.

**Orden:** enlace de la videollamada y ver la contraseña (urgentes) → contraste → propuesta del camino claro → hitos con evidencia → sesiones y horas → guía → extracción del business plan → Drive.

---

## 2026-11-13 · Ver la contraseña mientras se escribe

En todos los campos de contraseña (entrar, elegir contraseña nueva, cambiar la temporal, Mi cuenta y lo que haya en Administración), un botón con el icono de ojo dentro del campo para **mostrarla u ocultarla**.

· Un solo componente, `<CampoContrasena>`, que usen todos; que no quede ningún `type="password"` suelto.
· Oculta por defecto. El botón dice lo que hace para lectores de pantalla («Mostrar contraseña» / «Ocultar contraseña») y no envía el formulario.
· En «Elige tu nueva contraseña», si hay un campo de repetirla, el mismo botón muestra los dos.
· Al enviar el formulario vuelve a ocultarse.

Va con el arreglo del enlace de la videollamada, antes que los hitos.

---

## 2026-11-13 · URGENTE: el enlace de la videollamada no se deja pegar

Rodrigo pega el enlace de Google Meet en «Proponer reunión» y el navegador le dice que introduzca una URL. Es `type="url"` en `components/formularios/reuniones.tsx`: el navegador rechaza lo que no empieza por `https://`, y Meet, Hangouts y Zoom se copian a menudo como `meet.google.com/abc-defg-hij`.

· Campo de texto normal, sin la validación del navegador.
· En el servidor, normaliza: quita espacios, si falta el esquema añade `https://`, y comprueba que es una dirección válida. Si alguien pega la invitación entera, saca la primera URL que encuentre.
· Mensaje si no vale: «No reconozco ese enlace. Pégalo tal como lo copias de Meet, Zoom o Teams.»
· Revisa los demás `type="url"` de la plataforma (LinkedIn, web de la candidatura, evidencias por enlace) y aplica lo mismo.
· Prueba de interfaz que pega `meet.google.com/abc-defg-hij` y comprueba que se guarda `https://meet.google.com/abc-defg-hij`.

Va antes que los hitos.

---

## 2026-11-13 · Ficheros sueltos: limpieza diaria

Bien las subidas y el equipo, y bien unificar los límites en 25 MB. A tu pregunta: **sí, limpieza diaria**, con estas condiciones:
· Solo borra ficheros sin documento que los apunte **y con más de 24 horas**, para no llevarse una subida que se está registrando.
· Va **dentro del cron diario que ya existe** (el del resumen de avisos), no en uno nuevo: el plan de Vercel limita cuántos se pueden tener.
· Deja constancia en el registro de actividad: cuántos, qué rutas y cuánto ocupaban. Nunca toca ficheros de documentos firmados ni archivados.
· Una prueba con un fichero huérfano de hace 2 días (se borra) y otro de hace 1 hora (no se borra).

Después, los hitos con evidencia.

---

## 2026-11-13 · Ficheros grandes y «Tu equipo IWL»

1. **Sí, arregla ya lo de 1 MB, antes que los hitos.** Un business plan o unas cuentas en PDF pasan de 1 MB casi siempre: hoy una fundadora real no podría subir su data room. Todas las subidas (CV, documentos, data room, evidencias, adjuntos de reuniones y sesiones, foto) pasan a **subida directa a Storage con dirección firmada**: el servidor comprueba permisos y emite la dirección, el navegador sube, y el servidor registra el documento al terminar.
   · Límite por tipo, en un solo sitio: documentos y evidencias **25 MB**, CV 10 MB, foto 5 MB. La pantalla dice el límite antes de subir y un mensaje claro si se pasa.
   · Barra de progreso en la subida.
   · Una prueba de interfaz que suba un PDF de 5 MB por cada punto de subida, y una de acceso que compruebe que nadie obtiene una dirección firmada para una compañía que no es suya.
2. **Sí, «Tu equipo IWL»** en el Resumen de la fundadora: mentor principal, mentor técnico y el contacto de IWL de su compañía, con foto, papel, LinkedIn y su correo para escribirle. Si aún no tiene mentor asignado, «Te asignaremos mentor en cuanto firmemos el Acuerdo».

Después, los hitos con evidencia, como estaba.

---

## 2026-11-13 · Mi cuenta: foto y LinkedIn

Para todos los roles, en Mi cuenta → «Tus datos»:

1. **Foto.** Subir una imagen (JPG, PNG o WebP, hasta 5 MB). Se recorta cuadrada y se guarda reducida (por ejemplo 256 × 256). Cambiarla o quitarla. Sin foto, las iniciales como hoy.
   · Se ve donde sale la persona: barra lateral, equipo del proyecto, mentores, firmas en pantalla, hilos de comentarios.
   · Bucket propio con RLS: cada cual sube y borra solo la suya; la ven quienes ya pueden ver a esa persona en la plataforma, no cualquiera con el enlace.
2. **LinkedIn.** Campo opcional que solo admite una dirección de perfil de LinkedIn (`https://www.linkedin.com/in/…`). Se enseña como icono enlazado junto al nombre, en el equipo del proyecto y en la ficha de los mentores.

Ninguno de los dos entra en los PDF ni en los correos. Es una pieza corta: hazla cuando te venga bien entre las grandes.

---

## 2026-11-13 · Business plan ya hecho: extraer las secciones automáticamente

Rodrigo: si una compañía sube un business plan que ya tiene (PDF, Word o presentación), la plataforma tiene que **rellenar sola las secciones que pedimos** (problema, solución, mercado, modelo de negocio, etc., las que tenga hoy el business plan vivo), en vez de que ella las copie a mano.

**Esto reabre la IA, que estaba aparcada.** Usa la API de Claude (Anthropic) desde el servidor. Rodrigo pone la clave (`ANTHROPIC_API_KEY`) en Vercel; sin ella, la función no aparece.

**Cómo funciona:**
1. En el business plan de la compañía: **«Tengo un business plan: extraer las secciones»**. Sube el fichero (o lo elige del data room). Se guarda como documento, como cualquier otro.
2. El servidor saca el texto (PDF, DOCX, PPTX) y le pide al modelo, **por cada sección del business plan vivo**, el texto que corresponde, **citando la página o diapositiva** de donde sale. Si una sección no está en el documento, lo dice: «No aparece en el documento». No inventa ni completa.
3. **Nada se escribe solo.** Cada sección queda como **«Propuesta extraída · por revisar»**, al lado de lo que hubiera, con la cita. Ella (o el mentor) la **acepta, la edita o la descarta**, sección a sección. Lo aceptado entra con su origen: «Extraído de <documento>, pág. N, el 13 nov, aceptado por …».
4. En Construcción, una sección aceptada deja de estar «por construir».
5. Registro: qué documento, qué modelo, cuándo, quién lo lanzó y qué se aceptó.

**Protección de datos y coste:**
· Solo se envía el texto del documento, nunca el resto de la compañía.
· En la pantalla, una línea antes de lanzarlo: «El texto se procesa con un servicio de IA externo (Anthropic) para proponerte las secciones. No se usa para entrenar modelos.»
· Un límite de páginas por documento y un tope de extracciones por compañía al día, configurables en Programa.
· En `DESPLIEGUE.md`, que Rodrigo revise el contrato de tratamiento de datos de Anthropic antes de activarlo.

**Pruebas**: con el modelo simulado (respuestas fijas), un business plan de ejemplo en PDF y otro en DOCX, y la comprobación de que nada se guarda sin aceptarlo.

Va después de las sesiones y la guía; antes que la copia en Drive.

---

## 2026-11-13 · Sesiones con acta y horas confirmadas por ella · y una guía para cada rol

Dos piezas, en este orden. Las dos van **antes** que la copia en Drive; los hitos con evidencia siguen primero.

### 1. Sesiones: acta, horas y confirmación de la fundadora

**Cambia una decisión anterior.** Hasta ahora las horas de IWL se imputaban sin confirmación y la compañía solo podía objetar. Rodrigo quiere trazabilidad completa: **la fundadora confirma las horas**, con comentario.

**La sesión** (en la compañía, pestaña «Sesiones», visible para IWL y para ella):
· fecha, duración, modalidad, quién estuvo de cada lado, materia y pilar;
· **acta**: qué se trabajó, qué se acordó y, para cada acuerdo, responsable y fecha. Cada acuerdo puede pasar a **tarea** o enlazarse a un **hito** con un clic;
· adjuntos con `<Evidencia>`;
· **horas imputadas** por cada persona de IWL que estuvo, con su perfil (para la tarifa).

**Trabajo fuera de sesión** (preparar un documento, revisar un modelo): mismo registro, sin asistentes, con el **entregable** adjunto o enlazado. Sin entregable no se imputa.

**El circuito:**
1. El mentor (o quien imputa) registra la sesión o el trabajo. Queda «Por confirmar».
2. **Aviso a ella** (correo y en su inicio): «… ha registrado 2 h de sesión del 12 nov. ¿Lo confirmas?».
3. Ella, con el acta delante:
   · **«Confirmar»**, con un comentario opcional;
   · **«No cuadra»**, con comentario obligatorio (por ejemplo, «fue 1 h, no 2»). Se abre un **hilo** en la propia sesión: el mentor responde, corrige las horas (queda la cifra anterior y el motivo) o la mantiene. Si no se ponen de acuerdo, «Llevar a dirección», que decide y cierra.
4. **Sin respuesta en 7 días**, se confirma sola y queda dicho así: «Confirmada por plazo». Así no se bloquea nada si ella no entra.

**Lo que cuenta:** en Aportación y en los informes, las horas entregadas se separan en **confirmadas**, **por confirmar** y **en discusión**. El cumplimiento del Anexo se mide con las confirmadas (incluidas las confirmadas por plazo).

**Trazabilidad:** cada sesión guarda su historia completa: quién registró, cada cambio de horas con su motivo, cada comentario, quién confirmó o cerró y cuándo. Nada se borra; se anula con motivo.

Migra lo que hay: las horas ya imputadas pasan a «Confirmadas (antes del 13 nov)», sin acta. Las objeciones existentes pasan a hilos de la sesión o del registro al que apuntaban.

### 2. Guía en la barra lateral, para cada rol

Cualquiera que entre tiene que saber **qué le toca y por qué importa**.

1. **«Qué te toca»**, arriba en el inicio de cada rol: lo pendiente suyo, ordenado por urgencia, con el enlace a hacerlo. Fundadora: entregar hitos, confirmar horas, avance del mes, KPI, documentos pedidos. Mentor: planificar la hoja de ruta, registrar sesiones, revisar hitos entregados, responder discusiones de horas. Dirección: decisiones, firmas, lo vencido. Sale de los mismos datos que los avisos; no es una lista aparte.
2. **«Guía»** en la barra lateral, para todos los roles, con contenido distinto por rol:
   · qué es la plataforma, en tres líneas;
   · **tu papel**: qué haces, con qué frecuencia y dónde;
   · **de qué dependes y quién depende de ti**, con ejemplos («si tu mentor no planifica la hoja de ruta, no verás hitos»; «si no cargas el avance del mes, tu mentor y dirección ven tu compañía en blanco»);
   · los pasos de cada tarea habitual, cortos, con el nombre exacto de los botones.
3. **El texto de la guía está en ficheros del repo** (`contenido/guia/<rol>.md`), no escrito dentro de los componentes, para que se pueda corregir sin tocar código. Escríbelo comprobando cada botón contra el código, como hiciste con la guía de carga. Rodrigo y yo lo revisamos antes del despliegue.
4. **La primera vez** que alguien entra con un rol, la guía se abre sola una vez.

---

## 2026-11-13 · Copia de los archivos en una unidad compartida de Drive de IWL

Decisión de Rodrigo (opción B): **la plataforma sigue siendo la fuente de verdad** de todos los archivos y permisos. Cada archivo se **copia en un solo sentido** a una unidad compartida de Google Drive de IWL, para que el equipo lo tenga a mano. Las fundadoras no tocan Drive.

**Estructura** en la unidad compartida (su id, `DRIVE_UNIDAD_ID`):
```
<Cohorte>/<Startup>/
  01 Candidatura/      lo que aportó al presentarse
  02 NDA/              PDF firmado
  03 Comité/           actas en PDF
  04 Data room/        due diligence y documentos de la compañía
  05 Hitos/            evidencias, en una subcarpeta por hito
  06 Acuerdo/          Acuerdo y Anexo firmados, y versiones
```
Nombres de fichero con fecha delante (`2026-11-13 · Acta del comité.pdf`). La carpeta se crea al nacer la candidatura; al nacer la compañía no cambia de sitio.

**Cómo funciona:**
1. **Cuenta de servicio de Google** con la API de Drive. Credenciales en Vercel (`GOOGLE_SERVICE_ACCOUNT` en base64 y `DRIVE_UNIDAD_ID`). Sin ellas, la copia está apagada y nada falla.
2. **Cola con registro**, como los correos: cada archivo subido o generado deja una fila «por copiar», que un proceso copia a Drive. Si falla, «Sin copiar» con «Reintentar», visible para dirección. La acción del usuario nunca espera a Drive ni falla por Drive.
3. **Solo crea y añade.** Si en la plataforma se sustituye un archivo, en Drive queda la versión nueva junto a la anterior (`… (v2)`). Si se borra en la plataforma, **no se borra en Drive**: se mueve a `_Archivado/` dentro de su carpeta. El borrado definitivo en Drive lo decide una persona.
4. **Un script para lo que ya existe**: `npm run drive:copiar` copia los archivos que hay hoy. Primero en simulación, con constancia en `docs/constancia/`, y con `--confirmar` de verdad.
5. **En la ficha**, para IWL: «Ver en Drive», que abre la carpeta de la compañía.

**Permisos en Drive** (los pone Rodrigo, dilo en `DESPLIEGUE.md`): la cuenta de servicio, como gestor de contenido; el equipo de IWL, como **lector**. Así nadie edita por error la copia de un NDA firmado; el original y su hash siguen en la plataforma.

**Pendiente de IWL, no tuyo:** cuánto tiempo se conservan los archivos de las candidaturas descartadas (protección de datos). Deja preparado que `_Archivado/` se pueda vaciar por antigüedad, sin activarlo.

**Requisito previo**: que `inceptionwlab.es` tenga Google Workspace con unidades compartidas. Hasta que Rodrigo lo confirme, construye y prueba con la copia apagada; las pruebas usan un Drive simulado.

Va después de los hitos con evidencia.

---

## 2026-11-13 · Hitos: ella entrega con evidencia, el mentor valida

Rodrigo, revisando como fundadora: en la hoja de ruta ve lo que tiene que hacer, pero no puede adjuntar nada a un hito, y el mentor principal no tiene cómo comprobar que está hecho ni cómo está hecho. Hoy el hito solo tiene un texto «Evidencia» (qué se espera) y un estado que cambia quien puede escribir.

**El circuito de un hito:**
1. **Ella entrega.** En su hoja de ruta, cada hito abierto tiene **«Entregar»**: adjunta la evidencia con `<Evidencia>` (archivo, documento del data room o enlace), al menos una, y una nota corta opcional. El hito pasa a **«Entregado · por revisar»** (Atención, ámbar), con fecha y quién.
2. **Aviso al mentor principal**, en su cartera y en el resumen diario: «… ha entregado el hito …», con la acción ahí mismo.
3. **El mentor revisa**, con la evidencia delante:
   · **«Validar»** → Cumplido (verde), con fecha y quién validó. Puede añadir una nota.
   · **«Pedir cambios»** → vuelve a En curso, con un comentario obligatorio que ella ve en el hito. Ella vuelve a entregar; el historial guarda cada ida y vuelta.
4. **Si nadie revisa en 7 días**, el hito pasa a Vencido para quien revisa, y aviso a dirección.

**Validación obligatoria o no, por hito.** Cada hito lleva «Requiere validación del mentor» (sí/no):
· **Sí, siempre y sin poder quitarlo**, en los hitos que devengan equity o liberan financiación (Acuerdo §7.1 y Anexo F.8) y en los que condicionan invertible. Ahí el cumplimiento tiene efecto económico: queda quién validó y cuándo.
· En los demás, por defecto **sí**, y el mentor principal o dirección pueden quitarlo. Sin validación, «Entregar» lo pasa directamente a Cumplido, con la evidencia.

**Quién valida**: el mentor principal; dirección también puede. Un mentor secundario o técnico puede dejar su nota, pero no validar, salvo en los hitos de su materia si el mentor principal se lo asigna.

**Lo que ve cada uno**: ella, el estado, la evidencia y los comentarios del mentor; IWL, además, quién validó y cuándo. En la vista de la cartera, un contador de «hitos por revisar».

Antes de construirlo, comprueba qué hay ya de esto en `components/vistas/ruta.tsx` y `lib/acciones/evidencia.ts` (el `<Evidencia>` ya contempla hitos) y dime qué reutilizas.

---

## 2026-11-11 · Tarifas de mercado: tope de 120 €/h

Decisión de Rodrigo: **ninguna tarifa de mercado pasa de 120 €/h.** Las de la semilla (hasta 180) eran valores de ejemplo sin validar. Quedan así, y la aplicada no cambia:

| Perfil | Aplicada | Mercado |
|---|---|---|
| Socio o dirección | 95 | 120 |
| Ingeniería Niage | 85 | 110 |
| Perfil sénior | 80 | 100 |
| Especialista de materia | 70 | 90 |
| Mentoría de la red | 0 | 90 |
| Equipo de operación | 55 | 60 |

**Tarifa para valorar el Anexo: 100 €/h.**

Fuente, en todas: «Decisión de dirección de IWL, 11-nov-2026: tope de 120 €/h».

1. Actualiza `supabase/seed/01_config.sql` con esto, para que local y pruebas coincidan con la nube. En la nube las pone Rodrigo desde Programa → Tarifas.
2. Que **la base no deje guardar una aplicada mayor que la de mercado**, con el motivo.
3. Si hay pruebas que dependen de las cifras viejas, que pasen a leerlas de la semilla, no escritas a mano.

---

## 2026-11-11 · El equity no se redondea nunca

A tu pregunta: **sí, cámbialo.** El equity es una cifra contractual: se enseña tal como se escribió, con sus decimales y coma española («7,5 %», «12,25 %», «10 %» sin «,0»). En todas partes: ficha del Anexo, propuesta que ve ella, historial, cartera, Aportación, informes y PDF. Busca dónde se formatea con redondeo y que pase por una sola función. Una prueba unitaria que lo fije.

---

## 2026-11-11 · Fuera «Pedir un enlace para entrar»

Bien la recuperación y las plantillas. A tu pregunta: **sí, quita «Pedir un enlace para entrar»**. Con «¿Has olvidado tu contraseña?» ya hay un camino para quien no puede entrar, y dos correos de acceso parecidos confunden. `/entrar` queda con correo, contraseña y el enlace de recuperación. Quita también su plantilla de `supabase/templates/` y su fila en `DESPLIEGUE.md`, y deja dicho ahí que la pestaña «Magic Link» de Supabase no se usa.

Después, lo pendiente en el orden que propones.

---

## 2026-11-11 · Correos de acceso: en español, y «He olvidado mi contraseña»

El SMTP de Supabase ya sale por Brevo y llega. Pero el correo que recibe Rodrigo es el de Supabase por defecto: en inglés, «Sign in», un enlace mágico para entrar. Y la plataforma no tiene manera de que alguien que ha olvidado su contraseña ponga una nueva: `/entrar` solo ofrece el enlace para entrar, y «Restablecer contraseña» de Administración la pone dirección a mano.

1. **«¿Has olvidado tu contraseña?»** en `/entrar`: pide el correo y manda un enlace de recuperación (`resetPasswordForEmail`, tipo `recovery`) que aterriza en `/cambiar-contrasena` con «Elige tu nueva contraseña». El mensaje en pantalla no dice si el correo existe o no («Si hay una cuenta con ese correo, te hemos mandado un enlace»).
2. **Las plantillas de correo de Supabase Auth**, en español y con el aspecto de los correos de `lib/correo` (mismo texto corto, un botón, la firma de IWL): enlace para entrar, recuperar contraseña, invitación y cambio de correo. Déjalas en `supabase/templates/` y en `config.toml` para local. En la nube se pegan a mano en Authentication → Emails → Templates: añade en `DESPLIEGUE.md` qué asunto y qué fichero va en cada una.
3. **Sin seguimiento**: el enlace llega envuelto por Brevo (`r.iwl.inceptionwlab.es/tr/cl/…`), es decir, con seguimiento de clics. En correos de acceso y a candidatas no lo queremos: privacidad, y enlaces de un solo uso que pasan por un tercero. En el adaptador de la API manda los correos sin seguimiento si Brevo lo permite por envío; y en `DESPLIEGUE.md` di a Rodrigo dónde desactivar en Brevo el seguimiento de aperturas y clics del transaccional, que es lo que afecta también al SMTP de Supabase.

Va antes de lo demás pendiente: sin esto, una candidata que olvide la contraseña se queda fuera.

---

## 2026-11-11 · Brevo: aprobado. Remitente sin buzón

Bien Brevo y bien quitar Resend. A tu pregunta: **basta con que `plataforma@inceptionwlab.es` sea solo remitente**, con las respuestas a `iwl@inceptionwlab.es`. Si alguna vez una respuesta llega a `plataforma@`, Rodrigo la convertirá en alias de `iwl@`; no hace falta nada en el código.

Ahora, lo pendiente de las respuestas del 11 nov, en este orden: el correo con enlace al «Darle cuenta», el motivo obligatorio al cambiar o cancelar una reunión, y los apellidos donde se identifica a la persona. Después, el historial de versiones del Anexo: una copia de solo lectura cada vez que se propone y cuando se firma.

---

## 2026-11-11 · Correo: Brevo en lugar de Resend

Decisión de Rodrigo: el proveedor es **Brevo**. IWL ya lo usó antes y no quiere un proveedor distinto por proyecto.

1. **Adaptador de Brevo** en `lib/correo/`, por su API HTTP de correo transaccional (`POST /v3/smtp/email`, cabecera `api-key`). Mismo contrato que el de Resend: el id de mensaje que devuelve Brevo va al registro de envíos.
2. **Proveedor por variable**: `CORREO_PROVEEDOR=brevo` y `BREVO_API_KEY`. Brevo es el de por defecto. El adaptador de Resend se queda, sin uso, por si acaso; si prefieres quitarlo, quítalo.
3. **Supabase Auth**: el SMTP también pasa a Brevo (`smtp-relay.brevo.com`, puerto 587, con el usuario y la clave SMTP que da Brevo, que no son la clave API).
4. **Actualiza `DESPLIEGUE.md` y la bitácora** con los pasos para Rodrigo en Brevo: cuenta, dominio `inceptionwlab.es` en «Senders, Domains & Dedicated IPs», los registros DNS que pide (verificación, SPF, DKIM y DMARC) para GoDaddy, el remitente `plataforma@inceptionwlab.es`, la clave API para Vercel y las credenciales SMTP para Supabase. Que diga qué variable va dónde.
5. En la pantalla de Administración que avisa de «sin proveedor», que diga «Brevo».

Va antes que el resto de lo pendiente: es lo que bloquea a Siren.

---

## 2026-11-11 · Seis puntos: aprobados. Antes de desplegar, el NIF

Bien los seis. **Antes de desplegar faltan dos entradas que no has visto** (estaban en mi copia de `REVISION.md`, no en tu rama):
1. **URGENTE: el NIF de IWL está mal.** `lib/iwl.ts` lleva `B27646559`; el correcto es **B27646355**. Sale en el membrete de todos los PDF. Corrígelo y busca el viejo en todo el repo. Esto va en este despliegue.
2. **El Anexo, más corto: fuera «Perfiles sénior».** Puede ir en este despliegue o en el siguiente.

**Respuestas a tus cuatro preguntas:**
1. **Filete bajo el título: 24 × 3 mm, como está.** Es el gesto del manual de marca; a todo el ancho compite con los filetes de cláusula.
2. **Apellidos: sí, donde se identifica a la persona** (ficha, listas de IWL, actas, firmas, registro, PDF). En los saludos y en lo que le habla a ella («Hola, Alba»), solo el nombre.
3. **Sí: «Darle cuenta» tras un NDA firmado fuera envía el correo con el enlace para elegir contraseña**, como el resto. Nunca la contraseña.
4. **Sí, motivo obligatorio** al cambiar o cancelar una reunión confirmada. Va en el aviso que le llega a ella.

---

## 2026-11-10 · URGENTE: el NIF de IWL está mal

El NIF correcto de Inception Woman Lab, S.L. es **B27646355**. La plantilla del NDA traía B27646559, y de ahí lo copié en la entrada del acta; tú lo has puesto en `lib/iwl.ts`. Corrígelo ahí, busca `B27646559` en todo el repo (código, pruebas, semillas, docs) y que no quede ninguno. La entrada del acta ya está corregida.

La plantilla del NDA en producción también lo lleva: Rodrigo la vuelve a pegar corregida.

---

## 2026-11-10 · El Anexo, más corto: fuera «Perfiles sénior»

Rodrigo: «Perfiles sénior» no tiene sentido. En el Anexo cuenta lo que IWL compromete en horas y en dinero, y poco más. El formulario de `components/formularios/programa.tsx` queda así:

1. **Equity (%)**, con la horquilla de la vía como referencia (ya está).
2. **Horas comprometidas.**
3. **Valoradas en (€)**: que se calcule sola con la tarifa del programa, de solo lectura, y que se pueda sobrescribir con motivo si hiciera falta. Si no hay tarifa en Programa, se queda como hoy, a mano.
4. **Financiación directa (€)**, opcional, con 0 o vacío como «sin financiación».
5. **Duración (meses)** y **Empieza el**. **Termina el** se calcula y se enseña, no se teclea.
6. **Otros compromisos**, texto libre.

**Fuera «Perfiles sénior»** del formulario, de la vista del Anexo (`components/vistas/programa.tsx`), de lo que ve ella en la propuesta y de la acción. La columna `committed_seniors` se queda en la base, sin uso, para no tocar los Anexos ya guardados; si alguno la tiene rellena, se enseña en el historial y nada más.

Va con los puntos cortos de la lista de hoy, antes del correo.

---

## 2026-11-10 · Nombre y apellidos de la firmante

En la prueba, la Contraparte del NDA salió solo como «Alba»: `{{contraparte_nombre}}` toma el nombre de contacto de la candidatura, que es un solo campo y suele llevar solo el nombre. En un documento legal hace falta el nombre completo, tal como figura en su documento de identidad.

1. **Alta de candidatura y formulario de presentarse:** separa «Nombre» y «Apellidos», los dos obligatorios. Las candidaturas que ya existen conservan lo que tienen en «Nombre», con «Apellidos» vacío.
2. **«Tus datos para el NDA»:** el primer campo es **«Nombre y apellidos, como en tu documento»**, obligatorio, rellenado de entrada con nombre y apellidos de la candidatura. Ella lo confirma o lo corrige. Ese valor es el que entra en `{{contraparte_nombre}}` y el que se guarda con la firma.
3. Si lo corrige, se actualizan nombre y apellidos de la candidatura y queda en el historial.
4. Lo mismo en la contrafirma: el nombre de quien firma por IWL sale de su perfil. Que Mi perfil tenga también «Apellidos», y que no se pueda firmar por IWL con un perfil sin apellidos.

---

## 2026-11-10 · Una plantilla sin marcas no se guarda como si las tuviera

La versión 4 en producción se guardó **sin marcas y sin líneas en blanco**: Rodrigo copió el `.md` desde una vista que ya lo pintaba (empieza por el nombre del fichero, `IWL_NDA_PlantillaPlataforma_ES_v3_20261110 Acuerdo mutuo…`, y no hay ni un `#`). El PDF salió como un bloque de texto corrido, sin títulos ni párrafos. La plataforma lo aceptó sin decir nada.

· Al guardar la plantilla, si no empieza por `# ` o no tiene ningún `## `, **no se guarda**: «La plantilla no lleva las marcas de formato (# título, ## cláusulas). Cópiala desde el fichero .md abierto como texto, no desde una vista previa.»
· Debajo del campo, **la vista previa con formato** de lo que se está pegando, antes de guardar. Así se ve al momento si sale bien.
· Que acepte saltos de línea `\r\n` igual que `\n` (ya lo hace `completarNda`; que lo haga también el intérprete de marcas).

---

## 2026-11-10 · El PDF del acta de comité, con el mismo diseño que el NDA

El acta sale todavía en texto plano. Usa el mismo diseño que acabas de hacer para el NDA, sacándolo a `lib/pdf.ts` como **una sola plantilla de documento IWL** para los dos (y para los que vengan: Acuerdo y Anexo).

**El membrete, común a todos los documentos:**
· Primera página: la marca (la misma que pedí para el NDA) y, debajo, en mono 7 pt `#71717A`: «INCEPTION WOMAN LAB, S.L. · NIF B27646355 · Ancha del Carmen 32, 29002 Málaga». Esos datos van en un solo sitio del código, no repetidos.
· Cabecera en las demás páginas, pie con filete magenta, «CONFIDENCIAL» y folio «N de M». Como en el NDA.

**El acta:**
1. Título: «Acta del comité de selección». Debajo, la candidatura (startup, persona de contacto), la cohorte y la fecha del acta.
2. **Ficha** en dos columnas, clave en mono gris y valor en Montserrat: fecha, cohorte, miembros del comité, decisión.
3. **Resumen**, tal como lo escribió quien redactó el acta.
4. **Decisión**, como bloque destacado con filete magenta a la izquierda (sin fondo):
   · preseleccionada: la vía, y si se cambió la propuesta, el motivo;
   · aplazada: la fecha de revisión y el motivo, si hay;
   · descartada: el motivo y si puede volver a presentarse. **El mensaje para ella no va en el acta**: es comunicación, no deliberación.
5. **Firmas**: una línea por miembro, con nombre y fecha de firma.
6. **Registro de firmas** en página aparte, como el del NDA: cada firmante con fecha y hora de Madrid, IP y navegador, y el hash del contenido firmado.

Las actas ya cerradas se quedan con su PDF de entonces. El nuevo diseño vale desde aquí. Si alguien quiere el nuevo de una antigua, añade «Regenerar el PDF» solo para dirección, que conserva el hash original y lo dice.

Antes de darlo por hecho, genera las tres variantes (preseleccionada, aplazada y descartada), revísalas página a página y déjalas en `docs/constancia/`.

---

## 2026-11-10 · Correo de la plataforma: obligatorio antes de abrir a candidatas reales

Decisión de Rodrigo: la plataforma envía correos sí o sí, y tiene que estar listo antes de que entre la primera candidata real (Siren). Sustituye a «abrir el correo en el programa de quien envía» y a la línea para WhatsApp de la entrada de la reunión.

**Lo que haces tú (código).** El proveedor lo cierra Rodrigo; constrúyelo para que cambiarlo sea un fichero:
1. **`lib/correo/`** con una sola entrada, `notificar(destinatario, evento, datos)`, y un adaptador por proveedor. Primero el de Resend (API HTTP). En local y en las pruebas, un adaptador que no envía y deja el correo en Mailpit (el que ya trae Supabase local) o en memoria, para que las pruebas comprueben qué se habría mandado.
2. **Solo transaccional**, en la voz de IWL, texto corto y un botón con el enlace. Plantillas en código, en español, con versión en texto plano. Remitente `Inception Woman Lab <plataforma@inceptionwlab.es>` y respuesta a `iwl@inceptionwlab.es`. Ambos configurables por variable de entorno.
3. **Eventos**, cada uno con su plantilla:
   · a ella: enlace privado de su candidatura · reunión propuesta, confirmada, cambiada o cancelada · NDA enviado (sustituye al correo con la contraseña: la contraseña temporal no va por correo, se le da por otro canal o con un enlace para fijarla) · respuesta a un comentario suyo · Acuerdo propuesto · descarte (el mensaje del acta o de la decisión, que ya se redacta);
   · a IWL: un **resumen diario** de los avisos abiertos a quien tenga alguno, no un correo por aviso. Configurable en Mi perfil (diario o nunca).
4. **Registro**: cada envío deja una fila (evento, destinatario, cuándo, id del proveedor, estado). Si el proveedor falla, la acción no falla: queda «sin enviar» con «Reintentar» en la ficha.
5. **Sin proveedor configurado** (falta la clave), la plataforma lo dice en Administración y los envíos quedan «sin enviar», no desaparecen.
6. Quita el «abrir el correo en el programa» de Recordar, Proponer reunión, Enviar el NDA y los mensajes de descarte: pasan por `notificar`.

**Lo que hace Rodrigo (fuera del código)**: cuenta en el proveedor con región UE, dominio `inceptionwlab.es` verificado (SPF, DKIM y DMARC en GoDaddy), la clave en Vercel y el mismo proveedor como SMTP de Supabase Auth para los correos de contraseña. Déjale en la bitácora la lista exacta de variables y registros DNS que el código espera.

Va antes que la reunión en la plataforma: la reunión lo usa.

---

## 2026-11-10 · La reunión se acuerda en la plataforma, no por correo

Decisión de Rodrigo: proponer la reunión, aceptarla o contraproponer se hace dentro de la plataforma. Fuera el correo ya escrito de «Proponer reunión».

**Cómo funciona:**
1. **IWL propone** dos o tres franjas (como hoy: hora de Madrid, duración) y, si quiere, una nota corta. Indica quién va de IWL y el formato (videollamada con el enlace, o presencial con la dirección).
2. **Ella lo ve en su página**, la del enlace privado mientras no tenga cuenta, y en «Tu candidatura» si ya la tiene. Arriba, una tarjeta de **siguiente paso**: «Te proponemos reunirnos», con las franjas.
   · **Elige una** → la reunión queda **confirmada**.
   · **«Ninguna me va»** → propone ella dos o tres franjas, con una nota opcional.
3. **IWL recibe el aviso** («… ha elegido una franja» o «… propone otras franjas»), con la acción ahí mismo: ver la confirmada, o aceptar una de las suyas o proponer otras. El ida y vuelta se repite hasta que una queda confirmada. Todo queda en el historial.
4. **Confirmada:**
   · los dos lados ven fecha, hora de Madrid, formato y enlace o dirección;
   · botón **«Añadir a mi calendario»**, que descarga un `.ics` (sin integración con Google: eso sigue aparcado);
   · IWL puede **cambiarla** (vuelve a propuesta, con aviso a ella) o **cancelarla**, con motivo.
5. «Anotar la reunión» sigue igual, colgando de la confirmada.

**Estados nuevos**, con `<Estado>`: propuesta → contrapropuesta → confirmada → celebrada / cancelada. Una franja pasada sin elegir caduca sola: si caducan todas, aviso a IWL para proponer otras.

**Lo que esto no resuelve: cómo se entera ella.** Sin correo, solo lo ve si entra. Mientras no haya proveedor de correo:
· al proponer, la plataforma enseña **una línea para copiar** («Te hemos propuesto fecha para reunirnos: entra aquí <enlace>»), para mandarla por WhatsApp o donde se hable con ella. Es un aviso, no la negociación;
· deja preparado el punto donde irá el correo automático (`notificar(candidatura, 'reunion_propuesta')`), para que cuando haya proveedor salga solo.

---

## 2026-11-10 · PDF del NDA: aprobado, con dos ajustes que no frenan el despliegue

He revisado `IWL_NDA_Muestra_PlantillaReal_v3_Sociedad.pdf`. Está bien: tipografía, filetes, cláusulas colgadas, firmas en dos columnas y registro de firmas. Se despliega en cuanto acabe la suite. Después:

1. **Huecos al final de página.** Las páginas 1 y 4 acaban con un tercio en blanco porque cada cláusula entera va junta. Que una cláusula se pueda partir entre páginas: solo el título va pegado a su primer párrafo, sin dejar una línea suelta arriba ni abajo. El bloque de firmas sigue sin partirse.
2. **La marca en la primera página.** Encima del título, «INCEPTION WOMAN LAB» en Montserrat 600 caja alta 9 pt con tracking, o el símbolo W en trazo negro si lo tienes en el repo. Como en la portada de los documentos de IWL, sin contenedor.

---

## 2026-11-10 · El NDA con formato: plantilla con marcas y PDF con el diseño de IWL

La prueba de punta a punta funciona. Pero el PDF sale como texto plano: sin títulos, sin numeración y con la tabla de firmas convertida en líneas sueltas. No se puede mandar así a una candidata. Se mantiene todo lo de hoy (marcadores, un solo texto, un solo hash). Lo que cambia es **cómo se escribe la plantilla y cómo se pinta**.

**1. Marcas en la plantilla.** Lista cerrada, como los marcadores, y explicada en la pantalla de la plantilla:
· `# Título` → título del documento (uno solo, al principio).
· `### REUNIDOS` → rótulo de sección sin número (REUNIDOS, EXPONEN, CLÁUSULAS, FIRMAS).
· `## 01 TÍTULO` → cláusula: número en mono gris colgado a la izquierda y título en caja alta.
· `I. ` `II. ` al principio de un párrafo → expositivo con número romano colgado.
· `a) ` `b) ` al principio de un párrafo → elemento de lista con sangría francesa.
· `**texto**` → negrita.
· `::: firma` … `:::` → un bloque de firma; dos seguidos van en dos columnas. Cada línea dentro es una línea del bloque.
· Párrafos separados por una línea en blanco. Nada más: sin enlaces, sin imágenes, sin tablas libres.
Una marca mal formada (un `:::` sin cerrar, dos `#`) no deja guardar la plantilla, con el motivo. Ojo: ninguna marca usa corchetes, porque los corchetes siguen siendo «hueco sin rellenar».

**2. El PDF con el diseño de IWL**, según `IWL_Formato_Documentos` (está en el proyecto de Claude; lo esencial):
· A4. Márgenes 20 sup · 20 inf · 28 izq · 20 der; los números de cláusula cuelgan en el margen izquierdo.
· Montserrat incrustada (400, 600, 700) para todo; Roboto Mono 7 pt en caja alta para cabecera, pie y números de cláusula. Sin Verdana.
· Título: Montserrat 600, 26 pt, zinc-900 `#18181B`, y debajo un filete magenta `#FF007A` de 3 mm.
· Cuerpo: 11 pt con interlínea 16,5, zinc-900, alineado a la izquierda, nunca justificado. Rótulos de sección: 600, caja alta, tracking +0,05 em.
· Cláusula: filete magenta fino encima, número mono `#71717A`, título 600 en caja alta. Sin salto de página por cláusula (es un documento corto).
· Cabecera (no en la primera página): «ACUERDO MUTUO DE CONFIDENCIALIDAD · VERSIÓN N» en mono 7 pt `#71717A`. Pie: filete magenta, «INCEPTION WOMAN LAB, S.L. · CONFIDENCIAL» y folio «N de M».
· Firmas: las dos columnas, con un filete zinc-200 encima de cada una. Que no se partan entre páginas.
· Después, la página del registro de firmas como hoy (firmantes, IP, hora en Madrid, fecha de efecto, versión y hash), con el mismo diseño.
· Ni azul ni amarillo. El magenta solo en filetes, nunca en el texto.

**3. Lo que ve ella antes de firmar**: el mismo texto con formato, en HTML, con el mismo intérprete que el PDF. Que lo que ve y lo que firma coincidan.

**4. El hash** sigue calculándose sobre el texto completado, con sus marcas. El formato solo cambia cómo se pinta.

**5. Plantilla de pruebas local**: la tuya, pasada a marcas. La real ya está preparada en la carpeta PLANTILLAS de Drive (`IWL_NDA_PlantillaPlataforma_ES_v3_20261110.md`, el mismo texto aprobado, con marcas). Rodrigo la pega en Programa después del despliegue, y quedará como versión 4.

Antes de dar esto por hecho, genera el PDF de la plantilla de pruebas en las dos variantes (sociedad y persona física), míralo página a página y deja las dos en `docs/constancia/`.

---

## 2026-11-10 · Texto desfasado en el bloque NDA de la ficha

En `components/vistas/nda.tsx`, con el NDA «Por firmar», la ficha dice «Hasta que lo firme no ve nada más; antes puede comentarlo». Desde el arreglo de hoy ella ve su candidatura. Cámbialo por: «Lo verá nada más entrar, en la versión N, encima de su candidatura. Puede comentarlo antes de firmar.»

Y en la pantalla de ella, con el NDA ya firmado por ella y pendiente de IWL, «Comentar el NDA» sigue diciendo «dínoslo antes de firmar». En ese estado: «Si algo no te encaja, dínoslo. Lo vemos antes de que firme IWL.»

---

## 2026-11-10 · «Todavía no hay texto del NDA» engaña

`estado_nda` devuelve `sin_plantilla` tanto si no hay plantilla como si la vigente tiene un problema (corchetes, marcadores desconocidos). La ficha dice en los dos casos «Todavía no hay texto del NDA», y Rodrigo, con una plantilla pegada, no sabe qué falla.

· Distingue los dos casos: `sin_plantilla` (no hay ninguna) y `plantilla_con_huecos` (hay, pero no se puede enviar).
· En el segundo, la ficha dice cuál es el problema, con el mismo texto que Programa («La plantilla tiene huecos sin marcador: …»), y enlaza a Programa.
· A ella le sigue saliendo «Tu NDA está en preparación» en los dos.

---

## 2026-11-10 · Fecha de efecto: fuera del texto firmado

Bien el NDA personalizado. A la pregunta: **la alternativa, sin dos tiempos.** Quita `{{fecha_efecto}}` de la lista de marcadores. Ella e IWL firman exactamente el mismo texto, con un solo hash, y la fecha vive en el registro de firmas de la última página. Dos textos con dos hashes, aunque solo cambie la fecha, es justo lo que una parte puede discutir después.

La plantilla lo dirá con una frase del tipo «la fecha de la última de las firmas que constan en el registro de firmas de este documento (la "Fecha de Efecto")». Esa redacción la pone Luciana, no tú. Si una plantilla guardada lleva `{{fecha_efecto}}`, que no deje guardarla, con el motivo.

Después, lo de «Construcción: no se trabaja sin Acuerdo».

---

## 2026-11-10 · El NDA se personaliza: marcadores y datos de la firmante

Rodrigo ha cargado en producción la plantilla del NDA (`IWL_NDA_PlantillaGenerica_ES_v2_20261110`). La plataforma la usa tal cual: no rellena nada. El texto tiene huecos que dependen de cada candidata (quién es la Contraparte, persona física o sociedad, su documento, su domicilio, la fecha de efecto), así que hoy se firmaría con los corchetes dentro. **No se envía ningún NDA hasta que esto esté.**

**Qué hace falta:**
1. **Marcadores en la plantilla**, con la sintaxis `{{nombre}}`. Lista cerrada, documentada en la pantalla de la plantilla:
   · de la candidatura: `{{startup}}`, `{{contraparte_nombre}}`;
   · de la firma: `{{fecha_efecto}}` (la de la última firma), `{{lugar}}` (Málaga por defecto, en Programa);
   · de lo que rellena ella: `{{documento}}`, `{{domicilio}}`, y si es sociedad `{{denominacion}}`, `{{nif}}`, `{{cargo}}`.
   Un marcador desconocido no deja guardar la plantilla.
2. **Persona física o sociedad.** Dos bloques condicionales, `{{#si_sociedad}}…{{/si_sociedad}}` y `{{#si_persona}}…{{/si_persona}}`. Sale de la situación societaria: «constituida» es sociedad; las otras dos, persona física.
3. **«Tus datos para el NDA»**, antes de firmar: ella rellena lo que falta. Ve el texto ya completado antes de firmar.
4. **Lo firmado es el texto completado.** El hash, la versión y el PDF se calculan sobre el texto con sus datos, no sobre la plantilla. Guarda también los datos que rellenó.
5. **Sin corchetes.** Si en el texto completado queda un `[` … `]` o un `{{`, no se puede enviar ni firmar, y la pantalla dice qué hueco falta. Así una plantilla a medio hacer no llega nunca a una candidata.
6. **«Enviar el NDA» sigue bloqueado** mientras la plantilla vigente no pase esa comprobación (amplía el punto 1 de la entrada anterior).

El texto legal no lo toques: los marcadores los pone Luciana en la plantilla. Va antes de lo de equity, junto con el arreglo de la entrada anterior.

---

## 2026-11-10 · Producción: la candidata con NDA pendiente no ve nada más

Rodrigo ha probado en producción. La candidata entra y solo ve «Tu NDA está en preparación», sin nada más. Dos fallos, por este orden de urgencia:

1. **«Enviar el NDA» no puede funcionar sin plantilla.** En la nube no hay texto de NDA y el botón ha creado la cuenta y anulado el enlace igualmente: la candidata se queda sin su expediente y sin nada que firmar. Sin plantilla vigente (genérica o propia de ella), el botón sale desactivado con el motivo, «Falta cargar la plantilla del NDA», y un enlace a Administración → Programa. Que lo impida también la base, no solo la pantalla.
2. **La puerta del NDA tapa demasiado.** Corrige lo que pusimos en el flujo («solo ve el NDA»). El NDA protege lo confidencial que se comparte desde ahí; su propia candidatura no lo es. Con el NDA pendiente (`sin_plantilla` o `por_firmar`), `app/candidatura/page.tsx` enseña:
   · arriba, una tarjeta de **siguiente paso**: «Firma el NDA» con el texto, los comentarios y la firma, o «Tu NDA está en preparación» si aún no hay texto;
   · debajo, **su candidatura entera** (`CandidaturaPublica`): estado, lo que envió y lo que aportó, igual que veía por el enlace.
   Detrás del NDA queda solo lo nuevo y confidencial: la sala de datos y lo que comparta IWL.
3. **Textos de esa pantalla:**
   · fuera «no tienes que hacer nada más hasta entonces». Mejor: «Te avisaremos cuando esté listo para firmar. Mientras, aquí tienes tu candidatura.»;
   · fuera las rayas de «Para compartir contigo información confidencial —y tú con nosotras—», según la voz de IWL: coma o frase nueva.

Va antes de lo de «Construcción: no se trabaja sin Acuerdo». Es un fallo en producción.

---

## 2026-11-10 · Construcción: no se trabaja sin Acuerdo, y más equity

**Decisión de Rodrigo.** En Construcción IWL aporta valor desde el primer día (business plan, estrategia comercial, producto). Por eso:
· **Regla para las dos vías: no se trabaja sin Acuerdo firmado.** El tramo de entrada en Construcción es un diagnóstico corto para decidir, no para construir.
· **El Acuerdo se firma aunque no haya sociedad.** El equity queda comprometido y se materializa al constituir. «Constituir la sociedad» es el primer hito del Anexo.
· **Entrar antes cuesta más equity**: la horquilla de Construcción es más alta que la de Aceleración. Las cifras las fija Luciana; no las pongas tú.

**Qué cambia en la plataforma** (después del paso 6 y la guía de carga, sin frenar el despliegue):
1. **Tope del tramo de entrada en Construcción**, en Programa, por defecto 14 días desde que nace la compañía. Al llegar, Atención y aviso a dirección («… lleva 14 días en entrada sin Acuerdo»); a la semana, Vencido. En Aceleración no hay tope: el due diligence ya tiene sus avisos.
2. **Horquilla de equity por vía**, en Programa, vacía hasta que Luciana la fije. Al proponer el Anexo se enseña como referencia; salirse de ella pide motivo, que queda en el registro. Con la horquilla vacía, no se bloquea nada.
3. **Equity sin sociedad**: si la situación es «sin constituir» o «en constitución», el Anexo lo enseña como «Comprometido · se materializa al constituir», y proponerlo exige el hito «Constituir la sociedad» con fecha. Cuando IWL confirme la sociedad constituida, pasa a «Materializado» con la fecha.
4. **Horas solo desde la firma.** Si hoy se pueden registrar horas de acompañamiento en una compañía en entrada, quítalo: la base lo impide y la pantalla dice por qué. «Horas entregadas» cuenta desde la firma del Acuerdo.

Lo legal (instrumento sin SL, qué pasa si constituyen sin IWL o el proyecto muere antes) lo cierra Luciana. Aquí solo va lo que la plataforma enseña y exige.

---

## 2026-11-10 · Paso 5 cerrado. Dos respuestas y el orden

Bien el paso 5 (81f9492 y 37ea32a), y bien retirar la prueba que vivía de un fichero local. Respuestas:

1. **La fundadora tiene cuenta siempre antes del Acuerdo. No hay «Registrar la aceptación».** El NDA firmado fuera se admite porque es anterior a la relación; el Acuerdo ya no lo es: desde la firma ella trabaja en la plataforma, así que la cuenta hace falta igual. «Proponer el Acuerdo» queda bloqueado mientras no tenga cuenta, con el motivo a la vista y el botón «Dar acceso» al lado. Un solo camino, sin aceptaciones registradas por IWL en su nombre.
2. **Sí, propuesta y aceptación obligatorias también al renovar el Anexo en incubación.** Un Anexo nuevo cambia equity, horas o hitos que le afectan; IWL no lo firma sin que ella lo haya aceptado. Mismo recorrido que en entrada: borrador → propuesto → comentado → aceptado → firmado. Quita la firma directa del borrador.

**El orden que propones vale**: primero el paso 6 («En entrada» junto a la cartera), después la guía de carga con Siren como ejemplo.

**Al terminar la guía, paramos para desplegar.** La rama ya lleva muchas migraciones sin estar en producción. Antes de empezar nada nuevo, deja en la bitácora la lista exacta de pasos para Rodrigo (merge, npm install, db push, push, despliegue), qué migraciones entran y qué comprobar en producción después.

---

## 2026-11-10 · Paso 5, primera mitad: aprobado. Dos respuestas

Bien la primera mitad del paso 5 (1570b74). Respuestas:

1. **Sí, deja de generar los documentos de la candidatura al enviar el NDA.** En el modelo v2 los documentos viven en la compañía y generarlos dos veces crea duplicados que alguien acabará rellenando en el sitio equivocado. Las candidaturas anteriores conservan los suyos, sin tocarlos. **Las pruebas de acceso que dependían de ellos se adaptan a los documentos de la compañía**: comprueban lo mismo (quién ve qué) sobre el objeto nuevo. No se mantiene una función muerta para que pase una prueba.
2. **Sí, quita esa combinación de la semilla de demostración.** Y además: **ninguna prueba versionada puede depender de un fichero sin versionar.** Haz que la prueba de la demostración cree sus propios datos o que lea la semilla que sí está en el repo; si lo que tiene que comprobar solo existe en mi fichero local, la prueba sobra. Objetivo: las tres suites en verde en cualquier máquina, sin excepciones conocidas.

Sigue con la segunda mitad (Anexo como propuesta, firma desde la compañía con la puerta del due diligence solo en Aceleración, KPI y hoja de ruta al firmar, cambio de vía con aviso al mentor principal). Al cerrarla, la guía de carga rehecha.

---

## 2026-11-09 · Modelo del flujo de entrada v2: aprobado

Modelo v2 (`IWL_Doc_ModeloFlujoEntrada_ES_v2_20261109.md`) **aprobado**. Respuestas a las tres preguntas:

1. **Pasar de Construcción a Aceleración lo decide dirección, con motivo.** Sin comité: es un cambio de vía dentro del programa, no una nueva selección. Queda en el registro y avisa al mentor principal.
2. **«Por construir» pasa a «por entregar» solo al enlazarse a un hito con fecha**, y IWL puede cambiarlo además a mano, con motivo. Lo automático es la regla; lo manual, la excepción registrada.
3. **La propuesta de Acuerdo es el Anexo en borrador, no un objeto aparte.** Un solo documento que avanza: borrador → propuesto a la fundadora → comentado → aceptado → firmado. Así no se teclean dos veces el equity, las horas, los pilares y los hitos. El Acuerdo general (las secciones 1 a 12) es fijo y se firma junto al Anexo aceptado.

Construye ya los puntos 3 a 7 con este modelo, en el orden que propongas, cada uno con su commit y su entrada en la bitácora. Rehaz la guía de carga con el nuevo corte al final.

---

## 2026-11-09 · Respuesta al modelo del flujo de entrada: dos vías, no un due diligence para todas

**Corrección de fondo de Rodrigo.** El due diligence de entrada solo tiene sentido para una compañía que ya factura y entra a acelerar. Un proyecto en idea o MVP no tiene due diligence que hacer antes de ser aceptado: su construcción documental se hace **de la mano con IWL, dentro del programa**. El modelo tiene que reflejarlo.

### Dos vías de entrada

| Vía | Para quién | Entre el NDA y el Acuerdo | El checklist de due diligence |
|---|---|---|---|
| **Aceleración** | Factura o tiene tracción | Due diligence de entrada: **condiciona** el Acuerdo | Puntos «por entregar», con avance, avisos y «Recordar» |
| **Construcción** | Idea, prototipo o MVP | Diagnóstico corto: reunión, ficha y situación societaria. **No hay puerta documental** | Los mismos puntos como **«por construir»**: se trabajan en la incubación, dentro de la hoja de ruta, sin avisos de vencimiento hasta que tengan fecha en un hito |

· **La vía la decide el comité**, en el acta, junto con la decisión. Sale propuesta por el estado de entrada (idea, prototipo y MVP → Construcción; con ingresos o tracción → Aceleración) y el comité la puede cambiar con motivo.
· Se puede **pasar de Construcción a Aceleración** más adelante, cuando empiece a facturar: queda en el registro.

### La decisión de incorporación, igual en las dos vías

Rodrigo lo concreta: una vez aceptada, IWL analiza lo que hay y decide si sigue. Esa decisión cierra el tramo de entrada en las dos vías y abre el Acuerdo.

· **«Decidir la incorporación»**, en la compañía en entrada, solo dirección. Registra: **base de la decisión** (`due_diligence` o `estrategica`), motivo, fecha y quién decide. En Aceleración la base normal es el due diligence; en Construcción, la estratégica. Las dos valen en cualquier vía, con su motivo.
· Decisión **sí** → **«Proponer el Acuerdo»**: etapa, equity, qué aporta IWL, situación societaria y firmantes. La fundadora **ve la propuesta en Mi compañía**, puede comentarla y la acepta. Después se firma el Acuerdo y su Anexo y la compañía pasa a incubación.
· Decisión **no** → la compañía se archiva como «No incorporada», con el motivo y el mensaje para ella en la voz de IWL.
· En **Construcción**, también el **business plan** nace con sus secciones «por construir»: hay fundadoras que todavía no lo tienen, y se escribe con IWL dentro del programa. No cuenta como pendiente en la entrada.

### Cambios al modelo propuesto

· **`companies.tramo`** pasa a `('entrada', 'incubacion')`, no `due_diligence`. Y columna nueva **`companies.via`** `('aceleracion', 'construccion')`, fijada por el acta de comité.
· La compañía sigue naciendo **al contrafirmar el NDA**, en `tramo = 'entrada'`, en las dos vías: así la fundadora trabaja desde el principio en Mi compañía.
· En Construcción, el Acuerdo se puede firmar sin ningún punto de due diligence validado. En Aceleración, el Acuerdo exige los puntos marcados como obligatorios.
· «En due diligence» de la cartera pasa a **«En entrada»**, con la vía visible en cada fila.
· `dd_items` gana un estado **«por construir»**, que no cuenta como pendiente ni como vencido, y que pasa a «por entregar» cuando se enlaza a un hito con fecha.

### Las siete preguntas, con eso

1. Tramo aparte: **sí**, con los valores de arriba y la columna `via`.
2. Etapa y perfil vacíos en entrada; KPI y hoja de ruta al firmar el Acuerdo: **sí**.
3. Situación societaria: **la dice la fundadora una vez** y **IWL la confirma** como punto más del diagnóstico o del due diligence.
4. Comité: **lista por defecto en Programa, marcada al crear el acta, editable en cada una**. El acta se cierra cuando firman todos los elegidos. El acta incluye la **vía**.
5. NDA propio de la candidata: **sí**, y anula su firma si IWL no ha firmado. Con las dos firmas, un cambio es un NDA nuevo.
6. «NDA enviado» y `diligencia` = la compañía existe: **sí**. Renombra `diligencia` a algo que valga para las dos vías (por ejemplo `entrada`).
7. «Aplazada»: **se queda en Comité**, con fecha de revisión obligatoria y aviso ese día.

Rehaz el modelo con esto, actualiza `IWL_Doc_FlujoEntrada` y espera aprobación antes de construir.

---

## 2026-11-09 · Piloto con Prueba_Ro: nuevo flujo de entrada

Rodrigo ha probado el embudo con una candidatura «Prueba_Ro». Lee `docs/IWL_Doc_FlujoEntrada_ES_v1_20261109.md`: **la compañía nace cuando las dos partes han firmado el NDA**, en fase Due diligence, y el due diligence se hace ya en Mi compañía. Sustituye a la sección 1 de la guía de carga en lo que contradiga.

**Fallos encontrados, primero:**
1. **La ficha de la candidatura se sale por la derecha** de la pantalla. Revísala a 1280, 1440 y móvil.
2. **«Con quién se habla» sale vacío** aunque Rodrigo rellenó todos los datos. Averigua si no se guardan o si no se pintan, y dilo en la bitácora.

**Después, por este orden**, entregando antes el modelo de datos del nuevo corte y esperando aprobación:
3. «Proponer reunión» y «Anotar la reunión».
4. Acta de comité con firma de cada miembro y PDF.
5. «Enviar el NDA» desde Preseleccionada, comentarios de la candidata al NDA, contrafirma que lo dispara todo.
6. Creación automática de la compañía en fase Due diligence, la candidata pasa a fundadora, y la situación societaria como primera pregunta.
7. «En due diligence» separado de la cartera.

Esto absorbe los puntos 1 a 4 de la entrada «Onboarding de Siren» y el diseño del NDA: aplica allí lo que siga valiendo.

---

## 2026-11-09 · Situación societaria: proyectos sin sociedad constituida

Siren no tiene SL constituida, y no será la única. La plataforma hoy da por hecho que hay una sociedad. Hay que poder decir desde dónde parte cada proyecto.

**Campo nuevo en candidatura y compañía: «Situación societaria»**, obligatorio al firmar:
· **Sin constituir**: proyecto de personas físicas.
· **En constitución**: con fecha prevista.
· **Sociedad constituida**: forma jurídica (SL, SA, otra, extranjera), denominación social y CIF/NIF.

**Qué cambia según la situación:**
· **Quién firma.** Sin sociedad, firman las fundadoras **a título personal**, cada una con su nombre; la ficha de firma lo pide así. Con sociedad, la sociedad representada por quien tenga poder, y además las fundadoras si el Acuerdo lo requiere (punto abierto de la Propuesta §17).
· **Due diligence societario.** Sin sociedad, los puntos de escritura, libro de actas, cap table certificada y similares pasan a **No aplica** con el motivo, y entran en su lugar: pacto entre fundadoras sobre el reparto previsto y titularidad de lo construido hasta hoy (código, marca, dominio).
· **Hito automático «Constituir la sociedad»** en la hoja de ruta, con fecha, cuando la situación sea sin constituir o en constitución. Al cumplirlo se piden los datos y los documentos societarios, y la situación cambia sola a constituida.
· **Equity.** El mecanismo del Acuerdo es la compra de participaciones existentes; sin sociedad no hay participaciones. La ficha muestra «Equity pendiente de constitución» y queda ligado al hito anterior. **La cláusula para este caso la define Luciana con asesoría legal**; la plataforma solo refleja el estado, no redacta nada.
· La situación se ve en la cabecera de la compañía y en la cartera, como dato y no como alerta.

Va dentro del bloque de onboarding, junto al arreglo de «Firmar acuerdo y crear compañía» (punto 4), porque es el mismo formulario.

---

## 2026-11-09 · Sobre el diseño del NDA en la plataforma (punto 3)

El diseño va bien: puerta decidida por la base, IP registrada desde el servidor con la clave de servicio y el porqué escrito, contrafirma desde el aviso, PDF con pdf-lib. Cinco ajustes:

1. **No redactes el texto del NDA.** IWL ya tiene plantilla en Drive: `IWL_NDA_PlantillaGenerica_ES_v2_20260922` (la más reciente) y `NDA_IWL_Plantilla_Generica` en la carpeta IWL_AGENTE. Deja la pantalla de plantilla **vacía**; Rodrigo o Luciana pegan ahí el texto validado. Mientras la plantilla esté vacía, la candidata ve «Tu NDA está en preparación» y la puerta no se abre, pero tampoco le deja firmar nada provisional.
2. **Versiones de la plantilla.** Editarla crea una versión nueva; nunca se modifica la que ya se ha firmado. Cada firma guarda la versión y el **hash SHA-256 del texto exacto** que vio. Así se puede demostrar qué firmó aunque la plantilla cambie mañana.
3. **El rastro, en la última página del PDF**: nombre, correo, fecha y hora (Madrid y UTC), IP y navegador de cada firmante, versión de la plantilla y hash. Guarda también el navegador (`user-agent`) en `nda_firmas`.
4. **NDA firmado fuera de la plataforma.** Dirección puede subir un PDF ya firmado (en papel o por otro sistema) y marcarlo como firmado, con `<Evidencia>`. Pasa igual a «NDA firmado» y abre la puerta. Hay candidatas que firmarán así.
5. **Avisar a la candidata** cuando IWL contrafirma: en su pantalla, «IWL ha firmado el NDA. Ya puedes empezar el due diligence», con el siguiente paso.

---

## 2026-11-09 · Onboarding de Siren: lo que Rodrigo encontró al dar de alta a Agustina

Rodrigo ha creado la cuenta de Agustina en producción y el flujo no se sostiene. **Esto va primero, antes que el resto de entradas abiertas**: es justo lo que el piloto tenía que destapar.

### 1. Dirección ve el onboarding paso a paso

En la ficha de cada candidatura y compañía, y resumido en el Inicio de dirección, una línea de pasos con fecha y estado de color:

cuenta creada · **primer acceso** · contraseña cambiada · **NDA firmado por ella** · **NDA firmado por IWL** · due diligence entregado (x de y) · comité · Acuerdo firmado

· Cada paso dice cuántos días lleva la persona en él.
· **Atención** si lleva más de 5 días sin moverse; **Vencido** a los 10. Umbrales en configuración.
· Botón **«Recordar»** en el paso detenido. Hasta que haya proveedor de correo: abre un correo ya redactado (`mailto:`) y un mensaje para copiar a WhatsApp. Cada recordatorio queda en el registro.

### 2. Avisos a dirección

En el Inicio de dirección y con contador en la barra lateral:
· «Agustina Gómez ha entrado por primera vez».
· «Agustina Gómez ha firmado el NDA. Falta la firma de IWL» con botón para firmarlo ahí mismo.
· Cualquier paso detenido que pase a Atención.

### 3. NDA firmado dentro de la plataforma, por las dos partes

Hoy «NDA» es un estado que pone IWL a mano. Pasa a ser una firma:
· En su primera entrada, después de cambiar la contraseña, la candidata ve el NDA (plantilla de IWL) y lo firma: nombre completo escrito, casilla de aceptación, fecha, hora y dirección IP guardadas. Hasta que no firme, no ve nada más.
· IWL lo contrafirma desde el aviso. Firma una persona de dirección, con su nombre.
· Al completarse, se genera el PDF del NDA con las dos firmas y su rastro, va al data room de la candidatura y la candidatura pasa a «NDA firmado».
· Es firma electrónica simple. **Luciana valida que sirve para el NDA** antes de usarlo con fundadoras reales; queda dicho en la pantalla de configuración.

### 4. Fallo en «Firmar acuerdo y crear compañía»

Rodrigo escribió `siren.es` y el formulario lo rechazó con «Minúsculas, números y guiones. Es lo que irá en la dirección web», sin decir qué campo, y no pudo avanzar. Dos campos mezclados:
· **Web de la compañía**: campo propio y opcional. Acepta `siren.es`, `www.siren.es` o con `https://`, y lo normaliza.
· **Identificador interno** (el slug): se genera solo a partir del nombre. No se le pide a nadie; editable solo en «Opciones avanzadas», con el rótulo «Identificador en la plataforma, no es la web».
· Todo error de formulario señala **el campo** con su mensaje debajo, no un aviso general.

### 5. «Ver como»

Pendiente de la entrada del 5 nov. Es lo que Rodrigo necesita para comprobar qué ve Agustina; súbelo de prioridad, justo detrás de este bloque.

**Orden:** 4 (es un bloqueo) · 1 y 2 · 3 · «Ver como» · los cinco huecos de la guía · Siren con mentores.

---

## 2026-11-05 · Respuestas a los cinco huecos de la guía de carga (4883233)

1. **Firmar una candidatura convierte a la candidata en fundadora y la asigna a su compañía**, en el mismo paso y sin crearle otra cuenta. Lo mismo para las cofundadoras que figuren en la candidatura con cuenta. Queda en el registro.
2. **Un Anexo firmado no se edita: se le añade una adenda.** Botón «Nueva adenda» en el Anexo firmado: versión nueva numerada, que dice qué apartados cambia, con su fecha de firma y su evidencia; la anterior queda visible como histórico. Es lo que dice la sección 8 del Acuerdo.
3. **Los tres, antes de cargar Siren.** Son pequeños y el piloto los va a necesitar el primer día:
   · Objetivos de KPI con pantalla propia, editables por IWL y el mentor principal.
   · Editar hitos siempre; borrar solo si no están cumplidos ni tienen evidencia, y queda en el registro.
   · Empezar una hoja de ruta en blanco, sin plantilla, añadiendo tramos a mano.

Y las dos entradas de arriba (Siren como piloto y «Ver como») siguen pendientes de leer.

---

## 2026-11-05 · Siren como proyecto piloto, y «Ver como»

### Siren, de cero y con la fundadora

Rodrigo usará **Siren** como piloto: después de `nube:vaciar`, se monta entero desde la plataforma, con **Agustina Gómez** como fundadora, para probar el flujo real de principio a fin.

· **Correo de Agustina confirmado por Rodrigo: `gomezagustina225@gmail.com`.** Su cuenta se crea desde la plataforma como parte del piloto (candidatura y firma, o alta directa según la guía), no por script. Camila Aguado, pendiente de que Rodrigo diga si entra.

· **Siren no se carga por semilla en la nube.** Se crea desde la plataforma, como se hará con cualquier compañía. Si `nube:vaciar` la borra, bien; si la guía de carga necesita algo que la plataforma no permite hacer desde pantalla, dilo en la bitácora: es justo lo que el piloto tiene que destapar.
· **Mentores de Siren:** Rodrigo como **mentor principal** y Juan Mishima como **mentor técnico**. Rodrigo es `admin_iwl` y Juan `revisor_niage`; la asignación por compañía tiene que poder darles además su papel en Siren sin cambiar su rol global. Que aparezcan como mentores en la ficha, en el inicio del mentor y en los avisos. Si hoy un `admin_iwl` no puede ser mentor principal de una compañía, arréglalo.
· La guía de carga que ya está pedida se escribe **con Siren como ejemplo**, paso a paso.

### «Ver como», para que IWL vea lo que ve cada persona

Nada de cuentas compartidas. Para dirección (`admin_iwl`), un selector **«Ver como…»** en la barra lateral:
· Eliges una persona (por ejemplo, Agustina) y la plataforma se muestra exactamente como la ve ella: su aterrizaje, su menú, sus pestañas y sus datos, aplicando sus permisos reales en la base, no una imitación en pantalla.
· **Solo lectura.** Ningún botón de guardar funciona mientras estás viendo como otra persona; la base lo rechaza, no solo la pantalla.
· **Banda fija arriba**, en ámbar: «Estás viendo la plataforma como Agustina Gómez · Salir». Imposible olvidarlo.
· **Queda en el registro de actividad**: quién vio como quién y cuándo. La persona puede verlo en su registro de accesos.
· No se puede usar «Ver como» sobre otra cuenta de dirección.

Entrega primero el diseño técnico en `docs/` (cómo se aplica de verdad la identidad de la otra persona en RLS y cómo se garantiza la solo lectura) y espera aprobación. Las cuentas de revisión siguen existiendo para la demo, pero el día a día con proyectos reales será con «Ver como».

---

## 2026-11-05 · Nube limpia: todo era prueba

**Anula la entrada de reasignar.** Rodrigo confirma que todo lo que hay en la nube de antes del 5 de noviembre son pruebas, también las 34 candidaturas y lo demás de `luciana@iwl.es` y `rodrigo@nonage.es`. Las cuentas se borran con `--limpiar --confirmar`, sin reasignar.

**Además, la nube empieza de cero en datos.** Las compañías reales se cargarán de nuevo, junto con sus fundadoras, desde la plataforma, para comprobar que el flujo funciona.

Prepara `npm run nube:vaciar`, con simulación por defecto y `--confirmar` para ejecutar:
· Borra todas las candidaturas del embudo y sus ficheros, en los tres estados (abiertas, firmadas y descartadas), **salvo una de muestra por estado**, marcada como demostración y fuera de todo recuento, igual que Marea. La de muestra en NDA es la que usa la cuenta `rev-candidata`.
· Borra todas las compañías y sus ficheros, **salvo Marea Clínica** (`is_demo`), que sostiene las cuentas de revisión.
· **No toca** la configuración del programa (fases, pilares, áreas, dimensiones, KPI, tarifas, recorridos) ni las cuentas.
· Escribe constancia en `docs/constancia/` y una fila en el registro de actividad.
· Se niega a ejecutarse contra la base local salvo con una opción explícita, y contra la nube si `rodrigo@niage.es` no ha cambiado su contraseña.

Después, una guía corta en `docs/` para Rodrigo: cómo cargar una compañía real de cero desde la plataforma, con su fundadora, en el orden correcto (convocatoria o alta directa, ficha, equipo, Anexo, hoja de ruta, hitos, KPI).

---

## 2026-11-05 · Sobre `--limpiar` (820b4b1)

Rodrigo ya entró en `ride.inceptionwlab.es` con `rodrigo@niage.es` y funciona.

1. **Sí: `cuentas:nube` sin opciones solo crea las cuentas que no existen.** Reponer una contraseña, con `--reponer <correo>`. Hoy volver a lanzarlo le cambia la contraseña a Rodrigo y a quien ya la cambió.
2. `docs/constancia/` fuera de git: de acuerdo.
3. Compañías de prueba desde la plataforma, después de la simulación: de acuerdo.

---

## 2026-11-05 · Cuentas de la nube: solo quedan las nuevas

Rodrigo ha listado las 13 cuentas de la nube. **Decisión de Rodrigo: solo quedan las nuevas; todas las demás se borran.** Eso incluye tres que tu `--listar` no marcaba: `qqqq@q.com`, `w@w.es` y `maria@pitulo.com` (alta el 2 oct; la última entró el 29 oct).

**Estado final de la nube:**
· **`rodrigo@niage.es` es la cuenta principal**: `admin_iwl`, con todos los permisos, y la que se usa para comprobar cada paso. Es la última que se toca y la única que el script de limpieza nunca puede borrar ni degradar.
· Equipo: rodrigo@niage.es, luciana@niage.es, laura@niage.es, juan.mishima@niage.es, ingenieria@inceptionwlab.es.
· Las cuentas de revisión `rodrigo+rev-…@niage.es`.
· Nada más.

**Qué preparar:**
1. `npm run cuentas:nube -- --limpiar`: borra toda cuenta que no esté en esas dos listas. Por defecto en simulación, enseñando qué borraría; borra solo con `--confirmar`. **Se niega a ejecutarse si `rodrigo@niage.es` no ha entrado nunca**, para que Rodrigo no se quede fuera.
2. Antes de borrar, guarda en `docs/` un extracto del registro de actividad de esas tres cuentas (qué rol tenían y qué hicieron), para que quede constancia.
3. Las cuatro compañías basura (qqq, pirulo, ttttttt, w) se borran con «borrar con todo» en el mismo paso, o con el script si es más seguro.
4. Que `--listar` enseñe a partir de ahora las 13 cuentas con alta y último acceso, no solo las que sobran.

**Orden para Rodrigo**, en la bitácora con los comandos exactos: fusión en main · migración · push y despliegue · cuentas nuevas · Rodrigo entra con `rodrigo@niage.es` y cambia la contraseña · `--limpiar` en simulación · `--limpiar --confirmar`.

---

## 2026-11-05 · Respuestas sobre la subida (pasos 1 a 3)

Bien parado donde paraste. Respuestas:

1. **Cambio de contraseña obligatorio: sí, constrúyelo antes de que Rodrigo reparta.** Pantalla mínima: al entrar con la marca puesta, solo se puede cambiar la contraseña o salir.
2. **Las cuatro de prueba se borran en la nube.** Solo sirven a las pruebas locales; en producción son ruido. Se quedan en el seed versionado.
3. **`rodrigo@nonage.es` y todas las `@iwl.es` se borran** cuando Rodrigo haya entrado con `rodrigo@niage.es` y lo confirme. De acuerdo con el orden.
4. **Marea sin historia en la nube: de acuerdo.** La revisión completa de la demo se hace en local.
5. **El registro estuvo abierto desde septiembre.** Lista en la bitácora las 13 cuentas de la nube con correo, rol, fecha de alta y último acceso, y marca cualquiera que no reconozcas. Si alguien se dio de alta sin ser del equipo, se dice antes de seguir.
6. **Site URL: `https://ride.inceptionwlab.es`**, con `https://ride.inceptionwlab.es/auth/confirmar` y, mientras dure la transición, también `https://iwl-platform.vercel.app/auth/confirmar` como redirecciones permitidas.
7. Deja en la bitácora cómo cargar `.env.produccion` para `cuentas:revision`, con el comando exacto que Rodrigo tiene que pegar.

---

## 2026-11-05 · Subdominio de producción

Rodrigo elige **`ride.inceptionwlab.es`** como dirección de la plataforma.

Cuando termine la subida a producción, prepara el cambio y deja en la bitácora, para Rodrigo:
1. El dominio a añadir en Vercel (proyecto `iwl-platform`) y el registro DNS exacto que hay que crear en `inceptionwlab.es`.
2. Lo que cambias tú cuando el registro esté activo: Site URL y URL de redirección en Supabase, metadatos y cualquier enlace absoluto en el código.
3. Que `iwl-platform.vercel.app` redirija a `ride.inceptionwlab.es`.

El correo de la plataforma, cuando se contrate, saldrá del mismo dominio.

---

## 2026-11-05 · README al día y GitHub

El README es del 2 de octubre y no cuenta lo que hay. Antes de que Rodrigo publique en GitHub:

**1. Reescribe `README.md`** para alguien del equipo que llega nuevo. Corto, y lo detallado enlazado a `docs/`:
· Qué es la plataforma, en tres líneas, y quién la usa (los seis roles, con la tabla de capacidades de `lib/permisos.ts`).
· Arranque local: Docker, `npx supabase start`, `npm run db:reset`, `npm run dev`, y el aviso de un solo servidor de desarrollo a la vez (`pkill -f "next dev"`).
· Cuentas: de desarrollo, de revisión (`npm run cuentas:revision`, `.accesos-revision.md`) y de la nube (`.accesos-nube.md`). Dónde están y que **no se versionan**.
· Semillas: versionadas (demo para las pruebas) frente a `seed/local/` (proyectos reales y Marea completa), y por qué.
· Pruebas: unitarias, RLS e interfaz en **Chromium y WebKit**; cuánto tardan con la máquina libre.
· Producción: Vercel y Supabase Pro en Fráncfort, URL, cómo se despliega y qué falta antes de las fundadoras (correo, dominio, Vercel Pro, acuerdos de datos).
· Cómo se trabaja: `docs/BITACORA.md`, `docs/REVISION.md`, `DECISIONES.md` y el índice de documentos de `docs/` con una línea cada uno.
· Navegadores soportados: Safari 16.4 o posterior, Chrome 111 o posterior.

**2. Antes de publicar, comprueba** que ni en los ficheros versionados ni en los 14 commits pendientes hay `.env*`, `.accesos-*`, `seed/local/` ni contraseñas, y dilo en la bitácora.

**3. Deja a Rodrigo el comando** para publicar (`git push origin main`) en la bitácora. El remoto es SSH: si a él le falla por clave, que lo diga y se resuelve.

Va antes de la subida a producción, que depende de que el código esté publicado.

---

## 2026-11-05 · Subida a producción: AUTORIZADA para pruebas del equipo

**PRIORIDAD: va ahora, antes de «Mi perfil».** Supabase ya está en plan Pro. Rodrigo ha **transferido el proyecto existente** (Fráncfort, `ffvcrnq…`) a la organización Pro «IWL-Platform»: misma URL y mismas claves. Compruébalo en la bitácora, y si el proyecto estuvo pausado, que ha vuelto entero.

Rodrigo autoriza ahora la subida descrita en «Archivos y registro aprobado, y subida a producción» (bloque que estaba EN ESPERA), con estos cambios. **Objetivo: que el equipo pruebe con sus correos reales. Todavía sin fundadoras.**

### Cuentas en la nube

| Persona | Correo | Rol |
|---|---|---|
| Rodrigo González | rodrigo@niage.es | admin_iwl |
| Luciana Patiño | luciana@niage.es | admin_iwl |
| Laura Gleizer | laura@niage.es | equipo_iwl |
| Juan Mishima | juan.mishima@niage.es | revisor_niage |
| David Rodriguez | ingenieria@inceptionwlab.es | equipo_iwl |

· **David: correo confirmado por Rodrigo**, `ingenieria@inceptionwlab.es`. Se crea con los demás.
· Carlos Silvero y Cecilia Calónico no entran todavía: sin correo real.
· Cuentas de revisión también, con contraseñas nuevas.
· Contraseñas generadas al azar en `.accesos-nube.md` (nuevo, sustituye al del 29 de septiembre), y **cambio de contraseña obligatorio en la primera entrada**.
· Ninguna cuenta `@iwl.es` en la nube. Si existen, se borran.

### Pasos, en orden, cada uno en la bitácora

1. Estado actual de la nube: compañías, cuentas y roles, `disable_signup`.
2. Migraciones.
3. Datos: configuración del programa, La Pepi, Siren, Igor Labs, Proyecto Baires y la demostración Marea Clínica (`is_demo`). **Sin AgrolabX.**
4. Cuentas de la tabla de arriba y de revisión.
5. Ajustes de Auth: registro cerrado, Site URL de producción y URL de redirección.
6. Despliegue del código en Vercel (`fra1`).
7. Comprobación en la URL de producción, Chromium y WebKit, con cada rol: entra, aterriza donde debe y ve lo que dice la tabla de visibilidad. Capturas.
8. Lo que necesite credenciales de Rodrigo (`git push`, `supabase login`, `vercel`), como comandos exactos en la bitácora, en el orden en que tiene que lanzarlos.

Si algo falla, se para y se cuenta.

---

## 2026-11-05 · Tamaño de las cifras, con medidas

Rodrigo sigue viendo las cifras desproporcionadas, también «Horas entregadas 244 de 350» en Aportación (punto 3 de la segunda revisión, aún sin hacer). Para no interpretar, medidas fijas para `<Cifra>` en toda la plataforma:

| Tamaño | Número | Uso |
|---|---|---|
| Normal | Montserrat 600 · 20 px · `tabular-nums` | Toda cifra dentro de una tarjeta |
| Destacada | Montserrat 600 · 28 px | Una sola por pantalla como máximo |

· **Sin Roboto Mono en las cifras grandes.** El mono se queda para tablas, fechas y metadatos; a 30 px o más es lo que las hace verse enormes.
· **«de 350» va aparte**, en 14 px y gris (`zinc-500`): «**244** de 350 h». El número que importa en grande; la referencia, pequeña.
· Unidades pegadas al número y en el tamaño pequeño: «**9,8** meses», «**13.900** €».
· Rótulo encima en 12 px, nota debajo en 13 px.
· Aplica en todas las pantallas a la vez, desde el componente. Captura de Aportación, Resumen y KPI antes y después, en Chromium y WebKit.

Va en la tanda de quitar los cuadritos, que es la siguiente.

---

## 2026-11-05 · Mi perfil, para todos los usuarios

Hoy `/perfil` solo cambia la contraseña. Cargo, áreas, biografía y CV existen en `profiles`, pero solo los edita Administración. Cada persona tiene que poder mantener su propio perfil.

**Campos, en `/perfil` y editables por la propia persona:**
· **Foto.** Cajón nuevo `avatares`: PNG, JPEG o WebP, 2 MB, recorte cuadrado al subir. Sustituye a las iniciales en la barra lateral, comentarios, tareas, sesiones y listas de personas. Sin foto, siguen las iniciales.
· **Nombre visible** y **cargo** (`job_title`) y **organización**.
· **Resumen**: biografía corta, 300 caracteres como máximo, con contador.
· **LinkedIn**: enlace validado a `linkedin.com/in/…`. Se enseña como icono pulsable junto al nombre.
· **Áreas de experiencia** (`expertise`), elegidas de una lista cerrada que se mantiene en configuración, no texto libre. Es lo que alimenta «Qué perfil falta» en el inicio del mentor.
· **CV** (ya existe `cv_path`): subir y reemplazar desde aquí.
· **Teléfono**, opcional y oculto por defecto; la persona decide si lo ve su compañía.
· Contraseña, como hoy, en un bloque aparte.

**Quién ve el perfil de quién**, con la misma regla que todo lo demás:
· IWL ve todos.
· Una fundadora ve los de su equipo, sus mentores asignados, su revisor de Niage y el equipo de IWL. Nunca los de otra compañía.
· Un mentor ve los de las fundadoras de sus compañías asignadas y el equipo de IWL.
· Al pulsar el nombre o la foto de alguien en cualquier pantalla se abre su ficha en panel lateral.

**Primera entrada:** si a una persona le falta foto, resumen o, siendo mentor, áreas, su inicio muestra «Completa tu perfil» como acción en Atención. Barra de avance de un solo color.

Administración sigue pudiendo editar cualquier perfil, y cada cambio queda en el registro de actividad.

Orden: después de quitar los cuadritos, antes de la revisión de dirección.

---

## 2026-11-05 · Revisión de Rodrigo como mentor

1. **La fila de cuadritos sigue en todas las pantallas** que ha visto como mentor. Ya está pedido quitarla; que no quede ni una.
2. **Espacio de mentoría.** Lee `docs/IWL_Doc_EspacioMentoria_ES_v1_20261105.md`: sesiones con preparación y acta, notas del mentor, conversación por compañía y seguimiento. **Reactiva la fase A del calendario**, solo esa (cuenta organizadora de IWL, invitaciones con Meet). La fase B y la IA siguen aparcadas.
   · Pendiente de Rodrigo: qué cuenta de Google Workspace organiza las sesiones.
   · El modelo de datos de este espacio va en el mismo archivo de modelo de datos de los tableros, que espera aprobación.

Orden: `<Evidencia>` · quitar cuadritos · revisión de dirección · tableros y espacio de mentoría (modelo de datos primero).

---

## 2026-11-05 · Revisión de Rodrigo como dirección (rev-admin)

1. **«Scorecards de la cohorte» está bien escrito**: cohorte es femenino. Se queda. Revisa que no aparezca «el cohorte» en ninguna pantalla.
2. **Encargar una tarea con adjuntos.** Ya está en `<Evidencia>`; confirma que encargar una tarea es de los primeros sitios donde se usa.
3. **Embudo, el recorrido de la candidatura: estático y monocromo.** Mismo tratamiento que Recorrido: línea de pasos con el color de su estado, el paso actual destacado y cuántos días lleva en él. En la vista general del embudo, cada candidatura con su paso y su estado en una línea.
4. **Personas y accesos: filtro por tipo.** Equipo IWL · Ingeniería Niage · Mentores · Fundadoras · Candidatas · Cuentas de revisión. Y búsqueda por nombre o correo.
5. **Recorrido: demasiado texto y monocromo.** Además de plegar los tramos completados: línea de tiempo con los tramos como bloques proporcionales a su duración, «hoy» marcado, hitos como puntos de color sobre ella. Cada tramo abre con su objetivo en una línea y tres cifras (hitos, horas de IWL, semanas). El texto largo, detrás de «Ver detalle».
6. **Evaluación técnica: no se entiende qué significa cada número.** Al puntuar una dimensión, el revisor ve los cinco niveles (0 a 4) **con su descripción para esa dimensión**, el nivel objetivo de la etapa marcado, y elige uno pulsando la descripción, no escribiendo un número. Si `tech_maturity_levels` ya tiene esas descripciones, se enseñan; si no, entrega la tabla de descripciones por dimensión en `docs/` para que Rodrigo y Juan Mishima la validen.
7. **Materias de la aportación: no se entiende para qué sirve.** Es configuración: las seis materias con las que se clasifican las horas de IWL. Una línea arriba que lo diga, y al lado de cada materia cuántas horas tiene registradas y en cuántas compañías. Si no se puede borrar una materia con horas, que lo diga.

**Decisión pendiente de Rodrigo, no construir:** entrar con Google. Ver la respuesta en el chat; habrá entrada si se aprueba.

Orden: va detrás de `<Evidencia>` y de quitar la fila de cuadritos.

---

## 2026-11-05 · Archivos y registro aprobado, y subida a producción

### Decisiones de Rodrigo sobre `IWL_Doc_ArchivosYRegistro`

1. **Registro de aperturas: sí**, una línea por cada enlace firmado. Y además **la fundadora ve quién ha abierto los documentos de su compañía**, en su data room.
2. **Pantalla del registro de actividad: sí.** Completa en Administración con filtro por compañía y fecha; las últimas diez líneas en la ficha de cada compañía.
3. **Plazos de conservación, provisionales** hasta que los valide la asesoría: documentos del Acuerdo, la relación más seis años · registro de accesos, dos años · registro de actividad, mientras exista la compañía. Se declaran en configuración, no en código, y la página lo dice como provisional.
4. **50 MB por archivo** en el data room.
5. Puntos 4, 5 y 7: de acuerdo con tus propuestas.

Con esto, **`<Evidencia>` queda desbloqueado**. Va antes que la fila de cuadritos: Rodrigo lo está pidiendo en todas las pantallas.

### Subida a producción: EN ESPERA

**No ejecutar nada de este bloque.** Rodrigo quiere revisar antes las vistas de IWL (dirección, equipo, Niage y mentores). Cuando lo autorice, habrá una entrada nueva que lo diga. Lo de abajo queda como el plan que se seguirá entonces.

Antes de subir nada, en este orden, y cada paso en la bitácora:

1. **Lista lo que hay hoy en la nube**: compañías, cuentas y su rol, y si el registro está cerrado (`disable_signup: true`).
2. **Correos del equipo a los reales.** En la nube no entra ninguna cuenta `@iwl.es`. Rodrigo pasa a `rodrigo@niage.es`. Del resto, si no hay correo real confirmado, la cuenta no se crea en la nube y se lista como pendiente.
3. **Migraciones** (`db push`) y **datos**: configuración del programa, los cuatro proyectos reales (La Pepi, Siren, Igor Labs, Proyecto Baires), **sin AgrolabX**, y la demostración Marea Clínica marcada como `is_demo`.
4. **Cuentas de revisión en la nube**, con contraseñas nuevas, en `.accesos-revision.md` separadas de las locales.
5. **Ninguna cuenta de fundadora todavía.** Sus correos están sin confirmar.
6. **Código:** si el `git push` te lo bloquea, deja los comandos exactos en la bitácora y Rodrigo los lanza. Lo mismo con cualquier paso que necesite sus credenciales.
7. Después del despliegue, comprueba en la URL de producción, con Chromium y WebKit, que entran las cuentas de revisión y que cada una ve lo que dice la tabla de visibilidad. Capturas en la bitácora.
8. **`.accesos-nube.md` del 29 de septiembre se borra** cuando las cuentas nuevas funcionen.

Si algo de esto falla, se para y se cuenta. No se sube a medias.

---

## 2026-11-04 · Segunda revisión de Rodrigo (en Chrome)

**1. Fuera la fila de cuadritos de colores, en todas las pantallas.** Cinco colores seguidos no se leen como avance; se leen como ruido. Sustituye a la regla «barra segmentada» de `IWL_Doc_EstadosVisuales`:
· **Una barra de avance de un solo color**: verde lo hecho, gris claro el resto, y «23 de 29» al lado.
· **Debajo, solo las excepciones**, como pastillas `<Estado>`: «2 vencidos», «1 en atención». Si no hay excepciones, nada.
· Pulsar la barra o una pastilla abre la lista filtrada.
· Aplica a Qué falta, Due diligence general (arriba y en cada área), Due diligence técnico, Business plan y cualquier otro sitio donde esté. La barra segmentada se queda en `/componentes` como pieza retirada, o se borra.

**2. «Bloqueo» sigue sin explicarse.** Como ya está pedido: «Bloqueado» y el motivo **escrito al lado en la cabecera** («Un hallazgo crítico abierto»), pulsable hasta el hallazgo.

**3. Aportación: «Horas entregadas 242 de 350» es demasiado grande y en negrita.** Usa `<Cifra>` en su tamaño normal, igual que el resto de cifras de la plataforma.

**4. Scorecard técnico sin color.** Relleno suave del valor actual en el color de su estado frente al objetivo (verde si llega, ámbar si no, rojo si está lejos), con poca opacidad; objetivo en gris discontinuo; al pasar el ratón por cada eje, valor, objetivo y una línea de qué mide.

**5. «Dónde está la distancia»: el número sigue sin explicación.** `<Cifra>` con su `?`: qué mide la distancia, en qué escala, y si más es mejor o peor. Y cada fila de dimensión con una línea de qué significa.

**6. Adjuntar archivos en el due diligence técnico.** Sigue sin poderse. Es `<Evidencia>`, que espera la página del punto B. **Entrega esa página ya**, antes que el Resumen: Rodrigo la está pidiendo en todas las pantallas.

**Orden actualizado:** Safari · página del punto B · los tres ajustes de `/componentes` · estos seis puntos · Resumen completo · paso 4 · barrido.

---

## 2026-11-04 · Safari

Rodrigo revisa en **Safari**, y lo que veía mal no se reproducía en Chromium. Las fundadoras van a entrar desde Mac y desde iPhone, así que Safari es un navegador principal, no secundario.

1. Añade **WebKit** a los proyectos de Playwright, en escritorio y en iPhone, y que la suite de interfaz pase en los dos motores.
2. Revisa en WebKit los cuatro síntomas que vio Rodrigo: icono encima de la palabra, icono sin color, barra de hitos vacía, fase y semáforo solapados. Si alguno se reproduce, arréglalo antes que nada y cuéntalo en la bitácora con la causa.
3. Las capturas de la bitácora, a partir de ahora, en Chromium y en WebKit.

---

## 2026-11-04 · Cambio de orden: el Resumen, terminado de punta a punta

Rodrigo ve «todo igual» porque la mayor parte de su revisión depende de lo que aún no está: cifras con explicación, nada de desplegables, todo pulsable, Resumen de solo lectura. Las piezas existen en `/componentes`, pero ninguna pantalla está terminada.

**Nuevo orden:**
1. Los tres ajustes de la entrada anterior (KPI, «Bloqueado», icono de dólar).
2. **El Resumen, entero, como pantalla de referencia**: cabecera con `<Cifra>` y su `?` en Técnico y Preparación, semáforo con motivo al lado, solo lectura sin ningún desplegable, «Qué falta» con barra y lista pulsable, Último mes y Hallazgos con `<Estado>` y pulsables. Captura en la bitácora. Rodrigo lo valida antes de seguir.
3. Página del punto B.
4. Paso 4.
5. Barrido del resto de pantallas con el Resumen como patrón.

---

## 2026-11-04 · Sobre `/componentes` (acee55c · c4d9402)

La página de muestra funciona y es la herramienta correcta. Tres ajustes antes de aplicar las piezas:

1. **Los KPI no «vencen».** «Caja 227.510 € · Vencido» se lee como una fecha pasada. Para una cifra frente a su objetivo, palabras propias con los mismos colores: **En objetivo** (verde) · **Cerca** (ámbar) · **Lejos** (rojo) · **Sin objetivo** (gris).
2. **«Bloqueo» no se entiende**, lo dijo Rodrigo. El semáforo rojo dice **«Bloqueado»** y su motivo va siempre al lado, no solo al pasar el ratón.
3. **Fuera el icono de dólar en magenta de «Horas de IWL».** Es decorativo, no son euros y el magenta no pinta datos.

Sobre lo que Rodrigo vio en local: de acuerdo con tu diagnóstico, era un servidor de desarrollo arrancado antes de los cambios. Lo vuelve a mirar con el servidor reiniciado.

Sigue el orden: página del punto B (registro y documentos) y espera aprobación.

---

## 2026-11-04 · Revisión de Rodrigo en local, como Marea Clínica

Rodrigo ha recorrido todas las pantallas. El diagnóstico es uno: **cada pantalla dibuja sus estados, cifras, barras y círculos a su manera**, y por eso falla lo mismo en todas: iconos encima de la palabra y sin color, cifras sin explicación, barras que no avanzan, selectores sin guardar. Se arregla en los componentes, una vez, y después se barre pantalla por pantalla.

### A. Componentes comunes, primero

1. **`<Estado>`.** Icono a la izquierda de la palabra, en la misma línea y centrado en vertical, **siempre con el color de su estado**: icono coloreado y pastilla con fondo suave. Hoy en Último mes, Hallazgos, Hoja de ruta y Aportación el círculo sale encima de la palabra y en gris. Severidades de hallazgo con su color: crítico rojo, alto ámbar, medio y bajo gris.
2. **`<Cifra>`.** Rótulo, número y, si lo hay, el cambio. Al pasar el ratón o pulsar `?`, una explicación de tres líneas: qué mide, contra qué se compara y qué significa la flecha. Y un enlace a la pantalla donde se ve el detalle. Se aplica a «Técnico 94,2 ↑ 47,1» y «Preparación 87,2 ↑ 84,9» de la cabecera, a «Distancia», a Madurez y a todos los KPI. **Escala de tamaños única**: la cifra protagonista siempre al mismo tamaño en todas las pantallas («75 %» de Recorrido igual que «Preparación de ronda»).
3. **Cabecera.** «Incubación» y el semáforo se solapan. Fase como texto y semáforo como `<Estado>` con su palabra; al pulsarlo, el motivo («Un hallazgo crítico abierto») y un enlace a él. «Bloqueo» no se entiende: el semáforo dice qué pasa, no una palabra suelta.
4. **`<BarraProgreso>`.** El relleno es proporcional de verdad: «Hitos del Anexo 6 de 11» hoy sale vacía. Segmentos con el color de cada estado. Se pulsa y abre la lista.
5. **Todo lo que se cuenta se pulsa.** Cada cifra, segmento, hito, hallazgo, punto o KPI abre su detalle en `<PanelLateral>` o lleva a su pantalla.
6. **Editar es un gesto completo, no un desplegable.** Ningún selector suelto. Para cambiar un estado: botón «Actualizar», que abre el panel lateral con estado nuevo, comentario, evidencia adjunta y **Guardar**; debajo, el historial de quién cambió qué y cuándo. Quien no puede cambiarlo ve la pastilla, sin desplegable. Así se ve quién decide.
7. **`<Evidencia>` se adelanta y se usa ya** en: encargar una tarea, registrar un avance, cuestionario técnico, plan de trabajo técnico, cambio de estado de hitos y puntos. Subir archivo, elegir uno del data room o pegar un enlace.
8. **Gráficos con color y explicación.** Radar, madurez y curvas: el objetivo en gris discontinuo; el valor actual de cada eje con el color de su estado frente al objetivo (en objetivo verde, por debajo ámbar, muy por debajo rojo). Al pasar el ratón por un punto, el valor, el objetivo y una línea de qué significa. Esto precisa mi regla anterior: el magenta no pinta datos, **los colores de estado sí**.
9. **Nombres, no categorías.** «Responsable: Compañía» pasa a la persona. Si no hay persona asignada, «Sin asignar» en ámbar.

### B. Documentos y registro

Antes de construir `<Evidencia>`, entrega en `docs/` una página corta, para Rodrigo y no técnica, que diga: dónde se guarda cada archivo, cómo se versiona, quién puede verlo, qué queda registrado de cada cambio (quién, cuándo, qué, con qué evidencia), cuánto tiempo se guarda y cómo se consulta ese registro desde la plataforma. Si algo de eso no existe hoy, la página lo dice y propone cómo.

### C. Pantallas

· **Resumen: solo lectura.** Es resumen y estado. Fuera desplegables. «Qué falta» deja de ser «1hecho1por hacer4vencido1no aplica» en texto plano: barra segmentada con leyenda de pastillas y, debajo, la lista ordenada (vencido, atención, por hacer), cada línea pulsable.
· **Programa y Anexo: se funde en Recorrido** en el paso 4, como estaba previsto. Lo que aporta a la fundadora queda como una tarjeta «Lo acordado»: pilares activos, horas que pone IWL, hitos que condicionan el equity y el Anexo firmado para descargar.
· **Hoja de ruta y Recorrido:** puntos de tramo con color de estado; la cifra de recorrido a escala; registrar un avance con evidencia.
· **Aportación:** tamaños, colores y círculos con los componentes de A.
· **Due diligence técnico:** radar con color y explicación al pasar el ratón; «Distancia» con su `?`; cada dimensión con una línea de qué mide y su nivel objetivo; plan de trabajo con responsable con nombre y edición por panel; cuestionario con evidencia.
· **Madurez y transformación, Due diligence general, Business plan, KPI:** misma pasada con los componentes de A. En KPI, el estado frente a objetivo en color.

### D. Orden

1. Componentes de A, con una página interna de muestra (`/componentes`, solo admin) que enseñe cada uno en todos sus estados. Captura de esa página en la bitácora.
2. Página de B. Espera aprobación.
3. Paso 4: cinco pestañas. Así el barrido se hace una vez sobre las pantallas definitivas.
4. Barrido de C, pestaña por pestaña, con capturas a 1280 px y en móvil.

Criterio para dar por cerrada cada pantalla: ningún estado sin color e icono en línea, ninguna cifra sin explicación, ningún selector sin Guardar, todo lo contable pulsable, tamaños de la escala única.

Sobre la pasada limpia de pruebas: Rodrigo la lanzará con la máquina descargada.

---

## 2026-10-30 · Sobre «La demostración recorre cada estado» (6d7efc4)

Bien resuelto, y de acuerdo con las tres decisiones: semilla local, el crítico que la saca de invertible y el cambio de agosto y septiembre.

**Respuestas**
1. **Quinto tramo, sí: «Cierre de ronda», planificado.** El tablero de la fundadora necesita un tramo futuro en gris para enseñar «a dónde vas». «Retrasado» y «En riesgo» no hace falta forzarlos.
2. **Objetivos a los KPI de Marea ahora**, en la semilla local, y el estado KPI frente a objetivo en «Último mes» del Resumen. Uno en objetivo, uno en atención y uno vencido.
3. Meta y pasos de hito, con el modelo de datos. De acuerdo.

**Antes de eso, la entrada anterior está sin hacer** («Sobre Cinco estados»): Resumen a cuatro bloques, el magenta fuera de los datos, quitar «Va por…» y la numeración de fases, quitar «Nace de seed», plegar los tramos completados en Recorrido y la barra segmentada del business plan. Va primero.

Orden: entrada anterior · estos dos puntos · paso 4 · modelo de datos de los tableros.

---

## 2026-10-30 · Sobre «Cinco estados» (6533987)

Revisadas las capturas. Due diligence es exactamente lo que se buscaba: los 29 cuadrados se leen de un vistazo. Recorrido y Resumen mejoran, pero siguen siendo largos.

**Respuestas**
1. **El avance del programa pasa al lenguaje de estados.** Tramos y fases completados en verde, el actual en azul, los futuros en gris; la barra de tiempo en gris oscuro, en ámbar si quedan menos de 30 días y en rojo si se pasa. **Regla general: el magenta no pinta datos.** Ni estados, ni scores, ni barras. Solo marca, navegación, enlaces y la acción principal. Las barras de «Preparación por área», los radares y las curvas pasan a gris oscuro, con la línea objetivo discontinua.
2. **La barra segmentada del business plan, ahora**, en esta misma tanda.
3. **«En plazo», de acuerdo.**

**Lo que veo en las capturas**
· **Resumen tiene ocho bloques.** Se queda en cuatro: Por dónde va, Qué falta (siguientes pasos y tareas en una sola lista), Último mes y Hallazgos abiertos. Madurez y Recorrido de scores se mueven a Due diligence técnico; Preparación por área, a Due diligence general. Cuando llegue el tablero de la fundadora, Resumen se convierte en él.
· **«Va por Incubación, y después le toca fin del programa»** sigue ahí, y las fases siguen numeradas («01 Acuerdo Marco», «Fase 3 de 4»). Fuera las dos cosas, como dice el documento de navegación.
· **«Nace de seed»** aparece bajo cada tarea en «Quién hace qué». Es un detalle interno que llega a la pantalla. Que no salga nunca, tampoco en la demo.
· **Recorrido:** solo el tramo en curso abierto; los completados, plegados en una línea con su estado y sus cifras. Hoy hay que bajar tres pantallas para llegar al tramo actual.
· **Las pestañas siguen en dos filas.** Es el paso 4; va justo después de la demo.

Orden: estos ajustes · barra del business plan · demostración completa · paso 4.

---

## 2026-10-30 · Calendario y Claude: aparcados

**Decisión de Rodrigo: calendario e IA quedan para más adelante.** `docs/IWL_Doc_CalendarioEIA_ES_v1_20261030.md` se queda como referencia, sin construir nada de él.

· No añadas `sesiones`, `sesion_*` ni `ia_peticiones` al modelo de datos.
· En el inicio de la fundadora, el business plan precargado lo carga **IWL a mano** a partir de los documentos. Sin IA.

Foco, en este orden: estados visuales · demostración completa · paso 4 · modelo de datos de los dos tableros (espera aprobación) · evidencia · inicio de la fundadora · inicio del mentor.

---

## 2026-10-30 · Estados visuales y menos texto

Lee `docs/IWL_Doc_EstadosVisuales_ES_v1_20261030.md`. Rodrigo encuentra la plataforma con demasiado texto y confusa. Un solo lenguaje de cinco estados con color, icono y palabra, igual para los tres públicos, y reglas para quitar texto.

**Orden:** va **antes** de los dos tableros de inicio, para que nazcan con este lenguaje. Primero los tokens, `<Estado>`, `estadoVisual` y la barra segmentada; luego aplicarlo a las pantallas existentes empezando por Resumen, Recorrido y Due diligence; después los tableros.

**Decisión de Rodrigo:** el azul entra solo como color de «En curso». Sigue fuera de enlaces, botones y gráficos. Los tonos decorativos de los iconos (cielo, lila, menta, durazno) se retiran.

Entrega capturas antes y después de las tres primeras pantallas en la bitácora.

---

## 2026-10-30 · Inicio de la fundadora

Lee `docs/IWL_Doc_InicioFundadora_ES_v1_20261030.md`. Es el tablero principal de la fundadora: dónde está, a dónde va y qué le toca. Sustituye, para ella, al paso 3 del rediseño.

**Orden:**
1. Termina la demostración que recorre cada estado, añadiendo lo que este documento necesita: meta del programa, pasos dentro de los hitos y secciones del business plan en «Para revisar». Así el tablero se prueba con la cuenta `rev-fundadora`.
2. Paso 4 (cinco pestañas y rutas), para que cada acción del tablero apunte a su ruta definitiva.
3. Este tablero.

Antes de escribir código, entrega en un archivo de `docs/` el modelo de datos de lo nuevo (meta, pasos, «Para revisar», comprobación previa al acceso) y de qué tablas sale cada bloque del tablero. Espera aprobación.

**Ampliación: inicio del mentor y edición con evidencia.** Lee también `docs/IWL_Doc_InicioMentorYEvidencia_ES_v1_20261030.md`. El modelo de datos que me entregues cubre los dos documentos a la vez, porque comparten pasos de hito y evidencia. Orden dentro del punto 3: primero `<Evidencia>` y la ampliación de `evidence_links`, que usan los dos tableros; después el inicio de la fundadora; después el del mentor.

Pendiente de la entrada anterior: liderazgo femenino de Igor es **100 %**.

---

## 2026-10-29 · Respuestas a la entrada de AgrolabX

1. **Los seis meses de KPI inventados se van.** Un dato falso en un proyecto real no se queda, aunque esté archivado.
2. **Bien quitados los entregables.** Mismo criterio.

**Prioridad:** después de la demostración, las **cuentas de revisión** (entrada de abajo, punto 1). Rodrigo las está esperando para revisar la plataforma por rol. Cuando existan, dilo en la bitácora con la ruta de `.accesos-revision.md`.

---

## 2026-10-29 · Cuentas de revisión por rol y equipos de los proyectos reales

### 1. Cuentas de revisión, una por vista

Para que Rodrigo recorra la plataforma con cada rol. **Todas cuelgan de la demostración (Marea Clínica), nunca de un proyecto real.**

**Correos con alias de Rodrigo**, no inventados: `rodrigo+<alias>@niage.es`. Llegan a su bandeja, así que la recuperación de contraseña funciona y ningún enlace sale a un dominio ajeno.

| Alias | Nombre visible | Rol | Vínculo |
|---|---|---|---|
| `rodrigo+rev-admin@niage.es` | Revisión · Dirección | admin_iwl | Todo |
| `rodrigo+rev-equipo@niage.es` | Revisión · Equipo IWL | equipo_iwl | Todo |
| `rodrigo+rev-niage@niage.es` | Revisión · Ingeniería Niage | revisor_niage | Marea Clínica |
| `rodrigo+rev-mentor1@niage.es` | Revisión · Mentor principal | mentor | Marea Clínica, mentor_principal |
| `rodrigo+rev-mentor2@niage.es` | Revisión · Mentor secundario | mentor | Marea Clínica, mentor_secundario |
| `rodrigo+rev-fundadora@niage.es` | Revisión · Fundadora | fundadora | Marea Clínica |
| `rodrigo+rev-candidata@niage.es` | Revisión · Candidata | candidata | Una candidatura de demostración en NDA firmado, con su due diligence por entregar |

Si existe `lector_externo` como rol con cuenta, añade su fila; si es solo enlace con caducidad, genera un enlace de la demo y ponlo en el fichero de accesos.

Reglas:
· Contraseña aleatoria por cuenta, generada por script, escrita **solo** en `.accesos-revision.md` (añadir a `.gitignore`). Ni en el seed, ni en la bitácora, ni en el chat.
· Nombre visible siempre con el prefijo «Revisión ·», para que nunca se confundan con personas reales en listas, comentarios o tareas.
· Se crean en local y en la nube. Script reutilizable: `npm run cuentas:revision`, idempotente, y `npm run cuentas:revision -- --borrar` para quitarlas todas.
· La cuenta `candidata.prueba@iwl.es` se sustituye por la nueva y se borra.
· En la bitácora: la tabla de arriba con lo que ve cada cuenta al entrar (pantalla de aterrizaje y pestañas visibles). Sirve de comprobación del paso 2 y de la tabla de visibilidad.

### 2. Equipos de los proyectos reales

Se registran como datos de la ficha. **No se crea ninguna cuenta todavía**: los correos están sin confirmar y antes hay que sustituir los `@iwl.es` provisionales.

| Compañía | Persona | Papel |
|---|---|---|
| Igor Labs | Nuria Fernández | CEO. Socia de IWL y CEO de Nicea |
| Siren | Agustina Gómez | Fundadora principal |
| Siren | Camila Aguado | Socia fundadora |
| La Pepi | Daniela Miazzo | Fundadora |
| Proyecto Baires | Dr. Martín Celsi | Referente del proyecto, uno de varios socios |

Nuria entra como **fundadora** de Igor Labs, no como equipo IWL: con rol de IWL vería la cartera del resto de la cohorte.

---

## 2026-10-29 · Proyectos reales y un solo proyecto de demostración

**Actualizado tras confirmar con Rodrigo: AgrolabX queda fuera del programa e Igor Labs sigue. Son cuatro proyectos reales, no tres.**

**Decisión de Rodrigo:** en los entornos de trabajo quedan solo los proyectos reales y **un** proyecto inventado completo, que cubre todas las variables. Las compañías de demostración del seed versionado no se borran del repositorio: las suites dependen de ellas.

### 1. El proyecto de demostración

· **Marea Clínica** es la demostración, porque ya es la más completa. Vega Predictiva y Raíz Sensórica se archivan en local y en la nube; siguen en el seed versionado para las pruebas.
· Se marca como demostración en datos (`is_demo`), con un distintivo visible «Demostración» en la cabecera y en la cartera.
· **Queda fuera de todo agregado:** comparativa, embudo hacia invertible, panel de compromiso IWL, Inicio de IWL y alertas. Una demo que cuenta en la cohorte falsea los números reales.
· Se completa para que recorra cada estado al menos una vez: las cuatro fases en su hoja de ruta, hitos en los cuatro estados, hallazgos técnicos de las cuatro severidades y uno resuelto, due diligence con puntos en los cinco estados y un documento caducado, un mes de KPI corregido con su historial, un update vencido sin entregar, introducciones en los cinco estados y una con comisión, un desembolso sin justificante, tareas abiertas, vencidas y cerradas, comentarios sin responder, línea base y reevaluación. Lista en la bitácora de qué estado cubre cada dato.

### 2. Limpieza

· **AgrolabX: borrar toda la actividad inventada** de `seed/local/30_agrolabx.sql`: las 16 líneas de horas, los dos desembolsos, los cinco contactos y las cinco introducciones. Quedan solo los datos del Acuerdo y del Anexo. En un proyecto real eso alimenta el extracto de aportación y la comisión, y no puede haber nada que no haya ocurrido.
· **AgrolabX se archiva** con motivo «Fuera del programa». No se borra: conserva el Acuerdo y el Anexo como histórico. La limpieza de la actividad inventada se hace igual.
· Antes de tocar la nube: lista en la bitácora qué compañías hay hoy allí y en qué estado.

### 3. Los cuatro proyectos reales

Cargar en `seed/local/21_proyectos.sql` (no versionado). Lo que no está aquí se deja **vacío en la plataforma**, sin texto de relleno, y se lista en la bitácora como dato pendiente con quién lo tiene. Fase actual de los cuatro: **Due diligence**, porque ninguno tiene Acuerdo firmado en Drive.

**La Pepi** (antes Terral Barria; cambiar nombre y slug a `la-pepi`, redirigir el viejo)
· Sector: cultura y turismo · Etapa: pre-semilla · Perfil: software con IA · Entrada: prototipo.
· Qué es: archivo vivo de artistas, oficios y espacios de Málaga, para residente y visitante. Archivo de creadores, no agregador de eventos.
· Dónde está: ruta de usuario definitiva cerrada el 8 oct 2026 (pantallas, funcionalidades y roles); ampliación de funcionalidades recibida el 19 oct 2026. Primera versión como web app; app nativa más adelante.
· Validación: encuesta a 99 artistas de Málaga (ago 2026) y análisis de más de 100 soluciones comparables.
· Siguientes pasos: cerrar el MVP sobre la ruta de usuario; decidir filtro de entrada frente a señal de visibilidad; modelo económico de talleres.
· KPI iniciales (sin facturación): artistas dados de alta · espacios dados de alta · actividades publicadas · usuarios activos mensuales · reservas.

**Siren** (antes Roster; cambiar nombre y slug a `siren`, redirigir el viejo; la web `roster.ai` se deja vacía hasta confirmar la nueva)
· Sector: herramientas para desarrollo · Etapa: pre-semilla · Perfil: software con IA · Entrada: prototipo.
· Qué es: escribe qué se espera de cada agente de IA, a partir del código, y comprueba en cada ejecución que se cumple. Genera tests en el CI del cliente, control de deriva y panel por agente.
· Dónde está: one-pager para partners y asesores de septiembre 2026. Acuerdo de incorporación en borrador, sin cerrar.
· Modelo: gratis hasta 5 agentes; precio por agente gestionado de 5 a 20; a medida por encima. Academia gratuita y formación de pago sobre el AI Act.
· Siguientes pasos: cerrar el Acuerdo y su Anexo; primeros design partners; fijar el precio por agente.
· KPI iniciales: equipos con el mapa de superficie activo · agentes gestionados · design partners · equipos en la academia · ingresos por formación.

**Igor Labs**
· Sector: software comercial B2B · Etapa: pre-semilla · Perfil: software con IA · Entrada: MVP.
· Qué es: prospección B2B multicanal con IA. Decide a quién contactar y qué decirle, y ejecuta la secuencia en todos los canales sin intervención manual. Cuatro capas: identifica, prioriza, ejecuta, aprende.
· Dónde está: el modelo ya factura a través de Nicea, la consultora de captación B2B del equipo fundador; Igor Labs sale a escalar esa demanda sobre plataforma propia. Documento de posicionamiento de septiembre 2026.
· Modelo: plataforma más servicio, precio por cuenta y mes en cuatro niveles: 500 € · 1.500 € · 2.500 € · 4.500 €.
· Financiación: NEOTEC (CDTI) como vía de financiación prevista para la capa de IA. Se carga como vía, nunca como ayuda concedida.
· Siguientes pasos, próximos doce meses: cerrar el motor de priorización y generación de mensajes · migrar la cartera de Nicea a la plataforma · incorporar las primeras agencias como canal · construir la línea base de indicadores.
· KPI iniciales: cuentas activas en plataforma · cuentas migradas desde Nicea · agencias incorporadas · MRR · tasa de respuesta multicanal.
· Liderazgo femenino: **100 %**, confirmado por Rodrigo.
· CEO: **Nuria Fernández**, socia de IWL y CEO de Nicea. Su correo queda pendiente para darle acceso.

**Proyecto Baires**
· Sector: salud, cirugía · Etapa: pre-semilla · Perfil: software con IA · Entrada: idea con activo propio (ontología de nueve estructuras definida por los equipos quirúrgicos).
· Qué es: visión por computador sobre la vista crítica del orificio miopectíneo en hernia inguinal TAPP. Tres fases: capacitar, validar, copiloto en quirófano.
· Socios: equipo quirúrgico de Buenos Aires (aporta vídeo, anotación y la ontología) y equipo quirúrgico de Hamburgo (validación externa). Niage aporta ingeniería, plataforma de anotación, gestión regulatoria y capital. Los nombres de los equipos los pone Rodrigo en la ficha; no se cargan desde aquí.
· **Duración total: 24 meses** como máximo (decidido el 21 sep 2026). El one-pager de agosto con 42 meses está desactualizado; no usarlo para la hoja de ruta.
· Siguientes pasos, en este orden: cerrar el consorcio con acuerdo firmado y aprobaciones éticas · piloto de anotación de 500 fotogramas en el mes 2 para medir la concordancia entre observadores · financiar la Fase 1.
· Necesidad de capital: horquilla de dimensionado, no presupuesto cerrado. Fase 1: 410 a 590 k€. No cargar más cifras hasta que se rehaga el plan a 24 meses.
· KPI iniciales: centros con acuerdo firmado · aprobaciones éticas · fotogramas anotados · concordancia entre observadores · IoU del modelo de segmentación.
· Porcentaje de liderazgo femenino: vacío hasta que Rodrigo lo fije.

### 4. Orden

Va **antes** del paso 4 y después de lo que esté en curso de la entrada anterior. Primero la limpieza (punto 2), luego la demo (punto 1) y después los cuatro reales (punto 3). Cada uno con su commit y su entrada en la bitácora. La subida a la nube, solo cuando Rodrigo lo diga.

---

## 2026-10-29 · Sobre la entrada «Convención de informes y tabla de visibilidad»

**La tabla no está en ningún archivo.** La bitácora dice que se entregó, pero solo existió en la conversación. Escríbela en `docs/IWL_Visibilidad_Roles_ES_v1_20261029.md` y enlázala desde la bitácora. Todo lo que pida aprobación va en un archivo, no solo en el chat.

**Decisiones**

1. **Tabla aprobada con tus tres decisiones**, con una precisión: la fundadora ve sus hallazgos técnicos una vez publicados por el revisor. Borradores y puntuaciones sin confirmar, no.
2. **Mentor secundario sin due diligence general.** De acuerdo. Si un mentor necesita un documento concreto, IWL se lo comparte; no se abre la carpeta.
3. **`actualizarIntroduccion`: no se borra, se hace el par entero.** Las introducciones sostienen la comisión de financiación del Acuerdo, y el rastro tiene que registrarse cuando ocurre. Reglas del documento de aportación §3 y §7.3: solo IWL crea una introducción; la compañía actualiza su resultado.

**Orden de trabajo, cada uno con su commit y su entrada en la bitácora**

1. **Corregir un mes de KPI ya enviado.** Es lo primero porque es integridad de datos y no depende del rediseño. Reglas:
   · La fundadora corrige un mes mientras IWL no lo haya validado.
   · Validado, solo se corrige si IWL lo reabre.
   · Toda corrección guarda valor anterior, valor nuevo, quién y cuándo, y se ve en el historial del mes.
   · Runway, crecimiento y comparativa se recalculan desde el valor corregido.
   · Prueba e2e del caso: MRR mal tecleado, corregido, y la comparativa cambia.
2. **Políticas por tipo de miembro** según la tabla, con `can_read_aportacion` y `can_read_tecnico`, una prueba RLS por cada celda prohibida y las capacidades por compañía en `lib/permisos.ts`.
3. **Introducciones: crear y editar**, con su prueba.
4. **Paso 4: las cinco pestañas y las redirecciones**, con las pestañas visibles saliendo de las capacidades del punto 2.

Sobre el hash: de acuerdo con escribir la entrada en un commit posterior.
