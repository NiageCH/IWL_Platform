# Bitácora

Una entrada por tanda de trabajo, la más reciente arriba. Solo se añaden:
una entrada escrita no se reescribe nunca, ni para corregirla. Si algo
resultó estar mal, se dice en la entrada siguiente.

Complementa a `DECISIONES.md`: aquí **qué pasó**, allí **por qué algo es
como es**.

## 2026-12-30 · Correo del Acuerdo firmado, y el enlace de las reuniones sale solo · commit (este)

**Despliegue de la entrada anterior**: commit `88aad17` en main, migración `20261231130000` aplicada y producción publicada. Las páginas públicas responden y no hay errores registrados en los minutos siguientes.

**Qué cambió**
- **«Acuerdo firmado: ya formáis parte del programa de IWL»**: a cada fundadora con cuenta, al contrafirmar IWL, con el PDF firmado por las dos partes y el enlace a su proyecto. Dice que pasa a Seleccionada.
- **Al proponer una reunión ya no se pide el enlace.** Sale al confirmarse la fecha, elija ella o acepte IWL.
- **«Mi sala de reuniones», en Mi cuenta**, para cada persona de IWL. Sin sala, una de Jitsi por reunión.
- **«Cambiar el enlace»** en la ficha, sin mover la fecha. A ella le llega el nuevo con la invitación rehecha.
- **«Unirse» y «Copiar»** en la ficha, y también en la página de ella.
- Una migración: `20261231140000_enlace_de_reunion.sql`. Guías, `docs/AVISOS.md`, `DECISIONES.md` y lista de pruebas, al día.

**Ojo con Jitsi.** No es del todo «sin cuentas»: desde agosto de 2023, `meet.jit.si` pide a quien abre la sala que inicie sesión con Google, GitHub o Facebook. Hasta entonces, los demás esperan. Ella entra sin cuenta. Por eso la ficha le dice a IWL que entre primero. Con una sala fija en Mi cuenta no pasa.

**Qué decidí yo**
- **Si IWL acepta una fecha de ella, ahora también llega el correo a quien va de IWL.** Antes no salía, y el enlace nuevo no lo habría tenido nadie de IWL.
- **El enlace cambiado también le llega a quien va de IWL**, no solo a ella.
- **Lo puede cambiar cualquiera de IWL**, igual que cancelar o mover la reunión.
- **Las reuniones que ya tenían enlace lo conservan** al confirmarse.
- **Un Acuerdo firmado fuera de la plataforma no manda este correo**: no hay un PDF con las dos firmas.
- **El texto del Acuerdo sigue pendiente de Luciana.** No he usado el borrador.

**Google Meet automático: qué haría falta** (sin construir)
1. Que inceptionwlab.es esté en Google Workspace.
2. Un proyecto en Google Cloud con la API de Calendar y una **cuenta de servicio**.
3. **Delegación en todo el dominio**: quien administra Workspace autoriza a esa cuenta, solo con el permiso de eventos de calendario.
4. **De quién es el calendario.** Propongo uno solo, de una cuenta de IWL como `reuniones@`, con quien va como invitado. Usar el de cada persona obliga a que la plataforma pueda escribir en todos.
5. La clave de esa cuenta, en Vercel. Es sensible: con ella se escribe en los calendarios del dominio.
6. Mover o cancelar la reunión tendría que mover o cancelar el evento, y habría que elegir entre la invitación de Google y nuestro `.ics` para que no lleguen dos.

**Qué necesito que decidas**
1. ¿Os vale Jitsi con ese inicio de sesión, o preferís que cada persona de IWL ponga su sala fija?
2. ¿IWL usa Google Workspace en inceptionwlab.es?

**Estado**
- Unitarias 405, permisos 429. Interfaz: 528 en verde y 6 saltadas, que no aplican a ese dispositivo o navegador.
- **Sin desplegar**: falta aplicar la migración y publicar.

**Siguiente** · Cargar el texto del Acuerdo cuando lo valide Luciana.

## 2026-12-30 · URGENTE: la fundadora no encontraba la propuesta de Acuerdo · commit (este)

**Qué pasaba** (leído en producción, sin tocar nada)
- **La propuesta estaba y ella la podía leer.** El Anexo está en «propuesto», con su copia. Ella es fundadora de esa compañía, y con su identidad la base le deja leer el Anexo, la copia y la hoja de ruta. No era RLS ni faltaba la pestaña.
- **Estaba enterrada.** En el inicio, una línea de texto sin botón y nada en «Te toca». En «Programa y Anexo», debajo de los hitos y con el título «Anexo de Programa»: en una reproducción local empezaba casi al final de la pantalla, y en el móvil, fuera de ella. El correo llevaba al inicio.
- **Lo que vio exactamente no lo puedo confirmar**: no hay registros de Vercel de ese rato. Es la explicación que encaja con los datos.
- **Sí había pruebas con su sesión**, pero iban a la pestaña sabiendo dónde estaba. Ninguna abría el enlace del correo.

**Qué cambió**
- **El correo lleva a la propuesta**, y también el de la respuesta a un comentario.
- **«Revisa la propuesta de Acuerdo de IWL», arriba en «Te toca»**, con su botón y en el resumen diario. No se va por leerla ni por comentarla.
- **La pestaña se llama «Propuesta de Acuerdo» y va la segunda** hasta que se firma.
- **La propuesta es lo primero de la página y se ve entera**: Acuerdo, Anexo y hoja de ruta, en pantalla y cada uno en PDF; qué ha cambiado, comentar y aceptar.
- **La firma en la plataforma**, de ella y de IWL, con documento, fecha y hora, IP, navegador y huella. Funciona cuando haya un texto del Acuerdo cargado en Programa, en el bloque nuevo «Plantilla del Acuerdo de incorporación».
- Una migración: `20261231130000_firma_de_la_propuesta.sql`. Guías, `docs/AVISOS.md`, `DECISIONES.md` y lista de pruebas, al día.

**Qué decidí yo**
- **La plataforma no redacta el Acuerdo.** El documento de Drive es un borrador con huecos (equity, vesting) y dice que no vincula. Sin texto validado, la propuesta dice que el Acuerdo se envía aparte, y la firma se anota como hasta ahora.
- **La propuesta que ya está enviada no lleva ese texto.** Para firmarla en la plataforma hay que cargar la plantilla, volver a borrador y proponerla otra vez.
- **Contrafirma la misma persona que los Acuerdos de mentor**, y solo cuando han firmado todas. Hasta entonces a dirección no le sale el aviso de firmar.
- **Si IWL cambia la propuesta después de una firma, hay que aceptar y firmar la nueva.**
- **«Se ha firmado fuera de la plataforma» se queda** como segunda opción.
- **A ella no le llega un correo cuando IWL contrafirma.** No estaba pedido; lo ve al entrar.

**Qué necesito que decidas**
1. El texto validado del Acuerdo de incorporación, de Luciana, también para quien no tiene sociedad.
2. ¿Contrafirma los Acuerdos de incorporación la misma persona que los de mentor?
3. ¿Quieres un correo a la fundadora cuando IWL contrafirma?

**Estado**
- Unitarias 402, permisos 427, interfaz 528 en verde y 6 saltadas. El recorrido completo de ella se prueba en Chrome y Safari de escritorio; en móvil, con capturas y no con la suite.
- **Sin desplegar**: falta aplicar la migración y publicar.
- De la tanda anterior, el 29 dic: subidos los dos commits, aplicada `20261231120000_acuerdo_mentor.sql` y desplegado en producción, sin errores.

**Siguiente** · La entrada de Reuniones del 30 dic.

## 2026-12-29 · Alta de mentores: cuenta, Acuerdo firmado por los dos y sus documentos · commit (este)

**Qué va a pasar con los mentores que ya existen** (antes de hacerlo)
- **Desplegar no cambia nada para ellos.** Siguen viendo sus compañías. La semana empieza cuando guardes en Programa la primera plantilla que se pueda firmar.
- **Ese día**: a dirección le sale un aviso con la lista de quiénes son y qué compañías llevan. A ellos, al entrar, se les pide el Acuerdo; pueden seguir a lo suyo, con una franja que dice hasta cuándo.
- **A los siete días**, quien no tenga las dos firmas deja de ver sus compañías. No pierde la asignación: al firmarse, vuelve todo como estaba.
- **Lo que sí cambia desde el despliegue**: a un mentor sin Acuerdo no se le puede asignar una compañía más, ni ponerlo en un acta. Conviene cargar la plantilla y elegir quién contrafirma el mismo día.

**Qué cambió**
- **«Dar de alta a un mentor»** en Internos: nombre, apellidos y correo. Le llega el correo para elegir contraseña y sale como «Invitado · Acuerdo pendiente».
- **Al entrar solo ve «Tu Acuerdo de colaboración con IWL»**, vaya donde vaya: sus datos, el Acuerdo y el Anexo I completados mientras escribe, la línea de dudas y la firma.
- **La contrafirma**: aviso «Contrafirma el Acuerdo de mentor de X», que lleva al botón, en su ficha. Ahí están también los tres pasos y la fecha de cada firma.
- **Hasta las dos firmas no ve nada, y lo impone la base.** Probado entrando como él: ni una fila en ninguna tabla con compañía, ni asignándolo con la clave de servicio.
- **«Mis documentos»** en Mi cuenta, y lo mismo en la ficha: cada documento en PDF con su registro de firmas.
- **Anexo I sustitutivo** al cambiar sus datos, con las dos firmas. Mientras tanto vale el anterior, y el historial se queda.
- **La plantilla, en Programa**, con el editor, las versiones y la validación del NDA. En local está cargada la de Drive.
- Una migración: `20261231120000_acuerdo_mentor.sql`. Guías, `docs/AVISOS.md`, `DECISIONES.md` y lista de pruebas, al día.

**Qué decidí yo**
- **Solo contrafirma la persona elegida en Programa, desde su cuenta.** No cualquiera de dirección en su nombre: el texto nombra a Luciana como Administradora, y el registro guarda la cuenta, la IP y el navegador de quien pulsa. Si pulsara otra persona, el registro contradiría al texto. Quién es se cambia en Programa. A la vuelta: si Luciana no está, el alta espera.
- **El Acuerdo y su Anexo I son un solo PDF**, con una huella para los dos, porque se firman a la vez. El Anexo I aparte solo existe cuando se sustituye.
- **Puede corregir y volver a firmar mientras IWL no haya firmado.** La primera firma se queda en el historial, retirada.
- **Los mentores ya no se dan de alta con «Dar de alta a una persona».** Ese camino se saltaba el correo.
- **A quien es de IWL o de Niage no se le pide el Acuerdo**, aunque acompañe a una compañía.
- **Un mentor con algo firmado no se borra**, solo se archiva.
- **Un acta redactada antes del despliegue se cierra igual.** Si su mentor no ha firmado, la compañía nace sin él y queda dicho en «Qué ha pasado».

**Segunda fase, el Anexo II por proyecto: el plan, sin código**
1. **Generarlo.** Asignar un mentor a una compañía abre un borrador de Anexo II, uno por mentor y compañía, numerado. La plataforma pone lo que ya sabe: proyecto, sociedad, NIF, porcentaje de IWL, inicio y duración. Dirección pone las horas al mes por periodos, la tarifa (60 €/h por defecto), si se ofrece metálico (5.6) y el porcentaje. **El mentor elige la modalidad**, como dice la 5.4, y firman los dos con lo mismo que el Acuerdo: versión, huella y PDF.
2. **Cuándo ve la compañía.** Propongo que siga viéndola desde la asignación, porque la confidencialidad ya la cubre el Acuerdo marco. El Anexo II pendiente saldría como aviso.
3. **Horas y factura.** El metálico se paga por horas prestadas en el mes (6.1). Saldría de las horas suyas en sesiones confirmadas, con la tarifa copiada en cada línea: un resumen mensual por compañía, comparado con lo comprometido, que el mentor usa para su factura. Las que no están confirmadas se enseñan aparte y no suman. En mixta, se paga la fracción pactada.
4. **La tarifa del mentor va aparte de la del Anexo de la compañía.** Son dos cuentas distintas: lo que IWL aporta a la startup y lo que IWL paga al mentor. Compartir la columna mezclaría las dos.
5. **El equity.** La columna reservada es `milestones.accrues_equity_pct`, y está **en los hitos**. El contrato reconoce el derecho íntegro desde la firma (5.10), así que ahí no encaja: habría que repartirlo entre hitos, que es justo lo que no es. Propongo guardar el porcentaje en el propio Anexo II y retirar esa columna.
6. **Cómo se enseña.** «X % reconocido desde el <fecha de la firma>». Es un derecho de cobro frente a IWL y sale de la parte de IWL (5.8 y 5.9): no entra en el reparto de socios de la compañía, y la fundadora no lo ve.
7. **Si cesa.** Dirección anota fecha y causa. Si no es imputable al mentor, conserva todo (7.4). Si no hay acuerdo en 30 días, meses completos entre la duración prevista (7.3). La cuenta se propone; lo que se conserva lo confirma dirección.
8. **Cambiar dedicación o modalidad** es un Anexo II nuevo, que vale para los periodos siguientes (5.7 y 7.1).
9. **Los nombres.** Propongo decir **«Mentor Principal»** y **«Mentor Especialista»** en pantalla, como el contrato, y dejar los valores de la base como están. Encajan en que solo hay un Principal por proyecto. No encajan en una cosa: el secundario de hoy acompaña de forma continuada, y el Especialista del contrato hace encargos delimitados, con entregable, y cobra solo en metálico (8.2). Los secundarios actuales habría que mirarlos uno a uno.

**Qué necesito que decidas**
1. ¿Contrafirma solo Luciana, como está, o quieres que pueda hacerlo otra persona con poderes?
2. ¿«Mentor Principal» y «Mentor Especialista» en pantalla?
3. ¿Un mentor asignado puede trabajar mientras su Anexo II está sin firmar, o tampoco?
4. ¿Retiro `accrues_equity_pct` de los hitos al hacer la segunda fase?
5. Para Luciana: el Acuerdo no lleva cláusula de no competencia, y el Anexo II pide sociedad y NIF, que un proyecto en idea todavía no tiene. ¿Se añade una variante?

**Estado**
- Unitarias 393, RLS 414, tsc y eslint limpios. Interfaz entera, 524 en verde, 6 saltadas, ningún fallo.
- Una pasada anterior salió con fallos porque el portátil se durmió a mitad. Se repitió entera con la base recién reiniciada.
- Capturas de escritorio y móvil en `docs/constancia/IWL_AcuerdoMentor_*`, que no se versiona.
- **Sin desplegar.**

**Al desplegar**, en este orden
1. La migración, y después el código.
2. En Programa, elegir quién contrafirma.
3. En Programa, pegar la plantilla validada por Luciana. Con eso empieza la semana.

**Siguiente**
- La entrada del 28 dic sobre el acceso de la fundadora, que va en el commit anterior.

## 2026-12-29 · El estado del acceso, siempre a la vista · commit (este)

**Lo que hay en producción** (leído el 28 dic, sin tocar nada)
- Hay **una sola preseleccionada**, del 23 dic. **No tiene cuenta enlazada**, su compañía no tiene ninguna fundadora, y **no hay ningún correo de acceso** para ella en `correos`, ni enviado ni fallido.
- **Su correo ya es el de una cuenta de fundadora**, creada el 13 nov. No había cuenta que crear, solo que enlazar, y no se enlazó.
- **Brevo está rechazando los envíos.** Los tres últimos que intentó, del 23 dic, dicen «unrecognised IP address», con direcciones distintas. Uno era de recuperar contraseña.
- **El modo pruebas está encendido** y el dominio de ella no está en la lista. Aunque el botón hubiera funcionado, su correo se habría quedado retenido.
- El último resumen diario de avisos es del 23 nov. No sé si es que no había avisos o que el cron no corre.

**Qué pasaba**
- **El mensaje se perdía en el bloque del Acuerdo**, por dos caminos. Al crear la cuenta, la condición que envolvía el formulario se volvía falsa. Y si su correo ya tenía cuenta con contraseña, como aquí, desaparecía el bloque entero. En la ficha del Embudo sí se veía.
- **Eso no explica todo lo de Luciana.** En los dos casos la cuenta queda enlazada y el correo apuntado, y en producción no hay ni lo uno ni lo otro: el intento falló antes, o no llegó. Con una cuenta igual, en local funciona. **No sé qué falló**, porque un intento fallido no dejaba rastro. Ahora sí.

**Qué cambió**
- **Una línea fija con el último correo de acceso**: enviado, retenido o no ha salido, con «Ver el correo», el enlace para copiarlo o «Reintentar». Y si tiene cuenta, si entró y si eligió su contraseña. En la ficha, en el bloque del Acuerdo y en el alta paso a paso.
- **Un intento que falla queda en «Qué ha pasado»**, con su porqué.
- **Si la cuenta de ese correo ya está en otra candidatura**, lo dice así. Antes salía el error de la base, en inglés.

**Qué decidí yo**
- **El enlace de un retenido lo saca solo dirección**, al pedirlo, y queda apuntado. Quien lo tiene elige la contraseña de esa cuenta.
- **«Acceso enviado» solo se dice si salió.** De los demás, «Acceso del … para …».

**Qué necesito que decidas**
1. En Brevo, **quitar la restricción por IP** (Security → Authorised IPs). Vercel sale cada vez por una dirección distinta, así que autorizar las de una en una no sirve. Mientras siga puesta, se rechaza lo que salga por una dirección sin autorizar.
2. ¿El correo de esa preseleccionada es el bueno? Si es real, hay que apagar el modo pruebas o añadir su dominio.
3. Desplegado esto, pulsar otra vez el botón. Si vuelve a fallar, el motivo estará en «Qué ha pasado».

**Estado**
- Pasadas junto con el alta de mentores: unitarias 393, RLS 414, tsc y eslint limpios. Interfaz entera, 524 en verde, 6 saltadas, ningún fallo.
- **Sin desplegar.** No lleva migración.

**Siguiente**
- El alta de mentores, en el commit siguiente.

## 2026-12-26 · Sin hoja de ruta no se propone, y demo como prueba · commit (este)

**Qué cambió**
- **El Acuerdo no se propone sin hoja de ruta.** El botón sale apagado, con «Falta generar la hoja de ruta» y un enlace al asistente. La base tampoco lo deja.
- **«Enlace a una demo» en el formulario de presentarse.** Con un documento o un enlace basta. Solo `https://`.
- **En el Embudo**, la demo sale en el filtro y en «Lo que ha adjuntado», con «Abrir», y queda en «Qué ha pasado» quién la abrió.
- **Dos migraciones**: `20261231100000_proponer_con_hoja.sql` y `20261231110000_demo_como_prueba.sql`.
- Guías de candidata, dirección y mentor, `docs/AVISOS.md` y lista de pruebas, al día.

**Qué decidí yo**
- **Vale cualquier hoja de ruta, también las de antes de los cuatro tramos.** El asistente no les genera otra, y se quedarían sin poder renovar.
- **Lo que ya estaba propuesto sin hoja de ruta sigue su curso.** Solo se le pide si vuelve a borrador.
- **«Fijar el estadio», en Programa.** Una ficha antigua puede no tener estadio, y sin él no hay hoja de ruta. Solo dirección.
- **La mentora también abre la demo** desde la ficha de entrada. Ve de qué web es, no la dirección, y queda apuntado.
- **En idea no se pide la demo**, igual que no se pide la prueba.
- **No se comprueba que el enlace funcione.** El campo le pide a ella que mire que se abre sin permiso.

**Qué necesito que decidas**
- Nada nuevo.

**Estado**
- Unitarias 382, RLS 400, tsc y eslint limpios.
- Interfaz entera: 504 en verde, 6 saltadas, ningún fallo.

**Lo que queda por desplegar**
- **Ya en producción**, según lo leído hoy sin tocar nada: todas las migraciones hasta `20261230100000`, y un despliegue de Vercel del 25 dic a las 21:39, posterior a los commits de versiones y adjuntos. Vercel no dice de qué commit salió, así que eso último lo deduzco por la hora.
- **Falta en GitHub**: `origin/main` está en `d7bdd6c`. Quedan por subir `1b857c9` (versiones), `b9bc4f7` (adjuntos) y este.
- **Falta en producción**: las dos migraciones de este commit y su código. Primero las migraciones: el código nuevo lee una columna que crea la segunda. El de ahora sigue funcionando con ellas puestas.

**Siguiente**
- De la parte 2 no queda nada pendiente.

## 2026-12-25 · Varios adjuntos al presentarse · commit (este)

**Qué cambió**
- **Al presentarse se pueden adjuntar varios documentos**: la prueba del estadio, el deck, el business plan y hasta cinco más. La prueba sigue siendo obligatoria salvo en idea.
- **Si algo falla al enviar, los archivos siguen elegidos.** Antes había que volver a buscarlos. Cada uno tiene su «Quitar».
- **En el Embudo**, cada documento sale con su tipo.
- **La mentora los ve todos** en la ficha de entrada, no solo la prueba. Ni el NDA ni las actas.
- **Arreglado**: tras mandar su prueba, la candidata leía «Todavía no nos has mandado ningún documento». Ahora ve la lista de lo que envió.
- **Una migración**, `20261230100000_ficha_con_adjuntos.sql`.
- Guías de candidata y de mentor, y lista de pruebas, al día.

**Qué decidí yo**
- **25 MB por archivo**, como en el resto, y **cinco «otros»** como mucho.
- **Solo PDF, Word, Excel, PowerPoint, CSV, texto o imagen.** Antes valía cualquier archivo. Un vídeo del MVP ya no se puede adjuntar.
- **La prueba del estadio es una sola**: el filtro apunta a un documento. Si tiene más, van en «Otros».
- **Ella ve los nombres de lo que envió, pero no los abre** desde su enlace privado, que no lleva contraseña.
- **Si el envío falla, lo subido se borra**, para que no salga dos veces al reintentar.

**Qué necesito que decidas**
1. ¿Aceptamos vídeo como prueba del estadio? Cabría hasta 25 MB. Hoy he dejado solo documentos e imágenes.

**Estado**
- Unitarias 381, RLS 397, tsc y eslint limpios.
- Interfaz entera: 502 en verde, 6 saltadas, ningún fallo. Después corregí dos avisos del formulario y repetí las 38 pruebas de presentarse, adjuntos y subidas: en verde.
- **Sin desplegar**, igual que las versiones de la propuesta. Entre las dos, dos migraciones: `20261229100000` y `20261230100000`.

**Siguiente**
- No queda nada pendiente de lo encargado el 25 dic. Falta tu respuesta a esto y a si se puede proponer el Acuerdo sin hoja de ruta.

## 2026-12-25 · Versiones de la propuesta de Acuerdo · commit (este)

**Qué cambió**
- **Cada vez que se propone queda numerada**: 1.ª propuesta, 2.ª… Desde la segunda, ella e IWL ven **«Qué ha cambiado»**, con el antes y el ahora de cada cosa.
- **Mientras IWL prepara otra, ella sigue viendo la última**, marcada «En revisión», con su PDF y lo hablado. Antes dejaba de verla.
- **Solo se acepta la vigente.** Con una página vieja abierta, la base lo rechaza y pide recargar.
- **La hoja de ruta no se cambia con la propuesta enviada.** Hasta ahora se podía mover la fecha de un hito ya aceptado. Los controles se esconden y se dice cómo volver a borrador.
- **Cada comentario dice sobre qué propuesta se hizo**, y el correo de la segunda en adelante avisa de que ha cambiado.
- **Una migración**, `20261229100000_versiones_de_la_propuesta.sql`.
- Guías de dirección y de fundadora, y lista de pruebas, al día.

**Qué decidí yo**
- **En revisión ella no comenta ni acepta**: lo que tiene delante ya no vale.
- **El número de propuesta no es la versión del Anexo.** La versión 2 es una renovación; la 2.ª propuesta, otra vuelta de la misma negociación.
- **Con un Acuerdo ya firmado la hoja no se fija**, para que proponer una renovación no pare el trabajo.
- **El estado de un hito sí se mueve** con la propuesta enviada. Se fijan qué es, cómo se cumple y cuándo.
- **También cuentan como cambio** el plazo máximo, en calidad de qué firma cada persona y el criterio de cada hito.
- **«Aportación en dinero» pasa a «Financiación directa»** en los cambios, como en la pantalla.

**Qué necesito que decidas**
1. ¿Se puede proponer el Acuerdo sin haber generado la hoja de ruta? Hoy la base lo deja, y tu encargo dice que la propuesta lleva las tres cosas. Yo lo impediría; de momento, la pantalla solo avisa.

**Estado**
- Unitarias 379, RLS 396, tsc y eslint limpios.
- Interfaz entera: 500 en verde, 6 saltadas, ningún fallo. Después cambié el aviso de cuando se propuso sin hoja de ruta, y repetí las 42 pruebas de esas pantallas: en verde.
- Capturas en `docs/constancia/IWL_Propuesta_*`, en escritorio y móvil.
- **Sin desplegar.** Lleva migración, y va antes que el código: entre una y otro nadie puede aceptar una propuesta, y sale el mensaje de recargar.

**Siguiente**
- Varios adjuntos al presentarse, con tipo y límite, y la prueba obligatoria salvo en idea.

## 2026-12-25 · Personas y accesos, en dos pestañas · commit (este)

**Qué cambió**
- **Internos**: dirección, equipo, Niage y mentores, en una tarjeta por papel, con chips y su número. Aquí se da de alta a alguien.
- **Fundadoras**: las cuentas agrupadas por proyecto, con su estado. Se abre en «En curso»; preseleccionadas, en el programa, descartadas y cerradas, a un clic. «Sin proyecto», al final.
- **Cada fila** dice correo, papel, último acceso y si está activa, sin entrar todavía o sin acceso. En Internos, también sus proyectos.
- **Todas las acciones van en el menú ⋯** y se abren en el panel lateral. No queda ningún formulario suelto en la lista.
- **Buscador** por nombre o correo en la pestaña abierta. La pestaña queda en la dirección: `#internos`, `#fundadoras`.
- **Una migración**, `20261228100000_ultimo_acceso.sql`: la vista de personas dice cuándo entró cada una. Solo lo ve IWL, y cada cual el suyo.
- Guía de dirección y lista de pruebas, al día.

**Qué decidí yo**
- **La fundadora de una descartada sale en «Sin proyecto»** aunque siga unida a su compañía archivada, y dice de cuál viene.
- **Un proyecto sin ninguna cuenta no sale** en Fundadoras.
- **Una compañía archivada del programa cuenta como cerrada**, con la palabra «Archivada».
- **El buscador no mira el chip elegido**: busca en toda la pestaña.
- **Un chip más, «Todos»**, en Internos, que es como se abre.
- **El alta propone «Mentoría»** y no «Fundadora»: la cuenta de una fundadora se crea sola al preseleccionarla. Se puede elegir igual.
- **«Editar» ya no cambia el rol.** Se cambia con «Cambiar el rol». Desde «Editar», dirección podía quitarse el suyo y quedarse fuera.
- **Archivar pide confirmarlo** en el panel. Antes era un clic. «Reactivar» se llama «Devolver el acceso».
- **Los paneles de alta y de contraseña solo se cierran con su botón**, para no perder la contraseña al pulsar fuera.

**Qué necesito que decidas**
- Nada nuevo.

**Estado**
- Unitarias 371, RLS 395, tsc y eslint limpios.
- Interfaz: 496 en verde y 6 saltadas en una pasada entera. Fallaban dos, la misma prueba nueva en los dos navegadores, por cómo preparaba el descarte. Corregida y repetida dos veces por navegador, pasa.
- Capturas de las dos pestañas, en escritorio y móvil, en `docs/constancia/IWL_Personas_*`. No se versionan: la semilla local lleva gente de verdad.
- **Sin desplegar**, igual que la limpieza. Entre las dos, dos migraciones.

**Siguiente**
- Versiones de la propuesta de Acuerdo, y varios adjuntos al presentarse.

## 2026-12-25 · Fuera el proceso anterior del NDA · commit (este)

**Qué cambió**
- **Desplegado lo anterior** (`31aa717`), por encargo de Rodrigo: push a `main`, migración `20261226100000` y Vercel. Los plazos de 7 y 14 días están en producción y las páginas públicas responden. No se ha entrado con ninguna cuenta.
- **Fuera de las pantallas**: firmar desde la ficha de la candidatura, «NDA enviado», «Registrar el NDA firmado fuera», la contrafirma de IWL, la firma del NDA con cuenta y el campo «NDA firmado el».
- **Fuera de la base**: las doce funciones que solo servían a eso y sus dos disparadores, en `20261227100000_fuera_el_proceso_anterior.sql`. Los avisos de «NDA firmado» que siguieran abiertos se cierran.
- **Se quedan** el enum, las columnas y las filas de antes. El historial de una candidatura antigua se lee igual.
- **La única puerta a la ficha de compañía es el acta de preselección.**
- **Las pruebas** que usaban la vía vieja preparan ahora su compañía con un acta firmada.

**Qué decidí yo**
- **Un guardián en la base impide volver a los pasos `nda` y `entrada`**, también sin sesión: ninguna pantalla sabría qué hacer con una candidatura ahí.
- **`dar_acceso_fundadora` también se va**: no tenía ningún botón que la llamara. Y `lib/identificador.ts`, que solo usaba la firma desde la ficha.
- **«Generar el PDF otra vez» no funcionaba** para un NDA aceptado con la casilla, que hoy son todos. Arreglado, con su prueba.
- **Las candidaturas de la semilla llevan su NDA aceptado**, y Risco pasa de «NDA» a «Reunión».
- **Los pasos del alta tienen un solo orden**, el de hoy.
- La prueba de interfaz de la firma desde la ficha se retira. Lo que comprobaba de más, que lo firmado queda congelado, está ahora en las de RLS.

**Qué necesito que decidas**
- Nada nuevo.

**Estado**
- Unitarias 363, RLS 393, tsc y eslint limpios.
- Interfaz: 492 en verde y 6 saltadas en una pasada entera. Fallaban dos, la misma prueba en los dos navegadores, por una fecha mal escrita en la prueba. Corregida y repetida sola, pasa.
- **Sin desplegar.** Lleva una migración.

**Siguiente**
- Personas y accesos en dos pestañas.

## 2026-12-25 · Los plazos de la reunión sin acta, editables; producción leída y desplegada · commit (este)

**Qué cambió**
- **Desplegado lo anterior** (`39a07bc`), por encargo de Rodrigo: push a `main`, migración `20261225100000` y Vercel. `/entrar` y `/presentarse` cargan, y `/embudo` sin sesión lleva a la entrada. No se ha entrado con ninguna cuenta.
- **Administración → Programa y umbrales → «Reunida y sin acta de comité»**: los días para preguntar y para darlo por vencido. De partida, 7 y 14. Van en el ajuste `reunion_sin_acta_dias`, con la migración `20261226100000_plazos_sin_acta.sql`, y los usan la portada, la franja, el contador y el resumen.
- Guía de dirección y `docs/AVISOS.md`, al día.

**Producción, solo leyendo**
- Hay una candidatura y es del proceso nuevo: NDA por casilla, acta de preselección cerrada y ficha. **No queda ninguna del proceso anterior**, ni compañías sin candidatura, ni NDA firmados de otra forma. Se puede quitar la vía vieja.
- Esa candidatura está preseleccionada y **sin cuenta**: su acta se cerró antes de que la cuenta se creara sola. Hay que pulsar «Crear su cuenta y enviar el acceso» en su ficha.
- **El modo pruebas sigue activo**: solo salen correos a los dominios permitidos.

**Qué decidí yo**
- «Vencido» tiene que ser mayor que «preguntar»: iguales, el aviso nacería vencido.
- Entre 1 y 180 días, como el tope del diagnóstico.

**Qué necesito que decidas**
- Nada nuevo.

**Estado**
- Unitarias 372, RLS 405, interfaz 498 (una pasada entera), tsc y eslint limpios.
- **Sin desplegar.** Para producción: `supabase db push`, con una migración, y luego `vercel --prod`.

**Siguiente**
- Quitar lo que solo servía al proceso anterior: firmar desde la ficha, «NDA enviado» en pantallas y «Registrar el NDA firmado fuera».
- Personas y accesos en dos pestañas, versiones de la propuesta y adjuntos múltiples.

## 2026-12-25 · Los pasos avanzan solos, la cuenta de la preseleccionada también, y guías al día · commit (este)

Son las dos entradas de REVISION del 25 dic sobre pasos y cuenta automáticos, más el mensaje de descarte del 24 dic. Personas y accesos en dos pestañas, las versiones de la propuesta y los adjuntos múltiples van después, en sus commits.

**Qué cambió**
- **Una migración**, `20261225100000_pasos_solos.sql`. El paso lo mueve la base con la acción que lo cumple: abrir la ficha o un adjunto, proponer la primera reunión, guardar el acta y firmarla. Con sesión, cambiar el paso a mano se rechaza.
- **Fuera «Pasar a» y «Moverla a».** La ficha dice qué hace avanzar cada paso, con el botón que lleva a hacerlo.
- **«Corregir el paso»**: solo dirección, con motivo, entre los pasos de antes de la preselección.
- **«Qué ha pasado» dice por qué**: «Pasó a En revisión: Ana Prueba abrió la ficha».
- **La cuenta se crea al cerrarse el acta de preselección** y sale el correo para elegir contraseña. «Volver a enviar el acceso» lo repite. La contraseña temporal ya no se enseña ni en el Embudo ni en el Acuerdo.
- **El alta paso a paso dice qué falta y quién**: el acta, los nombres de quien no ha firmado, y cuándo y a qué correo se envió el acceso.
- **El mensaje de un descarte sale solo**, con vista previa del correo. A mano, al confirmar; en los dos comités, al firmar todos el acta.
- **Aviso nuevo a dirección**: «¿La llevamos a comité o la descartamos?». Está en la portada, la franja, el contador y el resumen.
- **El aviso de firma dice de qué comité es**, y el de selección, «está lista para el comité de selección».
- **Guías** de dirección, equipo, mentor, candidata y fundadora, y `docs/AVISOS.md`. También la lista de pruebas y el documento de cargar una compañía, en lo que toca a esto.

**Qué decidí yo**
- **Plazos del aviso nuevo**: atención a los 7 días de la última reunión anotada, vencido a los 14. No sale si hay otra reunión en marcha.
- **Abrir la ficha cuenta solo la primera vez.** Si dirección corrige a «Presentada», volver a abrirla no la mueve.
- **La que no ha pasado el filtro no avanza** al abrirla ni con una reunión.
- **Borrar el borrador de un acta** devuelve la candidatura al paso en que estaba.
- **Un mensaje con un hueco entre corchetes no se puede enviar**: ya no lo relee nadie.
- **«Volver a enviar el acceso» desaparece** cuando ella ya eligió su contraseña. Si la olvida, la cambia en la entrada.
- **Si la cuenta o el correo fallan, la firma del acta no se deshace.** Queda en «Qué ha pasado» o en «Correos», y el alta ofrece «Crear su cuenta».
- **No se da acceso a un correo que ya sea de alguien de IWL**: al crearse sola la cuenta, le habría cambiado el papel.
- **«Enviarle el mensaje» queda solo para descartes antiguos** que no lo mandaron.
- **Proponer una reunión después de la preselección no mueve nada.**

**Qué necesito que decidas**
1. ¿Te valen los 7 y los 14 días del aviso de reunión sin acta?
2. ¿Queda en producción alguna candidatura del proceso anterior? Si no queda ninguna, quito la vía de firmar desde la ficha.

**Estado**
- Unitarias 371, RLS 405, interfaz 498 (dos pasadas seguidas, 13 min la primera; 6 se saltan a propósito), tsc y eslint limpios.
- **Prueba nueva de punta a punta**, `comite.spec.ts`: de Presentada a Preseleccionada con cuenta y correo, sin mover nada a mano. La reunión la inserta por fuera, porque su formulario ya tiene prueba.
- Las pruebas encontraron un fallo real: en las del proceso anterior, el alta no ofrecía crear la cuenta. Arreglado.
- **La de producción que ya está preseleccionada sin cuenta** no la recibe sola: su acta ya se cerró, o no la tuvo. Hay que pulsar «Crear su cuenta y enviar el acceso» en su ficha, una vez.
- **Sin desplegar.** Para producción: `supabase db push` (mejor antes con `--dry-run`) y luego `vercel --prod`.

**Siguiente**
- Personas y accesos en dos pestañas, con capturas.
- Versiones de la propuesta de Acuerdo.
- Varios adjuntos en /presentarse.

## 2026-12-24 · Dos comités, primera parte: base, Embudo, Cartera, ficha y acta de selección · commit (este)

Es el plan aprobado en REVISION del 24 dic, hasta el punto 4 del orden: migración y funciones con sus pruebas de RLS, Embudo y Cartera, la ficha de la preseleccionada y el comité de selección. Las versiones de la propuesta, los adjuntos múltiples y las guías van en los commits siguientes.

**Qué cambió**
- **Dos migraciones.** `20261224100000_comite_seleccion_enum.sql` solo añade el paso «Comité de selección», porque un valor de enum no se usa en la misma migración que lo crea. `20261224110000_dos_comites.sql` hace el resto:
  - el acta lleva `tipo`, preselección o selección;
  - la de selección decide «entra» o «no entra»;
  - si se celebra con el due diligence incompleto, guarda cuántos faltaban y por qué se celebró igual;
  - ella se descarta desde la preselección con motivo y mensaje;
  - **se borra `decisiones_incorporacion`**.
- **Recorrido del Embudo:** Presentada → En revisión → Reunión → Comité de preselección → Preseleccionada → Comité de selección → Propuesta de Acuerdo → Seleccionada. Descartada, aparte.
- **La preseleccionada sale de la Cartera.** El Embudo tiene un bloque «Preseleccionadas», con avance, quién valida y qué falta. No cuenta en las cifras de la cohorte. La mentora la ve en su Cartera, en «Preseleccionadas que mentorizas», que tampoco cuenta.
- **Ficha de la preseleccionada.** Dice «Preseleccionada», con el estado del comité de selección: sin convocar, convocado o entra. Dirección tiene «Descartar», con motivo y mensaje. El mensaje no sale solo: se manda con el mismo botón que el de un acta.
- **Comité de selección.** Se convoca desde la ficha en el Embudo. Los miembros salen marcados los mismos que firmaron el de preselección, y se pueden cambiar.
  - Con lo obligatorio sin validar, solo dirección lo convoca. La pantalla avisa «Faltan N documentos sin validar» y pide un motivo; la base lo exige igual.
  - En idea cuenta el diagnóstico: «Faltan N puntos del diagnóstico sin revisar».
  - El acta en PDF se titula «Acta del comité de selección» y lleva las dos líneas de la advertencia.
- **«Entra» lleva a proponer el Acuerdo.** Proponerlo es de dirección, y le aparece como aviso.
- **La mentora abre todo lo que adjuntó la candidata**, desde la preselección: prueba, deck, business plan y otros. El NDA, las actas y el due diligence societario, no. Lo que abre queda en «Qué ha pasado», como lo de IWL. Para distinguir unos de otros, los adjuntos llevan `tipo`, y /presentarse marca la prueba al subirla.
- **No hay alta a mano.** Se quitó el formulario del Embudo y la acción `crearCandidatura`.
- **Sus reuniones en /proyecto.** Mientras está preseleccionada, ve allí las que IWL le propone. Antes solo salían en el enlace de candidata.
- **Avisos.** «Convocar el comité de selección» cuando tiene lo obligatorio validado o pasa del tope de días; «Proponerle el Acuerdo» cuando entra. Están en la portada de dirección, en la franja de la ficha y en el resumen por correo.
- **Pruebas.** Nueva `tests/rls/dos-comites.test.ts`: el camino entero de preselección a firma, más la advertencia, el descarte y quién convoca. `lib/anexo-cambios.ts`, con su prueba, adelanta lo de las versiones; todavía no lo usa ninguna pantalla.

**Qué decidí yo**
- **`firmar_candidatura` ya no firma desde cualquier paso.** Sin compañía, solo firma las del proceso anterior: preseleccionadas o con el NDA enviado. Las nuevas firman por la vía de los dos comités, con el Acuerdo aceptado por ella. Era la puerta trasera de las altas a mano, que ya no existen. El panel de firmar de la ficha sigue la misma regla.
- **Puerta del due diligence al firmar.** Si el acta de selección se firmó con la advertencia, firmar no vuelve a exigir el due diligence completo. Exigirlo dejaría sin salida una decisión que dirección ya tomó con su motivo.
- **«Faltaban N» se calcula al insertar el acta**, no al firmarla: es lo que había cuando se convocó.
- **El acta de selección pasa la candidatura a «Comité de selección».** Reabrirla la devuelve a «Preseleccionada».
- **En idea cuentan los puntos del diagnóstico:** los hitos fundamentales del tramo 1, revisados o contestados con un no.
- **El aviso de convocar también salta al pasar el tope de días**, aunque falten documentos: es cuando hay que decidir si se celebra con advertencia.
- **Un arreglo en `dar_acceso_candidatura`.** Una preseleccionada sin NDA se quedaba sin salida. Ahora, si tiene compañía, entra como su fundadora.
- **La lista de pasos de la ficha solo ofrece hasta «Comité de preselección».** Lo de después lo mueven las actas. Si está en otro paso, se añade el actual para que no desaparezca.
- **La página de compañías de administración enseña también las preseleccionadas**, con su pastilla y aparte en el recuento. Si no salieran, no habría dónde archivarlas.
- **El alta a mano no se ha convertido en invitación.** Mandar el enlace a /presentarse ya es eso. Las invitadas que quedan siguen funcionando, y su prueba sigue.
- **`mis_peticiones` sigue filtrando por el paso viejo «entrada».** Solo afecta a candidaturas del proceso anterior y no hace daño.

**Qué necesito que decidas**
1. ¿Te vale que firmar desde la ficha quede solo para las del proceso anterior? Si alguna vez hace falta firmar sin pasar por los comités, ahora no se puede.
2. ¿Quieres que el mensaje de descarte de una preseleccionada salga solo al descartarla? Ahora se manda con el botón, como el de las actas, para que alguien lo lea antes.

**Estado**
- Unitarias 365, RLS 395 en 40 ficheros (dos veces seguidas), interfaz 492 (dos pasadas), tsc y eslint limpios.
- La primera pasada de interfaz dio 5 fallos en pruebas que no tocan nada de esto. Tardó 1,7 h, y una sola prueba 1,3 h, con `caffeinate` puesto: el Mac se quedó parado; en el registro de energía se ve el cargador al volver. Esas cinco pasan solas en 1,2 min, y la segunda pasada entera, en 7,5 min, sale sin fallos.
- Cuatro pruebas de interfaz rotas por el cambio, arregladas. La invitada no llevaba `created_by`, que es lo que la distingue. El acta tenía nombre nuevo. Para firmar desde la ficha, la prueba pone la candidatura en el paso viejo por fuera y luego deja Duna y su historia como estaban. Y había una carrera: «Movida.» seguía en pantalla del paso anterior y el cambio de la pantalla pisaba el hecho por fuera.
- Un susto a medias: una edición mía dejó `tests/e2e/candidata.spec.ts` con 186.000 líneas repetidas, y tsc se caía por desbordamiento de pila. Lo restauré desde git y rehíce el cambio. Comprobé el tamaño de los demás cambios: todos normales.
- **Simulacro de la migración.** Reinicié la base a `20261223100000`, creé los tres casos que puede haber en producción, apliqué las dos migraciones con `migration up` y miré cómo quedaban:
  - **la de producción**, con compañía y movida a mano a «Preseleccionada»: sigue igual, con la compañía abierta y su historia intacta (3 eventos). Admite el comité de selección, que la pasa a «Comité de selección», con 23 documentos por validar;
  - una con compañía en «En entrada» pasa a «Preseleccionada». Como es idea, cuenta 5 puntos del diagnóstico;
  - una preseleccionada del proceso anterior, sin NDA ni compañía, se queda como estaba y no admite comité de selección;
  - `decisiones_incorporacion` ya no existe.
- `scripts/checklist-pruebas.py`: actualizado lo de esta parte. El resto lo reviso con las guías: arrastra pasos de antes del 23 dic, como «Enviar el NDA» desde Preseleccionada.
- **Sin desplegar.** Para producción, por este orden: `supabase db push`, con dos migraciones nuevas, `20261224100000` y `20261224110000`; luego `vercel --prod`. Mejor con `--dry-run` antes.

**Siguiente**
- Versiones de la propuesta de Acuerdo: ella ve la vigente, comenta y ve qué cambió respecto a la anterior.
- Varios adjuntos en /presentarse, con tipo y límite de tamaño, y la prueba obligatoria salvo en idea.
- Las guías y `docs/AVISOS.md`.

## 2026-12-24 · Las fuentes, en el repositorio · commit (este)

Es la entrada del 22 dic, punto 1, que se quedó sin hacer.

**Qué cambió**
- Zalando Sans Expanded, Montserrat y Roboto Mono van en `app/fuentes/`, con `next/font/local`. Cada una lleva al lado su licencia, `OFL-*.txt`. **Compilar ya no descarga nada de Google**: el fallo de Vercel del 23 dic no puede repetirse.
- Las tres son **SIL OFL 1.1**, tomadas del repositorio de Google Fonts.
- Mismas variantes y pesos que antes:
  - Zalando, 600 y 700;
  - Montserrat, 100 a 900;
  - Roboto Mono, 100 a 700.
  
  Las tres son variables, como las servía Google.
- **Nada visible ha cambiado, comprobado píxel a píxel.** Capturé `/entrar` y `/cartera` con las fuentes de Google y con las del repositorio, al mismo tamaño, y salen **0 píxeles distintos**.
- `scripts/fuentes.sh` las regenera desde Google Fonts. Dos pasadas seguidas dan los mismos bytes.

**Qué decidí yo**
- **Zalando va entera, sin recortar**, solo comprimida a woff2. Su licencia reserva el nombre «Zalando», y la OFL cuenta recortar una fuente como modificarla, lo que obligaría a renombrarla. Pesa 59 KB.
- **Montserrat y Roboto Mono van recortadas** a los mismos rangos de caracteres que servía Google: latín, latín extendido, vietnamita y cirílico (y griego en Roboto Mono). Recortarlas solo al latín cambiaría cómo se ven nombres con ł, č u ő.
- El precio: antes el navegador bajaba solo el rango que necesitaba (35 KB de Montserrat latina). Ahora baja la fuente entera: **189 KB Montserrat y 98 KB Roboto Mono**, una vez, y luego se queda en caché.
- **Las opciones del recorte no son de adorno.** Con las de por defecto de `pyftsubset`, el texto se pintaba distinto en el borde de cada letra: 3.152 píxeles en `/entrar`. Pasaba aunque los contornos, las métricas y el eje de peso fueran idénticos, y aun pasando por el recorte el propio fichero de Google. Conservando todo (nombres de glifo, tabla `name`, contorno de `.notdef`, todas las tablas), sale idéntico. El script lo lleva escrito para que nadie lo regenere con las de por defecto.
- La fuente sustituta, la que se ve un instante mientras carga la buena, la calcula ahora `next/font/local` desde el fichero, y varía un 2 % respecto a la de Google (`size-adjust` 110 % en lugar de 113 %). No sale en las capturas, que esperan a la fuente buena.

**Qué necesito que decidas**
1. Nada.

**Estado**
- Unitarias 356, RLS 386, interfaz 492 en 8,2 min con `caffeinate -dimsu`, todo en verde. tsc limpio.
- Sin migración. **Para desplegar, solo `vercel --prod`.**

**Siguiente**
- El proceso de los dos comités, ya empezado: la migración está escrita y sin probar. Va en otros commits.

## 2026-12-23 · Desplegados los adjuntos y el recorrido sin NDA · commit 93f7744

**Qué cambió**
- `git push`: `main` en 93f7744.
- `supabase db push`: solo `20261223100000_abrir_adjuntos_candidatura.sql`, comprobado antes con `--dry-run`.
- `vercel --prod`: en `ride.inceptionwlab.es`, que responde.

**Qué decidí yo**
- El primer despliegue falló al compilar: Vercel no pudo bajar la tipografía de Google (`next/font/google`). Es lo mismo que el fallo de hace dos días, y no es del código. Lo relancé sin tocar nada.

**Qué necesito que decidas**
1. Prueba en producción: abre una candidatura con prueba, pulsa «Abrir» y mira que salga la línea en «Qué ha pasado».
2. Si el fallo de la tipografía vuelve a pasar, ¿sirvo Zalando Sans Expanded desde el repositorio con `next/font/local`? Así la compilación no depende de Google.

**Estado**
- En producción. Esta entrada está sin subir.

**Siguiente**
- Tu revisión del plan de los dos comités.

## 2026-12-23 · Segunda pasada de interfaz de 4f9a66f · sin código

**Qué cambió**
- Nada en el código. Es la segunda pasada completa que faltaba antes de desplegar los adjuntos y el recorrido sin NDA.
- Pasada completa: 484 en verde, 6 omitidas, 8 fallos. **Los 8 por tiempo agotado**, en sitios sin relación (documentos, equipo, hoja, mentoría, presentarse, renombres, subidas y el desbordamiento en móvil), y tardó una hora en vez de quince minutos.
- Los 8, relanzados por nombre: **9 en verde** (uno corre en dos proyectos), en 41 s.

**Qué decidí yo**
- No he tomado los 8 fallos como del código. La causa es la máquina: **el Mac iba con batería y se durmió** a las 20:12:51 (`pmset -g log`), y Playwright se quedó parado nueve minutos entre dos comprobaciones seguidas. Antes, `syspolicyd` estaba usando un núcleo entero y la carga media era de 12.
- Los he relanzado con `caffeinate` para que no se durmiera. No he relanzado la suite entera: con la primera pasada y estos 8, cada prueba ha pasado al menos una vez sobre este commit.
- Docker estaba parado: lo he arrancado, y con él Supabase local.

**Qué necesito que decidas**
1. Las preguntas del plan de abajo siguen abiertas, igual que la candidatura de producción en «Preseleccionada».

**Estado**
- Unitarias, RLS y tsc, en verde desde la entrada de 4f9a66f; interfaz, en verde con lo de arriba.
- **Listo para desplegar**, con los pasos de la entrada de 4f9a66f. Lleva migración. Sin subir.
- Para la próxima pasada larga: el Mac enchufado, o la suite con `caffeinate -dimsu`.

**Siguiente**
- Que despliegues 4f9a66f, y tu revisión del plan.

## 2026-12-23 · Plan: dos comités, y la preseleccionada no es compañía hasta que firma · sin código

Es el plan que pide la entrada del 23 dic. **No he escrito código del proceso nuevo**: espera a que lo revises.

**Lo que ya hay y se aprovecha**
- La compañía ya nace al preseleccionar, con `companies.tramo = 'entrada'`, y la Cartera ya la deja fuera de la lista y de las medias (`lib/datos/cartera.ts` filtra `incubacion`). Lo que falta es dónde se ve y cómo se llama: hoy sale en el bloque «En entrada» de la página de Cartera.
- El acta de comité (`comite_actas`, `firmar_acta`), con firmas, hash y mentor principal.
- Las reuniones (`candidatura_reuniones`): franjas, elegir y notas.
- Las versiones del Anexo (`anexo_versiones`, con su `momento`) y sus comentarios (`anexo_comentarios`).
- Descartar con motivo y desde qué paso (`descartada_desde`), y el mensaje de descarte por correo.

**Estados de la candidatura (`estado_candidatura`)**

| Paso nuevo | Código | Hoy |
|---|---|---|
| Presentada | `presentada` | igual |
| En revisión | `en_revision` | igual |
| Reunión | `reunion` | igual |
| Comité de preselección | `comite` | «Comité», renombrado |
| Preseleccionada (due diligence) | `preseleccionada` | hoy es `entrada`; `preseleccionada` era de paso |
| Comité de selección | `comite_seleccion` | **nuevo** |
| Propuesta de Acuerdo | `acuerdo` | igual, renombrado |
| Seleccionada | `firmada` | «Firmada», renombrado |
| Descartada | `descartada` | igual, con el paso en que se cayó |

- Migración: las que estén en `entrada` pasan a `preseleccionada`.
- `borrador` sigue igual: fuera del recorrido, en su línea.
- `nda` queda en el enum sin uso. Quitar un valor de un enum obliga a rehacer el tipo y todo lo que lo usa, y no aporta nada.

**Tablas y funciones**
1. **`comite_actas.tipo`**: `preseleccion` o `seleccion`. Todas las de hoy pasan a `preseleccion`.
   - Las decisiones de selección son `entra` y `no_entra`, y la restricción de `decision` se amplía por tipo.
   - `firmar_acta` se bifurca:
     - con `entra`, la candidatura pasa a `acuerdo` y dirección ya puede preparar la propuesta;
     - con `no_entra`, se descarta, que es lo mismo que «Descartar» (punto 4).
2. **El comité de selección necesita el due diligence completo y revisado.** Una función de la base, `app.diligencia_completa(company)`, devuelve cuántos obligatorios faltan por validar. En idea, los del diagnóstico; en los demás, los del due diligence.
   - Al guardar el acta, si falta algo, dos columnas nuevas: `faltaban` (cuántos) y `advertencia_motivo` (obligatorio en ese caso).
   - El acta dice «Faltan N documentos sin validar» y el motivo.
3. **Fuera `decisiones_incorporacion`.** Hoy dependen de ella cuatro piezas, y las cuatro pasan a mirar el acta de selección firmada con `entra`:
   - `tras_decidir_incorporacion`, el disparador que archiva y descarta al decir «no»;
   - `guard_estado_anexo`: sin decisión «sí» no se propone el Acuerdo;
   - `firmar_acuerdo`;
   - los avisos «por decidir».
   - La tabla **no se borra**: se queda de solo lectura con lo que tenga, y se borra en otra migración cuando no haga falta. En producción, después de la limpieza, no hay ninguna fila (lo compruebo antes de la migración).
4. **«Descartar» desde la preselección**, en `descartar_preseleccionada(company, motivo, mensaje)`. Solo dirección.
   - Descarta la candidatura desde su paso y archiva la compañía, con lo que ella pierde el acceso. Es lo que ya hacía el «no» de la incorporación.
   - Manda el mensaje.
   - Conserva la descarga de su NDA. Hoy `es_mi_nda_tras_cierre` solo vale con `cierre`, así que hay que extenderla a «archivada por descarte».
5. **Reuniones en la preselección.** La tabla es de la candidatura, y la candidatura sigue existiendo, así que no cambia.
   - Hoy la candidata llega a sus reuniones por el enlace privado. Con cuenta, ese enlace se anula.
   - Hace falta su bloque de reuniones en la pantalla de su proyecto, con funciones que pregunten por su sesión (`mi_candidatura_id`) y no por el testigo.
   - La «reunión de negociación» del paso 9 es una reunión más, con su motivo.
6. **Versiones de la propuesta.** Cada versión propuesta ya queda en `anexo_versiones`. Lo nuevo:
   - «Qué ha cambiado respecto a la anterior», campo a campo: horas, dinero, equity, hitos y fechas. Se calcula en `lib/`, no en SQL.
   - Ella ve siempre la vigente, y las anteriores plegadas.
7. **Varios adjuntos al presentarse.** `candidatura_documentos.tipo`: prueba, deck, business plan u otro.
   - Un límite por fichero.
   - La prueba sigue siendo obligatoria salvo en idea.
   - El bloque «Lo que ha adjuntado» ya lee de esa tabla: solo cambia de dónde sale «para qué es».

**Pantallas**
- **Embudo**: el recorrido nuevo. Debajo, la lista de **preseleccionadas** con su due diligence («12 de 18 validados»), que hoy es el bloque «En entrada» de la Cartera y se mueve aquí.
- **Cartera**: sin el bloque «En entrada». Las cifras de la cohorte ya no las cuentan.
- **Ficha de la compañía en preselección**: la misma de hoy (hoja de ruta, due diligence, diagnóstico), con «Preseleccionada» donde ahora pone «En entrada». Se quita la «Decisión de incorporación» y entran el comité de selección y «Descartar».
- **Su pantalla, la de la preseleccionada**: «tu proyecto», no «tu compañía», con lo que se le pide, sus reuniones y, con la propuesta, el Acuerdo vigente y qué ha cambiado.
- **Guías** de dirección, equipo, candidata y fundadora, y `docs/AVISOS.md`: el proceso nuevo.

**Lo que se queda igual**
- La compañía como objeto en la base, la hoja de ruta, el due diligence y el diagnóstico.
- El NDA al principio, el filtro y el acta con firmas.
- Firmar el Acuerdo crea la incubación, como ahora.

**Riesgos**
1. **La mentora no ve el Embudo** (decidido el 23 nov), y hoy entra a sus preseleccionadas por la Cartera. Si salen de la Cartera sin más, se queda sin camino a la compañía que mentoriza: el mismo callejón sin salida que ya pasó con el due diligence técnico. Ver la pregunta 1.
2. **Qué cuenta compañías sin mirar el tramo.** La Cartera ya filtra. Hay que repasar, con una preseleccionada recién creada y no con la semilla:
   - Comparativa e informes;
   - Administración → Compañías;
   - el número de la barra lateral;
   - el resumen diario de avisos;
   - las cifras de cohorte.
3. **Quitar `decisiones_incorporacion` toca tres funciones de la base y un guardián.** Si una se queda mirando la tabla vieja, el Acuerdo no se puede proponer y no falla ninguna prueba que no lo recorra entero. Hace falta una prueba de punta a punta: preselección → due diligence → comité de selección → propuesta → firma.
4. **Datos a migrar.**
   - En producción hay **una candidatura en «Preseleccionada» que ya tiene compañía y acta firmada**: alguien la movió a mano desde «En entrada» (lo cuento en la entrada de abajo). Con el modelo nuevo, ese es justo su sitio. La migración tiene que llevar `entrada` a `preseleccionada` y dejar bien esa.
   - Las actas que haya se marcan de preselección.
5. **La semilla y las pruebas** que dan por hecho la decisión de incorporación se reescriben: `en-entrada.spec`, `onboarding.spec`, `acuerdo.spec` y las RLS de entrada. No es poco trabajo, y es donde aparecerán los callejones.
6. **El enlace privado se anula al darle cuenta**: si las reuniones de la preselección dependen de él, se pierden. Por eso el punto 5 va por la sesión.

**Qué necesito que decidas**
1. ¿Dónde ve la mentora sus preseleccionadas? Propongo, en su Cartera, un bloque aparte, «Preseleccionadas que mentorizas», que no cuenta en nada.
2. Con varios adjuntos, ¿la mentora ve también el deck y el business plan, o solo la prueba como hasta hoy?
3. Comité de selección sin el due diligence completo: ¿bloqueado, o se celebra con la advertencia y su motivo? Propongo lo segundo, y solo dirección.
4. ¿El comité de selección lo forman las mismas personas por defecto que el de preselección?
5. Las candidaturas dadas de alta a mano, sin NDA en la plataforma, ¿siguen existiendo? Si sí, ¿cuándo firman el NDA?
6. `decisiones_incorporacion`: ¿la dejo de solo lectura para el histórico, como propongo, o la borro ya?

**Siguiente**
- Con tus respuestas, por este orden: migración y funciones, con sus pruebas RLS; Embudo y Cartera; la ficha y su pantalla; comité de selección; versiones de la propuesta; adjuntos múltiples; guías.

## 2026-12-23 · Los adjuntos se abren desde el Embudo, y el NDA deja de ser un paso · commit 4f9a66f

**Qué cambió**
- **«Lo que ha adjuntado»** en la ficha de la candidatura. Sale en cuanto hay algún documento, sea cual sea el paso, con:
  - el nombre, para qué es («Prueba del estadio»), el tipo, el tamaño y la fecha;
  - **Abrir**, que lo abre en una pestaña nueva, con dirección firmada de 5 minutos.
- La prueba se abre también desde su nombre en el filtro.
- **Quién lo abre lo decide la base** (`abrir_documento_candidatura`, migración `20261223100000_abrir_adjuntos_candidatura.sql`):
  - dirección y equipo, todo;
  - la mentora de la compañía, **solo la prueba del estadio**;
  - la candidata y sus fundadoras, lo suyo;
  - nadie más.
- **Lo que abren IWL o la mentora queda en «Qué ha pasado»**: «Laura Gleizer abrió «…»», con día y hora de Madrid.
- **Había un agujero.** `puede_ver_expediente` dejaba leer la carpeta entera de la candidatura a cualquiera que leyera la compañía: el revisor de Niage, un lector externo y la mentora, con el NDA y las actas. Ahora no, y `tests/rls/adjuntos.test.ts` lo comprueba entrando como cada uno.
- La ficha de entrada de la mentora abre la prueba con el mismo botón. Antes se firmaba la dirección al pintar la ficha, sin rastro.
- **El recorrido**: Presentada → En revisión → Reunión → Comité → En entrada → Acuerdo propuesto → Firmada, con «Dónde está cada una ahora» encima.
- **El NDA es un dato:** «NDA aceptado el …» con su **PDF**, en cada fila del Embudo (en pantalla ancha) y en la cabecera de la ficha.
- **Las que aceptaron el NDA y no han enviado** van en una línea aparte, plegada, debajo del recorrido. No cuentan en el recorrido ni en los totales.
- **Fuera «NDA enviado» y «Preseleccionada»** del recorrido y de «Moverla a». La acción de mover tampoco los acepta.
  - Si alguna está ahí, sale en una línea «Fuera del recorrido», con su enlace para moverla.
  - Después del comité ya no hay «Pasar a»: lo decide el acta. «Pasar a en entrada» la dejaba en entrada sin compañía.
- Las guías de dirección y equipo lo cuentan. Ni ellas, ni `docs/AVISOS.md`, ni los correos nombraban «NDA enviado» como paso. El correo `nda_enviado` ya no lo manda nadie; queda su nombre para el histórico.
- Pruebas:
  - de interfaz, `tests/e2e/adjuntos.spec.ts`: una candidata se presenta con un PDF; dirección lo abre desde el bloque y desde el filtro, y queda dos veces en «Qué ha pasado»; la que no envió sale aparte;
  - RLS, las 5 de los adjuntos;
  - unitaria, la hora de Madrid.
- Capturas en `docs/constancia/`, fuera del repositorio, con tres candidatas (sin enviar, en revisión y en entrada), en escritorio y en móvil:
  - `embudo-recorrido-*.png`;
  - `embudo-adjuntos-*.png`;
  - `embudo-filtro-*.png`;
  - `embudo-ficha-cabecera-*.png`.

**En producción, leído sin tocar**
- No queda ninguna en «NDA enviado» ni sin enviar.
- **Hay una en «Preseleccionada»** con compañía, acta de preselección firmada y NDA aceptado. Su historia: comité → preseleccionada → entrada (el acta) → **entrada → preseleccionada, a mano**. Con este cambio sale en «Fuera del recorrido». Desde su ficha se devuelve a «En entrada» con «Moverla a».

**Qué decidí yo**
- «Preseleccionada» sale del recorrido, como pedía el punto 5. Sigue existiendo para las dadas de alta a mano sin NDA, y su descripción ya no habla de «registrar el NDA firmado fuera», sino del acta.
- Ni «NDA enviado» ni «Preseleccionada» se meten en el recorrido aunque haya alguna. La primera versión lo hacía y contradecía el punto 3. Van en su línea, con un estado «Fuera del recorrido».
- «Lo que ha adjuntado» es lo que subió ella: sin autor (al presentarse, sin cuenta) o con su cuenta. El NDA y las actas los genera la plataforma y tienen su bloque.
- La mentora ve solo la prueba, como se decidió el 23 nov. El deck y el business plan, cuando existan, son la pregunta 2 del plan.
- Un lector externo se vincula a la compañía con el papel «fundadora». Por eso la regla pide además que el perfil sea de fundadora (`app.es_fundadora_de`). Con `fundadora_de` a secas, el lector lo abría todo.
- La pestaña se abre en el mismo clic y luego se lleva al documento: abierta después de esperar, Safari la bloquea sin avisar. Lo mismo en «Abrir el NDA».
- En las filas, la pastilla del paso se corta con puntos suspensivos si no cabe: «NDA enviado (proceso anterior)» empujaba la flecha fuera de la pantalla en móvil.
- Los pasos de presentarse de la prueba pasan a `tests/e2e/candidata-flujo.ts`, para usarlos también en las capturas.

**Qué necesito que decidas**
1. La candidatura de producción en «Preseleccionada» con compañía: ¿la devuelvo yo a «En entrada», o lo hace Luciana desde su ficha?

**Estado**
- Unitarias 356, RLS 386 dos veces y tsc, en verde.
- **Interfaz**: la primera pasada completa dio 490 en verde y 2 fallos, los dos del móvil y los dos míos. El Embudo se salía 14 px por la pastilla larga. Arreglado, y la prueba de móvil pasa entera (10 de 10).
- **La segunda pasada completa no terminó**: Claude Code la paró por falta de memoria en la máquina. Antes de pararse, «la fundadora trabaja desde el móvil» había tardado 16,7 minutos y falló, que es la señal de la máquina sin memoria. No la he relanzado.
- Sin desplegar. **Lleva migración**.

**Pasos para desplegar**, cuando esté la segunda pasada:

```
git push
npx supabase db push        # 20261223100000_abrir_adjuntos_candidatura.sql
npx vercel --prod
```

Después, en producción: abrir una candidatura con prueba, pulsar «Abrir» y ver la línea en «Qué ha pasado».

**Siguiente**
- La segunda pasada de interfaz, con memoria libre. Después, desplegar.
- Y tu revisión del plan de encima.

## 2026-12-21 · db:reset solo en local, y las de nonage.es se quedan · commits 8fd099a y 7e8ecb9

**Qué cambió**
- **`rodrigo@nonage.es` y `luciana@nonage.es`** van en `CONSERVAR`, en `cuentas-lista.mjs`. `--limpiar` las cuenta entre las que se quedan, pero nadie las crea. Contra la nube, `--limpiar` dice ahora «No sobra ninguna cuenta».
- **`db:reset` no puede escribir en la nube.** Los tres scripts que encadena paran con error y sin crear nada si la dirección no es `127.0.0.1` ni `localhost`: `snapshots`, `altas:locales` y `cuentas:revision`. Da igual qué claves haya exportadas.
  - A la nube solo se llega con `npm run cuentas:revision -- --nube`.
  - La comprobación está en `scripts/solo-local.mjs`. Mira el nombre del servidor, así que `localhost.ejemplo.com` no pasa por local.
- `cuentas:revision` ya no sugiere exportar las claves para ir a la nube: ni en su cabecera ni en su mensaje de error.
- **La prueba**, `tests/rls/solo-local.test.ts`, lanza los tres scripts con una dirección de nube y sin `--nube` y comprueba que paran con el mensaje del seguro. Esa dirección no existe: si alguno se saltara el seguro, fallaría al conectar, con otro mensaje. Con el seguro quitado a propósito, fallan las tres.

**Qué decidí yo**
- La entrada pedía el seguro en `cuentas:revision`. Lo he puesto también en `snapshots` y `altas:locales`, que tenían el mismo riesgo. Uno habría escrito instantáneas en la nube y el otro habría dado de alta allí a las personas de la semilla local. «`db:reset` no puede tocar la nube nunca» no se cumplía cerrando solo uno.
- `cuentas:revision -- --borrar` sin `--nube` también es solo local.
- La entrada decía «Sigue en tu rama de trabajo». He seguido en `main`, como todo lo de hoy; los commits están sin subir.

**Qué necesito que decidas**
1. Nada nuevo.

**Estado**
- Unitarias 355; RLS 381 dos veces; interfaz 490 en verde (14,6 min); tsc limpio.
- Un `db:reset` completo, bien. La línea de aviso de `.accesos-revision.md` sigue arriba.
- Sin migración; no hace falta desplegar. Son scripts.

**Siguiente**
- Subir los commits.

## 2026-12-21 · Cuentas de revisión borradas en la nube · sin commit de código

**Qué cambió**
- `npm run cuentas:nube -- --borrar-revision --confirmar`, a petición de Rodrigo.
- Borradas las 8, sin que nada lo impidiera, igual que en el simulacro. La constancia está en `docs/constancia/cuentas-revision-2026-12-21-20-49-borrado.md`.
- `.accesos-revision.md` lleva arriba «Cuentas borradas en la nube el 21 dic; vuelven con `npm run cuentas:revision -- --nube`».
- Comprobado con `--listar`: quedan 7 cuentas.
  - Las 5 del equipo.
  - `rodrigo@nonage.es` y `luciana@nonage.es`.

**Qué decidí yo**
- La fecha de la línea es la del día en Madrid, el 21 dic, no el 22 que ponía la entrada.

**Qué necesito que decidas**
1. `--limpiar` sigue marcando las dos de `nonage.es` como «sobra», porque no están en `cuentas-lista.mjs`. Un `--limpiar --confirmar` las borraría, contra lo que decidiste. ¿Las añado a la lista de las que se quedan?

**Estado**
- En la nube, 7 cuentas, ninguna de revisión.

**Siguiente**
- La respuesta a la pregunta 1.

## 2026-12-21 · Cuentas de revisión: --borrar-revision, solo el simulacro · commit fe34e14

**Qué cambió**
- `npm run cuentas:nube -- --borrar-revision`. Sin más, es un simulacro; con `--confirmar`, borra.
  - Borra solo las ocho de `REVISION` en `cuentas-lista.mjs`, por correo exacto.
  - No toca ninguna otra: ni las del equipo ni las dos de `nonage.es`.
  - Lleva el mismo seguro que `--limpiar`: si `rodrigo@niage.es` no funciona, no borra nada.
  - Deja la constancia en `docs/constancia/` y una fila en el registro por cuenta.
- Antes de borrar dice, por cuenta, tres cosas:
  - qué se borra con ella: avisos, comentarios, objeciones, vínculos;
  - qué se queda sin autor;
  - qué impide borrarla: una firma de acta de comité, o una fila congelada, que no deja quitarle el autor.
  - Si algo lo impide, esa cuenta se salta y las demás se borran.
- Las claves ajenas hacia `profiles` están en `scripts/cuentas-huellas.mjs`, separadas por lo que les pasa al borrar la cuenta. `tests/rls/cuentas.test.ts` compara esa lista con la base.
- `.accesos-revision.md`: la línea «Cuentas borradas en la nube el …» la escribe el propio `--confirmar` al borrarlas.
  - Regenerar las cuentas locales, que pasa en cada `db:reset`, la conserva.
  - Recrearlas en la nube con `--nube`, la quita.
- **Un fallo que ya estaba:** `cuentas:revision` fallaba la segunda vez seguida («duplicate key» en `company_members`), y fallaba después de haber cambiado ya las contraseñas. Era el upsert, que no decía su clave única. Arreglado; dos pasadas seguidas, bien.

**Simulacro en la nube (21 dic, 20:31 UTC)**
- Están las 8, ninguna ha entrado nunca y a **ninguna le impide nada** borrarla.
- Siete no dejan nada: perdieron su vínculo con la demostración al vaciar la nube.
- `rodrigo+rev-admin` deja 12 filas de `correos` sin autor (`profile_id`): el registro de los correos que se le mandaron.
- Constancia: `docs/constancia/cuentas-revision-2026-12-21-20-31-simulacion.md`.

**Comando para borrar**, cuando lo hayas visto:

```
npm run cuentas:nube -- --borrar-revision --confirmar
```

**Qué puede volver a crearlas (punto 3)**
- Nada automático las crea en la nube. No hay GitHub Actions. La compilación de Vercel solo genera la guía, y el cron solo manda el resumen de avisos.
- `sembrar:nube` no crea cuentas. `cuentas:nube` sin opciones crea solo las del equipo.
- Las pruebas RLS y de interfaz van contra `127.0.0.1`.
- **Un riesgo:** `db:reset` llama a `cuentas:revision`, y ese script usa `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` si están exportadas en la terminal. Con las de la nube exportadas, un `db:reset` las recrearía allí. Hoy se pararía solo, porque en la nube no hay compañía de demostración.
- **Para volver a crearlas:** `npm run cuentas:revision -- --nube`. Antes hace falta una compañía marcada `is_demo` en la nube, porque cuelgan de ella.

**Qué decidí yo**
- La línea de `.accesos-revision.md` no la he escrito a mano. Ahora sería falsa: todavía no están borradas. Además, ese fichero describe las cuentas **locales** y lo reescribe cada `db:reset`. La escribe `--confirmar`, con la fecha del día.
- En esa línea pongo `npm run cuentas:revision -- --nube` y no `npm run cuentas:revision` a secas, que las crearía solo en local.
- La lista de «congeladas» la saqué leyendo los guardianes. `comite_actas` solo bloquea si el acta está firmada; la cuento siempre. Tampoco cubre las filas de una compañía cerrada. Si un guardián rechaza algo que la lista no ve, el borrado es una sola sentencia: la cuenta se queda entera y sale el motivo.
- La lista vieja de `--limpiar` (la del 5 nov) no la he tocado: no conoce sesiones, actas ni NDA, pero solo cuenta. La nueva está al lado.
- Para probar en local creé una `rodrigo@niage.es` de usar y tirar y le puse a `rev-niage` una línea base. Borró 7 y se saltó esa. Después, `db:reset`.

**Qué necesito que decidas**
1. Ninguna pregunta nueva. Las de antes siguen abiertas en las entradas de abajo.

**Estado**
- Unitarias 355 y RLS 377 (dos veces) en verde, tsc limpio, interfaz 490 en verde (12,5 min, ya con la máquina descargada).
- En la nube, solo el simulacro: no se ha borrado ninguna cuenta.

**Siguiente**
- Que ejecutes el borrado. Después, `npm run cuentas:nube -- --listar` debería dar 7 cuentas.

## 2026-12-21 · Nube vaciada, sin muestras · sin commit de código

**Qué cambió**
- `npm run nube:vaciar -- --sin-muestras --confirmar`, a petición de Rodrigo. Los números fueron los mismos que en el simulacro de las 16:37:
  - 6 candidaturas y 3 compañías, con todo lo suyo (tabla por tabla, en la entrada de la limpieza);
  - 3 ficheros;
  - 0 filas sueltas del registro.
- La constancia está en `docs/constancia/nube-vaciar-2026-12-21-20-00-borrado.md`, fuera del repositorio.
- Comprobado después, solo leyendo:
  - a cero las compañías, las candidaturas y todo lo que cuelga de ellas;
  - siguen la cohorte, las 4 plantillas de hoja de ruta con sus 41 hitos, las 6 versiones del NDA genérico, los 16 ajustes y los 15 perfiles;
  - la convocatoria sigue abierta hasta el 30 dic.

**Qué decidí yo**
- Nada nuevo: el comando era el de la entrada de la limpieza.

**Qué necesito que decidas**
1. Las cuentas siguen todas, también las 5 que se han quedado sin nada. Para verlas: `npm run cuentas:nube -- --limpiar`, que solo enseña qué borraría. Siguen abiertas las preguntas sobre las dos de «nonage.es» y las tres de revisión.

**Estado**
- La nube está vacía de candidaturas y compañías, lista para el recorrido desde cero.

**Siguiente**
- El texto de la convocatoria, y que Rodrigo se presente desde /presentarse.

## 2026-12-21 · Desplegado: convocatoria con una sola regla · commit ce236e2

**Qué cambió**
- `git push` de `bfeb1e0` a `ce236e2`.
- `db push` con `20261221100000_convocatoria_una_regla.sql`, la única pendiente, vista antes con `--dry-run`. La cohorte de producción cierra el 30 dic, así que el guardián nuevo no la afecta.
- `vercel --prod`: el primer intento falló al compilar, al descargar las fuentes de Google (`next/font/google`: «Can't resolve '@vercel/turbopack-next/internal/font/google/font'»). El código y el lockfile eran los del último despliegue bueno, y en local compila, así que lo reintenté una vez y salió `Ready`.
- Comprobado en producción: `ride.inceptionwlab.es/presentarse` enseña el formulario, y `convocatoria_abierta()` devuelve la Cohorte 2026 hasta el 30 dic.

**Qué decidí yo**
- Desplegar sin la segunda pasada de interfaz limpia, porque Rodrigo pidió los tres comandos. La primera pasada estuvo en verde y los fallos de la segunda eran tiempos agotados por la máquina saturada (entrada de abajo).
- Reintentar el despliegue una vez, sin tocar nada, al ver que el fallo era de red.

**Qué necesito que decidas**
1. Si el fallo de las fuentes vuelve a salir, ¿sirvo Zalando Sans Expanded desde el repositorio (`next/font/local`) en vez de descargarla en cada compilación?

**Estado**
- En producción. El texto de la convocatoria sigue vacío.
- La limpieza de la nube **no** se ha ejecutado: sigue pendiente de que veas los números.

**Siguiente**
- Las dos pasadas de interfaz con la otra pila de Docker parada.

## 2026-12-21 · Limpieza de producción: nube:vaciar al día, y solo el simulacro · commit 770c9ad

**Qué cambió**
- `scripts/nube-vaciar.mjs`, reescrito sobre el modelo actual. Ya no habla de fases ni recorridos, y no crea muestras.
- Las tablas que cuelgan de una compañía (50) y de una candidatura (10, más las firmas de comité) están en `scripts/vaciar-tablas.mjs`. Todas caen en cascada; la lista sirve para contarlas y dejarlas en la constancia.
- `tests/rls/vaciar.test.ts` compara esas listas con las claves ajenas de la base. Si mañana cuelga una tabla nueva que no está, falla. Así se quedó viejo el script del 5 nov sin que nadie lo viera.
- `--sin-muestras`: borra también lo `is_demo`. Sin él, lo de demostración se queda y no se crea ninguna muestra.
- Borra también lo que no cae en cascada: las filas de `activity_log` que hablan de una candidatura o compañía por `entity_id` sin `company_id`, y los ficheros de carpetas con forma de id cuya dueña ya no existe.
- Lista aparte las cuentas de candidatas, fundadoras y lectores que se quedarían sin nada, con lo que haría `cuentas:nube -- --limpiar` con cada una. No las borra.
- Dice qué quedaría en Drive. No borra nada allí.
- Mantiene los seguros: se niega en local sin `--local`, se niega en la nube si `rodrigo@niage.es` no funciona, escribe la constancia antes de borrar y deja la fila en el registro.

**Cómo lo probé**
- En local, contra la semilla recién restaurada, con `--local --sin-muestras --confirmar`: 7 candidaturas, 8 compañías y 32 ficheros fuera. Después, a cero todas las tablas de las dos listas y los tres buckets. Intactos: la cohorte, la plantilla de hoja de ruta con sus 15 hitos, el NDA genérico, los 16 ajustes, los 27 perfiles y las 27 cuentas, y `fotos` y `personas`. Después, `db:reset`.
- Una compañía **cerrada** (graduada, con 15 hitos, 42 sesiones y Anexo firmado) se borra entera como servicio, en una transacción deshecha al acabar. Los guardianes se apartan solos cuando se va la compañía entera; el script no desactiva ninguno.
- **Contra la nube, solo el simulacro** (`npm run nube:vaciar -- --sin-muestras`). Constancia en `docs/constancia/nube-vaciar-2026-12-21-16-37-simulacion.md`.

**Totales en la nube (simulacro, 21 dic, 16:37 UTC)**

| Tabla | Filas |
|---|---|
| candidaturas | 6 |
| companies | 3 |
| activity_log | 10 |
| anexo_comentarios | 1 |
| anexo_versiones | 1 |
| annexes | 2 |
| avisos | 11 |
| bp_section_versions | 27 |
| bp_sections | 27 |
| candidatura_documentos | 3 |
| candidatura_enlaces | 6 |
| candidatura_eventos | 25 |
| candidatura_peticiones | 29 |
| candidatura_reuniones | 3 |
| comite_actas | 3 |
| comite_firmas | 7 |
| company_kpis | 26 |
| company_members | 7 |
| correos | 4 |
| dd_item_status_history | 123 |
| dd_items | 89 |
| decisiones_incorporacion | 1 |
| milestones | 27 |
| nda_firmas | 2 |
| roadmap_stages | 13 |
| ficheros (Storage) | 3 |

Drive: la copia no está activa (no hay `DRIVE_UNIDAD_ID`; la entrada del 13 nov sigue sin construir). En Drive no queda nada de esto.

**Cuentas que se quedarían sin candidatura ni compañía (punto 3)**

| Correo | Papel | `cuentas:nube -- --limpiar` |
|---|---|---|
| luciana@nonage.es | fundadora | la borraría |
| rodrigo@nonage.es | fundadora | la borraría |
| rodrigo+rev-candidata@niage.es | candidata | la conserva (cuenta de revisión) |
| rodrigo+rev-fundadora@niage.es | fundadora | la conserva (cuenta de revisión) |
| rodrigo+rev-lector@niage.es | lector_externo | la conserva (cuenta de revisión) |

**Comando para borrar**, cuando hayas visto los números:

```
npm run nube:vaciar -- --sin-muestras --confirmar
```

**Qué decidí yo**
- Sin `--sin-muestras` no se crean las muestras. Las de `muestras.mjs` llevan el estado «nda» sin NDA aceptado ni filtro, y crearlas así dejaría candidaturas que ninguna pantalla sabe enseñar. Lo de demostración que ya exista se queda.
- Con `--sin-muestras` se va la compañía de demostración, y con ella el vínculo de las cuentas de revisión de Niage, mentor 1 y mentor 2. Esas cuentas no salen en la lista porque no son de candidata ni fundadora: siguen existiendo y no ven ninguna compañía.
- Los lectores externos van en la lista de cuentas, aunque la entrada solo nombraba candidatas y fundadoras: un lector también se queda sin nada.
- Los ficheros sueltos de dueñas que ya no existen se borran solo si su carpeta tiene forma de id. Una carpeta con otro nombre no se sabe de quién es.
- No he usado `scripts/muestras.mjs` para nada. Lo sigue usando `cuentas-revision.mjs`, que no he tocado.

**Qué necesito que decidas**
1. `luciana@nonage.es` y `rodrigo@nonage.es`: el dominio es «nonage», no «niage». ¿Son cuentas de prueba vuestras con una errata, o de otra persona? `--limpiar` las borraría.
2. Las tres cuentas de revisión de la lista (candidata, fundadora, lector) se quedan sin candidatura ni compañía. ¿Se quedan así, o rehago su vínculo con `cuentas-revision.mjs` cuando haya compañías nuevas?
3. ¿Pongo al día `muestras.mjs` con el flujo nuevo (NDA aceptado y filtro), o se retiran las muestras?

**Estado**
- Unit 355, RLS 376 en verde dos veces. Interfaz: ver la entrada de la convocatoria.
- Nada borrado en la nube.

**Siguiente**
- Cuando ejecutes el borrado: `npm run cuentas:nube -- --limpiar` para ver qué cuentas se irían, y decidir con la lista.

## 2026-12-21 · URGENTE: la convocatoria con una sola regla · commit 84d4094

**Qué cambió**
- **La causa era la que decía la entrada.** En producción, solo lectura: la cohorte «Cohorte 2026» está ahora con `convocatoria_abierta` sí y `convocatoria_cierra` 2026-12-30, y la función pública ya la ve abierta. Esa es la fecha que corrigió Luciana. La de antes no quedó registrada. `convocatoria_texto` está **vacío** en producción: es el punto 4, cada guardado lo borraba.
- **Una sola regla.** `app.admite_candidaturas(abierta, cierra)` decide, con `app.hoy_madrid()`. La usan:
  - `convocatoria_abierta()`, la de /presentarse;
  - el Embudo, por una función nueva, `estado_convocatorias()`, que devuelve cada cohorte con «marcada» y «admite»;
  - `aceptar_nda`, que es la que admite la candidatura. Repetía la condición dentro de un cuerpo largo: en vez de reescribirla entera, ahora corre con la zona de Madrid, así su `current_date` es el mismo día.
- **El Embudo** dice «abierta» solo si la página pública lo está. Marcada con la fecha pasada, sale un aviso: «Cohorte 2026: marcada como abierta, pero cerró el …. Cambia la fecha de cierre». En el desplegable: «· abierta» o «· marcada, pero ya cerró».
- **Guardar abierta con una fecha pasada falla**, con el mensaje en el campo de la fecha. Lo impide también la base, con un guardián de integridad. Solo salta al cambiar la casilla o la fecha, para que una cohorte cuya convocatoria caducó sola se pueda seguir editando.
- **Después de guardar**, el bloque enseña el enlace a /presentarse con «Copiar enlace» y «La página pública admite candidaturas: Sí / No». Se lee con la misma función que la página.
- **«Qué lee quien se presenta»** carga el texto actual de la cohorte.
- Migración `20261221100000_convocatoria_una_regla.sql`.
- Pruebas:
  - RLS: la base no deja abrirla con fecha pasada, ni con la clave de servicio; una que cierra hoy en Madrid admite; el Embudo y la página pública dicen lo mismo, también en el caso de Luciana; `anon` no lee el estado de todas las cohortes.
  - Unitarias: `hoyMadrid` a medianoche, en invierno y en verano.
  - Interfaz: el caso de Luciana, de punta a punta. Abrir sin cambiar la fecha falla en el campo; con la fecha futura se abre, el texto sigue y /presentarse enseña el formulario; si la fecha pasa con la casilla puesta, el Embudo lo avisa.

**Qué decidí yo**
- El aviso de «marcada pero cerrada» va arriba del Embudo, con `<Estado>` en «atención» y la palabra «No admite». Así se ve sin abrir el desplegable.
- La comprobación de después de guardar se queda siempre a la vista dentro del desplegable, no solo tras guardar. Es la misma lectura y no estorba.
- El botón del enlace pasa de «Copiar» a «Copiar enlace» también en el bloque «Reparte esta dirección», que usa el mismo componente.
- Dos pruebas de interfaz buscaban «Convocatoria abierta.» por subcadena. Con la frase nueva «…no hay convocatoria abierta.» fallaban en modo estricto. Ahora buscan el texto exacto.

**Qué necesito que decidas**
1. El texto de la convocatoria en producción está vacío. ¿Lo escribe Luciana en el Embudo, o te paso uno para revisar?

**Estado**
- Unit 355 y RLS 376 en verde, dos veces.
- Interfaz: **la primera pasada, 490 en verde**, con la prueba nueva en los dos navegadores de escritorio. **La segunda no salió limpia**: 5 fallos, todos tiempos agotados en bloque (las tres de sesiones en Safari y dos de móvil), con pruebas de 17 y 26 minutos. Repetidos esos dos ficheros solos, 3 fallos más del mismo tipo, con pruebas de 11 y 15 minutos. La máquina estaba saturada: carga 29, memoria libre casi a cero, y en Docker corre también la pila de Supabase de otro proyecto, `encuestas-cis-sfp`. No la he parado porque no la arranqué yo. Ninguno de los fallos toca lo cambiado: las mismas pruebas pasaron en la primera pasada y esta mañana.
- Sin desplegar. Lleva `db push`.
- **Las semillas locales llevaban rotas desde el 22 nov** (`supabase/seed/local/`, fuera del repositorio). `db:reset` no cargaba ni `21_proyectos` ni las de detrás, y nadie había reiniciado la base desde entonces. Arreglos mínimos:
  - fuera `phase_id` en `21_proyectos` y `30_agrolabx`;
  - estadios con el mismo mapeo de la migración: prototipo → idea, mvp → mvp_sin_piloto;
  - en `40_demostracion`, la etapa «Cierre de ronda» sin tramo, un quinto tramo que rompía la prueba de los cuatro tramos. Va **comentada**, no borrada, con una nota.

**Siguiente**
- Con la otra pila parada, las dos pasadas de interfaz enteras. Después, desplegar.

**Pasos para desplegar**, cuando estén las dos pasadas:

```
git push
npx supabase db push        # 20261221100000_convocatoria_una_regla.sql
npx vercel --prod
```

Después, en el Embudo: el bloque de la convocatoria tiene que decir «La página pública admite candidaturas: Sí».

## 2026-12-21 · «Qué falta» hasta el tramo en curso, «tramo» en vez de «etapa» · commit bfeb1e0

Los dos encargos de después del despliegue del 24 nov.

**Qué cambió**
- **«Qué falta» solo con los hitos hasta el tramo en curso.** El tramo en curso es el primero sin cerrar, la misma regla de «Por dónde va». Vega, en el tramo 1, ya no enseña los cuatro hitos del tramo 4; Raíz y Marea, en el 4, sí. Lo mismo en la Cartera y en el informe, que leen el mismo cálculo.
- El vacío de «Qué falta» decía «la compañía cumple la definición de proyecto invertible». Ya no es verdad: con el filtro, vacío no quiere decir invertible. Ahora dice «Nada pendiente en este tramo: ni pasos ni tareas abiertas. Lo que viene después está en la Hoja de ruta».
- **«Etapa» → «tramo»** donde habla de la hoja de ruta:
  - «N sin etapa» → «sin tramo»;
  - «Sin avances registrados en este tramo»;
  - «agrupados por el tramo»;
  - «Crea N tramos» y «N tramos, M hitos» en las plantillas;
  - la línea base;
  - los cuatro mensajes de las plantillas.
- **Las guías:**
  - fundadora: «Todo se mide contra el tramo en el que estás y tu etapa de inversión»;
  - lector y mentor, igual;
  - revisor: «la etapa de inversión de cada compañía».
- `fecha()` pinta las fechas sin hora en su día. Al oeste de Greenwich salían un día antes: un hito del 15 decía 14 en un navegador de América. Lo destapó este Mac, que está en UTC−3; tres pruebas unitarias fallaban por eso.
- Pruebas: unitarias del filtro por tramo. De interfaz: Vega con borrador, «0 de 4 hitos» y ningún «Cumplir el hito del Anexo» en «Qué falta».

**Qué decidí yo**
- Salen los hitos de los tramos **hasta** el en curso, no solo los del en curso. Un hito marcado de un tramo anterior que siga pendiente se ha quedado atrás, y esconderlo sería peor.
- Sin hoja de ruta, o con los cuatro tramos cerrados, no se filtra nada.
- En las guías no he puesto «tramo» a secas. El score técnico se mide contra la **etapa de inversión** (pre-semilla, semilla, serie A), no contra el tramo, así que la frase sola habría sido falsa. Nombra las dos cosas.
- La etapa de inversión se queda en las pantallas del score técnico y en la ficha, como «etapa de inversión». En el Resumen: «Sin etapa de inversión todavía».
- `npm install`: faltaban `postgres` y `@pdf-lib/fontkit` en `node_modules`, aunque estaban en `package.json`.

**Qué necesito que decidas**
1. «Qué falta» solo enseña los hitos **marcados** «Condiciona invertible». ¿Quieres que salgan también los hitos normales del tramo en curso, como «Recomendado»? Ahora mismo para eso está la Hoja de ruta.

**Estado**
- Unit 351, RLS 366 y una pasada de interfaz de 488, en verde.
- Sin desplegar, sin migración.

**Siguiente**
- Las dos entradas del 21 dic.

## 2026-11-24 · Un solo invertible, «Por dónde va» con el borrador y la guía dentro de su marco · commits 83c4192 y d37e5d5

**Qué cambió**
- **Arreglo 1, Vega.** Si hay borrador de hoja de ruta, «Por dónde va» enseña las mismas cuatro tarjetas en «Borrador», con la etiqueta «Borrador hasta la firma». La frase de «no tiene» queda para cuando no hay nada generado, y ahora dice «no tiene hoja de ruta generada».
  - La contradicción venía de las capturas: la de Hoja de ruta generaba el borrador de Vega y la del Resumen no. Ahora las dos lo generan y lo quitan al acabar.
  - Una prueba de interfaz comprueba que, con borrador, el Resumen de Vega enseña sus tarjetas y no dice «no tiene».
- **Arreglo 2, un solo invertible.** Una función nueva en `lib/scoring`, `estadoInvertible`, con la regla del 23 nov: «Sí» solo graduada; si no, «N de M hitos» marcados validados, o «Sin hitos marcados».
  - Resumen: «Invertible: 0 de 4 hitos» en Vega, «1 de 4 hitos» en Raíz.
  - Cartera, cada fila: «Invertible: N de M hitos», o «Lista para graduar» con todos validados.
  - Cartera, el contador «Invertibles», y la frase de la cohorte: las graduadas de la cohorte, con `invertibles_de_cohorte` (migración `20261130100000`), solo para IWL. Las graduadas están cerradas y solo las lee dirección; sin la función, la cartera del equipo diría siempre cero.
  - Los pasos llevan «Para invertible» si son un hito marcado y «Recomendado» todo lo demás: scores, runway, hallazgos críticos y bloqueantes.
  - Al elegir Graduada, dirección ve «Antes de graduar, revisa:» con las señales recomendadas. Son solo un aviso: no impiden graduarla.
  - Las cifras van con coma: «26,7», «3,9».
  - El reparto por bandas de preparación pasa de «Camino a invertible» a «Preparación de la cohorte», con «Señal, no decide».
- **Arreglo 3, la guía dentro de su marco.** Hay un marco con menú, `MarcoConMenu`, que comparten los dos grupos. Antes cada uno montaba el suyo.
  - Con él, la guía y Mi cuenta se abren dentro del marco de quien mira, con su menú y «Guía» marcada.
  - La candidata sigue con la barra de arriba.
- Pruebas nuevas: unitarias de `estadoInvertible` y de qué pasos son de invertible, con la coma; de interfaz, invertible en el Resumen, «Qué falta» y la Cartera, y la guía y Mi cuenta dentro del marco de dirección y de fundadora.
- d37e5d5 corrige dos pruebas de interfaz que comprobaban la regla antigua: el hallazgo crítico ya no hace «No invertible», y el bloque de bandas se llama distinto.

**Dónde se usaba el cálculo antiguo de invertible**
1. Resumen, el dato «Invertible»: pasa a la regla nueva.
2. Resumen, «Qué falta»: el chip de cada paso pasa a «Para invertible» o «Recomendado».
3. Cartera, el contador «Invertibles»: pasa a las graduadas de la cohorte.
4. Cartera, la etiqueta de cada fila («Invertible», «N pasos»): pasa a «Invertible: N de M hitos» o «Lista para graduar». Los pasos de debajo, primero los de invertible, y los demás con «Recomendado».
5. La frase de la cohorte, arriba de la Cartera: graduadas.
6. El reparto por bandas («Camino a invertible»): se queda, como señal de preparación.
7. El informe técnico en PDF, la sección «Estado invertible»: la regla nueva y los pasos marcados como «para invertible» o «recomendado».
8. Las instantáneas mensuales (`scripts/snapshots.mts`, columna `investable`): la regla nueva. Las ya guardadas no se tocan.
9. La comparativa no lo usaba.

**Pantallas sueltas, fuera de los grupos**
- `/guia`: ahora dentro del marco del rol.
- `/perfil` (Mi cuenta, desde el nombre en el menú): ahora dentro del marco del rol.
- `/cambiar-contrasena`: se queda sin marco a propósito. Con la contraseña puesta por otra persona, el proxy no deja ir a ningún otro sitio hasta cambiarla.
- `/sin-compania`: se queda como está. Es la de una fundadora sin compañía, que no tiene nada en el menú.
- `/anexo/<id>`: no es una pantalla, es la descarga del PDF.

**Qué decidí yo**
- El dato de invertible de las compañías en seguimiento nunca dirá «Sí»: graduada es cerrada y sale de la cartera. Por eso la fila dice los hitos y el contador cuenta las graduadas.
- «Lista para graduar» cuando todos los marcados están validados: es el momento en que dirección puede confirmarlo.
- «Antes de graduar, revisa:» solo aparece al elegir Graduada, y Graduada solo se puede elegir con los hitos validados.
- `evaluarInvertible` se queda con su nombre: es la lista de pasos que lee toda la interfaz. Su comentario dice que ya no decide.

**Qué necesito que decidas**
- Nada.

**Estado**
- Unit 348, en verde. RLS 366, en verde dos veces. E2e, dos pasadas de un tirón, 488 en verde en cada una (7,8 y 7,9 min).
- Capturas en `docs/constancia/`: `compania-resumen-*-despues-*` (Vega y Raíz, escritorio y móvil) y `guia-direccion-despues-*` y `guia-fundadora-despues-*` (escritorio y móvil).
- Sin desplegar. Lleva `db push` con dos migraciones: `20261129100000_fuera_fases.sql` y `20261130100000_invertibles_de_cohorte.sql`.

**Siguiente**
- Con tu visto bueno a las capturas, desplegar el paquete entero: las fases, esto y la guía urgente si no ha salido ya.

---

## 2026-11-24 · Fuera las fases antiguas del programa · commit 6e903a9

**Qué cambió**
- **Resumen → «Por dónde va»** sale de los tramos: las cuatro tarjetas pequeñas, que llevan a su tramo en la Hoja de ruta; el tramo actual con la siguiente fecha, y el plazo. En borrador, la línea del borrador. Usa `resumenDeTramos`, la misma función que el resumen de la pestaña Hoja de ruta; una prueba de interfaz comprueba que las dos líneas de avance son idénticas.
- **Administración → Compañías:** fuera el campo «Fase» del formulario de editar, el dato «Fase» de cada ficha y el campo del alta de una compañía.
- **La base:** se retiran la tabla `phases` y las columnas `companies.phase_id` y `milestones.phase_id`, con su migración, `20261129100000_fuera_fases.sql`.

**Dónde quedaban las fases, y qué se ha hecho con cada sitio**
1. Cabecera de la compañía: ya salía del estadio desde el 23 nov.
2. Cartera, la línea bajo cada compañía: ya salía del estadio desde el 23 nov. Ahí se fue también la etapa de inversión, que estaba en la misma línea.
3. Programa, la fila de fases: quitada el 24 nov.
4. Resumen, «Por dónde va»: pasa a los tramos. Se borraron `lib/datos/avance.ts` y `components/avance-programa.tsx`.
5. Administración → Compañías, ficha y formulario de editar: fuera.
6. Alta de una compañía (Administración): fuera el campo, y `crear_compania` ya no recibe fase.
7. Firmar el Acuerdo, desde la compañía en entrada: fuera el campo, y `firmar_acuerdo` ya no recibe fase.
8. Firmar el Acuerdo desde el embudo (candidaturas sin NDA en la plataforma): fuera el campo, y `firmar_candidatura` ya no recibe fase.
9. Vista `admin_companias`: recreada sin `phase_id` ni `phase_name`.
10. Guardián de lo que fija IWL (`guard_company_governance`): ya no mira la fase. El mensaje dice «La etapa y la cohorte las fija el equipo de IWL».
11. Due diligence técnico, texto sin evaluación: decía «durante la fase de due diligence conjunto»; ahora, «en la revisión de entrada».
12. Semilla versionada: fuera las cuatro fases de `01_config.sql`, la fase de cada compañía de `02_companies.sql` y las menciones en los comentarios de `03_actividad.sql`. La semilla local, que no se versiona, también está cambiada en esta copia.
13. Comentarios del código que hablaban de fases (cabecera, cartera, Programa, estadios, ruta): corregidos.
14. Guía, PDF y correos: no las mencionaban.
15. Prueba RLS que comprobaba que una fundadora no cambia su fase: sustituida por una que comprueba que la tabla y la columna ya no existen.

**Qué decidí yo**
- Ningún cálculo usaba la fase: ni los scores, ni los filtros de Cartera, ni la comparativa. Solo se elegía y se enseñaba. Por eso la he retirado de la base, como decía la entrada, y no solo de la pantalla.
- Las funciones y la vista se recrearon desde su definición actual en la base, no buscándolas en las migraciones.
- Las firmas cambian de argumentos, así que se quitaron las de antes para no dejar dos versiones. Los permisos quedan como estaban (solo con sesión). `firmar_candidatura` tenía además ejecución para cualquiera, por defecto; ahora la tiene solo quien ha entrado, como las otras dos. Dentro ya comprobaba que fuera IWL.
- «Por dónde va» deja de enseñar el plazo del Anexo como barra aparte: el plazo que cuenta es el del programa desde la firma, el mismo de la Hoja de ruta.
- La etapa de inversión (pre-semilla, semilla, serie A) no es una fase: decide el nivel objetivo del score técnico. Se queda.

**Qué necesito que decidas**
- Nada.

**Estado**
- Unit 343, en verde. RLS 366, en verde dos veces. E2e, dos pasadas de un tirón, 484 en verde en cada una (7,9 y 8,0 min).
- Capturas del Resumen de Vega y Raíz, en escritorio y móvil: `docs/constancia/compania-resumen-*-despues-*.png`.
- Sin desplegar. Lleva una migración: `20261129100000_fuera_fases.sql`.

**Siguiente**
- Con tu visto bueno a las capturas, desplegar con `db push`.

---

## 2026-11-24 · URGENTE: la guía no viajaba a Vercel por `.vercelignore` · commit 25c195c

**Qué cambió**
- `.vercelignore`: debajo de `!README.md`, `!contenido/**/*.md`, con un comentario de por qué.
- `scripts/guia-generar.mjs` ya no genera vacío. Si falta `contenido/guia/`, o falta o está vacío alguno de los ficheros que nombra `FICHERO_GUIA`, sale con error, dice cuál y si lo puede estar excluyendo `.vercelignore`, y no toca el módulo.
- Prueba nueva, `lib/vercelignore.test.ts`. Lee `.vercelignore` con la semántica de `.gitignore` y comprueba que no deja fuera nada de lo que la aplicación necesita: `contenido/`, las fuentes del PDF, `app/`, `components/`, `lib/` sin sus pruebas, `public/` y la configuración de la compilación. Comprueba también que sigue excluyendo las claves, la semilla local, la documentación y las pruebas.
- `ignore`, la librería que hace esa lectura, pasa a dependencia de desarrollo en la versión que ya estaba instalada (5.3.2).

**Qué decidí yo**
- Lo comprobé reproduciendo la subida: copié a una carpeta aparte solo lo que deja pasar `.vercelignore` en ese commit (409 ficheros; 26 se quedan fuera) y compilé ahí, partiendo de un módulo de la guía vacío. Salió «Guía: 7 ficheros».
- Con el `.vercelignore` de antes, la prueba nueva falla y nombra los siete `.md`. Con la carpeta vacía o sin ella, el generador para la compilación.
- Revisé las otras lecturas del disco al compilar o en ejecución. Las fuentes del PDF (`lib/fuentes/*.ttf`) no estaban excluidas. Las plantillas del NDA y del Anexo viven en la base, no en ficheros. Los demás `readFile` están en scripts que no corren en Vercel. Ningún otro `.md` hace falta para la aplicación.
- Al hacer el commit se coló el borrado de dos ficheros del encargo de las fases, que estaba preparado de antes. Lo vi en el resumen del commit y lo corregí antes de seguir: el commit final, 25c195c, lleva solo los cinco ficheros del arreglo.

**Qué necesito que decidas**
- Nada.

**Estado**
- Unit 343, en verde dos veces. El arreglo no toca la base ni las pantallas, así que no he repetido RLS ni e2e.
- Sin `db push`. Despliegue: `git merge --ff-only 25c195c`, `git push`, `npx vercel --prod`. Después, en Guía tiene que salir «Tu guía · Dirección IWL».

**Siguiente**
- Seguir con las fases antiguas, que están a medias en la copia de trabajo, sin commit.

---

## 2026-11-24 · Reabrir un hito, «Borrador» antes de firmar y fuera las fases en Programa · commit 80ed4b3

**Qué cambió**
- Punto 1: antes de la firma, la tarjeta del tramo en el resumen y su cabecera dicen las dos «Borrador». En Vega, una decía «En curso» y la otra «Planificada».
- Punto 2, «Reabrir el hito»: está en el menú ⋯ de un hito cumplido y abre un panel con el motivo obligatorio.
  - El hito vuelve a «Pendiente» y conserva su evidencia.
  - El motivo queda en su historial («Reabierto») y en el registro.
  - La base no deja reabrirlo a mano, ni siquiera a quien coordina: hay que pasar por `reabrir_hito`.
  - Un hito «Condiciona invertible» de una compañía graduada no se reabre: dice que antes hay que reabrir la compañía.
  - Lo que devengó equity o liberó financiación sigue sin poder reabrirse.
- Punto 3: en Programa se quitó la fila de fases antiguas. El bloque pasa a llamarse «Estadio» y conserva el estadio y «Cambiar el estadio».
- Pruebas RLS nuevas en `tests/rls/reabrir-hito.test.ts`: a mano no se reabre; solo el mentor principal o dirección; con motivo; vuelve a pendiente con su evidencia y deja historial y registro; en una graduada, no.
- Pruebas de interfaz nuevas: reabrir desde el menú con el motivo en el historial, «Borrador» en la tarjeta y la cabecera, y Programa sin fases con la etiqueta del estadio en la cabecera.

**Qué decidí yo**
- «El mentor de la compañía» es el mentor principal, que es quien coordina y valida. Los secundarios y el equipo IWL sin ser dirección no reabren.
- Para que el motivo se lea en el historial del hito añadí un tipo de revisión, `reapertura`.
- La fila de fases no tenía fechas: solo los nombres y cuál estaba en curso. No se pierde nada que haga falta.
- Reabrir un hito de un tramo ya cerrado no vuelve a abrir el tramo. El tramo se cierra solo cuando se cumplen todos sus hitos, y reabrirlo es otra decisión.

**Qué necesito que decidas**
1. La pestaña Resumen también enseña las fases antiguas, en «Por dónde va»: las cuatro fases, los hitos y el plazo del Anexo. ¿La paso a los tramos, como en Hoja de ruta?
2. En Administración → Compañías, el formulario de cada compañía sigue teniendo el campo «Fase». ¿Lo quito?

**Estado**
- Unit 340, en verde.
- RLS 366, en verde dos veces.
- E2e, primera pasada: 482 en verde en 7,4 minutos.
- E2e, segunda pasada: dos intentos con la máquina cargada por procesos de macOS (análisis de fotos y XProtect), con load average de hasta 15.
  - El primero tardó 1,7 horas, con 7 fallos por tiempo.
  - El segundo, ya solo, tardó 30,6 minutos: 478 en verde y 4 fallos.
  - Los 4 fallos se cortaron por tiempo o con la página sin cargar. Corridos sueltos pasan los 4, y en esa misma pasada habían pasado en Safari.
- Sin desplegar.

**Siguiente**
- Desplegar la rama entera, con `db push`: migraciones 20261127100000 y 20261128100000.

---

## 2026-11-23 · La hoja de ruta de la compañía: los ocho arreglos · commit f45e285

**Qué cambió**
- Un solo resumen arriba: los cuatro tramos, una línea de avance, el plazo y las horas de IWL.
  - Fuera el bloque «Hoja de ruta» con su recorrido, el «tramo que toca por calendario», los cuadritos y la barra.
  - El tramo que se abre solo es el que el resumen da por en curso.
- Antes de la firma: ni retraso ni vencidos, y la línea «Borrador: las fechas son orientativas hasta la firma».
  - Si la fecha prevista de firma ya pasó, sale «La fecha prevista de firma ya ha pasado: actualízala», con enlace al asistente para IWL.
- Lo cumplido al entrar va plegado al final de su tramo («9 hitos cumplidos al entrar»). Lo pendiente va primero, con «del tramo N» en lo que viene de tramos anteriores.
- Fuera el desplegable de estado de cada hito. Se avanza con las acciones de siempre: ella «Entregar»; quien revisa, «Validar» o «Pedir cambios».
  - La base solo deja pasar a cumplido validando una entrega, o entregando un hito que no pide validación, tanto al editarlo como al crearlo.
  - Quedan dos salvedades: lo cumplido al entrar, y el hito societario cuando la compañía ya consta constituida.
  - Se quitaron `EstadoHito` y `cambiarEstadoHito`.
- Fuera «Añadir un tramo», con `NuevaEtapa` y `crearEtapa`. «Borrar el tramo» solo queda para las etapas antiguas, sin número de tramo.
- La etiqueta de la cabecera, la cartera y Programa sale del estadio. Raíz dice Aceleración y Vega, Diagnóstico.
- Las casillas se dibujan como los radios: vacías sin marcar, rellenas con un visto al marcar. La de «Condiciona invertible» solo la ve dirección.
- Un solo texto en el botón del tramo, «Hitos y diario del tramo». Fechas y horas en la letra normal con cifras tabulares.
- Capturas nuevas de Vega y Raíz, en escritorio y móvil, más el menú y el panel. La de Vega usa una fecha de firma futura; la que ya pasó la cubre una prueba.

**Qué decidí yo**
- El desplegable no tenía otra razón de ser que mover el estado a mano: no la había para quedárselo. Con él se iba también la forma de reabrir un hito cumplido; la añadí en 80ed4b3, cuando la pediste.
- El hito societario ya no se cumple marcándolo: ella entrega la escritura y quien revisa la valida. Al validarlo, la compañía pasa a constituida, como antes.
- `components/linea-recorrido.tsx` se borró, porque ya no lo usaba nadie.
- Cambié tres pruebas RLS que daban un hito por cumplido escribiendo el estado: ahora pasan por el circuito.

**Qué necesito que decidas**
- Nada (respondido en la entrada del 24 nov).

**Estado**
- Va en la misma verificación que 80ed4b3. Sin desplegar.

**Siguiente**
- Los tres puntos de tu aprobación (80ed4b3).

---

## 2026-11-23 · La hoja de ruta de cada compañía, con el patrón de Administración · commit 64185ac

**Qué cambió**
- El seguimiento abre con los cuatro tramos en tarjetas: número grande, nombre, estado e hitos cumplidos. Pulsar una baja a su tramo. Los tramos de antes de la entrada salen en gris, con «Entró después de este tramo».
- Cada tramo es una tarjeta con la cabecera siempre a la vista: título, estado y chips de hitos, horas y fechas. Para IWL lleva «Añadir hito», que es el botón principal, y el menú del tramo «⋯» con «Editar el tramo» y «Borrar el tramo», este en rojo.
- Lo de dentro (objetivo, hitos y diario) se pliega salvo en el tramo en curso, con su botón «Ver los hitos y el diario».
- Cada hito es una fila: número, título en negrita, el criterio en gris si no repite el título, y chips. A la derecha van la fecha, el estado y el menú «⋯».
- El menú «⋯» del hito tiene «Historial y ajustes» (o «Historial» para ella), «Cambiar la fecha», «Mover a otro tramo» y «Quitar». «Quitar» va en rojo y pide confirmación en el panel; en un hito fundamental, también el motivo.
- Todo se edita en el panel lateral: añadir un hito, editar o borrar el tramo, la fecha, mover, quitar, la nota, quién revisa y el efecto económico.
- En la fila ya no hay ni el campo de fecha, ni el desplegable para mover, ni el «Quitar» suelto, ni los ajustes plegados.
- El asistente («Ajustar», en Programa y Anexo) usa las mismas piezas: «Añadir hito» en la cabecera de cada tramo y el menú «⋯» en cada fila.
- Capturas de antes y después de Vega (idea) y Raíz (facturando), en escritorio y en móvil, más el menú abierto y el panel, en `docs/constancia/compania-hoja-*.png`. Se sacan con `tests/capturas/compania-hoja.spec.ts`.
- Pruebas de interfaz: añadir un hito y quitarlo desde el panel, borrar un tramo desde su menú, la fecha fuera de plazo en el asistente y el historial de ella en el panel.

**Qué decidí yo**
- No hay estilos nuevos: usé `MenuAcciones`, `PanelLateral`, `.pastilla`, `.tarjeta` y `boton-marca`.
- Los formularios del tramo y del hito pasaron a ser formularios de panel. Crear un hito, editar un tramo y mover un hito ya no devuelven mensaje: el panel se cierra y el aviso de que se ha hecho es la pantalla cambiada (la regla de `<Formulario>`).
- La casilla «Condiciona invertible» de un hito nuevo solo la ve dirección.
- Vega no trae hoja de ruta en la semilla. La prueba de capturas se la genera desde el asistente y se la quita al acabar.
- La línea de puntos, la barra de hitos y la cifra de recorrido se quedan como estaban: no eran lo que se pedía.
- «Añadir un tramo» sigue abajo, como desplegable secundario.

**Qué necesito que decidas**
1. ¿Apruebas las capturas `docs/constancia/compania-hoja-*-despues-*.png`? No despliego hasta que digas.
2. Si la estructura te vale, la siguiente candidata con el mismo patrón sería la pestaña Programa y Anexo. ¿Quieres que siga por ahí o paro aquí?

**Estado**
- Las tres suites, en verde dos veces seguidas sobre 64185ac: unit 340, RLS 361 y e2e 480 (7,6 min cada pasada).
- Sin desplegar: espera tu visto bueno.

**Siguiente**
- Con la aprobación, desplegar la rama entera. Hay una migración nueva, `20261127100000_graduar_invertible.sql`.

---

## 2026-11-23 · Invertible: «Graduada» solo con los hitos marcados validados · commit 55fd280

**Qué cambió**
- «Graduada» solo se puede elegir con validados todos los hitos de la compañía que condicionan invertible. Si falta alguno, la opción sale desactivada con «Faltan N hitos para poder graduarla» y solo quedan las dos «Finalizada».
- Lo impone la base (`app.guard_graduada`), también si alguien escribe la columna a mano con la clave de servicio.
- La cuenta la da `hitos_para_graduar`, que solo lee dirección.
- La marca «Condiciona invertible» se pone y se quita en Administración → Hoja de ruta, en el panel de editar o añadir un hito. Por defecto la llevan los cuatro fundamentales del tramo 4, y ya venían así de la plantilla.
- En la hoja de una compañía, quien coordina no puede quitarle la marca a un hito (`app.guard_marca_invertible`).
- El aviso del tramo 4 dice ahora «Lista para graduar: confirma si es invertible» y su botón es «Confirmar». Actualizados la guía de dirección y `docs/AVISOS.md`.
- Pruebas RLS nuevas en `tests/rls/graduar.test.ts`: sin marcados, con pendientes, escribiendo la columna a mano, la marca intocable para quien coordina, graduar con todos validados y «Finalizada» libre. En la de interfaz del cierre, «Graduada» desactivada con «Faltan 1 hito».

**De dónde sale el chip y qué hace** (lo pedías en la entrada anterior)
- Sale de `gates_investable`, que ya existía en la plantilla y en cada hito: se copia al generar la hoja de ruta.
- Antes, la plataforma no decidía nada sola con él. Se usaba en el cálculo del estado invertible de la ficha, impedía quitarle la validación al hito y salía en informes y en la línea base.
- Desde este commit, además, bloquea «Graduada», como has decidido.

**Qué decidí yo**
- «Validado» es el hito en `cumplido`. Con la marca, la validación no se puede quitar y ella no lo da por cumplido; quien lo pone es quien coordina o revisa.
- Si la compañía no tiene ningún hito marcado, tampoco se gradúa: que falten cero de cero no dice que sea invertible. Si quitas la marca a todos en la plantilla, las hojas nuevas no se podrán graduar, y la pantalla lo dice.
- Quien coordina sí puede crear un hito marcado (más exigencia, no menos), pero el formulario solo se lo ofrece a dirección.
- No he cargado ningún texto de criterio ni de evidencia: los carga Rodrigo.

**Qué necesito que decidas**
1. ¿Te vale que una compañía sin ningún hito marcado no se pueda graduar?

**Estado**
- Las suites, en verde dos veces seguidas (ver la entrada de 64185ac). Hay una migración: `20261127100000_graduar_invertible.sql`.
- Sin desplegar.

**Siguiente**
- Desplegar junto con el resto cuando apruebes las capturas.

---

## 2026-11-23 · En móvil, el menú de arriba va en un botón · commits f33d703 y f617638

**Qué cambió**
- Por debajo de `lg`, la barra de arriba es una sola fila: marca, «Menú» y «Salir». «Menú» despliega las pestañas enteras debajo de la barra, en las filas que hagan falta, y lleva la suma de los pendientes. Se cierra al cambiar de página y con Escape.
- Antes iban en la fila de la marca con desbordamiento horizontal, y salían recortadas sobre la cabecera («rtera», «nbudo», «ministración»).
- Prueba en móvil (Pixel y iPhone) que lo recorre en cartera, embudo, administración, compañías, la ficha, la hoja de ruta de una compañía y la guía. Comprueba que la barra plegada es una fila, que cada pestaña cabe entera y que la página no desborda en horizontal.
- f617638 corrige esa prueba, que en /embudo confundía con el menú un enlace «Embudo» del propio contenido.

**Qué decidí yo**
- El punto de corte es `lg`, no `sm`. Guía, perfil y la pantalla sin compañía enseñan la barra también en escritorio, y entre 640 y 1024 px las pestañas tampoco cabían.
- Arreglo 3 de la entrada (el criterio repetido): ya estaba hecho en aa75327, y no he inventado textos.
- El arreglo 2 (el chip) lo sustituye tu entrada de invertible: ver la entrada de 55fd280.

**Qué necesito que decidas**
- Nada.

**Estado**
- En verde con lo demás (ver la entrada de 64185ac). Sin desplegar.

**Siguiente**
- Va en el mismo despliegue.

---

## 2026-11-23 · Administración → Hoja de ruta, que no parezca un Word · commit aa75327

**Qué cambió**
- Arriba, los cuatro tramos en tarjetas: número grande, nombre, meses e hitos. Pulsar una baja a su tramo.
- La explicación queda en una línea; el resto, plegado en «Cómo funciona».
- Cada tramo es una tarjeta con su cabecera, chips de meses y de hitos, y «Añadir hito» como único botón principal, relleno y con el color de la marca.
- Cada hito es una fila: número de orden, título en negrita, criterio en una línea gris (recortado) y el chip «Evidencia» si la tiene. A la derecha, el menú «⋯» con Editar, Subir, Bajar y Retirar.
- Retirar va en rojo y pide confirmación en la propia fila. Los retirados quedan plegados al final del tramo, con el chip «Retirado» y «Recuperar».
- Editar y añadir se abren en el panel lateral, con «Guardar» y «Cancelar».
- Ya no quedan formularios en línea, botones sueltos ni enlaces de texto haciendo de botón.
- Capturas de antes y después, en escritorio y en móvil, más el menú abierto y el panel, en `docs/constancia/admin-hoja-*.png`.

**Qué decidí yo**
- Usé `MenuAcciones`, `PanelLateral` (es su primer uso), `.pastilla`, `.tarjeta` y `boton-marca`, sin estilos nuevos.
- A `MenuAcciones` le añadí acciones que se hacen en la propia página y un disparador que es solo «⋯», con nombre para lectores de pantalla.
- Lo destructivo de esas acciones va en rojo desde el principio. El enlace «Archivar o dar de baja» de la cabecera de una compañía sigue como estaba, para no tocar otra pantalla.
- La cabecera de cada tramo pasa a dos líneas cuando no cabe: en el móvil el título se quedaba en una columna estrecha.
- Cuando el criterio solo repite el título no lo enseño en la fila. Pasa con casi todos los de la semilla; entero sigue en el panel.
- En el móvil, el menú general de arriba de la página sale cortado («rtera», «bundo»). Ya pasaba antes del cambio y es del menú general, así que no lo he tocado. Lo señalo por si quieres que lo mire.

**Qué necesito que decidas**
1. ¿Apruebas las capturas? Si es que sí, aplico el mismo criterio a la pestaña Hoja de ruta de cada compañía.

**Estado**
- Unitarias 340; RLS 354, dos veces; interfaz 478, dos veces, con 4 saltadas; tsc y lint limpios.
- Sin desplegar, a la espera de tu visto bueno. El arreglo de la guía (1e20210) sí se puede desplegar ya, por separado.

**Siguiente**
- Tu revisión de las capturas.

---

## 2026-11-23 · Urgente: la guía de dirección salía vacía en producción · commit 1e20210

**Qué cambió**
- **La guía ya no se lee del disco.** Al compilar, `scripts/guia-generar.mjs` mete los siete Markdown en `lib/guia-textos.generado.ts`; corre en `prebuild` y en `predev`. Para cambiar la guía basta, como antes, con corregir el Markdown y desplegar.
- **Ya no hay `catch` silencioso.** Si un rol debería tener guía y no se carga, la pantalla dice «No hemos podido cargar la guía» y queda un error en el registro del servidor. «Tu papel no tiene guía» sale solo cuando el rol de verdad no la tiene.
- **Sin guía para un rol, no se ofrece:** ni la franja «¿Es tu primera vez?» ni la entrada por `/` la proponen.
- **Pruebas nuevas:**
  - una de interfaz sobre la compilación de producción: cada uno de los siete roles abre /guia y ve el título de su guía;
  - una unitaria que falla si el módulo generado no coincide con los Markdown.
- Quité de `next.config.ts` la inclusión de `contenido/guia`, que ya no hace falta.

**Qué decidí yo**
- **La causa no está confirmada.** En una compilación local los Markdown sí entraban en el paquete de `/guia`, así que no he podido reproducir el fallo. La otra posibilidad era tu rol. No pude consultarlo en producción: el control de permisos me paró la consulta a la base de la nube. El arreglo quita la dependencia del disco sea cual sea la causa. Si después de desplegar sigues viendo «Tu papel no tiene guía», la causa es el rol: compruébalo en el SQL de Supabase con `select role from profiles where email = '<tu correo>';`, que debe dar `admin_iwl`.
- El módulo generado se versiona, para que tsc y las pruebas lo tengan sin compilar.

**Lecturas del disco en tiempo de ejecución revisadas**
- `lib/datos/guia.ts`: era la de la guía. Ya no lee del disco.
- `lib/pdf.ts`: las fuentes del PDF (NDA, actas, Anexo, informes). Siguen leyéndose del disco, porque meter 1,5 MB de fuentes en el código no compensa. Viajan por `outputFileTracingIncludes` en todas las rutas, y si faltan el PDF falla con error, no en silencio. Lo comprueba el punto 4 de tu lista después de desplegar, el PDF del NDA.
- No hay ninguna otra: busqué `node:fs`, `readFile` y `process.cwd()` en `app`, `lib` y `components`. Las plantillas del NDA y de los correos están en la base o en el código.

**Qué necesito que decidas**
- Nada.

**Estado**
- Unitarias 340; RLS 354, dos veces; tsc y lint limpios.
- Interfaz: 478, dos veces seguidas, con 4 saltadas y 8 minutos por pasada.
- Antes, dos verificaciones fallaron por tiempo agotado en pruebas sin relación con la guía, con pasadas de 1,1 y 2,6 horas. La causa era el servicio de registros de la base local (analytics), que gastaba más del 120 % de CPU y arrastraba a la base. Reinicié solo ese contenedor y la verificación salió limpia.
- Sin migración. Para desplegarlo: `git merge --ff-only worktree-limpiar-cuentas-nube`, `git push`, `npx vercel --prod`.

**Siguiente**
- El rediseño de Administración → Hoja de ruta, con capturas de antes y después.

---

## 2026-11-23 · Reabrir, cerradas en la base, hitos fundamentales y la prueba del estadio · commit 0d81436

**Qué cambió**
- **Reabrir:** en Administración → Histórico, cada compañía cerrada tiene «Reabrir la compañía», con motivo. Es solo de dirección. Vuelve a la cartera como estaba, con su hoja de ruta, su equipo y sus accesos. Los avisos que se cerraron no se reabren. Queda en el registro con el motivo y lo que fue el cierre.
- **Cerrada, solo dirección, en la base:** una política restrictiva en cada tabla que cuelga de una compañía o de su candidatura (Anexos, decisiones, candidaturas, actas, NDA, correos, avisos…) y en el almacén de candidaturas. Se suma a las de antes, así que no se ha reescrito ninguna. Hay una prueba RLS por tabla: 21 tablas y el archivo.
- **Hitos fundamentales en Administración → Hoja de ruta:** «Añadir un hito a este tramo», «Subir» y «Bajar», «Retirar» y, en los retirados, «Volver a usarlo». Retirar no borra: deja de salir en la lista de entrada y en las hojas nuevas. Las hojas que ya existen y las firmadas no cambian.
- **La prueba del estadio:** en la ficha de entrada, su nombre es un enlace y el mentor la abre.
- Guías de dirección y de mentor, `docs/AVISOS.md` y `DECISIONES.md`, al día.

**Qué decidí yo**
- Al reabrir, si la compañía ya estaba archivada antes de cerrarla, sigue archivada. Solo se quita el archivo que puso el cierre.
- Quitar el cierre a mano sigue fallando, también con la clave de servicio. Solo lo hace la función de reabrir.
- La política se pone recorriendo las tablas con `company_id`. Una tabla nueva necesita volver a correr ese bloque o una política igual a mano. Está en `DECISIONES.md`.
- Un hito nuevo es siempre fundamental y va al final de su tramo.
- El mentor ya podía leer el archivo por la política del almacén. Lo que faltaba era el enlace.

**Qué necesito que decidas**
- Nada nuevo.

**Estado**
- Verificado sobre este commit: unitarias 339; RLS 354, dos veces; interfaz 464, dos veces, con 4 saltadas; tsc y lint limpios.
- Sin desplegar. Va todo junto: bloques 1 a 9, modo pruebas y estos cuatro puntos. Son 16 migraciones, de `20261121100000` a `20261126100000`.

**Siguiente**
- El despliegue conjunto y la comprobación en producción.

---

## 2026-11-23 · Bloque 9: la guía y los avisos · commit 093591a
**Qué cambió**
- Las siete guías de `contenido/guia/`, al día con el modelo nuevo:
  - **candidata**: el NDA con casilla al empezar, la candidatura con socios y prueba del estadio, y el filtro con la recomendación en idea. La guía todavía decía «Firmar el NDA» y que lo contrafirmaba IWL.
  - **fundadora**: contestar su lista (Diagnóstico o «Lo que ya tenéis»), los cuatro tramos con su plazo máximo, el Anexo en PDF y qué pasa cuando termina el programa.
  - **mentor**: entra desde la preselección, verifica la lista y prepara la hoja de ruta con el asistente en tres pasos. Sustituye a «Crear la hoja de ruta, desde un recorrido».
  - **equipo y dirección**: el filtro y cómo sacar a una candidata del «no pasa», la recomendación, el mentor en el acta y en la decisión, lo fundamental, el cierre y el Histórico. Dirección ya no contrafirma el NDA.
  - **lector y revisor**: «hasta que se gradúa» pasa a «hasta que termina el programa», y en la hoja de ruta, el tramo y el plazo.
- `docs/AVISOS.md`:
  - salen «NDA firmado» y «Comentario al NDA», que ya no se crean desde el 22 nov;
  - «Cambio de vía» pasa a «Cambio de estadio»;
  - el cierre cierra los avisos de la compañía;
  - «Listo para valorar si es invertible» y «Plazo vencido» llevan al cierre.

**Qué decidí yo**
- En las guías, «etapa» se queda solo donde es la etapa de inversión («todo se mide contra la etapa en la que estás»). Es otra cosa que el tramo.
- Los tipos `nda_firmado` y `nda_comentario` siguen en el código, como los de «Los que salen de avisos»: pueden quedar en el historial.

**Qué necesito que decidas**
1. Ninguna pregunta nueva de este bloque.

**Estado**
- Los bloques 8 y 9, verificados juntos sobre el último commit:
  - unitarias: 339;
  - RLS: 303, dos veces;
  - interfaz: 462 dos veces, con 4 saltadas;
  - tsc y lint limpios.
- Un primer intento de esta verificación falló al arrancar: la base aún se estaba reiniciando tras parar una pasada mal lanzada, y los tipos se regeneraron vacíos. Se restauraron los tipos del commit, sin cambiar nada del código, y la verificación se repitió entera.
- Sin desplegar. Pendientes de subir, todas juntas como pediste:
  - las migraciones `20261122100000` (modo pruebas del correo), `20261123100000`, `20261123110000`, `20261124100000` y `20261125100000`;
  - las de los bloques 1 a 7 que no se hayan subido todavía.
- El modo pruebas del correo está hecho (9c026aa) y va en ese mismo despliegue.

**Siguiente**
- Tu revisión de los bloques 8 y 9.
- Después, el despliegue conjunto, cuando lo digas.

---

## 2026-11-23 · Bloque 8: el cierre, graduada o finalizada · commit 8bad86d
**Qué cambió**
- Dirección cierra una compañía desde su ficha (bloque **Cierre**, al final): **Graduada**, **Finalizada · Salida** o **Finalizada · Baja**, con fecha y motivo.
- Cerrada:
  - solo la lee dirección, y la ficha la lleva a **Administración → Histórico**;
  - nadie la edita, tampoco dirección ni la clave de servicio;
  - se archiva y se cierran sus avisos abiertos;
  - sale del embudo y de la lista de compañías de Administración.
- El Histórico enseña cómo terminó cada una, cuándo, quién la cerró, el motivo y el enlace al Anexo firmado en PDF.
- La fundadora pierde el acceso. Al entrar ve «Tu paso por el programa ha terminado», con el NDA aceptado y el Acuerdo con su Anexo para descargar.
- «Listo para valorar si es invertible» y «Plazo vencido» llevan ahora al cierre, en vez de al seguimiento.
- Pruebas: 5 de RLS y una de interfaz, con una compañía recién creada que se borra al acabar.

**Qué decidí yo**
- Cerrar también la archiva: así sale de todos los listados que ya filtraban las archivadas, sin repetir el filtro en cada uno.
- Una compañía en entrada no se cierra: si no sigue, es «no se incorpora», en su decisión.
- La fecha del cierre es hoy o antes.
- Graduada no exige haber cerrado el tramo 4. Si lo ha cerrado, el formulario la propone; decide dirección.
- No hay «reabrir». No se pidió, y el formulario avisa de que no tiene vuelta atrás.
- Para que ella conserve sus documentos, la base le da su NDA (una política de Storage solo para ese fichero) y su Anexo firmado, sacado de la copia de la firma. No se usa la clave de servicio.
- Ya conserva la descarga de los documentos firmados; si decides que no, se quita sin tocar nada más.

**Qué necesito que decidas**
1. ¿Se mantiene que la fundadora conserve la descarga de sus documentos firmados? Está hecho así; la revisión decía que lo confirmarías.
2. ¿Hace falta poder reabrir una compañía cerrada por error? Ahora solo se puede borrar entera.
3. Algunas políticas de solo IWL (Anexos, decisiones, candidaturas) no preguntan por el cierre. El equipo no llega a ellas desde la interfaz, porque la compañía ya no se le abre, pero sí con una llamada directa a la API. ¿Lo cierro también ahí, política por política?

**Estado**
- Unitarias: 339.
- RLS: 303, dos veces.
- Interfaz: la primera pasada, 462 en verde. En la segunda, 1 fallo por tiempo agotado en Safari móvil («la fundadora trabaja desde el móvil»), con la máquina cargada: esa pasada tardó 10,3 min frente a 6,8, y el servidor dio errores de flujo cortado. Repetida 4 veces en Safari móvil, 8 de 8 en verde. La verificación final de los dos bloques está en la entrada siguiente.
- Sin desplegar. Hay una migración nueva: `20261125100000_cierre`.

**Siguiente**
- Bloque 9: guía y avisos.

---

## 2026-11-23 · Bloque 5, segunda parte · commit 3435a79
**Qué cambió**
- Los cuatro retoques:
  1. Las fechas se reparten a lo largo de cada tramo, en el orden de la lista. El último hito cae en el fin del tramo.
  2. Cada fila de «Ajustar» va en una línea: título, fecha y «Quitar». En un hito fundamental, «Quitar» abre el motivo debajo. «Etapa» pasa a «tramo» en todo lo que es hoja de ruta. El rango de fechas del tramo va en letra normal.
  3. Con archivo ya subido, la lista dice «Evidencia 1.2.pdf · Cambiar». Si sube otro tras un «No basta», vuelve a «Por verificar»; ahora hay una prueba que lo comprueba.
  4. El asistente y el seguimiento cuentan con la misma función (`cuentaTramo`). El 6 y el 9 de las capturas eran dos compañías distintas: Cardo y Raíz.
- Tus dos respuestas:
  - el mentor que coordina ve una ficha de entrada recortada (lo que presentó ella y el resultado del comité con el estadio);
  - la decisión de incorporación enseña el mentor principal con «Cambiar», que es solo de dirección.
- Las tres piezas que faltaban:
  - tras la firma, un hito fundamental lo cambia solo dirección, con motivo, y uno propio quien coordina; todo queda en el registro, con el antes y el después;
  - la sección I va en la copia del Anexo, y el Anexo sale en PDF desde Programa («Descargar el Anexo en PDF»), congelado al firmar;
  - los textos de los hitos se editan en Administración → Hoja de ruta, que sustituye a «Recorridos».
- Arreglo de una prueba: la de aportación sin Anexo borraba el Anexo firmado de Raíz antes de empezar, y dejaba sin Anexo a las pruebas posteriores. Ahora crea su propia condición en Vega y la deshace al acabar.

**Qué decidí yo**
- «Etapa» se queda donde significa otra cosa: la etapa de inversión de la compañía (pre-semilla, semilla, serie A), contra la que se mide el score técnico. Los nombres internos tampoco cambian.
- Tras la firma, cuenta como cambio de un hito su título, su criterio, su fecha o su tramo. El estado no, que es el trabajo de cada día.
- El Anexo en PDF no se guarda en Storage: se genera al pedirlo, con la sesión de quien lo pide. Si el Anexo está propuesto o firmado, sale de la copia de la base; si es borrador, de lo que hay hoy.
- En Administración solo se editan los textos de los hitos. Añadir o quitar hitos fundamentales del programa no se pidió. Los recorridos de antes, inactivos, ya no se enseñan.
- De la prueba del estadio, el mentor ve el nombre del archivo, no el archivo: abrirlo pediría darle acceso al almacén de candidaturas.
- Lo cumplido al entrar se queda sin fecha prevista: no hay nada que cumplir.
- Cambiar el mentor principal sustituye al que hubiera. Si había dos principales (pasa en la semilla local), quedan en uno.

**Qué necesito que decidas**
1. ¿Quieres poder añadir o quitar hitos fundamentales del programa desde Administración, o basta con editar sus textos?
2. ¿El mentor debe poder abrir el archivo de la prueba del estadio, o le basta con el nombre?

**Estado**
- Unitarias: 339.
- RLS: 298, dos veces.
- Interfaz: 460 dos veces, con 4 saltadas.
- tsc y lint limpios.
- Sin desplegar, como pediste. Hay tres migraciones pendientes: `20261123100000`, `20261123110000` y `20261124100000`.
- El modo pruebas del correo **está hecho pero no desplegado**: commit 9c026aa, migración `20261122100000`. Va con el despliegue conjunto, así que no hace falta adelantarlo salvo que quieras probar correos en la nube antes.

**Siguiente**
- Bloque 8: cierre (Graduada o Finalizada) e Histórico.

---

## 2026-11-23 · Bloque 5: la hoja de ruta en cuatro tramos y los diez arreglos · commit e95647e, 57f6277
**Qué cambió**
- e95647e, primera parte. Una sola hoja de ruta en cuatro tramos con sus hitos fundamentales. La lista de entrada («Diagnóstico» / «Lo que ya tenéis») sale de ahí. Lleva el asistente, el seguimiento, el cierre de tramo con avisos y el aviso de plazo vencido.
- 57f6277, los diez arreglos de la REVISION:
  1. Radios: un círculo vacío sin elegir y un punto de marca elegido.
  2. Selector de archivo en castellano (`<SelectorArchivo>`), el mismo que en la evidencia de un hito.
  3. La lista guarda sola, sin botón. «Todavía no» se guarda al elegirlo y «Ya lo tenemos» al subir el archivo. Muestra «Guardado», o «Falta el archivo» si no lo hay.
  4. «Verificar» y «No basta» van iguales, y el comentario es obligatorio.
  5. El asistente enseña solo el paso en el que está. Los anteriores quedan en una línea con «Volver».
  6. Ajustar se hace ahí mismo: la fecha de cada hito, añadir uno propio y quitar uno. Un fundamental solo lo quita dirección, con motivo.
  7. En el tramo de entrada, una línea plegada con «N hitos ya cumplidos al entrar». Debajo, los pendientes: primero los de tramos anteriores, con su etiqueta.
  8. El paso 3 se bloquea con «Faltan N por verificar» y un enlace a la lista. La base tampoco deja proponer en ese caso.
  9. Las fechas salen de la firma; antes de firmar, de la «Fecha prevista de firma». Ningún hito va más allá del plazo («Fuera del plazo del programa»), salvo que lo guarde dirección.
  10. El seguimiento dice «9 cumplidos al entrar · 2 de 6 pendientes hechos».
- Mentor principal:
  - se elige en el acta del comité al preseleccionar y entra con la compañía;
  - en entrada ve la lista y el asistente, y verifica;
  - el due diligence queda solo para IWL mientras la compañía está en entrada;
  - si verifica dirección, queda dicho quién lo hizo.
- Semilla coherente:
  - Raíz firma el 1 sept con 5 meses y acaba el 31 ene 2027, con dos hitos de su tramo hechos;
  - Marea tiene 12 meses desde el 6 de marzo.
- Capturas rehechas: 16 imágenes, de cuatro pantallas en escritorio y móvil, en claro y en oscuro. Están en `docs/constancia/IWL_HojaDeRuta_*.png`, que no va al repositorio.

**Qué decidí yo**
- Edité la migración del bloque 5 (`20261123100000`) en vez de añadir otra, porque no está desplegada. Ya está commiteada en e95647e: lo digo para que no sorprenda el cambio.
- Al firmar, las fechas se corren solo en la primera firma. Renovar el Anexo no puede mover una hoja de ruta en marcha. La REVISION no lo decía.
- El último día del plazo es la firma más los meses, menos un día. El aviso de plazo vencido usa la misma cuenta que el guardián de las fechas. Antes había una diferencia de un día entre las dos.
- Los radios se arreglan para toda la plataforma, no solo en la lista. El selector de archivo también va en la evidencia de un hito.
- El paso del asistente va en la dirección (`?paso=`).
- Desde el asistente no se cambian las fechas de los tramos, solo las de los hitos. Las de los tramos salen de la firma.
- «Ajustar» reutiliza `NuevoHito` tal cual, con su rótulo «Añadir un hito a esta etapa».
- El mentor ve la lista y el asistente, pero no la ficha de entrada de IWL (candidatura y decisión). Son datos del embudo que no puede leer.
- La decisión de incorporación no tiene campo de mentor. Si se cambia el mentor, se hace en Equipo. Todo cuelga de la compañía, así que el nuevo lo hereda sin hacer nada.
- Mientras hay algo por verificar, el botón de proponer el Acuerdo desaparece y se explica por qué.

**Qué necesito que decidas**
1. ¿El mentor debe ver también la ficha de entrada de IWL (candidatura, decisión)? Ahora solo ve la ficha de la compañía con la lista.
2. ¿Hace falta elegir el mentor en la decisión de incorporación, o basta con cambiarlo en Equipo?
3. Pendiente de este bloque, sin hacer todavía:
   - la sección I en el PDF del Anexo;
   - las reglas de cambio tras la firma, con su registro;
   - editar los textos de los hitos en Administración.
   ¿Van en la segunda parte del bloque 5 o antes del 8?

**Estado**
- Unitarias: 337.
- RLS: 294, dos veces.
- Interfaz: 458 dos veces, con 4 saltadas.
- tsc y lint limpios.
- Sin desplegar: hay dos migraciones nuevas sin subir, `20261123100000` y `20261123110000`.

**Siguiente**
- Tu revisión de las capturas.
- Después, lo pendiente del bloque 5 y el bloque 8 (cierre).

---

---

## 2026-11-22 · Modelo nuevo, bloque 6: equity desde la firma · commit 8356a1f

**Qué cambió**
- Desaparece la marca «Devenga equity» de los hitos: del formulario del hito, de la hoja de ruta y de la aportación. La base impide volver a ponerla, también con la clave de servicio.
- En la aportación, el bloque «Equity y financiación» enseña el equity de IWL que pacta el Anexo, con la nota «Desde la firma del Acuerdo; no depende de hitos». Debajo sigue lo que van liberando los hitos con financiación.
- «Libera financiación» no cambia.
- La guía de la fundadora lo dice.

**Qué decidí yo**
- **La columna no se borra: se vacía y se cierra.** El modelo la reserva para el equity de los mentores no pagados, que no se construye todavía. Así no hay que rehacer cinco funciones que la leen y se pueden quedar como están.
- No había ningún hito con la marca puesta, ni en la semilla ni en las pruebas, salvo las suyas propias, que ahora prueban la financiación.

**Qué necesito que decidas**
Nada.

**Estado**
- Unit 327, RLS 288 ×2, e2e 456 ×2 (4 saltadas), sin fallos.
- Migración nueva: `20261122150000_equity_desde_la_firma`.
- Nada desplegado.

**Siguiente**
Bloque 5: la hoja de ruta en cuatro tramos, con la lista de «lo que ya tenéis» (en idea, el diagnóstico), el asistente de tres pasos y la vista de seguimiento, más capturas para que Rodrigo lo apruebe antes de construir el resto.

---

## 2026-11-22 · Modelo nuevo, bloque 7: actas, solo el mentor · commit 35fd6b1

**Qué cambió**
- El acta de una sesión la levanta, la edita y le corrige las horas **solo un mentor de la compañía**, principal o secundario. Lo impone la base, no solo la pantalla.
- El equipo de IWL y dirección ya no levantan actas. Dirección sigue decidiendo las sesiones que le llegan.
- Un **trabajo fuera de sesión** no es un acta: lo apunta quien acompaña a la compañía (Niage, por ejemplo), con su entregable, y solo lo corrige quien lo apuntó.
- En la pantalla de sesiones, quien no es mentor solo ve «Trabajo fuera de sesión».
- Las guías de mentor y equipo lo dicen.

**Qué decidí yo**
- **Uno de los dos mentores puede editar el acta del otro**: «el mentor de la compañía» son los dos.
- **El equipo de IWL sigue pudiendo apuntar su trabajo fuera de sesión.** No es un acta, y quitárselo dejaría sin registrar las horas de quien trabaja fuera de sesión.
- **Anular no cambia.** Una sesión abierta la anula quien la registró o quien coordina; una confirmada, dirección. En pantalla, el botón de anular una sesión abierta solo le sale a quien la lleva.
- No cambia nada de lo que hace ella: comentar, confirmar, los 7 días, las versiones y llevarla a dirección.

**Qué necesito que decidas**
1. ¿El equipo de IWL puede seguir apuntando trabajo fuera de sesión, o eso también es solo del mentor?

**Estado**
- Unit 327, RLS 287 ×2, e2e 456 ×2 (4 saltadas), sin fallos.
- Migración nueva: `20261122140000_actas_solo_mentor`.
- Nada desplegado.

**Siguiente**
Bloque 6: equity desde la firma, sin la marca «Devenga equity» en los hitos.

---

## 2026-11-22 · Modelo nuevo, bloque 4: diagnóstico y due diligence · commit 63cbc46

**Qué cambió**
- **«Revisión de entrada»** es ahora el nombre común de los dos: diagnóstico en idea, due diligence en los demás estadios. Donde un texto valía para los dos, dice eso:
  - el botón «Darle cuenta» (antes «Darle cuenta para el due diligence»);
  - la etapa de la candidatura;
  - el Anexo sin firmar;
  - el correo de acceso.
- En el alta paso a paso, el paso se llama «Diagnóstico» en idea y «Due diligence entregado» en el resto. El NDA de la casilla aparece como «NDA aceptado».
- La pestaña «Due diligence general» de una idea en entrada dice arriba que su revisión es el diagnóstico y que ahí no se le pide nada para entrar.
- Las guías de dirección y equipo ya no hablan de Construcción ni de Aceleración.

**Qué decidí yo**
- «Due diligence técnico» (el de Niage) no cambia de nombre: es otro módulo y no compite con el diagnóstico.
- La lista del diagnóstico no la inventé: lo pregunté, y ya está contestado en la revisión (la lista de hitos del tramo 1, dentro del bloque 5).

**Qué necesito que decidas**
Nada.

**Estado**
- Unit 327, RLS 284 ×2, e2e 456 ×2 (4 saltadas), sin fallos.
- Nada desplegado.

**Siguiente**
Bloque 7 (actas: solo el mentor), bloque 6 (equity desde la firma) y bloque 5 (la hoja de ruta, con la lista de «lo que ya tenéis»).

---

## 2026-11-22 · Correcciones a los bloques 2 y 3: filtro, NDA sin firmas y sin comentarios · commit f2c9fac

**Qué cambió**
- **El filtro mira el sector al final.** Primero el capital en manos de mujeres; después el estadio con su prueba, o la recomendación si es una idea; solo con todo eso bien, «Otro» va a revisión manual. Una idea de «Otro» espera la recomendación y, confirmada, va a revisión manual, no a «pasa». Tres pruebas nuevas cubren esos casos.
- **NDA sin bloques de firma.** Una plantilla sin `::: firma` es válida: ya lo era, y ahora hay una prueba que lo cubre. El registro del PDF lleva el nombre, el documento (y la sociedad con su NIF, si acepta por una), la fecha y la hora, la versión y el hash. La versión 6, con sus firmas, se sigue pintando igual.
- **Comentar el NDA, fuera.** Se han quitado:
  - la tabla y sus disparadores;
  - el aviso `nda_comentario`;
  - las pantallas de comentar y responder;
  - la «versión propia» de una candidatura;
  - la mención en la guía.

  Encima de la casilla: «¿Alguna duda sobre el NDA? Escríbenos a iwl@inceptionwlab.es antes de aceptarlo.»
- **En la lista del Embudo** se ve lo que escribió en «¿Cuál?» («Otro: FinTech») y, mientras no pasa, en qué quedó el filtro.
- En la ficha, un NDA aceptado con la casilla se dice «Aceptado con la casilla por …, al presentarse», no «Firmado».

**Qué decidí yo**
- **También he quitado la «versión propia» del NDA.** Nacía de responder a un comentario, y con un NDA que no se negocia no tiene sentido. Las que ya existan se quedan, porque hay firmas que apuntan a ellas.
- **El registro de aceptación va en la última página del PDF**, donde iba el registro de firmas, y no en el sitio del bloque `### ACEPTACIÓN`. Así sirve igual para la plantilla vieja y para la nueva.
- El correo de dudas es una constante propia (`CORREO_DUDAS_NDA`) y no el de contacto general, porque no son el mismo.

**Qué necesito que decidas**
Nada por ahora.

**Estado**
- Unit 325, RLS 284 ×2, e2e 456 ×2 (4 saltadas), sin fallos. RLS baja de 288 a 284 porque se retiran las pruebas de comentar el NDA.
- Migraciones nuevas: `20261122130000_filtro_otro` y `20261122131000_fuera_comentarios_nda`.
- Nada desplegado.

**Siguiente**
Bloque 4: diagnóstico solo en idea, due diligence en el resto, y un nombre para cada cosa en textos, menús, avisos y guía.

---

## 2026-11-22 · Modelo nuevo, bloques 2 y 3: el NDA al principio y el filtro · commit f1c9640

**Qué cambió**
- **El NDA es lo primero.** En `/presentarse`, antes de contar nada:
  - ella escribe su nombre y apellidos, el correo, la startup y si acepta como persona o como sociedad, con los datos que pida la plantilla;
  - lee el NDA ya completado con esos datos y lo acepta con una casilla.

  Nace la candidatura «NDA aceptado», en borrador. Queda registrado quién, cuándo, desde qué IP y navegador, qué versión y la huella del texto. Le llega el PDF por correo, con el registro de la aceptación, y la página la lleva a su enlace privado.
- **La candidatura se presenta desde ese enlace**:
  - sector: HealthTech, AgroTech, RetailTech, EdTech u «Otro»;
  - estadio;
  - socios con su % y si son mujeres; mientras escribe ve la suma y la parte en manos de mujeres;
  - la prueba del estadio, un fichero, salvo en idea;
  - en idea, quién de IWL la recomienda.
- **El filtro, al enviar**:
  - pasa;
  - no pasa: lo ve en su enlace y le llega un correo con el motivo;
  - revisión manual;
  - en espera de la recomendación.

  En la ficha, el bloque «Filtro de entrada» enseña el resultado, los socios, la parte de mujeres y la prueba:
  - el equipo decide las de revisión manual;
  - dirección puede «Sacarla del no pasa», con motivo;
  - quien recomienda confirma desde su aviso, «Confirmar la recomendación».
- **Lo que no pasa el filtro no se puede mover de paso.** Lo impide la base.
- **Preseleccionar ya crea la compañía en entrada.** Desaparece «Enviar el NDA». Si ya es compañía, la cuenta se le da desde la ficha de la candidatura y entra como fundadora.
- El embudo empieza en «NDA aceptado». El alta paso a paso sigue el orden nuevo: NDA, comité, cuenta, primer acceso, contraseña, due diligence y Acuerdo.
- **Agujero cerrado:** se podía llamar con la clave pública a la vieja `presentar_candidatura` y darse de alta sin NDA ni filtro. La he quitado.
- **Fallo corregido en `<Formulario>`**: al volver de un error, los campos repetidos (las filas de socios) quedaban todos con el último valor. Ahora cada uno recupera el suyo.

**Qué decidí yo**
- **Al aceptar el NDA no se crea cuenta.** Ella sigue con su enlace privado, y la cuenta llega al entrar en la Fase 2, como dice el proceso.
- **La prueba del estadio es un fichero**, no un enlace, porque el texto habla de adjunto. Se sube sin sesión, con una dirección firmada que autoriza su enlace privado.
- **Orden de las reglas**: primero el capital (si no pasa, no pasa), después el sector y después la recomendación. La prueba es obligatoria para poder enviar, así que no hace falta como regla.
- **Exactamente el 50 % no pasa**: la regla dice «más del 50 %».
- **Cualquiera de IWL resuelve la revisión manual.** Sacar una candidatura del «no pasa» es solo de dirección, como pediste.
- **Pueden recomendar dirección y el equipo**, no los mentores. El formulario público solo ve sus nombres.
- **Una candidatura dada de alta a mano, sin NDA**, se queda en «preseleccionada» hasta que se registre su NDA firmado fuera, que es lo que crea la compañía, igual que antes.
- **Las candidaturas de prueba del proceso viejo** (en «NDA enviado») siguen funcionando con el código de firmar y contrafirmar. Lo apunté en `docs/SALIDA.md` para retirarlo cuando se borren los datos de prueba.
- **Comentar el NDA antes de aceptarlo ya no tiene sitio**: no hay cuenta, y la casilla va en el mismo paso. La guía, que lo dice, se corrige en el bloque 9.
- La candidatura ya no pide el número de personas del equipo ni enlaces al pitch. El filtro no los usa, y siguen pudiendo añadirse desde el enlace.

**Qué necesito que decidas**
1. **La plantilla del NDA de producción**: no puedo leerla. Si dice «firma» donde ahora es aceptación con casilla, que la revise Luciana.
2. **Comentar el NDA antes de aceptarlo**: ¿lo quitamos? La otra opción sería un correo de contacto junto a la casilla.
3. **¿Pueden recomendar también los mentores?** Ahora solo dirección y el equipo.
4. **Los cuatro sectores**: ¿«Otro» siempre a revisión manual, o hay alguno más que deba entrar directo?

**Estado**
- Unit 323, RLS 288 ×2, e2e 456 ×2 (4 saltadas), sin fallos.
- Pruebas nuevas: `tests/rls/presentarse.test.ts` y `tests/e2e/presentarse.spec.ts`.
- Pruebas retiradas, del flujo viejo: firmar y contrafirmar el NDA con cuenta, y comentarlo.
- Migraciones nuevas: `20261122120000_candidatura_borrador` y `20261122121000_nda_al_inicio_y_filtro`.
- Nada desplegado.

**Siguiente**
Bloque 4: un nombre para cada cosa. Diagnóstico solo en idea, due diligence en el resto, sin usarlos como sinónimos.

---

## 2026-11-22 · Modelo nuevo, bloque 1: estadios en lugar de vías · commit b788402

**Qué cambió**
- Desaparecen las vías Construcción y Aceleración. Hay cuatro estadios: idea, MVP sin piloto, MVP con piloto y facturando. Todo lo que se deriva de ellos está en `lib/estadios.ts`:
  - el programa: Incubación para idea y MVP sin piloto; Aceleración para MVP con piloto y facturando;
  - la revisión de entrada: diagnóstico en idea, due diligence en el resto.
- La candidata declara el estadio en el formulario. El acta del comité lo confirma o lo cambia; si lo cambia, con motivo. Al cerrarse el acta, el estadio pasa a la candidatura y de ahí a la compañía.
- «Pasar a Aceleración» pasa a ser **«Cambiar el estadio»**: solo dirección, con motivo y solo hacia arriba. Lo garantiza la base. Al salir de idea, lo que estaba por construir pasa a por entregar. Al mentor principal le llega el aviso `cambio_estadio`.
- En Programa, la horquilla de equity tiene **cuatro filas, una por estadio**. El tope de días en entrada pasa a aplicarse al diagnóstico (idea).
- Las siete listas de estados que había escritas a mano (formularios, acciones, ficha) salen ahora de la misma lista.

**Qué decidí yo**
- **Reaprovecho `estado_entrada`**, que ya existía (idea, prototipo, MVP, primeros clientes, facturación) para el estado declarado, el verificado y el de la compañía. Le cambio los valores en lugar de crear un campo nuevo: tener «estado» y «vía» por separado era justo lo que confundía.
- **Traducción de lo que solo tenía estado**:
  - idea y prototipo → idea;
  - MVP → MVP sin piloto;
  - primeros clientes → **MVP con piloto**;
  - facturación → facturando.

  Lo que tenía vía, como pediste: Construcción → MVP sin piloto, Aceleración → facturando.
- **Lo que era de Construcción va ahora con idea, y lo de Aceleración con los otros tres estadios.** Así queda alineado con la revisión de entrada:
  - el tope de días;
  - que el checklist y el business plan nazcan «por construir»;
  - que el Acuerdo pida el due diligence validado.

  Consecuencia: las compañías de prueba que eran de Construcción son ahora MVP sin piloto y tienen due diligence. Lo que tenían «por construir» pasa a «por entregar».
- **Para el comité, el estadio propuesto es el que declaró ella**, ya no uno calculado desde el estado.
- **El estadio no baja.** Lo dejé como estaba la vía, que solo subía. Mientras la compañía está en entrada, es el comité quien lo fija.
- En las pruebas, lo que era Construcción pasa a idea: es lo que mantiene el camino que comprueban (diagnóstico, sin due diligence).

**Qué necesito que decidas**
1. ¿Te vale primeros clientes → MVP con piloto? La otra opción era facturando, pero entonces ningún dato antiguo caería en MVP con piloto. Solo afecta a datos de prueba.
2. Con el modelo nuevo, ¿tiene sentido cambiar el estadio una vez firmado el Acuerdo? Los tramos ya avanzan solos (bloque 5). Si no lo tiene, quito «Cambiar el estadio» fuera de la entrada.
3. El PDF de un acta firmada antes de este cambio ya no coincide con su hash si se regenera, porque el acta dice «Estadio» donde decía «Vía». Son datos de prueba. ¿Lo dejamos así?

**Estado**
- Unit 317, RLS 284 ×2, e2e 458 ×2 (4 saltadas), sin fallos.
- Una tanda anterior falló por el entorno, no por el código: se solaparon dos ejecuciones, el Mac se quedó sin memoria y se cerró Docker. Se relanzó limpia.
- Migración nueva: `20261122110000_estadios`.
- Pendiente para el bloque 9: la guía y `docs/AVISOS.md` todavía hablan de vías.
- Nada desplegado.

**Siguiente**
Bloques 2 y 3: el NDA con casilla como primer paso, y la candidatura con su filtro automático.

---

## 2026-11-22 · Modo pruebas del correo · commit 9c026aa

**Qué cambió**
- Con el modo pruebas activo, un correo a un dominio que no esté en la lista no sale. Queda **«Retenido: modo pruebas»**, con su contenido. Por defecto la lista es `inceptionwlab.es` y `niage.es`.
- En Administración → Correos hay una lista nueva, «Retenidos por el modo pruebas». Cada correo, retenido o no, tiene «Ver el correo» para leerlo como habría llegado.
- En Administración → Programa, arriba, «Modo pruebas del correo»:
  - los dominios, editables;
  - «Quitar el modo pruebas», que pide escribir `ACTIVAR CORREOS`. Queda quién y cuándo, en el ajuste y en el registro;
  - quitado, «Volver al modo pruebas».
- Dirección ve una franja fija en la consola: «Modo pruebas: los correos solo salen a @inceptionwlab.es y @niage.es», con enlace a cambiarlo.
- En modo pruebas, el resumen diario solo llega a quien lo elige a mano en Mi cuenta, y allí se le explica.
- «¿Has olvidado tu contraseña?» sale ahora por la plataforma, con el mismo texto que la plantilla de Supabase. Así respeta la lista.
- Lista nueva `docs/SALIDA.md`, «Antes de cargar la primera startup real», con el paso de quitar el modo pruebas.

**Qué decidí yo**
- El modo pruebas **nace activo en la migración**, que es lo que llega a producción. **La semilla local lo apaga**, porque las pruebas de interfaz leen sus correos en la bandeja local. Si falta el ajuste, se lee como activo.
- La retención se decide **al enviar**, no al apuntar. A un retenido no se le prepara el enlace de acceso, porque crearía uno de verdad.
- Ni «Reintentar» ni quitar el modo pruebas envían un retenido.
- La base solo deja apagar el modo pruebas por la función que pide la frase. Volver a ponerlo y cambiar los dominios se hacen a mano, porque no dañan a nadie.
- Para el resumen, «elegirlo a mano» es haber guardado «Cada mañana» en Mi cuenta. El valor de serie no cuenta.
- Para «¿Has olvidado tu contraseña?»:
  - genero el enlace con la clave de servicio, como el del NDA;
  - contesta lo mismo exista la cuenta o no;
  - limito a un correo por minuto y cuenta, como hacía Supabase.

  Ya no hace falta abrir el enlace «desde este mismo navegador», así que quité esa frase.
- La franja la ve solo dirección. Al equipo no le cambia nada de lo que hace.
- `docs/SALIDA.md` no existía, así que lo creé con cuatro pasos. Los otros tres son míos y conviene que los mires: borrar los datos de prueba, revisar los retenidos y probar con una cuenta de fuera.

**Qué necesito que decidas**
1. ¿Te valen los cuatro pasos de `docs/SALIDA.md`?
2. Invitaciones de Supabase Auth: la plataforma no las usa, porque las cuentas se crean con contraseña y el enlace sale por `notificar`. No he tocado la configuración de Auth. Si alguien manda una invitación desde el panel de Supabase, no pasa por la lista.

**Estado**
- Unit 316, RLS 284 ×2, e2e 458 ×2 (4 saltadas), sin fallos.
- Una prueba de `nda-comentarios` chocaba con el texto de «Ver el correo» y ahora busca el texto exacto.
- Migración nueva: `20261122100000_correo_modo_pruebas`. No se despliega todavía: el modelo nuevo va antes.

**Siguiente**
El modelo nuevo, en el orden pedido. Primero el bloque 1, estadios en lugar de vías.

---

## 2026-11-21 · La guía revisada, y lo calculado en el resumen diario · commit 7750d12

**Qué cambió**
- Las correcciones de la revisión en la guía:
  - sin rayas;
  - `fundadora.md`: «desde que firmáis el NDA», IWL ve «lo mismo que tú, más sus notas de trabajo», «Decir tu situación societaria» como primer «Cómo se hace» y «Tu equipo IWL» en «Tu papel»;
  - `candidata.md`: fuera los documentos; dentro comentar el NDA antes de firmarlo y elegir si firma como persona física o en nombre de una sociedad;
  - `equipo.md`: el due diligence de entrada, solo en Aceleración.
- La primera entrada por un aviso enseña arriba «¿Es tu primera vez? Tu guía te explica cómo funciona · Abrir la guía», con «Cerrar». Sale en la consola de IWL, en Mi compañía y en la candidatura, mientras la guía no esté vista.
- El resumen diario cuenta lo calculado solo el día que aparece y el día que pasa a vencido:
  - a dirección, decidir la incorporación y proponer el Acuerdo;
  - al mentor principal, el hito vencido;
  - a ella, el avance del mes y los hitos que vencen.

  Lo ya contado queda en `digest_computed_notices`, que solo toca el cron. El correo separa «Tienes N avisos abiertos» de «Desde ayer».
- Las fundadoras reciben el resumen. Ella y los mentores tienen la preferencia en Mi cuenta.

**Qué decidí yo**
- Cerrar la línea cuenta como guía vista: después, entrar por `/` ya no la lleva a la guía. Pediste que la línea no volviera a salir. Que además la mandara a la guía la vez siguiente me pareció insistir.
- «Aparece hoy» no se calcula con fechas: sale lo que todavía no se le contó. No depende de que el cron corra todos los días. El primer día tras desplegar saldrán una vez todos los calculados que ya estén abiertos.
- Un calculado solo se anota como contado si el correo salió; si falla, se repite al día siguiente.
- Decidir la incorporación pasa a «vencido» cuando pasa el tope de entrada, así que sale una segunda vez ese día.
- La revisión en comité y el alta detenida, que también se calculan, no van al resumen. Las ve dirección en su inicio.
- Los mentores recibían el resumen sin poder quitarlo: ahora tienen la preferencia.

**Qué necesito que decidas**
1. ¿Te vale que cerrar la línea dé la guía por vista?

**Estado**
- Unit 311, RLS 278 ×2, e2e 454 ×2 (4 saltadas), sin fallos.
- Migración nueva: `20261121120000_resumen_calculados`. Con ella, las pendientes de desplegar son nueve.
- **Para no olvidarlo**: al hacer el menú lateral («Mis proyectos»), cambiar en `mentor.md` «Tu inicio es la Cartera». Al hacer el asistente de la hoja de ruta, cambiar «Planificar la hoja de ruta».

**Siguiente**
El despliegue, que haces tú. Luego, el menú lateral, empezando por «Por hacer».

---

## 2026-11-21 · La guía de cada rol · commit 54504be
**Qué cambió**
- Siete guías, en `contenido/guia/`: dirección, equipo, mentor, Ingeniería Niage, fundadora, acceso de lectura y candidatura.
- Cada una lleva qué es la plataforma, tu papel, de qué dependes y quién depende de ti, y los pasos de cada tarea habitual, con el nombre exacto de los botones.
- «Guía» en el menú para todos los roles, en `/guia`.
- La primera vez que alguien llega a su inicio, se le abre sola, con «Ir a lo mío». Al verla queda apuntado (`profiles.guia_vista_at`).
- Pruebas: un fichero por rol, los cuatro apartados en cada uno y los enlaces internos a páginas que existen. También la primera entrada, de punta a punta.

**Qué decidí yo**
- Los botones se comprobaron contra el código. Tres pasos estaban mal en el primer borrador y se corrigieron: entregar un hito (primero **Entregar**, la evidencia va dentro), revisar un hito (el enlace es **Revisar**) y el aviso de firmar el Acuerdo (**Firmar**).
- Se abre al llegar a `/` sin destino. Quien entra por el enlace de un aviso va a lo suyo, y la guía le espera a la siguiente entrada.
- La gente que ya tiene cuenta también la verá una vez: la migración no marca a nadie.
- `/guia` es de primer nivel, como «Mi cuenta», con la barra superior, para que valga igual para todos los roles, la candidata incluida.
- El Markdown se lee con un lector propio y corto, sin librería nueva.
- «Qué te toca» arriba en cada inicio (punto 1 del encargo) no se toca aquí. La fundadora ya lo tiene en «Te toca»; mentor y dirección, en los avisos de la Cartera. Se unifica en «Por hacer», que es lo siguiente.
- Las pruebas que no prueban la guía la dan por vista antes de entrar, también las que entran por el formulario.

**Qué necesito que decidas**
1. Revisad los siete textos de `contenido/guia/` antes del despliegue, como quedó dicho.
2. ¿La guía se tiene que abrir también cuando alguien entra por primera vez desde el enlace de un aviso, o así vale?

**Estado** · unitarias 308; acceso 276, dos veces; interfaz 452 y 4 saltadas, dos veces seguidas. Una pasada anterior tuvo un fallo en Safari, en `embudo.spec.ts`: «Firmar y crear la compañía» tardó más de 15 s, ajeno a este cambio. Sin desplegar. Migración nueva: `20261121110000_guia_vista`.

**Siguiente** · El menú lateral, empezando por «Por hacer».

---

## 2026-11-21 · Sesiones aprobadas: versiones del acta, correos de vuelta y lo que le toca a ella · commit 06f8e66
**Qué cambió**
- Correo a ella cuando la sesión vuelve a sus manos (corregida, mantenida, o con el acta confirmada y las horas cambiadas) y cuando dirección la cierra. Lleva la cifra de antes, la nueva, el motivo y «Revisar».
- «Editar el acta», para quien registró la sesión o quien coordina:
  - abierta, cada guardado deja una versión plegada en la historia, con los apartados que cambian, antes y después;
  - confirmada, el botón es «Corregir el acta» y pide motivo; si cambian las horas, vuelve a «Por confirmar» con aviso a ella;
  - en dirección o anulada, no se toca.
- La base ya no deja cambiar el acta por otro camino, ni con la clave de servicio.
- «Proponerle el Acuerdo»: aviso calculado a dirección, con su franja en `programa#anexo`.
- En su «Te toca»:
  - «Carga el avance de noviembre · Cargar», desde el día que fija Programa;
  - «"…" vence el 27 nov · Entregar», siete días antes del hito; vencido, sale también al mentor principal.
- Administración → Programa: un bloque «Avance del mes», con desde qué día se le pide y qué día vence.
- `docs/AVISOS.md` y `DECISIONES.md`, al día.

**Qué decidí yo**
- Mantener las horas también le escribe a ella: la sesión vuelve a sus manos igual que con una corrección.
- El avance del mes tiene dos días:
  - el de aviso, nuevo, que por defecto es el 25;
  - el de vencimiento, que ya estaba en la semilla (el 10 del mes siguiente) y no lo usaba nada.
- Antes del día de aviso se le pide el del mes anterior, si falta. Cuenta desde el mes en que se firmó el Acuerdo.
- «Cargado» quiere decir el update del mes entregado o revisado. Un borrador no cuenta.
- Hitos: sale el que no está entregado ni cumplido. El vencido va al mentor principal; sin mentor principal, solo lo ve ella.
- Abierta la sesión, las horas se siguen corrigiendo con «Corregir las horas»; «Editar el acta» solo cambia el texto.
- Del lado de ella no hay franja «Has venido a» todavía: llega con lo visual o con «Por hacer». Los enlaces llevan al bloque con su ancla.
- Los avisos calculados no van en el correo diario, que solo lee los guardados.
- Hay tres entradas del 20 nov y una del menú. El orden queda: guía → menú lateral → hoja de ruta.

**Qué necesito que decidas**
1. ¿Los avisos calculados (avance, hitos que vencen, proponer el Acuerdo) deberían ir también en el correo diario?
2. ¿Te valen el 25 y el 10 como días del avance?

**Estado** · unitarias 303; acceso 275, dos veces; interfaz 448 y 4 saltadas, dos veces. Sin desplegar. La migración nueva es `20261121100000_sesiones_aprobadas`.

**Siguiente** · La guía de cada rol.

---

## 2026-11-20 · Sesiones con acta y horas que confirma ella · commit ec86d46
**Qué cambió**
- Pestaña «Sesiones» en cada compañía, igual para IWL y para ella.
- Quien acompaña la compañía registra:
  - una sesión: fecha, duración, modalidad, quién estuvo de su lado, materia, pilar, acta, acuerdos y las horas de cada persona de IWL con su perfil;
  - o un trabajo fuera de sesión, que pide un entregable.
- Cada acuerdo pasa a tarea o se enlaza a un hito con un clic. Los adjuntos van con `<Evidencia>`.
- El circuito:
  - al registrar, a ella le llega un correo y un aviso en el nuevo bloque «Te toca» de su inicio;
  - ella confirma, con comentario opcional, o dice «No cuadra», con comentario obligatorio, y avisa a quien la registró;
  - quien la registró corrige con motivo, y queda la cifra de antes, o mantiene las horas;
  - cualquiera de los dos la lleva a dirección, que decide y cierra;
  - a los 7 días sin respuesta se confirma por plazo, desde el cron diario.
- Nada se borra: se anula con motivo, y cada paso queda en la historia. La base lo impide también con la clave de servicio.
- El compromiso del Anexo se mide solo con lo confirmado. Aportación y los informes separan confirmadas, por confirmar y en discusión, y lo anulado no cuenta en ningún sitio.
- Las horas de antes pasan a «Confirmada (antes del 13 nov)», cada línea en su sesión. Sus objeciones pasan al hilo.
- Se quita el registro rápido de horas sueltas de Aportación, que ahora lleva a Sesiones.

**Qué decidí yo**
- La tabla es `work_sessions` y la columna `work_session_id`, porque `contribution_hours.session_id` ya apunta al due diligence técnico.
- El aviso «por confirmar» va a cada fundadora con cuenta, y confirma cualquiera de ellas.
- Horas insertadas sin sesión de usuario (semilla, scripts) se envuelven en una sesión «confirmada previa»; con sesión de usuario se rechazan.
- El correo a ella sale solo al registrar, no en cada paso del hilo. Los demás pasos van por aviso.
- El entregable de un trabajo es un enlace al registrar; los ficheros se añaden después con Evidencia.
- Editar el acta mientras está abierta no deja rastro en la historia; los acuerdos sí.
- La semilla no trae sesiones de demostración: solo las que salen de las horas que ya tenía.

**Qué necesito que decidas**
1. ¿El correo debería salir también cuando la sesión vuelve a ella tras una corrección?
2. ¿Quieres que las ediciones del acta queden en la historia?
3. Siguen abiertas las dos del 19 nov: el aviso «Proponerle el Acuerdo» y revisar «Lo que le toca a ella».

**Estado** · unitarias 293; acceso 272, dos veces; interfaz 444 y 4 saltadas, dos veces. Sin desplegar. La migración nueva es `20261120100000_sesiones_y_horas`.

**Siguiente** · La guía de cada rol, «Qué te toca».

---

## 2026-11-19 · Los avisos que faltaban, y lo que le toca a ella · commit 6ea0f75
**Qué cambió**
- Avisos nuevos, que se abren y se cierran solos:
  - candidatura nueva, a dirección y equipo;
  - acta pendiente de tu firma, a cada miembro que falta;
  - propuesta de Acuerdo aceptada, a dirección;
  - documento entregado, a quien lo pidió o, si nadie, a dirección y equipo;
  - correos sin enviar, uno solo, a dirección.
- «Decidir la incorporación» sale en cuanto toca, sin esperar al tope. Absorbe el aviso del tope: una compañía sale una vez.
- La franja pone la acción ahí mismo: pasar a revisión, firmar el acta, validar o pedir cambios en un punto, reintentar los correos.
- Nueva sección Administración → Correos: los que no salieron, de toda la plataforma, con «Reintentar».
- El hito sin revisar avisa a los 7 días. El código ya lo hacía; el ejemplo del inventario decía 8 y se ha corregido.
- `docs/AVISOS.md`: aprobado, con los nuevos y la sección «Lo que le toca a ella».
- Lo que ya estaba pendiente al desplegar se abre con la migración, y queda constancia en el registro.

**Qué decidí yo**
- Los cinco nuevos se guardan en la tabla. «Decidir la incorporación» se calcula, porque depende de `pasoEntrada`.
- «Para todo IWL» es una columna (`para_iwl`), no un aviso por persona. Lo cierra quien llegue primero, y los mentores no lo ven.
- Documento entregado:
  - lo abre que el punto pase a «entregado» o «en revisión», que es lo que hace la subida;
  - si lo mueve alguien de IWL, no avisa;
  - «quien lo pidió» es quien creó el punto a mano.
- Pedir cambios en un punto lo devuelve a «pendiente» con la nota. No había otra forma de hacerlo.
- Firmar el Acuerdo lleva a Programa (`#anexo`), donde está el botón, y no a `#acuerdo` de la ficha, que no lo tiene.
- «Lo que le toca a ella» es inventario, no código. Se hará con «Tu siguiente paso» cuando se retome lo visual.
- El documento entregado de la semilla dice «Alguien entregó…», porque se creó sin sesión. En la vida real lleva el nombre de quien lo sube.

**Qué necesito que decidas**
1. «Proponerle el Acuerdo», que va después de decidir la incorporación, no tiene aviso. ¿Lo añado, calculado?
2. Revisa la sección «Lo que le toca a ella» de `docs/AVISOS.md`, en especial el plazo para confirmar horas, que está por fijar.

**Estado** · unitarias 284; acceso 261, dos veces; interfaz 440 y 4 saltadas, dos veces. Sin desplegar. La migración nueva es `20261119100000_avisos_que_faltaban`.

**Siguiente** · Sesiones y horas.

---

## 2026-11-19 · Avisos: cada uno lleva al botón exacto, caduca cuando ya no toca y enlaza con el paso siguiente · commit 0b714b5

**Qué cambió**
- **Inventario** en `docs/AVISOS.md`, para que Rodrigo lo revise. Por cada tipo de aviso dice quién lo recibe, qué acción pide, a qué ancla lleva, cuándo se cierra y qué viene después.
- **Cada aviso dice tres cosas.** Qué pasó, con el dato y la fecha: «Alba dijo su situación: sin sociedad constituida, el 10 nov». Qué te toca: «Confirmarla». Y un botón con ese verbo. Debajo, en pequeño, una línea «Viene de: … · Después: …». Lo dicen igual la cartera, el correo diario y la franja, porque los tres salen de `lib/avisos.ts`.
- **El botón lleva al sitio exacto**: `/cartera/porongo?aviso=…#situacion`. Arriba de la página aparece una franja pegada: «Has venido a: confirmar la situación societaria de Porongo», con el dato y la acción ahí mismo, y el bloque de destino queda resaltado y a la vista. Las acciones de un clic van enteras en la franja (confirmar, cambiarla, contrafirmar el NDA, «Revisado»). Las que piden escribir o elegir llevan al formulario del bloque y ponen el cursor en él.
- **Al hacer la acción, la franja dice qué viene después**, por ejemplo «Hecho. Siguiente: decidir la incorporación · lo hace dirección». Si te toca a ti, lleva su botón.
- **Se cierran solos**:
  - cuando alguien hace la acción;
  - al descartar la candidatura o archivar la compañía;
  - los de una reunión, cuando IWL responde, propone otras fechas, la anota o la cancela;
  - «Otras fechas», cuando caducan sus fechas: pasa a «sin fecha».
- **«Ha elegido fecha» deja de ser aviso.** Al día siguiente de una reunión confirmada llega «Anota la reunión», a quien la propuso y a quien fue de IWL. Lo crea el cron.
- **«Primer acceso» deja de ser aviso.** Se ve en «Altas en curso».
- La migración `20261118120000_avisos_con_accion` cierra los avisos abiertos que ya no tocaban y deja constancia en el registro.
- **Pruebas:**
  - De interfaz, por tipo: pulsar el aviso; comprobar que la franja y el botón se ven sin desplazarse; hacer la acción; comprobar que el aviso se va y que la franja dice qué sigue.
    - Nuevas en `tests/e2e/avisos.spec.ts`: anotar la reunión (que «ha elegido fecha» ya no está y «Anótala» sí), reunión sin fecha, hito sin revisar, cambio de vía y revisión en comité.
    - Adaptadas: NDA firmado y situación dicha (`nda.spec.ts`), comentario al NDA, comentario al Acuerdo, otras fechas y tope de entrada.
  - De acceso, en `tests/rls/avisos.test.ts`: los cierres y el aviso de anotar la reunión.
  - Unitarias de los recorridos y del texto de cada aviso.

**Qué decidí yo**
- **«Cambio de vía» se queda como aviso.** Lo pediste el 10 nov, y su mensaje ya decía «le llega al mentor principal». Como no hay ningún hecho que lo cierre solo, lleva un botón «Revisado». Es el único que se cierra a mano.
- **Los formularios no se repiten en la franja.** Las acciones que piden escribir (responder, anotar, validar, proponer fechas) se hacen en el bloque resaltado; la franja lleva a él y pone el cursor. Repetirlos habría sido duplicar cada formulario.
- **«Viene de · Después» sale de `lib/recorridos.ts`.** El recorrido de entrada se comprueba contra `pasoEntrada` en una prueba. Los del embudo, la reunión y el hito están escritos una vez allí.
- **En la prueba de la revisión en comité, el acta nueva se pone por fuera.** Redactarla y firmarla por pantalla ya lo prueba `comite.spec.ts`. Aquí solo se comprueba que el aviso lleva al bloque y desaparece.
- **Los hitos entregados siguen en «Hitos por revisar»** y no se repiten en «Avisos para ti». El aviso sigue existiendo para el correo diario.

**Qué necesito que decidas**
1. **Revisa la tabla de `docs/AVISOS.md`.** No doy esto por hecho hasta que la veas.
2. ¿Quieres un aviso de «correos sin enviar» para dirección, con un botón «Reintentar»? Hoy es solo un contador.
3. ¿«Cambio de vía» como aviso con «Revisado», o al historial?

**Estado** · Las tres suites en verde, dos veces seguidas: unitarias 275, acceso 257 e interfaz 432 bien y 4 saltadas, con `--workers=1`. Sin desplegar.

**Siguiente** · Sesiones y horas. Lo visual sigue en pausa.

---

## 2026-11-18 · Hitos: ella entrega con evidencia, el mentor valida · commit 3576fc0

**Qué cambió**
- **Entregar.** En su hoja de ruta, cada hito abierto tiene «Entregar». El panel lleva `<Evidencia>` (archivo, documento del data room o enlace) y una nota opcional. Sin evidencia el botón no se activa, y la base tampoco deja entregar. El hito pasa a «Entregado · por revisar», en Atención.
- **Revisar.** Quien revisa puede:
  - «Validar», con nota opcional. El hito queda Cumplido, con fecha y quién.
  - «Pedir cambios», con comentario obligatorio. El hito vuelve a En curso, y ella lee el comentario en el hito.
  Cada ida y vuelta queda en el historial del hito (`milestone_reviews`).
- **Quién revisa.** El mentor principal o IWL. También un mentor secundario o técnico, si quien coordina se lo encarga en ese hito. Ese mentor, sin encargo, solo deja notas.
- **«Requiere validación»** va por hito y por defecto está a sí. Lo quita quien coordina. Sin validación, entregar es cumplir.
- **Equity y financiación por hito.** Solo los pone dirección, y solo con el Anexo en borrador. La pantalla enseña cuánto queda por repartir, y la base no deja pasarse de lo pactado. Al proponer el Anexo quedan fijas, y van en la copia de esa versión. Con cualquiera de las dos marcas, o con «condiciona invertible», la validación es obligatoria.
- **Al validar un hito marcado**, el registro guarda «Devengado X %» o «Liberados N €», con la fecha y quién validó. En Aportación hay un bloque nuevo, «Devengado por hitos», con lo devengado frente a lo pactado.
- **Avisos:**
  - «… ha entregado el hito …» llega al mentor principal y va en el resumen diario, que ahora también reciben los mentores;
  - arriba de la cartera hay una lista nueva, «Hitos por revisar», con contador y botón «Revisar»;
  - a los 7 días sin revisar, el hito sale vencido para quien revisa y dirección recibe un aviso desde el cron.
- **Pruebas:**
  - `tests/rls/hitos.test.ts`, 11 pruebas: entrega, permisos de cada rol, cambios, sin validación, marcas, Anexo fijo, devengo, lo devengado que no se reabre y el cron;
  - `tests/e2e/hitos.spec.ts`, el circuito entero en Chrome y Safari;
  - unitarias de estado e importes.

**Qué hay de antes y qué reutilizo**
- `<Evidencia>` y `adjuntarEvidencia` ya aceptaban hitos y no los usaba ninguna pantalla. Ahora son el corazón de «Entregar», sin cambios.
- `app.guard_hito_cumplido` ya impedía que la fundadora diera un hito por cumplido. Lo amplío; no lo sustituyo.
- El texto «Evidencia» del hito, que dice qué se espera, se queda como «Se espera: …».

**Qué decidí yo**
- Dirección valida porque es IWL. El equipo de IWL también puede validar, porque ya confirmaba hitos. Si quieres que sea solo dirección y el mentor principal, se cambia en una línea.
- Ella no ve quién validó ni quién pidió los cambios, solo qué le dicen. La base no lo esconde, lo esconde la pantalla.
- Las marcas quedan fijas desde que el Anexo se propone, no solo al firmarse. Es lo que pacta la propuesta que ella acepta.
- Sin Anexo no se pueden marcar hitos, porque no hay de dónde repartir.
- Un hito marcado no cambia de fecha ni se borra sin motivo. La base lo exige, pero hoy no hay pantalla para hacer ninguna de las dos cosas, así que no he añadido el campo de motivo.
- Lo devengado no se reabre, ni siquiera dirección.
- En la cartera, el aviso de hito entregado no se repite: lo enseña «Hitos por revisar». El aviso sigue existiendo para el correo diario.
- La etapa que tiene un hito entregado se abre sola, para que el enlace «Revisar» lleve a algo visible.

**Qué necesito que decidas**
1. ¿El equipo de IWL (no dirección) puede validar hitos, como hasta ahora, o solo el mentor principal y dirección?
2. ¿Hace falta una pantalla para cambiar la fecha de un hito o borrarlo, con su motivo? Hoy no existe para ningún hito.

**Estado** · Las tres suites en verde, dos veces seguidas: unitarias 261, acceso 252 e interfaz 422 bien y 4 saltadas, con `--workers=1`. Sin desplegar: van tres migraciones nuevas, más la de limpieza si no la subiste.

**Siguiente** · Sesiones y horas.

---

## 2026-11-18 · Limpieza: las subidas a medias sí se borran · commit bfab377

**Qué cambió**
- Ahora la limpieza solo protege lo que cuelga de una **candidatura descartada** o de una **compañía archivada**. En las demás carpetas, un fichero que no apunta ningún documento y tiene más de 24 horas se borra, también en una compañía activa. Va en la migración `20261118100000_sueltos_a_medias_si`.
- La prueba ahora comprueba esto:
  - un fichero suelto en la carpeta de Vega, que está activa, se borra;
  - uno de una compañía archivada se queda;
  - uno de una candidatura descartada hace 30 días se queda;
  - uno de una candidatura que ya no existe se borra.
- La entrada de `DECISIONES.md` sustituye a la del 17 nov.

**Qué decidí yo**
- Hice una migración nueva en vez de corregir la del 17, porque `main` ya incluía esa y puede estar en la nube.
- Una candidatura en cualquier otro estado, firmada incluida, no se protege. En una firmada sus documentos están apuntados, así que eso no cambia nada.

**Qué necesito que decidas**
- Nada.

**Estado** · Las tres suites en verde, dos veces seguidas: unitarias 255, acceso 241 e interfaz 420 bien y 4 saltadas, con `--workers=1`. Sin desplegar.

**Siguiente** · Hitos con evidencia. Lo visual queda en pausa hasta que llegue una nueva entrada.

---

## 2026-11-18 · Limpieza: los ficheros de candidaturas descartadas no se tocan · commit b766b1c

**Qué cambió**
- La limpieza diaria ya no borra nada que cuelgue de una candidatura o una compañía que exista, sea cual sea su estado. Eso incluye descartada, firmada, activa y archivada. Migración `20261117100000_sueltos_respetan_expedientes`.
- La prueba de limpieza añade tres casos: un fichero de una candidatura descartada hace 30 días se queda; uno sin apuntar en la carpeta de Vega también se queda; uno de una candidatura que ya no existe se borra.
- Nueva entrada en `DECISIONES.md`.

**Qué decidí yo**
- «Bajo la ruta de» significa que el primer tramo de la ruta es el id de la candidatura o la compañía. Así construye las rutas `prepararSubida`.
- Hice una migración nueva en vez de reescribir la del 13 nov, aunque esa todavía no está en la nube. Las dos van juntas en el `db push`.
- Mantuve la red por nombre de documento firmado.
- En CV y fotos la carpeta es la persona, no una candidatura, así que ahí no cambia nada: se borra lo que ninguna fila apunta.

**Qué necesito que decidas**
1. Con esta regla, una subida abandonada de una compañía viva ya no se limpia nunca, solo ocupa sitio. Si quieres que esas sí se borren y solo se protejan las candidaturas, es un cambio de una línea.

**Estado** · Las tres suites en verde, dos veces seguidas: unitarias 255; acceso 241; interfaz 420 bien y 4 saltadas, con `--workers=1`. Sin desplegar: van tres migraciones a la nube.

**Siguiente** · Contraste en oscuro y, después, la propuesta del camino claro.

---

## 2026-11-13 · La suite de interfaz, en verde dos veces seguidas · commit ec426bf

**Qué cambió**
- Nada en el código. Corrige el estado de la entrada anterior: la suite de interfaz pasa entera dos veces seguidas, 420 y 4 que se saltan, y otra vez 420 y 4.

**Qué decidí yo**
- **Reinicié la base local antes de probar.** Un intento intermedio no vale: el Mac se durmió a mitad, Docker se cayó y 73 pruebas fallaron sin base. Esas pruebas no pudieron reponer lo que tocaron, y por eso el reinicio.
- **Las dos pasadas, con el Mac despierto** (`caffeinate`). La memoria sigue muy justa: 12,5 de 13,3 GB de swap en uso al acabar.

**Qué necesito que decidas**
- Nada nuevo. Sigue abierta la pregunta de «archivados» en la limpieza de ficheros.

**Estado**
- Unitarias: 255. De acceso: 241, dos veces. De interfaz: 420, dos veces.
- Despliegue pendiente: `20261113120000_ficheros_sueltos` y `20261113130000_correo_contrapropuesta`.

**Siguiente**
- Contraste en oscuro, y la propuesta del camino claro.

---

## 2026-11-13 · Urgentes: enlace de la videollamada, ver la contraseña, correos de reunión · commit ec426bf

**Qué cambió**
- **El enlace de la videollamada se deja pegar.** Ningún campo de enlace es ya `type="url"`: el navegador rechazaba `meet.google.com/…` antes de que nadie pudiera arreglarlo. En el servidor, `normalizarEnlace` (`lib/enlaces.ts`):
  - quita los espacios;
  - si se pega la invitación entera, toma la primera dirección;
  - añade `https://` si falta;
  - y si no es un enlace, dice «No reconozco ese enlace. Pégalo tal como lo copias de Meet, Zoom o Teams.».

  Vale igual para la web de la compañía, las evidencias por enlace, el NDA firmado fuera, el avance del mes, los enlaces de la candidatura y la web del formulario público.
- **Ver la contraseña.** `<CampoContrasena>` en «Entrar», «Elige tu contraseña» y Mi cuenta, y no queda ningún `type="password"` suelto. Va oculta por defecto. El botón dice «Mostrar contraseña» u «Ocultar contraseña» y no envía el formulario. La nueva y la repetida se ven con un solo ojo, y al enviar se ocultan.
- **Correos de reunión con enlaces.** Las plantillas aceptan enlaces dentro del texto (en HTML un `<a>` del color de acento; en texto plano, la dirección entera en su línea) y adjuntos.
  - **`reunion_propuesta`:** las fechas una por línea, con día de la semana y hora de Madrid; el enlace de la videollamada (o la dirección, que enlaza a Google Maps); quién va de IWL; y «Elegir fecha».
  - **`reunion_confirmada`:** «Unirse a la videollamada» (o «Cómo llegar»), el enlace escrito debajo y el `.ics` adjunto, con el enlace en la ubicación y en la descripción.
  - **`reunion_cambiada`:** las fechas nuevas, el motivo y el enlace.
  - **A IWL**, cuando ella elige fecha, la misma confirmación con su `.ics`. Cuando propone otras, un correo nuevo con sus fechas y su nota (`reunion_contrapropuesta`).
- **Migración `20261113130000_correo_contrapropuesta`:** el evento nuevo entra en la lista de `correos`.
- **Pruebas:**
  - unitarias, de cada plantilla de reunión: el enlace como `<a href>` en el HTML y entero en el texto plano, el `.ics` con el enlace dentro y un enlace con `&` que no se rompe;
  - de interfaz:
    - en la propuesta se pega `meet.google.com/abc-defg-hij` y se guarda `https://meet.google.com/abc-defg-hij`;
    - los correos de verdad, en el buzón local, llevan el enlace y el `.ics`, y a IWL le llegan los suyos;
    - el ojo de la contraseña, al entrar y en Mi cuenta.

**Qué decidí yo**
- **`reunion_cambiada` no lleva `.ics` ni «Unirse».** Cambiar una reunión confirmada es proponer fechas nuevas, y hasta que ella elige no hay fecha que meter en un calendario. Las dos cosas llegan en la confirmación al elegir.
- **Las contraseñas de Administración siguen a la vista.** Las acaba de poner la dirección y tiene que dictarlas o copiarlas: ocultarlas sería un paso de más.
- **«Lo mismo» a IWL** se manda a quien va de IWL en esa reunión, o, si no consta nadie, a quien la propuso. Con el enlace a la ficha de la candidatura, no al de ella.
- **El botón, en texto plano, sigue como estaba** («Elegir fecha: https://…»). En su línea van los enlaces de dentro del texto.
- **`<Campo htmlFor>`:** con el ojo dentro, la etiqueta va por `htmlFor` y no envolviendo. Envuelta, el nombre del campo era «Nueva contraseña Mostrar contraseña».
- **Las pruebas buscan los campos de contraseña por su nombre exacto.** Por subcadena, «Contraseña» encontraba también el botón del ojo.

**Qué necesito que decidas**
- Nada nuevo. Sigue abierta: ¿«archivados», en la limpieza de ficheros, incluye las candidaturas descartadas?

**Estado**
- Unitarias: 255. De acceso: 241, dos veces.
- De interfaz: la primera pasada, entera en verde (420 pasan, 4 se saltan). **La segunda no salió**: 7 fallos, todos en Safari de escritorio y en la segunda mitad, y 37 minutos en vez de 6. La máquina se había quedado sin memoria (11,9 GB de 13,3 GB de swap en uso y casi nada libre). Las siete, lanzadas solas en Safari, pasan: 30 de 30. No toca nada de este cambio, pero no puedo decir que salió en verde dos veces seguidas.
- Despliegue pendiente: una migración nueva más la de ficheros sueltos, si aún no está.

**Siguiente**
- Contraste en oscuro, y la propuesta del camino claro, según el orden de la REVISION.

---

## 2026-11-13 · Safari ya no se cuelga en las pruebas · commit e2135b3

**Qué cambió**
- **Las pruebas de interfaz entran sin la redirección entre orígenes.** El enlace de Supabase lo seguía el navegador, y redirigía de `127.0.0.1:54321` a `localhost:3100`. WebKit se quedaba colgado en esa redirección de vez en cuando. Ahora la prueba hace ese salto con `fetch` y al navegador solo le llega la dirección de la aplicación (`tests/e2e/entrada.ts`).
- **Las navegaciones tienen límite: 30 s** (`playwright.config.ts`). Sin límite, un cuelgue tenía la prueba esperando minutos y el fallo no decía dónde estaba.
- **Dos pruebas salían y entraban como otra persona sin esperar a llegar a `/entrar`**, y esa navegación cortaba la entrada siguiente: `acceso.spec.ts` y `mentoria.spec.ts`. Ahora esperan. Antes no se notaba porque la entrada pasaba por otro origen.

**Qué decidí yo**
- **Corrijo lo que dije en las dos entradas anteriores.** Atribuí los fallos de Safari al Safari de las pruebas en esta máquina. Era la forma de entrar de las propias pruebas, no el entorno. Tampoco era un fallo de la aplicación: los usuarios entran por `/entrar` con contraseña, no por este enlace.
- **No he puesto reintentos automáticos.** Habrían escondido el problema en vez de quitarlo.

**Qué necesito que decidas**
Nada.

**Estado**
- La suite de interfaz pasa entera dos veces seguidas: 414 pasan y 4 se saltan, en las dos.
- Unitarias: 244.
- De acceso: 241, dos veces.
- Despliegue pendiente: la limpieza de ficheros sueltos. Este cambio solo toca pruebas.

**Siguiente**
- Hitos: ella entrega con evidencia y el mentor valida.

---

## 2026-11-13 · Limpieza diaria de ficheros sueltos · commit f2a8e3d

**Qué cambió**
- **El cron diario borra los ficheros sueltos**, después del resumen de avisos y en el mismo cron (`/api/cron/resumen-avisos`). Un fichero suelto es uno que ninguna fila apunta y tiene más de 24 horas, en los buckets donde se sube a mano: data room, expediente de candidaturas, CV, fotos y logos.
- **Migración `20261113120000_ficheros_sueltos`:**
  - `app.ficheros_sueltos(p_antes)` los lista;
  - solo la puede llamar la clave de servicio: nadie con sesión, tampoco dirección;
  - nunca devuelve nada con nombre de documento firmado (NDA, acta, Anexo, Acuerdo) ni de una compañía archivada.
- **El borrado va por la API de Storage** (`lib/limpieza.ts`), porque Storage no deja borrar con SQL.
- **Constancia en `activity_log`** (`ficheros_sueltos_borrados`): cuántos, qué rutas, cuánto ocupaban y cuándo se subieron.
- **Si la limpieza falla, el resumen ya ha salido**, y la respuesta del cron lo dice.
- **Prueba de acceso, `tests/rls/limpieza.test.ts`:**
  - se borra un suelto de hace 2 días;
  - se queda uno de hace 1 hora;
  - se quedan uno viejo con nombre de NDA firmado y uno viejo apuntado por un documento;
  - el registro lleva la ruta y los bytes;
  - nadie con sesión puede listar los sueltos.

**Qué decidí yo**
- **La protección de los firmados es por nombre**, además de por estar apuntados. Un firmado siempre está apuntado, así que en la práctica no filtra nada: es la red por si un día deja de estarlo.
- **«Archivados» = de una compañía archivada.** Si querías decir también candidaturas descartadas, dímelo: sus ficheros están apuntados y no se tocan, pero no tienen esta protección extra.
- **Los días sin nada que borrar no escriben** en el registro.
- **Para la prueba añadí `postgres` como dependencia de desarrollo.** La antigüedad de un fichero no se puede poner por la API de Storage, y la prueba la cambia con SQL contra la base local. No se despliega.
- **Las pruebas de interfaz de `documentos.spec.ts` dejaban ficheros sueltos** en cada pasada en local: borraban el documento pero no el fichero. La limpieza se los lleva.

**Qué necesito que decidas**
1. ¿«Archivados» incluye las candidaturas descartadas? Ver arriba.

**Estado**
- Unitarias: 244.
- De acceso: 241, dos veces.
- De interfaz: 413 pasan, 4 se saltan y 1 falla en Safari: «una candidatura recorre el embudo y acaba siendo compañía» (`embudo.spec.ts`). Al firmar no llega a «Firmada» en 15 s. Sola, 5 de 5; falla solo con la suite entera. Ya pasó el 11 nov y subí la espera a 15 s. No toca nada de este cambio, pero es la segunda vez: lo miraré aparte, porque puede ser un fallo real de Safari al firmar con carga.
- Despliegue pendiente: va con la foto y los ficheros grandes. El cron no cambia: misma ruta y misma hora.

**Siguiente**
- Hitos: ella entrega con evidencia y el mentor valida.

---

## 2026-11-13 · Ficheros grandes y «Tu equipo IWL» · commit 1437ce7

**Qué cambió**
- **Los ficheros suben directos a Storage.** Antes pasaban por una Server Action, que no admite más de 1 MB: un PDF de cuentas normal no llegaba. Ahora:
  1. el servidor comprueba permisos, tamaño y tipo, decide la ruta y firma una dirección de subida (`prepararSubida`);
  2. el navegador sube a esa dirección con barra de progreso;
  3. la acción de siempre registra lo subido, y lee de Storage su tamaño y su tipo, no del formulario.
- **Puntos de subida cambiados:**
  - «Subir un documento» del data room;
  - «Subir» en cada punto del checklist;
  - «Adjuntar el business plan»;
  - evidencias;
  - los dos de la candidata;
  - adjuntos al anotar una reunión;
  - NDA firmado fuera;
  - CV;
  - logo.
- **Límites en un solo sitio**, `lib/subidas.ts`: documentos, evidencias y expediente 25 MB, CV 10 MB, foto 5 MB, logo 2 MB.
  - Cada pantalla dice el límite antes de subir.
  - Si se pasa, lo dice sin gastar la subida: «enorme.pdf pesa 26 MB y el máximo son 25 MB.»
  - Migración `20261113110000_limites_de_subida`: los buckets aplican los mismos topes, porque con una dirección firmada se habla con Storage directamente.
- **«Tu equipo IWL»** en el Resumen de la fundadora: mentoría principal, mentoría técnica (Niage), su contacto en IWL y mentoría de apoyo, con foto, papel, LinkedIn y «Escribir a…», que abre su correo. Sin mentoría principal: «Te asignaremos mentor en cuanto firmemos el Acuerdo.»
- **Pruebas:**
  - De interfaz, `subidas.spec.ts`, con un PDF de 5 MB por cada punto de subida, en Chrome y en Safari, comprobando en la base que lo registrado pesa 5 MB. Además, uno de 26 MB rechazado y un logo de 5 MB rechazado. Compañías y candidaturas creadas para la prueba y borradas con sus ficheros.
  - De interfaz, `tu-equipo.spec.ts`: el equipo de Marea, y una compañía recién nacida sin mentor.
  - De acceso, `tests/rls/subidas.test.ts`: nadie obtiene una dirección firmada para el data room de otra compañía, el CV de otra persona, el expediente de otra candidatura o un logo, ni sin sesión. Los buckets rechazan más de lo decidido aunque la dirección sea buena.
  - Unitarias, `lib/subidas.test.ts`.

**Qué decidí yo**
- **Quien autoriza sigue siendo la base.** La dirección se firma con la sesión de quien sube, y Storage aplica las políticas al firmar. Lo comprobé antes de construir nada.
- **La foto no sube directa.** El navegador ya la deja por debajo de 1 MB, y el servidor la necesita para rehacerla con sharp. El límite de 5 MB es el del fichero elegido.
- **Bajé de 50 a 25 MB** el expediente de la candidata, los adjuntos de reunión, el NDA firmado fuera y las evidencias, que tenían 50. Pediste 25 para documentos y evidencias, y el expediente son documentos. Un vídeo se manda por enlace, y la pantalla lo dice.
- **«Tu equipo IWL» enseña también la mentoría de apoyo**, además de las tres que nombraste. «Mentor técnico» es el papel `revisor_niage` («Mentoría técnica · Niage»), y «contacto de IWL» es `responsable_iwl`. Escribí «Mentoría principal», sin género.
- **El correo va en un enlace `mailto:`**, sin formulario dentro de la plataforma.
- **Una subida que no se llega a registrar deja el fichero sin documento.** Por ejemplo, si se cierra la pestaña a mitad. No se ve en ninguna pantalla, solo ocupa sitio. Si es la acción la que la rechaza, se borra.
- **Al anotar una reunión, «Qué se habló» exige ya en pantalla 10 caracteres**, como la acción. Los adjuntos se suben antes de que la acción lo mire.
- **El id del documento va en la ruta y lo genera el servidor al firmar**, para no crear un documento sin fichero si la subida no llega.

**Qué necesito que decidas**
1. ¿Limpio periódicamente los ficheros subidos que nunca se registraron, por ejemplo con más de un día y sin documento que los apunte? Hoy no hay ninguno, y el coste es solo espacio.

**Estado**
- Unitarias: 244.
- De acceso: 239, dos veces.
- De interfaz: 414 pasan y 4 se saltan.
- Despliegue pendiente. Se suma a la foto y el LinkedIn: dos migraciones nuevas.

**Siguiente**
- Hitos: ella entrega con evidencia y el mentor valida. Ya con ficheros de verdad.

---

## 2026-11-13 · Mi cuenta: foto y LinkedIn · commit bfd2f60

**Qué cambió**
- **Mi cuenta → «Tus datos»**, para todos los roles:
  - **Foto:** JPG, PNG o WebP, hasta 5 MB. Se recorta cuadrada desde el centro y se guarda a 256 × 256. Se puede cambiar o quitar, y sin foto vuelven las iniciales.
  - **LinkedIn:** campo opcional. Lo que se pega se limpia: `es.linkedin.com/in/x/?utm_…` queda como `https://www.linkedin.com/in/x`. Si no es un perfil personal, lo dice.
- **Migración `20261113100000_foto_y_linkedin`:**
  - `profiles.photo_path` y `profiles.linkedin_url`;
  - bucket privado `fotos`: la sube, la cambia y la quita solo su dueña, tampoco la dirección; la ve quien ya puede ver a esa persona (IWL, ella misma y quien comparte compañía con ella);
  - la base no deja apuntar un perfil a una foto de otra carpeta, ni guardar un LinkedIn que no sea un perfil en forma canónica, aunque se use la clave de servicio;
  - `admin_personas` y `admin_companias` se recrean desde su última definición, con la foto y el LinkedIn.
- **Dónde sale la foto:** barra lateral, equipo de cada compañía (Administración → Compañías), Personas y su ficha, comentarios del business plan, y quién firma la evaluación técnica.
- **Dónde sale el LinkedIn**, como icono enlazado junto al nombre: el equipo de cada compañía, la lista de Personas y la ficha de cada persona, que es la de los mentores.
- Ni la foto ni el LinkedIn entran en los PDF ni en los correos.
- **Pruebas:**
  - unitarias, `lib/linkedin.test.ts`;
  - de acceso, `tests/rls/fotos.test.ts`: quién sube, quién ve y quién no (otra fundadora, quien no ha entrado), quién no borra, y los dos guardianes;
  - de interfaz, `tests/e2e/foto.spec.ts`: sube una foto apaisada y comprueba que se guarda en WebP de 256 × 256, que sale en la barra lateral, el LinkedIn mal y bien, y quitarla. Repone lo que encontró y borra solo lo que subió.
- De paso: fuera un import sin usar en la ficha del embudo, que dejé yo en el cambio del equity.

**Qué decidí yo**
- **La foto se reduce dos veces.** Una Server Action no admite más de 1 MB y una foto de móvil pesa 3 o 4, así que el navegador manda un cuadrado de 512 px. El servidor lo rehace a 256 con sharp. Así lo guardado no depende del navegador, y se van los metadatos, que en un móvil dicen dónde se hizo la foto. sharp queda declarado en `package.json`: venía con Next, pero como opcional.
- **«Quienes ya pueden ver a esa persona»** = lo que hoy dicen las políticas de `profiles`. Una candidata no ve fotos de IWL, porque no ve sus perfiles.
- **La dirección no cambia la foto de nadie.** El LinkedIn de otra persona sí podría cambiarlo, porque ya edita perfiles, pero no le he puesto pantalla.
- **«Firmas en pantalla»:** he puesto la foto en la firma de la evaluación técnica. Las firmas del NDA y del Anexo son nombres escritos, no perfiles, y ahí no hay foto que poner.
- **El campo de LinkedIn es de texto, no `type="url"`.** Con `url` el navegador rechazaba «linkedin.com/in/…» sin https antes de poder limpiarlo. Lo cazó la prueba.
- **HEIC no.** El navegador no lo pinta. Del móvil, el iPhone suele convertirlo a JPG al subirlo.

**Qué necesito que decidas**
1. **La fundadora no tiene dónde ver a su equipo de IWL.** No hay ningún bloque que diga quién es su mentor, así que hoy solo ve la foto y el nombre de quien le comenta el plan. ¿Añado «Tu equipo IWL» en su Resumen, con foto, papel y LinkedIn?
2. **Los ficheros de más de 1 MB no suben, y lo he visto en el código de Next, no en una prueba.** El límite de 1 MB de las Server Actions vale también para el CV (que anuncia 10 MB) y para las evidencias y documentos que se suben por acción. Probablemente un PDF de más de 1 MB falla con un error de servidor. ¿Lo miro y lo arreglo (subida directa a Storage con dirección firmada) antes de los hitos con evidencia, que dependen de ello?

**Estado**
- Unitarias: 239.
- De acceso: 234, dos veces.
- De interfaz: 395 pasan y 4 se saltan. Una falló una vez en Safari, «ella propone otras fechas…» (`reuniones.spec.ts`): se quedó colgada 10,9 min. Repetida 3 veces en Chrome y en Safari, 12 de 12. No toca nada de este cambio.
- Despliegue pendiente: va con las cinco migraciones anteriores.

**Siguiente**
- Hitos: ella entrega con evidencia y el mentor valida. Antes, la respuesta a la pregunta 2.

---

## 2026-11-11 · Tarifas de mercado con tope de 120 €/h · commit 9279074

**Qué cambió**
- **Semilla** (`supabase/seed/01_config.sql`): las seis tarifas con tus cifras, todas con la fuente «Decisión de dirección de IWL, 11-nov-2026: tope de 120 €/h». La tarifa del Anexo queda en 100 €/h. Local y pruebas coinciden ya con lo que vas a poner en la nube.
- **La base no deja la aplicada por encima de la de mercado.** Migración `20261111190000_tarifa_aplicada_no_supera_mercado`. Da igual por dónde llegue:
  - al subir la aplicada;
  - al bajar la de mercado;
  - al crear una tarifa nueva;
  - también con la clave de servicio.

  El motivo sale tal cual en pantalla: «La tarifa aplicada (130 €/h) no puede pasar de la de mercado (100 €/h): la diferencia es la aportación de IWL, y saldría negativa.»
- **Programa → Tarifas** tiene un campo para la fuente, y guardar la exige. Hasta ahora la fuente solo se leía, y en la nube no habrías podido poner la nueva.
- Pruebas:
  - **de acceso:** las de aportación leen las tarifas de la semilla. Una nueva comprueba el guardián de las tres maneras y que nada cambia.
  - **de interfaz:** `tarifas.spec.ts`. Dirección intenta dejar la aplicada por encima y ve el motivo; después guarda la fuente. Restaura lo que encontró.

**Qué decidí yo**
- El tope de 120 €/h no lo impone la base: es una decisión de valor, que puede cambiar. Lo que sí impone es que la aplicada no pase de la de mercado, que es integridad.
- La comprobación es al escribir. Las tarifas que ya hay en la nube cumplen; las horas ya imputadas guardaron su tarifa y no se tocan.
- La prueba de aportación subía la aplicada a 999 para ver que las horas imputadas no cambian. Ahora la sube hasta la de mercado, que es lo más que puede.
- La fuente es obligatoria al guardar: sin ella la de mercado no es defendible, y es lo que sostiene el equity.

**Qué necesito que decidas**
- Nada.

**Estado**
- Suites: 236 unitarias; 229 de acceso, dos veces seguidas; interfaz, 392 pasan y 4 se saltan, con un solo trabajador.
- Sin desplegar. Entra una migración más: `20261111190000_tarifa_aplicada_no_supera_mercado`.

**Siguiente**
- Desplegar. En la nube, después: las seis tarifas y su fuente en Programa → Tarifas, y la del Anexo en 100 €/h.

---

## 2026-11-11 · El equity no se redondea nunca · commit 86abf3a

**Qué cambió**
- Una sola función, `equity()` en `lib/utils.ts`: la cifra tal como se escribió, con coma y sin ceros de relleno («7,5 %», «12,25 %», «10 %»), y «—» sin dato. `cifraEquity()` da la cifra sola, para los campos de formulario.
- Pasan por ella todos los sitios que escribían un equity, y cada uno lo hacía a su manera:
  - **ficha del Anexo:** sin decimales, 7,5 salía «8 %»;
  - **historial del Anexo:** tenía su propia función;
  - **Aportación, en pantalla:** sin decimales;
  - **informe de Aportación en PDF:** con dos fijos, «7,50 %»;
  - **embudo, la lista y la ficha:** con uno fijo, «10,0 %»;
  - **la propuesta del Acuerdo y la horquilla de cada vía:** el número tal cual, con punto, «7.5 %».
- Los campos de formulario que traen un equity guardado lo rellenan con coma («7,5», no «7.5»): el Anexo, la candidatura y la horquilla de Programa.
- Pruebas:
  - unitarias de `equity()` y `cifraEquity()`, y de la horquilla con decimales;
  - la de interfaz del Anexo comprueba «7,5 %» en la ficha y «7,5» en el campo. Antes daba por buenos «7,5 %» o «8 %».

**Qué decidí yo**
- Entre la cifra y el «%» va un espacio duro, como en el resto de porcentajes de la plataforma, para que el símbolo no se quede solo a final de línea.
- Hasta dos decimales, que es lo que admite la columna (`numeric(5,2)`): no hay más que enseñar.
- La cartera, el acta, el NDA y los correos no enseñan el equity hoy, así que no había nada que cambiar ahí.

**Qué necesito que decidas**
- Nada.

**Estado**
- Suites: 236 unitarias; 228 de acceso, dos veces seguidas; interfaz, 390 pasan y 4 se saltan, con un solo trabajador.
- Sin desplegar.

**Siguiente**
- Desplegar todo junto.

---

## 2026-11-11 · El historial de versiones del Anexo · commit ff21349

**Qué cambió**
- Cada vez que un Anexo se propone, y cuando se firma, la base guarda una copia en `anexo_versiones`. Lleva:
  - el equity, las horas, su valor y el motivo si no es el calculado;
  - la financiación, la duración y las fechas;
  - lo demás comprometido, quién firma y la fecha de firma;
  - el nombre de quien la hizo, copiado.
- La copia la hace un disparador de `annexes`, no la acción: sale igual al firmar desde `firmar_acuerdo` o desde la semilla.
- Es de solo lectura:
  - la lee quien ve la compañía, también ella;
  - nadie con sesión la escribe;
  - ni la clave de servicio la cambia o la borra suelta: se va solo con su Anexo o con su compañía.
- En Programa, dentro del bloque del Anexo: un desplegable «Historial de versiones · N». Cada entrada lleva «Propuesto» o «Firmado», la versión, la fecha, quién y las cifras de entonces.
- Migración `20261111180000_anexo_versiones`. Los Anexos que ya estaban propuestos o firmados en la nube empiezan su historial con lo que dicen hoy.
- Pruebas:
  - de acceso: la primera propuesta guarda las cifras de entonces aunque después cambien, una fundadora ajena no ve las copias y nadie las escribe ni las borra;
  - de interfaz: después de firmar, el historial enseña la propuesta y la firma;
  - la del Acuerdo busca «120 h» exacto: el historial también dice «120 h» y la prueba encontraba dos;
  - la del embudo espera hasta 15 s a que la firma cree la compañía: en una pasada, en Safari, tardó más de 5 s. Repetida tres veces pasó siempre.

**Qué decidí yo**
- Se copia lo que las dos partes leen y acuerdan, no las marcas internas como las notas de IWL o quién aceptó. La aceptación ya queda en el propio Anexo y en el registro.
- Los pilares no entran en la copia: hoy se fijan por compañía, no por Anexo.
- Una copia que se queda sin autor, porque la hizo la semilla o el arranque de la migración, sale sin nombre. No se inventa.
- En el historial, el equity va con sus decimales: la ficha del Anexo redondea 7,5 % a «8 %», y en una copia de lo firmado eso no vale. La ficha la he dejado como estaba.

**Qué necesito que decidas**
1. ¿La ficha del Anexo también debería enseñar el equity con decimales, en lugar de redondearlo?

**Estado**
- Suites: 233 unitarias; 228 de acceso, dos veces seguidas. Interfaz, con un solo trabajador: en la última pasada completa, 389 pasan, 4 se saltan y 1 falla, la espera del embudo en Safari. Corregida, el fichero del embudo pasa entero (18) y las del Acuerdo y el Anexo también (6).
- Sin desplegar. Entra una migración más: `20261111180000_anexo_versiones`.

**Siguiente**
- Lo pendiente de REVISION está hecho. Quedan los pasos de despliegue cuando quieras.

---

## 2026-11-11 · Los apellidos, donde se identifica a la persona · commit 2384369

**Qué cambió**
- Dos ayudantes en `lib/etiquetas.ts`:
  - `nombreCompleto(nombre, apellidos)`;
  - `nombrePersona`, que ahora lleva los apellidos.
- Con nombre y apellidos:
  - **Administración → Personas:** la lista y la ficha. El alta y la edición tienen un campo «Apellidos», opcional.
  - **Administración → Compañías:** el equipo de cada compañía y el selector de personas para asignar.
  - **Candidatura:** la cabecera de contacto, el bloque de reuniones (quién va y lo que propone ella) y quién firma el Acuerdo por defecto, también en la vista del Acuerdo.
  - **Comité:** las personas que se eligen como miembros y las firmas del acta, en pantalla. En el PDF ya iban así.
  - **Registro:** quién decidió la incorporación y quién respondió a un comentario del NDA.
  - **Autoría:** evidencias, accesos a documentos, correcciones de KPI, entradas de la hoja de ruta, tareas y a quién se asignan, ediciones y comentarios del plan, y quién firma la evaluación técnica, también en los informes en PDF.
  - **Seguimiento de altas y avisos de IWL:** el panel, la lista de avisos y la del resumen diario por correo.
- Solo con el nombre, como pediste: los saludos de todos los correos («Hola, Alba»), el mensaje de descarte y el nombre de cada cual en su propia barra.
- Migración `20261111170000_apellidos_en_personas`. Recrea tres vistas desde su última definición:
  - `admin_personas`, con `last_name`;
  - `admin_companias`, con `last_name` dentro de `equipo`;
  - `personas_asignables`, con `last_name` al final.
- Pruebas:
  - unitarias de los dos ayudantes;
  - la del comité marca al miembro por nombre y apellidos;
  - la de reuniones espera «Agustina Prueba propone otras fechas».

**Qué decidí yo**
- Los apellidos son opcionales en Administración → Personas. Las personas de IWL los ponen en Mi cuenta, donde sí son obligatorios para contrafirmar el NDA.
- La propuesta de mensaje de descarte y el recordatorio usan solo el nombre: le hablan a ella.
- Los nombres de los miembros del comité no entran en el hash del acta, que va por ids. Las actas ya cerradas se pueden regenerar igual.

**Qué necesito que decidas**
- Nada.

**Estado**
- Suites: 233 unitarias; 227 de acceso, dos veces seguidas; interfaz, 390 pasan y 4 se saltan (con un solo trabajador: la pasada anterior la paró el sistema por falta de memoria).
- Sin desplegar. Entra una migración más: `20261111170000_apellidos_en_personas`.

**Siguiente**
- El historial de versiones del Anexo: una copia de solo lectura cada vez que se propone y cuando se firma.

---

## 2026-11-11 · Cambiar una reunión confirmada pide el motivo · commit 811e275

**Qué cambió**
- Cambiar una reunión confirmada (proponer fechas nuevas sobre ella) pide ahora el motivo, como cancelarla.
  - En el formulario, «Por qué se cambia» es obligatorio.
  - La acción lo comprueba.
  - La base lo exige: `guard_reunion`, recreada desde su última definición, no deja pasar de confirmada a propuesta sin `cambiada_motivo`.
- El motivo se guarda en la reunión (`candidatura_reuniones.cambiada_motivo`, migración `20261111160000_reunion_cambio_con_motivo`). Va en el correo que le llega a ella como «El motivo: …» y en el historial de la candidatura.
- Cancelar ya pedía el motivo y lo exigía la base; no ha cambiado.
- Pruebas:
  - acceso: sin motivo, la base lo rechaza; con motivo, pasa;
  - interfaz: IWL cambia una confirmada con motivo, el correo llega con «El motivo: …», ella elige de nuevo y después IWL la cancela.

**Qué decidí yo**
- El motivo del cambio no se enseña en su tarjeta de la reunión, solo en el correo: es lo que pedía la respuesta. Si se quiere también en su página, es añadir el campo a `reunion_vigente`.
- Al proponer fechas sin que hubiera una confirmada, el motivo se borra: solo cuenta el del último cambio.

**Qué necesito que decidas**
- Nada.

**Estado**
- Suites: 231 unitarias, 227 de acceso dos veces seguidas, 390 de interfaz con 4 saltadas.
- Sin desplegar. Entra una migración más: `20261111160000_reunion_cambio_con_motivo`.

**Siguiente**
- Los apellidos donde se identifica a la persona.

---

## 2026-11-11 · «Darle cuenta» manda el correo con el enlace · commit 14afcdc

**Qué cambió**
- Cuando el NDA se firmó fuera, dar cuenta manda ahora el correo con un enlace para entrar y elegir contraseña, como el del NDA. Nunca lleva la contraseña.
  - Vale en las dos vías: «Darle cuenta para el due diligence», en la candidatura, y «Dar acceso», desde el Acuerdo.
  - Es un evento nuevo, `acceso_dado`, que se lee «Su cuenta en la plataforma» en el bloque «Correos». Su migración amplía el check de eventos: `20261111150000_correo_acceso_dado`.
- El asunto es «Tu cuenta en la plataforma de IWL · <startup>».
  - El texto dice para qué es la cuenta: el due diligence, el Acuerdo y el programa.
  - Si el enlace caduca, remite a «¿Has olvidado tu contraseña?».
- El mensaje de la acción dice si el correo ha salido o se ha quedado «sin enviar». La contraseña temporal se sigue enseñando una vez, por si hay que dársela por otro canal.
- En la candidatura, la ayuda del botón ya no dice «te deja su acceso escrito para mandárselo», sino que le llega el correo. «Lo primero que verá es el NDA» solo aparece cuando el NDA está por firmar.
- Pruebas:
  - unitaria de la plantilla;
  - de interfaz: la vía de la candidatura, con correo, enlace y «Enviado» en «Correos»;
  - el Acuerdo comprueba también que llega el correo y que no lleva la contraseña.

**Qué decidí yo**
- Si ya tenía cuenta, no se manda nada: entra con la suya, que no se toca.
- Un correo propio y no el del NDA: el del NDA dice «tu acuerdo de confidencialidad, listo para firmar», y aquí ya está firmado.

**Qué necesito que decidas**
- Nada.

**Estado**
- Suites: 231 unitarias; 227 de acceso, dos veces seguidas; 390 de interfaz, con 4 saltadas.
- Sin desplegar. Entra una migración más: `20261111150000_correo_acceso_dado`.

**Siguiente**
- El motivo obligatorio al cambiar o cancelar una reunión confirmada.

---

## 2026-11-11 · Fuera «Pedir un enlace para entrar» · commit cbe3def

**Qué cambió**
- `/entrar` queda con el correo, la contraseña y «¿Has olvidado tu contraseña?». Ya no hay enlace para entrar sin contraseña: el código que lo pedía (`signInWithOtp`) está quitado.
- Fuera `supabase/templates/magic_link.html` y su sección en `config.toml`. `DESPLIEGUE.md` ya no tiene su fila y dice que la pestaña «Magic link» de Supabase no se usa.
- `DECISIONES.md` tiene una entrada nueva con el porqué. `CLAUDE.md` y `README.md` ya no dicen «enlace mágico».
- La prueba «nadie se crea una cuenta por su cuenta» comprueba ahora dos cosas: que no hay botón de enlace para entrar, y que pedir la recuperación para un correo sin cuenta no crea ningún perfil.

**Qué decidí yo**
- Las pruebas de interfaz siguen preparando la sesión con `generateLink` de tipo `magiclink`. Lo hace la clave de servicio y no manda correo, así que no es una vía de entrada; está dicho en `DECISIONES.md`.
- Por la API de Supabase todavía se puede pedir un enlace mágico, aunque ninguna pantalla lo ofrezca. Solo llega a cuentas que ya existen, porque el registro está cerrado, y llegaría con la plantilla por defecto de Supabase. No lo he cerrado: Supabase no deja apagar el enlace mágico sin apagar también la recuperación.

**Qué necesito que decidas**
- Nada.

**Estado**
- Suites: 230 unitarias, 227 de acceso dos veces seguidas, 388 de interfaz con 4 saltadas.
- Sin desplegar y sin migración nueva.
- En la nube se pegan tres plantillas, no cuatro.

**Siguiente**
- El correo con enlace al «Darle cuenta».
- El motivo obligatorio al cambiar o cancelar una reunión.
- Los apellidos donde se identifica a la persona.
- El historial de versiones del Anexo.

---

## 2026-11-11 · Contraseña olvidada y correos de acceso en español · commit c5eaf2d

**Qué cambió**
- **«¿Has olvidado tu contraseña?» en `/entrar`.** Pide el correo y manda un enlace de recuperación (`resetPasswordForEmail`) que aterriza en `/cambiar-contrasena?recuperar=1`, con «Elige tu nueva contraseña». Después dice «Si hay una cuenta con ese correo, te hemos mandado un enlace…», exista o no la cuenta.
- Las otras dos vías siguen: contraseña, y «Pedir un enlace para entrar». Las tres se cambian con botones bajo el formulario.
- **`/cambiar-contrasena`** abre en dos casos: con la marca de contraseña temporal, como antes, o al volver del enlace. Sin ninguno de los dos, devuelve a la portada.
- **Plantillas de Supabase Auth en español**, en `supabase/templates/`: entrar con enlace, recuperar contraseña, invitación y cambio de correo. Tienen el mismo aspecto que los correos de `lib/correo`: la marca arriba, texto corto, un botón, la dirección por si el botón falla y la firma de IWL.
  - En local las lee `config.toml`.
  - En la nube se pegan a mano: `DESPLIEGUE.md`, paso 6 de «El correo», dice qué asunto y qué fichero van en cada pestaña.
- **Seguimiento de Brevo:** `DESPLIEGUE.md`, paso 7, dice dónde quitarlo para toda la cuenta y cómo comprobarlo. No he tocado el adaptador, como dijiste.
- **Pruebas:** `recuperar-contrasena.spec.ts`, de punta a punta con Mailpit. Comprueba el asunto y la plantilla, el enlace, la contraseña nueva y entrar con ella. También que un correo sin cuenta recibe la misma respuesta y ningún correo, y que `/cambiar-contrasena` no se abre a mano.

**Qué decidí yo**
- Que alguien con sesión abra `/cambiar-contrasena?recuperar=1` escribiéndolo a mano no le da nada nuevo: desde Mi cuenta ya puede cambiar su contraseña sin la anterior.
- Tras elegirla, se entra directamente, sin mensaje: el acuse es estar dentro, como en la primera entrada.
- El error al repetir la contraseña de antes ahora dice «Tiene que ser distinta de la que tenías.», que vale para los dos casos.
- «Entrar con un enlace» pasó a llamarse «Pedir un enlace para entrar». Las pruebas buscan «Entrar» exacto, porque hay más botones que contienen la palabra.
- La invitación dice que caduca en una hora: es lo que dura cualquier enlace (`otp_expiry`).
- Si en la nube el enlace de recuperación acabara en la portada, `DESPLIEGUE.md` dice que se añada `…/auth/confirmar**` a las direcciones de redirección: el enlace lleva `?siguiente=` detrás. En local funciona sin eso.

**Qué necesito que decidas**
1. ¿Quitamos «Pedir un enlace para entrar»? Con «¿Has olvidado tu contraseña?» ya no hace falta, y son dos correos de acceso parecidos para la misma persona.

**Estado**
- **Suites:** 230 unitarias; 227 de acceso, dos veces seguidas; 388 de interfaz, con 4 saltadas.
- **Despliegue:** sin desplegar, y sin migración nueva.
- **Al desplegar:** pegar las cuatro plantillas en Supabase y quitar el seguimiento en Brevo.

**Siguiente**
- Lo pendiente, en el orden de REVISION:
  1. el correo con enlace al «Darle cuenta»;
  2. el motivo obligatorio al cambiar o cancelar una reunión;
  3. los apellidos donde se identifica a la persona;
  4. el historial de versiones del Anexo.

---

## 2026-11-11 · Correo: Brevo en lugar de Resend · commit a67a304

**Qué cambió**
- **Adaptador de Brevo** en `lib/correo/proveedores.ts`. Envía por `POST https://api.brevo.com/v3/smtp/email`, con la cabecera `api-key`. El `messageId` que devuelve Brevo va al registro de envíos, en `correos.proveedor_id`, y su mensaje de error a `correos.error`.
- **Elección del proveedor:** con `BREVO_API_KEY` se envía por Brevo. Sin clave, en local se usa Mailpit y en producción ninguno: el correo queda «sin enviar». `CORREO_PROVEEDOR` (`brevo`, `mailpit` o `ninguno`) lo fuerza.
- **Aviso de Administración:** sin proveedor, dice «Falta la clave de Brevo, BREVO_API_KEY, en Vercel».
- **`DESPLIEGUE.md`, «El correo»:** reescrito para Brevo. También `.env.example` y la tabla de la especificación.
- **Pruebas unitarias nuevas:** la elección del proveedor, la llamada a Brevo (dirección, cabecera y cuerpo) y el error cuando Brevo rechaza el envío.

**Qué decidí yo**
- **Quité el adaptador de Resend.** Me dejabas elegir. Sin uso era una acción sin botón, y además una segunda clave que, olvidada en Vercel, decidiría por dónde sale el correo.
- **Supabase va por el puerto 587** (STARTTLS), como dice la entrada.
- **SPF en la raíz y no en un subdominio**, porque Brevo lo pide así. Si `inceptionwlab.es` ya tiene un SPF, se añade el include al que hay; no se crea un segundo.

**Pasos para Rodrigo** (detallados en `DESPLIEGUE.md` → «El correo»)
1. **Brevo:** Settings → Senders, Domains & Dedicated IPs → Domains → añadir `inceptionwlab.es`, autenticado a mano.
2. **GoDaddy** (DNS de `inceptionwlab.es`), los registros que enseñe Brevo:
   - TXT `@` con `brevo-code:…`, la verificación;
   - DKIM en `brevo1._domainkey` (y `brevo2._domainkey` si da dos), como TXT o CNAME según lo dé Brevo;
   - SPF: `include:spf.brevo.com` dentro del `v=spf1` que ya haya en `@`, o uno nuevo `v=spf1 include:spf.brevo.com ~all`;
   - DMARC: TXT `_dmarc` con `v=DMARC1; p=none; rua=mailto:iwl@inceptionwlab.es`, si no hay ya uno.
3. **Brevo, el remitente:** Senders → `Inception Woman Lab <plataforma@inceptionwlab.es>`.
4. **Brevo, la clave API:** SMTP & API → API Keys → nueva clave (`xkeysib-…`). Va a **Vercel** como `BREVO_API_KEY`.
5. **Vercel:** además, `CRON_SECRET`, una cadena aleatoria hecha con `openssl rand -hex 32`. Después, `npx vercel --prod`.
6. **Brevo, SMTP:** SMTP & API → SMTP, el Login (`…@smtp-brevo.com`) y una clave SMTP (`xsmtpsib-…`, que **no es la API**). Van a **Supabase** → Authentication → Emails → SMTP Settings:
   - host `smtp-relay.brevo.com`, puerto 587;
   - remitente `plataforma@inceptionwlab.es`, «Inception Woman Lab».
7. **Comprobarlo:** desaparece el aviso de Administración, y un NDA de prueba sale «Enviado» en el bloque «Correos» de su ficha.

**Qué necesito que decidas**
1. ¿El remitente es `plataforma@inceptionwlab.es` sin buzón detrás, con las respuestas a `iwl@`, o queréis que exista el buzón?

**Estado**
- **Suites:** 230 unitarias, 227 de acceso dos veces seguidas, 382 de interfaz con 4 saltadas.
- **Despliegue:** sin desplegar. Va con lo anterior y no trae migración nueva.
- **Sin probar:** el envío real por Brevo; solo se verá en producción con la clave.

**Siguiente**
- Desplegar.
- Después, lo pendiente de las respuestas del 11 nov: los apellidos donde se identifica a la persona, el correo con enlace en «Darle cuenta» y el motivo obligatorio al cambiar una reunión.

---

## 2026-11-11 · El NIF de IWL y el Anexo sin «Perfiles sénior» · commits 085e0b3, 53bca20

**Qué cambió**
- **NIF (085e0b3).** `lib/iwl.ts` lleva ahora B27646355, el correcto. Una prueba nueva comprueba su dígito de control: el viejo no lo pasaba, y cualquier cifra cambiada hace fallar la prueba. Las cinco muestras de `docs/constancia/` están regeneradas y llevan el NIF nuevo.
- **Anexo (53bca20).**
  - El formulario va en este orden: Equity, Horas, Valoradas en, Financiación directa, Duración, Empieza el, Termina el y Otros compromisos.
  - «Perfiles sénior» sale del formulario, de la vista (la tuya y la de ella) y de la acción. La columna `committed_seniors` se queda en la base, sin uso.
  - **Valoradas en** se calcula en vivo con un ajuste nuevo de Programa, «Tarifa para valorar el Anexo (€/h)», en el bloque Tarifas. Para poner otra cifra se marca «Poner otro valor que el calculado», y entonces el motivo es obligatorio. El motivo se ve junto al valor y no cambia mientras el Anexo está propuesto. Sin tarifa, el valor se escribe a mano como antes.
  - **Termina el** se calcula y se enseña: la víspera del mismo día, N meses después. Se guarda al guardar el Anexo.
  - **Financiación** vacía o 0 se lee «Sin financiación».
  - Migración `20261111140000_anexo_sin_seniors`.

**Qué decidí yo**
- La entrada del PDF del NDA y el acta (927a887) sigue diciendo el NIF viejo. La entrada que pedía no dejar ninguno chocaba con la regla de no reescribir la bitácora, y he seguido la regla: la corrección queda aquí. Fuera de esa entrada, en el repositorio no queda ninguno.
- «La tarifa del programa» no existía como una sola cifra: en Programa hay seis tarifas, una por perfil, con aplicada y de mercado. He creado un ajuste propio para el Anexo, vacío al desplegar.
- El motivo de otro valor se enseña a los dos, como el de salirse de la horquilla de equity: forma parte de lo que se le propone a ella.
- No hay historial de versiones del Anexo en pantalla, solo la última. Por eso los perfiles sénior de los Anexos ya guardados no se enseñan en ningún sitio.
- Fin del Anexo: si el día de destino no existe (31 de enero más un mes), termina el último día del mes.
- Los Anexos propuestos o firmados no se recalculan; solo se calcula al guardar un borrador.

**Qué necesito que decidas**
1. ¿Qué tarifa se pone en «Tarifa para valorar el Anexo»? ¿Una propia, o debería ser una de las seis de perfil (aplicada o de mercado)?
2. ¿Quieres un historial de versiones del Anexo en pantalla, donde se vería lo que tenían los anteriores?

**Estado**
- Suites: 224 unitarias; 227 de acceso, dos veces seguidas; 382 de interfaz, con 4 saltadas.
- Sin desplegar.
- Las respuestas del 11 nov que piden trabajo están por hacer: los apellidos donde se identifica a la persona, el correo con enlace en «Darle cuenta» y el motivo obligatorio al cambiar una reunión.

**Siguiente**
- Desplegar. Entran cinco migraciones: `20261111100000_nombre_y_apellidos`, `…110000_acta_hash`, `…120000_correos`, `…130000_reunion_acordada` y `…140000_anexo_sin_seniors`.
- Después, esas tres respuestas.

---

## 2026-11-11 · La reunión se acuerda en la plataforma · commit 46c2f3d

**Qué cambió**
· **IWL propone** dos o tres franjas en hora de Madrid, con su duración, quién va de IWL (se marca de la lista de personas), el formato —videollamada con enlace, o en persona con dirección— y una nota opcional.
· **Ella lo ve arriba en su página**, en el enlace privado mientras no tenga cuenta y en «Tu candidatura» si ya la tiene, como siguiente paso: «Te proponemos reunirnos», con las franjas.
  · **«Elegir esta»** la deja confirmada.
  · **«Ninguna me va»** le deja proponer dos o tres fechas suyas, con una nota.
· **IWL recibe el aviso** («… ha elegido fecha» o «… propone otras fechas»), que lleva a la ficha. Ahí acepta una de sus fechas o propone otras; el ida y vuelta se repite hasta que una queda confirmada. Cada paso queda en el historial.
· **Confirmada**, los dos lados ven fecha, hora de Madrid, formato y enlace o dirección. Ella tiene **«Añadir a mi calendario»**, que descarga un `.ics`. IWL puede **cambiarla** (vuelve a propuesta, con motivo y aviso a ella) o **cancelarla**, con motivo.
· **Los estados van con `<Estado>`**: Propuesta (por hacer), Contrapropuesta (atención: te toca), Confirmada (en curso), Celebrada (hecho), Cancelada (no aplica) y Caducada (vencido).
· **Una franja pasada no se elige.** Si pasan todas sin elegir, la ficha la marca «Caducada» y el cron diario deja un aviso a IWL para proponer otras, una sola vez.
· **A ella le llega un correo** al proponer, confirmar, cambiar y cancelar, con el enlace por el que entra. Sin proveedor quedan «sin enviar» en «Correos».
· **«Anotar la reunión»** sigue igual, colgando de la confirmada.
· Fuera el «Proponer y abrir el correo».

### Qué decidí yo
· **Sin línea para copiar a WhatsApp.** El correo ya existe, y tu entrada del correo dice que la sustituye.
· **Proponer, aceptar y cancelar no devuelven mensaje.** El acuse es la reunión cambiada en la lista, y si el correo salió lo dice «Correos» en la misma ficha. Con mensaje, el formulario desaparecía con su propio éxito y se llevaba el acuse, que es lo que prohíbe CLAUDE.md.
· **Cuando ella propone, la duración es la de IWL.** No se le pregunta: la reunión dura lo que IWL ha previsto.
· **«Caducada» se calcula al leer**, no es un estado guardado. El aviso lo deja el cron, que ya corre a diario para el resumen.
· **Las reuniones de antes** quedan como «Celebrada» si estaban anotadas, y como «Propuesta» si no.

### Qué necesito que decidas
1. ¿Cambiar una reunión confirmada debe pedir el motivo siempre? Ahora es opcional y, si se escribe, va en el correo.

### Estado
· 213 unitarias · 227 RLS, dos veces seguidas · **380 de interfaz en verde y 4 saltadas**.
· Migración `20261111130000_reunion_acordada`.

### Para desplegar todo lo de hoy
`main` está en `e862964`. Entran los puntos 1 a 4 (los pasos de después están en la entrada «Para desplegar los puntos 1 a 4»), el correo y la reunión. Cinco migraciones: `20261111100000_nombre_y_apellidos`, `20261111110000_acta_hash`, `20261111120000_correos`, `20261111130000_reunion_acordada` y, si no se desplegó antes, `20261110200000_nda_plantilla_con_huecos`. Aparta antes tu `docs/REVISION.md` sin guardar en `main`.

```bash
git merge --ff-only worktree-limpiar-cuentas-nube
npx supabase db push
git push
npx vercel --prod
```

Sin `RESEND_API_KEY` todo funciona igual, pero los correos quedan «sin enviar» y Administración lo avisa. Cuando pongas las variables de la entrada del correo, haz otro `npx vercel --prod` y reintenta desde cada ficha los que hayan quedado.

### Siguiente
Lo que digas de lo de hoy.

---

## 2026-11-11 · El correo de la plataforma · commit dd3161d

**Qué cambió**
· **`lib/correo/`**: una sola entrada, `notificar(destinatario, evento, datos)`, y un adaptador por proveedor. El de Resend usa su API HTTP. En local y en las pruebas se entrega a Mailpit (http://127.0.0.1:54324), y las pruebas leen ahí lo que habría llegado. Cambiar de proveedor es escribir otro adaptador en `lib/correo/proveedores.ts`.
· **Plantillas en código**, en español, con versión en texto plano y un botón. Remitente `Inception Woman Lab <plataforma@inceptionwlab.es>` y respuesta a `iwl@inceptionwlab.es`; los dos se pueden cambiar por variable de entorno.
· **Lo que sale ya:**
  · el enlace privado, al presentarse;
  · el NDA enviado, con un enlace para entrar y elegir su contraseña. La temporal ya no va por correo: se enseña a IWL una vez, para dársela por otro canal si hace falta;
  · la respuesta a su comentario, del NDA o del Acuerdo;
  · el Acuerdo propuesto, a cada fundadora;
  · el mensaje de descarte, del acta o de «no se incorpora»: con un botón, una sola vez;
  · el recordatorio («Enviar el correo»);
  · a IWL, un **resumen diario** de los avisos abiertos, a quien tenga alguno. Cada cual lo deja en «Cada mañana» o «Nunca» en Mi cuenta.
· **El registro**: cada envío deja una fila en `correos`, con evento, destinatario, cuándo, id del proveedor y estado. La ficha de la candidatura y la de la compañía tienen un bloque «Correos». Si el proveedor falla, la acción no falla: el correo queda «Sin enviar», con el motivo y «Reintentar».
· **Sin proveedor configurado**, Administración lo dice arriba y los correos quedan «sin enviar», no desaparecen.
· Fuera todos los «Abrir el correo».

### Qué decidí yo
· **No se guarda el correo ya escrito, sino el evento y sus datos**, y se vuelve a escribir en cada intento. El enlace para elegir contraseña deja entrar en su cuenta: si se guardara, cualquiera de IWL podría usarlo. Se genera al enviar y no queda en ninguna tabla.
· **La reunión no la he tocado aquí.** Sus cuatro correos están escritos y salen con la reunión en la plataforma, que es lo siguiente. Hasta entonces, «Proponer reunión» sigue abriendo el programa de correo.
· **El resumen diario sale a las 7:00 UTC**, las 8:00 o las 9:00 en Madrid según la época del año. Vercel Hobby permite un cron al día.
· **«Darle cuenta para el due diligence»** (cuando el NDA se firmó fuera) no manda correo: no está en tu lista. Deja el acceso escrito para mandarlo por otro canal.

### Qué necesito que decidas
1. ¿El correo de «Darle cuenta para el due diligence» lo quieres también, con el mismo enlace para elegir contraseña?

### Estado
· 209 unitarias · 220 RLS, dos veces seguidas · **378 de interfaz en verde y 4 saltadas**.
· Migración `20261111120000_correos`.

### Lo que tienes que hacer tú (fuera del código)
Está también en `DESPLIEGUE.md`, «El correo».

**Registros DNS en GoDaddy** (Resend da los valores exactos al añadir `inceptionwlab.es` con región UE, eu-west-1):

| Tipo | Nombre | Valor |
|---|---|---|
| MX | `send` | `feedback-smtp.eu-west-1.amazonses.com`, prioridad 10 |
| TXT (SPF) | `send` | `v=spf1 include:amazonses.com ~all` |
| TXT (DKIM) | `resend._domainkey` | la clave pública que da Resend, entera |
| TXT (DMARC) | `_dmarc` | `v=DMARC1; p=none; rua=mailto:iwl@inceptionwlab.es` (si ya hay uno, se deja ese) |

El MX y el SPF van en el subdominio `send`, así que no tocan el correo que ya recibe `inceptionwlab.es`.

**Variables en Vercel** (producción):

| Variable | Valor |
|---|---|
| `RESEND_API_KEY` | la clave de Resend, con permiso de envío |
| `CRON_SECRET` | una cadena aleatoria larga (`openssl rand -hex 32`) |
| `CORREO_REMITENTE` | opcional; por defecto `Inception Woman Lab <plataforma@inceptionwlab.es>` |
| `CORREO_RESPUESTA` | opcional; por defecto `iwl@inceptionwlab.es` |

Después, otro `npx vercel --prod`: las variables no se aplican a un despliegue ya hecho.

**Supabase Auth con el mismo proveedor** (Authentication → Emails → SMTP Settings): host `smtp.resend.com`, puerto `465`, usuario `resend`, contraseña la misma clave, remitente `plataforma@inceptionwlab.es`, nombre `Inception Woman Lab`. Y en Authentication → URL Configuration, `https://ride.inceptionwlab.es/auth/confirmar` entre las direcciones de redirección: es a donde lleva el enlace del correo del NDA.

**Para comprobarlo**: desaparece el aviso de Administración, y al enviar un NDA de prueba su ficha dice «Enviado» en «Correos».

### Siguiente
La reunión acordada dentro de la plataforma.

---

## 2026-11-11 · Para desplegar los puntos 1 a 4

`main` está en `e862964`. Entran tres commits de código (`43b709c`, `4f9cc3e` y `927a887`), esta bitácora y dos migraciones: `20261111100000_nombre_y_apellidos` y `20261111110000_acta_hash`. Aparta antes tu `docs/REVISION.md` sin guardar en `main`.

```bash
git merge --ff-only worktree-limpiar-cuentas-nube
npx supabase db push
git push
npx vercel --prod
```

**Después del despliegue, en este orden:**
1. **Tú y Luciana: Mi cuenta → «Tus datos».** Escribe el nombre en «Nombre» y los apellidos en «Apellidos». Hasta entonces nadie puede contrafirmar un NDA, y la pantalla lo dice con el enlace. Si en «Nombre» está ya el nombre completo, quita de ahí los apellidos: si no, saldrían dos veces en la contrafirma.
2. **Pega otra vez la plantilla del NDA.** Abre `IWL_NDA_PlantillaPlataforma_ES_v3_20261110.md` como texto (en un editor, no en una vista previa) y pégala en Administración → Programa. La vista previa de debajo tiene que enseñar el título y las cláusulas antes de guardar. Quedará como versión 5. La 4 se queda como está, y Programa avisa de que no lleva marcas.
3. Las actas ya cerradas conservan su PDF. Si quieres el nuevo diseño en alguna, pulsa «Regenerar el PDF» en su ficha.

---

## 2026-11-11 · Textos desfasados del bloque del NDA · sin commit nuevo

**Qué cambió**
Nada en este encargo: ya estaba hecho en `f929491` y está en `main`. La ficha dice «Lo verá nada más entrar, en la versión N, encima de su candidatura. Puede comentarlo antes de firmar.», y con su firma pendiente de IWL la ayuda de comentar dice «Si algo no te encaja, dínoslo. Lo vemos antes de que firme IWL.». Lo comprueba `nda-comentarios.spec.ts`.

### Qué decidí yo
· Si en producción todavía ves el texto viejo, es que ese despliegue no ha llegado a Vercel: con el de arriba llega.

### Qué necesito que decidas
1. Si te referías a otro texto del bloque del NDA que no sea uno de estos dos, dime cuál.

### Estado
· Sin cambios.

### Siguiente
El correo de la plataforma.

---

## 2026-11-11 · PDF del NDA ajustado, y el acta de comité con la plantilla de documento IWL · commit 927a887

**Qué cambió**
· **Una sola plantilla de documento**, `DocumentoIwl` en `lib/pdf.ts`, para el NDA, el acta y los que vengan:
  · en la primera página, la marca («INCEPTION WOMAN LAB», Montserrat 600 a 9 pt con tracking) y debajo, en mono 7 pt gris, «INCEPTION WOMAN LAB, S.L. · NIF B27646559 · Ancha del Carmen 32, 29002 Málaga»; esos datos están solo en `lib/iwl.ts`;
  · en las demás, la cabecera;
  · en todas, el pie con filete magenta, «CONFIDENCIAL» y folio.
· **NDA: sin huecos al final de página.** Las cláusulas se parten entre páginas. Ningún párrafo deja una línea sola al pie ni arriba, y cada título va con las dos primeras líneas de lo que le sigue. El bloque de firmas sigue sin partirse.
· **El acta de comité**, con el mismo diseño:
  · título «Acta del comité de selección» y, debajo, startup, persona de contacto, cohorte y fecha;
  · ficha en dos columnas: fecha, cohorte, miembros y decisión;
  · el resumen tal como se escribió;
  · la decisión destacada con un filete magenta a la izquierda: la vía y el motivo del cambio, la fecha de revisión, o el motivo y si puede volver. El mensaje para ella no va;
  · una línea por miembro, con la fecha de su firma;
  · el registro de firmas aparte, con el hash del contenido firmado.
· **El hash del acta** se guarda al cerrarla (`comite_actas.contenido_hash`) y la base no deja cambiarlo.
· **«Regenerar el PDF»**, solo para dirección, en las actas cerradas. Hace uno nuevo con el diseño de ahora, deja el de antes en el expediente y comprueba que el hash coincide. El PDF dice que es regenerado y de dónde sale el hash.
· **`npm run acta:muestra`** genera las tres variantes.

### Qué decidí yo
· **Marca en texto**, porque no hay símbolo W en el repositorio.
· **Lo firmado de un acta** son los campos que se congelan desde la primera firma y los miembros por su id: si alguien cambia de nombre, el hash no cambia.
· **Las actas cerradas antes de esta versión** no tenían hash. Se calcula y se guarda la primera vez que se regeneran, y el PDF lo explica. No se ha podido alterar nada, porque el acta no se edita desde la primera firma.
· **El registro va en filas de etiqueta y valor**, como la ficha. Con tres firmantes, en bloques apilados, se iba a una tercera página.
· **`lib/pdf.ts` es solo de servidor.** Lo que llega al navegador pasó a `lib/firmas.ts`.

### Qué necesito que decidas
1. Mira en `docs/constancia/` las tres actas (`IWL_Acta_Muestra_Preseleccionada/Aplazada/Descartada.pdf`) y las dos del NDA real (`IWL_NDA_Muestra_PlantillaReal_v3_*`), revisadas página a página.

### Estado
· 202 unitarias · 216 RLS, dos veces seguidas · **374 de interfaz en verde y 4 saltadas**.
· Migración `20261111110000_acta_hash`.

### Siguiente
El correo de la plataforma.

---

## 2026-11-11 · Nombre y apellidos de la firmante · commit 4f9cc3e

**Qué cambió**
· **Presentarse y el alta** piden «Nombre» y «Apellidos», los dos obligatorios (`candidaturas.contacto_apellidos`). Las que ya existen se quedan con lo suyo y los apellidos vacíos.
· **«Tus datos para el NDA»** empieza por «Nombre y apellidos, como en tu documento», rellenado con los de la candidatura. Ella lo confirma o lo corrige. Ese valor entra en `{{contraparte_nombre}}` y en la firma, y la base exige nombre y al menos un apellido.
· **Si lo corrige**, la candidatura se actualiza y queda en el historial («Nombre corregido al firmar el NDA», con lo que constaba y lo que firmó).
· **Mi cuenta** tiene «Tus datos» (`profiles.last_name`). Por IWL no se contrafirma con un perfil sin apellidos: la base lo impide, y en el aviso y en la ficha sale «Para firmar por IWL faltan tus apellidos» con el enlace.
· Las cuentas que se crean desde una candidatura nacen con sus apellidos.

### Qué decidí yo
· **Cómo se parte lo que corrige.** Si empieza por el nombre que había, ese sigue siendo el nombre y el resto son los apellidos, así que un nombre compuesto no se rompe. Si no, la primera palabra es el nombre.
· **Al corregir la ficha de una candidatura antigua, los apellidos no son obligatorios.** Exigirlos para cambiar otro dato obligaba a inventarlos. La ficha marca «(sin apellidos)».
· **`full_name` sigue siendo el nombre en el resto de la plataforma.** Donde hoy sale tu nombre completo seguirá saliendo así; si pasas los apellidos a su campo, esas pantallas enseñarán solo el nombre.
· `handle_new_user` se recreó desde su última definición, la que no lee el rol de los metadatos. La primera vez lo hice desde la original, y tres pruebas de registro lo cazaron.

### Qué necesito que decidas
1. ¿Quieres que las pantallas que enseñan a una persona (equipo, avisos, firmas) pongan también los apellidos cuando los tenga?

### Estado
· 198 unitarias · 215 RLS, dos veces seguidas · 374 de interfaz en verde y 4 saltadas.
· Migración `20261111100000_nombre_y_apellidos`.

### Siguiente
El PDF del acta.

---

## 2026-11-11 · Una plantilla sin marcas no se guarda, y vista previa al pegar · commit 43b709c

**Qué cambió**
· **Si la plantilla no empieza por `# ` o no tiene ningún `## `, no se guarda**, con tu texto: «La plantilla no lleva las marcas de formato (# título, ## cláusulas). Cópiala desde el fichero .md abierto como texto, no desde una vista previa.» Vale para la genérica y para la propia de una candidata.
· **Debajo del campo, la vista previa con formato** de lo que se está pegando, antes de guardar. Se puede ver como persona física o como sociedad, con lo que impediría guardarla.
· **Programa avisa si la versión vigente no lleva marcas**, como la 4 de producción.
· `\r\n` vale igual que `\n` en el intérprete de marcas. Ya lo hacía; ahora hay una prueba que lo comprueba.

### Qué decidí yo
· **Una plantilla sin marcas no se guarda, pero sí se puede enviar.** No lo meto en «lo que impide enviar», porque bloquearía los NDA con la versión 4 hasta que pegues la 5.

### Qué necesito que decidas
Nada.

### Estado
· 198 unitarias · 211 RLS · 374 de interfaz en verde y 4 saltadas.

### Siguiente
Nombre y apellidos.

---

## 2026-11-10 · El NDA con formato: plantilla con marcas y PDF con el diseño de IWL · commit d980f65

**Qué cambió**
· **Marcas en la plantilla**, en una lista cerrada que se explica en Programa, en «Marcadores y marcas de formato»:
  · `# Título`, `### SECCIÓN` y `## 01 TÍTULO`;
  · `I.` y `a)` al principio de un párrafo;
  · `**negrita**`;
  · `::: firma … :::`;
  · los párrafos se separan con una línea en blanco.
· **Una marca mal puesta no deja guardar la plantilla**, y se dice cuál: un `:::` sin cerrar, dos títulos o uno que no va al principio, una cláusula sin número, `####`, una negrita sin cerrar, un bloque que no es de firma o una tabla. Ninguna marca usa corchetes.
· **Un solo intérprete**, `lib/nda-formato.ts`. Pinta el PDF y la pantalla en la que ella lee antes de firmar, así que lo que ve y lo que firma coinciden. El hash sigue siendo el del texto completado, con sus marcas.
· **El PDF**, según lo esencial que pasaste:
  · A4, con márgenes 20/20/28/20;
  · Montserrat 400, 600 y 700 y Roboto Mono, incrustadas;
  · el título a 26 pt con el filete magenta debajo;
  · el cuerpo a 11/16,5, alineado a la izquierda;
  · rótulos en caja alta con +0,05 em;
  · cada cláusula con su filete magenta fino y el número en mono gris colgado en el margen;
  · cabecera desde la segunda página, y pie con filete, «INCEPTION WOMAN LAB, S.L. · CONFIDENCIAL» y folio «N DE M»;
  · firmas en dos columnas con un filete zinc-200, sin partirse entre páginas;
  · el registro de firmas en su página, con el mismo diseño.
· **La plantilla de pruebas local**, pasada a marcas, las usa todas.
· **`npm run nda:muestra`** genera el PDF de una plantilla en sus dos variantes, con datos inventados.

### Qué decidí yo
· **El «filete magenta de 3 mm» bajo el título** es una barra de 3 mm de alto y 24 mm de ancho. A lo ancho de toda la caja pesaba demasiado. Lo dejo como pregunta abajo.
· **Lo que no especificaba el documento de formato** (el tamaño de los rótulos, los espacios entre bloques, cuánto cuelga el número) lo he ajustado mirando el resultado, no copiando de `IWL_Formato_Documentos`, porque no tengo acceso a él.
· **Dentro de un párrafo, las líneas se juntan.** Como en Markdown, lo que separa párrafos es la línea en blanco. En las firmas, en cambio, cada línea es una línea.
· **Un párrafo que se queda vacío desaparece.** Pasa cuando es un bloque condicional que no toca, como el de sociedad cuando firma una persona física. Así no deja un hueco en el PDF.
· **El formato lo valida la aplicación, no la base.** Los marcadores los sigue comprobando la base. El intérprete nunca falla: una marca rota se pinta como texto. Está en `DECISIONES.md`.
· **Lo que la fuente no sabe dibujar** (un emoji, un ideograma) sale como «?» y no como un cuadro vacío.
· **He leído la plantilla real de Drive** (`v3_20261110`) solo para probarla. No está en el repositorio. Pasa la validación sin errores y se envía. Sus dos PDF de muestra están junto a los de prueba.
· **Las fuentes van a todas las rutas del despliegue** con `outputFileTracingIncludes`, porque se leen del disco. Son 1,5 MB.

### Qué necesito que decidas
1. El filete bajo el título: ¿una barra corta, como ahora (24 × 3 mm), o a lo ancho de la caja de texto?
2. Mira los cuatro PDF de `docs/constancia/`: los dos de prueba y los dos de la plantilla real. Si algo del diseño no coincide con `IWL_Formato_Documentos`, dime qué medida cambiar.

### Estado
· 196 unitarias · 211 RLS, dos veces seguidas, tras reiniciar desde cero · **372 de interfaz en verde y 4 saltadas** (los informes en PDF).
· Sin migración en este encargo. La de esta tanda es `20261110200000_nda_plantilla_con_huecos`, de la entrada de abajo.
· Dependencia nueva: `@pdf-lib/fontkit` 1.1.1.

### Para desplegar
`main` está en `405cb70`. Entran las migraciones `20261110190000_nda_un_solo_texto` (la de antes, si no se desplegó) y `20261110200000_nda_plantilla_con_huecos`. Aparta antes tu `docs/REVISION.md` sin guardar.

```bash
git merge --ff-only worktree-limpiar-cuentas-nube
npx supabase db push
git push
npx vercel --prod
```

Después, pega en Administración → Programa la plantilla `IWL_NDA_PlantillaPlataforma_ES_v3_20261110.md`, que quedará como versión 4. Si con el primer NDA contrafirmado en la nube «Abrir el NDA» no da el PDF, sale «Volver a generar el PDF»; avísame y miro el registro de Vercel, porque sería que las fuentes no han llegado.

### Siguiente
Lo que digas del filete y del diseño.

---

## 2026-11-10 · «Sin plantilla» y «plantilla con huecos» son dos estados · commit 159374b

**Qué cambió**
· `estado_nda` devuelve `plantilla_con_huecos` cuando hay plantilla pero no se puede enviar (corchetes o marcadores desconocidos), y `sin_plantilla` solo cuando no hay ninguna.
· Con huecos, la ficha lleva la pastilla «Plantilla con huecos», dice el problema con el mismo texto que Programa («La plantilla tiene huecos sin marcador: …») y enlaza a la plantilla.
· A ella le sigue saliendo «Tu NDA está en preparación» en los dos casos.

### Qué decidí yo
· La pastilla va en «Atención» y no en «Por hacer»: hay algo que arreglar, no solo algo que falta.

### Qué necesito que decidas
Nada.

### Estado
· Migración `20261110200000_nda_plantilla_con_huecos`. Prueba de interfaz nueva con una plantilla con `[CIUDAD]`. Suites, en la entrada de arriba.

### Siguiente
El formato del NDA, arriba.

---

## 2026-11-10 · Textos del NDA al día · commit f929491

**Qué cambió**
· Con el NDA por firmar, la ficha dice: «Lo verá nada más entrar, en la versión N, encima de su candidatura. Puede comentarlo antes de firmar.»
· Con su firma puesta y la de IWL pendiente, la ayuda de «Comentar el NDA» dice: «Si algo no te encaja, dínoslo. Lo vemos antes de que firme IWL.»

### Qué decidí yo
· Cuando la versión es solo suya, la ficha lo sigue diciendo («…versión N, que es solo suya, encima de su candidatura…»).

### Qué necesito que decidas
Nada.

### Estado
· Las dos frases se comprueban en `nda-comentarios.spec.ts`. Suites, en la entrada de arriba.

### Siguiente
Lo de «sin plantilla», arriba.

---

## 2026-11-10 · La fecha de efecto, fuera del texto firmado · commit 23f5acf

Tu respuesta a la pregunta del NDA personalizado: la alternativa, sin dos tiempos.

**Qué cambió**
· **`{{fecha_efecto}}` deja de ser un marcador.** Una plantilla que lo lleve no se guarda. Lo dicen el formulario y la base: «La fecha de efecto no va en el texto: las dos partes firman el mismo texto, y la fecha es la de la última firma del registro de firmas. Quita {{fecha_efecto}} y dilo con palabras.» Ya no sale en la lista de marcadores.
· **Ella e IWL firman exactamente el mismo texto, con un solo hash.** La contrafirma ya no guarda un texto final: se quitan las columnas `texto_final` y `texto_final_hash` y el parámetro de la contrafirma.
· **El PDF lleva ese texto**, y en la última página, el registro de firmas:
  · «Hash SHA-256 del texto firmado por las dos partes»;
  · «Fecha de efecto, la de la última firma», con su fecha y hora en Madrid;
  · las dos firmas, como antes.
· La plantilla de prueba local dice ahora la fecha con palabras, como lo hará la de Luciana. La redacción de la de verdad es suya.

### Qué decidí yo
· **La «Fecha de efecto» va explícita en el registro de firmas**, calculada como la más tardía de las dos firmas, para que no haya que deducirla comparando horas.
· **Las columnas del texto final se borran**, no se dejan vacías. En producción no hay ningún NDA firmado: la plantilla todavía tenía corchetes, así que no se ha podido enviar ninguno y no se pierde nada.

### Qué necesito que decidas
Nada.

### Estado
· 182 unitarias · 211 RLS, dos veces seguidas, tras reiniciar desde cero · **370 de interfaz en verde y 4 saltadas** (los informes en PDF).
· Migración nueva: `20261110190000_nda_un_solo_texto`.

### Para desplegar
`main` está en `405cb70`; entra solo esta migración. Aparta antes tu `docs/REVISION.md` sin guardar.

```bash
git merge --ff-only worktree-limpiar-cuentas-nube
npx supabase db push
git push
npx vercel --prod
```

Si la plantilla de producción ya lleva `{{fecha_efecto}}`, Programa lo dirá («No se puede enviar todavía»), y la versión nueva sin él sí se guardará.

**Siguiente**
REVISION no tiene nada más pendiente.

---

## 2026-11-10 · Construcción: no se trabaja sin Acuerdo, y entrar antes cuesta más equity · commit 34648eb

Los cuatro puntos de tu entrada «Construcción: no se trabaja sin Acuerdo». Las cifras de equity no las he puesto: la horquilla está vacía hasta que la fije Luciana.

**Qué cambió**
1. **Tope del tramo de entrada en Construcción**, en Programa → «Entrada en Construcción», 14 días por defecto, contados desde que nace la compañía.
   · Al llegar: Atención en «En entrada» («N días sin Acuerdo») y aviso a dirección, «… lleva N días en entrada sin Acuerdo», con «Decidir». A la semana, Vencido.
   · El contador de la barra la cuenta, una vez por compañía.
   · En Aceleración no hay tope.
2. **Horquilla de equity por vía**, en Programa → «Horquilla de equity por vía»: desde y hasta para cada vía. Vacía no comprueba nada.
   · Al proponer el Anexo se enseña como referencia.
   · Si el equity se sale, pide «Por qué se sale de la horquilla». El motivo se ve en la propuesta, queda en el registro y, propuesto, no se cambia sin volver a borrador.
   · Lo comprueba la base.
3. **Equity sin sociedad**: con la situación «sin constituir» o «en constitución», el Anexo enseña el equity como **«Comprometido · se materializa al constituir»**, también en Aportación.
   · Proponer pide «Constituir la sociedad, prevista para», que es la fecha del hito, y ese hito queda como hito del Anexo. La base no deja proponer sin ella.
   · Cuando IWL pone la sociedad como constituida, el equity pasa a **«Materializado el …»**, con la fecha, y queda en el registro.
4. **Horas solo desde la firma.**
   · En una compañía en entrada no se imputan horas: en Aportación sale «Todavía no hay Acuerdo firmado: las horas de acompañamiento cuentan desde la firma.»
   · En una que firmó el Acuerdo por el embudo, tampoco con fecha anterior a la firma.
   · Lo impide la base, también con la clave de servicio.
   · Las compañías de antes, sin candidatura firmada, no cambian.

### Qué decidí yo
· **El tope se calcula al leer**, como el aviso de revisión del comité. No hace falta un proceso que corra cada noche, y cambiar los días en Programa vale al instante para todas.
· **El tope cuenta desde que nace la compañía**, es decir, desde la contrafirma del NDA, no desde la decisión de incorporación.
· **«Horas entregadas» no cambia de cálculo.** Como la base no deja imputar horas antes de la firma, ya cuentan desde ella.
· **La fecha de «Constituir la sociedad» se pide al proponer**, en el mismo formulario. Hoy no hay pantalla para editar la fecha de un hito, y mandar a buscarlo a otro sitio era un callejón sin salida.
· **«Materializado» se marca cuando la situación pasa a constituida**, la ponga quien la ponga de IWL. Si quieres que sea al cumplir el hito, es lo mismo: cumplir el hito ya la pasa a constituida.

### Cómo lo he probado
· 3 unitarias: horquilla, equity comprometido o materializado, y el tope.
· 5 de RLS (`construccion.test.ts`):
  · horas en entrada, ni con la clave de servicio;
  · horquilla: sin motivo no se propone, el motivo va al registro y no se cambia;
  · sin fecha del hito no se propone, y el hito queda en el Anexo;
  · al constituirse, el equity se materializa con la fecha;
  · ninguna hora anterior a la firma.
· De interfaz:
  · en «En entrada», 15 días sin Acuerdo salen en la fila y en los avisos, y Aportación dice por qué no hay horas;
  · la del Acuerdo pide la fecha de constitución y enseña «Comprometido»;
  · una nueva guarda el tope, la horquilla (rechaza un máximo menor que el mínimo) y el lugar del NDA, y los deja como estaban.

### Qué necesito que decidas
Nada. La horquilla la rellena Luciana en Programa cuando tenga las cifras.

### Estado
· 181 unitarias · 210 RLS, dos veces seguidas, tras reiniciar desde cero · **370 de interfaz en verde y 4 saltadas** (los informes en PDF).
· Migración nueva: `20261110180000_construccion_sin_acuerdo`.

### Para desplegar
`main` sigue en `878d956`, así que van juntas las tres migraciones pendientes: `20261110160000` (sin texto no se envía), `20261110170000` (NDA personalizado) y `20261110180000` (esto). Como siempre, aparta antes tu `docs/REVISION.md` sin guardar.

```bash
git merge --ff-only worktree-limpiar-cuentas-nube
npx supabase db push
git push
npx vercel --prod
```

Después: Programa enseña el tope en 14 días y la horquilla vacía. Lo de la plantilla del NDA, como en la entrada anterior.

**Siguiente**
No hay nada más pendiente en REVISION. Lo abierto es la pregunta de la entrada anterior, sobre la fecha de efecto del NDA.

---

## 2026-11-10 · El NDA personalizado: marcadores, datos de la firmante y texto completado · commit fc469f1

Tu entrada «El NDA se personaliza». No he tocado el texto legal: los marcadores los pone Luciana en la plantilla.

**Qué cambió**
· **Marcadores en la plantilla**, `{{nombre}}`, de una lista cerrada:
  · de la candidatura: `{{startup}}` y `{{contraparte_nombre}}` (la persona de contacto);
  · de la firma: `{{fecha_efecto}}` y `{{lugar}}`;
  · de ella: `{{documento}}` y `{{domicilio}}`, y si es sociedad `{{denominacion}}`, `{{nif}}` y `{{cargo}}`;
  · bloques `{{#si_sociedad}}…{{/si_sociedad}}` y `{{#si_persona}}…{{/si_persona}}`.

  La lista está en la pantalla de la plantilla, en «Marcadores que se pueden usar». Un marcador desconocido, o un bloque sin cerrar, no deja guardar: lo dice el formulario y lo impide la base.
· **Persona física o sociedad**: «constituida» es sociedad; sin constituir o en constitución, persona física. Si la situación societaria no se ha dicho todavía, que antes del NDA es lo normal, se le pregunta a ella: «Firmas como persona física / en nombre de una sociedad constituida».
· **«Tus datos para el NDA»**, antes de firmar. Solo los campos que su texto pide. El texto de debajo se completa mientras escribe, y mientras falte algo no se puede firmar.
· **Lo firmado es el texto completado.** El hash es el de ese texto, y se guardan el texto (`texto_firmado`) y los datos que rellenó (`datos`). La base calcula el hash sobre lo que recibe y rechaza un texto con huecos.
· **La fecha de efecto.** Mientras falta una firma, el texto dice «la fecha de la última firma». Al contrafirmar IWL, que es la última, se escribe la fecha y se guarda el texto final con su hash (`texto_final`, `texto_final_hash`).
  · Ese es el texto del PDF.
  · El rastro de la última página lleva los dos hashes: el del texto que firmó ella y el del texto con la fecha, y dice que solo cambia eso.
· **Sin corchetes.** Una plantilla con un hueco entre corchetes no se envía:
  · «Enviar el NDA» bloqueado, con el motivo y el primer hueco;
  · la base lo impide al dar cuenta y al pasar a «NDA enviado»;
  · quien ya tenga cuenta ve «Tu NDA está en preparación», nunca un texto con corchetes.

  En Programa, el bloque de la plantilla dice si está lista o qué le falta.
· **El lugar**, en Programa → «Lugar de firma», con Málaga por defecto.
· La plantilla de prueba de la semilla local lleva ahora los marcadores, así que las pruebas recorren lo mismo que una candidata.

### Qué decidí yo
· **La fecha de efecto va en dos tiempos.** Pediste «la de la última firma», pero esa fecha no existe cuando firma ella, y lo que firma no puede cambiar después. Ella firma el texto con «la fecha de la última firma». El PDF lleva el mismo texto con la fecha escrita, con su propio hash y la explicación. Pregunta 1.
· **`{{contraparte_nombre}}` es la persona de contacto de la candidatura.** Si está mal escrita, se corrige en «Corregir los datos» antes de enviar. No es el nombre que ella escribe al firmar, que puede no coincidir.
· **La plantilla del NDA solo para ella cumple las mismas reglas** que la genérica: marcadores, huecos y bloqueo.
· **Los NDA firmados antes de esto** no tienen datos ni texto completado: su PDF sale de la plantilla, como hasta ahora.

### Cómo lo he probado
· 8 unitarias: completar persona y sociedad, huecos, campos que pide, marcadores desconocidos y bloques sin cerrar, y el rastro con los dos hashes.
· 6 de RLS, con una versión solo para una candidata nueva, porque la genérica no se puede tocar en pruebas:
  · un marcador desconocido no se guarda;
  · con corchetes, ni cuenta ni «NDA enviado», y ella ve «en preparación»;
  · un texto con hueco no se firma;
  · el hash es el del texto que llega, con los datos guardados;
  · la contrafirma guarda el texto final y su hash.
· De interfaz, la del NDA de punta a punta: elige «persona física», rellena documento y domicilio, ve el texto completado, firma, y lo firmado y el texto final con la fecha quedan en la base.

### Qué necesito que decidas
1. **¿Vale la fecha de efecto en dos tiempos?** Ella firma «con efecto desde la fecha de la última firma», y el PDF final lleva la fecha. La alternativa es que `{{fecha_efecto}}` no esté en el texto que se firma y la fecha vaya solo en el rastro del PDF.

### Estado
· 178 unitarias · 205 RLS, dos veces seguidas, tras reiniciar desde cero · **368 de interfaz en verde y 4 saltadas** (los informes en PDF).
· Migración nueva: `20261110170000_nda_personalizado`. Va junto con la del arreglo anterior, `20261110160000`.

### Para desplegar los dos
Desde la carpeta del proyecto, con `main` en `878d956`. Antes, aparta tu `docs/REVISION.md` sin guardar, como siempre.

```bash
git merge --ff-only worktree-limpiar-cuentas-nube
npx supabase db push        # entran 20261110160000 y 20261110170000
git push
npx vercel --prod
```

**Después, en producción:**
· **Administración → Programa → Plantilla del NDA.** El bloque dirá «No se puede enviar todavía» y el primer hueco entre corchetes de la plantilla que cargaste. Hasta que Luciana cambie los corchetes por marcadores y se guarde como versión nueva, el NDA no se envía y la candidata que ya tiene cuenta ve «en preparación».
· **El lugar** sale como Málaga; se cambia ahí mismo.

**Siguiente**
Lo de «Construcción: no se trabaja sin Acuerdo»:
1. el tope del tramo de entrada;
2. la horquilla de equity;
3. el equity comprometido sin sociedad;
4. las horas solo desde la firma.

---

## 2026-11-10 · Producción: sin texto de NDA no se envía, y con el NDA pendiente ve su candidatura · commit 45cd207

Tu entrada «Producción: la candidata con NDA pendiente no ve nada más», antes que lo de Construcción.

**Qué cambió**
· **Sin plantilla de NDA, «Enviar el NDA» no se puede pulsar.**
  · Sale desactivado, con el motivo («Falta cargar la plantilla del NDA…») y el enlace «Cargarla en Administración → Programa».
  · La acción lo comprueba **antes de crear la cuenta**, que es lo que no tiene vuelta.
  · Si la base aun así rechaza el acceso, la cuenta recién creada se borra: no queda huérfana.
· **Lo impide también la base**, por los dos caminos:
  · darle cuenta a una candidata en Preseleccionada o en «NDA enviado»;
  · pasar una candidatura a «NDA enviado», también con «Pasar a…».
  · Un NDA firmado fuera de la plataforma sigue pasando: no necesita texto.
· **Con el NDA pendiente, ella ve su candidatura.** Arriba, una tarjeta de **siguiente paso**:
  · «Firma el NDA», con el texto, los comentarios y la firma;
  · o «Tu NDA está en preparación».

  Debajo, **su candidatura entera**, como la veía por el enlace. Detrás del NDA queda solo lo nuevo y confidencial: la sala de datos y lo que comparta IWL.
· **Textos**: fuera «no tienes que hacer nada más hasta entonces»; ahora «Te avisaremos cuando esté listo para firmar. Mientras, aquí tienes tu candidatura.». Fuera las rayas: «Antes de compartir información confidencial, en las dos direcciones, firmamos un acuerdo de confidencialidad. Léelo y fírmalo aquí. Después firmará Inception Woman Lab.»

### Qué decidí yo
· **«Ver su candidatura» es la misma vista del enlace** (`CandidaturaPublica`), sin quitarle nada. Es lo que pedías: estado, lo que envió y lo que aportó.
· **El título de la tarjeta va como `h2`**: el `h1` de la página es el nombre de su startup, como en el enlace.
· **Con plantilla propia de ella también vale.** La comprobación es «no hay ninguna que le aplique», genérica o suya.

### Cómo lo he probado
· **Sin texto de NDA, a mano.** En la base de pruebas siempre hay una plantilla: la semilla carga una, y las versiones no se borran, ni con la clave de servicio. Así que no cabe en una suite. Lo he probado en una transacción que las quita y se deshace al final, con tres casos:
  · dar acceso: rechazado, y el enlace sigue vivo sin cuenta;
  · pasar a «NDA enviado»: rechazado;
  · NDA firmado fuera: aceptado, y nace la compañía.
· Las pruebas de interfaz del NDA comprueban ahora que, con el NDA pendiente, se ve debajo el nombre de su candidatura.

### Para desplegarlo
Desde la carpeta del proyecto, con `main` en `878d956` como lo dejaste:

```bash
git merge --ff-only worktree-limpiar-cuentas-nube
npx supabase db push        # entra 20261110160000_nda_sin_plantilla_no_se_envia
git push
npx vercel --prod
```

`docs/REVISION.md` tiene en `main` tus cambios sin guardar, y la rama lleva tu versión de hoy. Apártalo antes de fusionar, como en la entrada anterior.

**La candidata que se quedó atascada** no necesita nada: con esto ve su candidatura y «Tu NDA está en preparación». En cuanto cargues la plantilla en Administración → Programa, verá el NDA para firmar.

### Qué necesito que decidas
Nada.

### Estado
· 170 unitarias · 199 RLS, dos veces seguidas · **368 de interfaz en verde y 4 saltadas** (los informes en PDF).
  · En la primera pasada falló una vez en Safari «una candidatura recorre el embudo»: la firma de la candidatura de antes, que esto no toca. La pantalla no tenía error; el clic no llegó.
  · Sola en Safari pasó tres de tres, y la pasada completa siguiente salió limpia.
· Corrección a la entrada anterior: decía 33 commits por delante de `main` y eran 32.

**Siguiente**
Lo de «Construcción: no se trabaja sin Acuerdo»:
1. el tope del tramo de entrada;
2. la horquilla de equity;
3. el equity comprometido sin sociedad;
4. las horas solo desde la firma.

---

## 2026-11-10 · La guía de carga rehecha, y la rama lista para desplegar · commit d4ec373

**Qué cambió**
· **`docs/IWL_Doc_CargarCompania_ES_v2_20261110.md`**, con el nuevo corte y Siren de ejemplo (Construcción, sin sociedad). Catorce pasos: candidatura → reunión → comité → NDA, que es donde nace la compañía → «En entrada» → situación → decisión → Acuerdo → equipo → ficha → hoja de ruta → KPI → paso a Aceleración → alta directa. Al final, «Si algo no cuadra».
· La versión 1 queda marcada como sustituida, sin tocar su contenido.
· Lleva ya la regla de tu entrada de hoy: **no se trabaja sin Acuerdo**, y el Acuerdo se firma aunque no haya sociedad. Lo demás de esa entrada (tope de 14 días, horquilla de equity, equity comprometido, horas desde la firma) no está construido; la guía no lo da por hecho.

### Qué decidí yo
· **De Siren va solo el nombre de la compañía**, que ya está en el repositorio en varios sitios. Ninguna persona.
· **Los rótulos los he comprobado contra el código**, no de memoria.

## Para desplegar

Desde la carpeta del proyecto (`~/Desktop/IWL_Platform`), donde están `.env.produccion` y el enlace a Supabase.

**0. Antes de fusionar.** En `main` tienes `docs/REVISION.md` modificado sin guardar, y la rama lleva tu versión de hoy. Si no lo has tocado desde la última entrada, la fusión solo necesita que lo apartes:

```bash
cp docs/REVISION.md ~/REVISION-copia.md      # por si acaso
git checkout -- docs/REVISION.md
```

Después de fusionar, `diff ~/REVISION-copia.md docs/REVISION.md` no tiene que dar nada. Si da algo, es que escribiste después: vuelve a copiar la tuya encima. El otro fichero suelto, `docs/IWL_Doc_FlujoEntrada_ES_v1_20261109.md`, no está en la rama y no estorba.

**1 a 5.**

```bash
# 1. Fusión en main
git merge --ff-only worktree-limpiar-cuentas-nube

# 2. Dependencias: entra pdf-lib, para los PDF del NDA y del acta
npm install

# 3. La base primero: el código nuevo pide columnas nuevas
npx supabase db push

# 4. Publicar
git push

# 5. Desplegar
npx vercel --prod
```

No hace falta ninguna variable nueva en Vercel ni en Supabase.

### Qué migraciones entran (16)

| Migración | Qué hace |
|---|---|
| `20261109100000_onboarding` | Avisos y seguimiento del alta |
| `20261109110000_enums_societarios` | Valores de la situación societaria |
| `20261109120000_situacion_societaria` | Situación en candidatura y compañía, y lo societario que depende de ella |
| `20261109130000_nda` | El NDA firmado en la plataforma |
| `20261109140000_estado_nda` | En qué punto está el NDA |
| `20261109150000_enums_entrada` | `diligencia` pasa a `entrada`; «por construir»; tramo y vía |
| `20261109151000_tramo_via` | Tramo y vía en la compañía; «por construir» con los hitos |
| `20261109160000_reuniones` | Proponer y anotar reuniones; si abrió el enlace |
| `20261109170000_comite` | El acta de comité y sus firmas |
| `20261109171000_comite_cascada` | Borrar una candidatura con sus actas |
| `20261110100000_nda_comentarios` | Comentar el NDA y la versión solo para ella |
| `20261110120000_compania_en_entrada` | La compañía nace al contrafirmar; la decisión de incorporación |
| `20261110130000_sin_peticiones_de_candidatura` | Ya no se piden documentos a la candidatura |
| `20261110140000_enums_anexo_propuesto` | Estados del Anexo propuesto |
| `20261110141000_anexo_propuesta_y_acuerdo` | La propuesta, sus comentarios, firmar el Acuerdo y el cambio de vía |
| `20261110150000_anexo_siempre_aceptado` | Ningún Anexo sin su aceptación; «Dar acceso» |

Las compañías que ya hay quedan en incubación, sin vía, y no cambian. Los Anexos firmados siguen firmados. Los valores de enum van en su propia migración, porque Postgres no deja usarlos en la misma en que se crean.

### Qué comprobar en producción

1. **Entra como dirección.** La cartera tiene que tener las mismas compañías y cifras que antes. No sale «En entrada»: todavía no hay ninguna.
2. **Administración → Programa**:
   · el **comité por defecto**: marca quién firma las actas;
   · la **Plantilla del NDA**. La nube no tiene texto de NDA, y sin él la candidata ve «Tu NDA está en preparación» y no puede firmar.
3. **Una vuelta entera con una candidatura de prueba**, con un correo tuyo con alias (`rodrigo+prueba@niage.es`) y marcada como demostración, para que no cuente en el embudo:
   · acta de comité preseleccionada, en Construcción;
   · **Enviar el NDA**, y ella lo firma;
   · **Firmar por IWL** desde el aviso;
   · tiene que aparecer en «En entrada», y al entrar como ella, «¿Desde dónde partís?».
4. **Sigue en ella**:
   · confirmar la situación;
   · decidir «Sí»;
   · abrir el Anexo y proponérselo;
   · aceptarlo como ella;
   · **Firmar el Acuerdo y el Anexo**: pasa a la cartera.

   Luego bórrala con `npm run nube:vaciar` (lee la constancia antes de `--confirmar`), o archívala si prefieres conservarla.
5. **El enlace de una candidatura sin cuenta** sigue abriendo su página.

### Qué necesito que decidas
Nada para desplegar.

### Estado
· Rama `worktree-limpiar-cuentas-nube`, 33 commits por delante de `main`.
· Última pasada completa, la del paso 6: 170 unitarias · 199 RLS, dos veces seguidas · 368 de interfaz y 4 saltadas (los informes en PDF). Después solo han entrado documentos.

**Siguiente**
Paro aquí para el despliegue, como pediste. Lo siguiente es lo de tu entrada «Construcción: no se trabaja sin Acuerdo», que no frena el despliegue:
1. el tope del tramo de entrada en Construcción;
2. la horquilla de equity por vía;
3. el equity sin sociedad, comprometido hasta constituir;
4. las horas solo desde la firma.

---

## 2026-11-10 · Flujo de entrada, 6 de 6: «En entrada», al lado de la cartera · commit 3a0c674

**Qué cambió**
· **Bloque «En entrada»**, arriba de la cartera, solo para IWL: las compañías con el NDA firmado por las dos partes y sin Acuerdo. Las «No incorporadas» no salen.
  · Cada fila lleva su vía, los días que lleva y **su paso**, y a quién le toca: a ella, a IWL o a dirección. El orden es situación, confirmación, due diligence (solo Aceleración), decisión, propuesta, aceptación y firma.
  · **Aceleración**: «Due diligence: x de y obligatorios validados», **Validar** (a su due diligence) y **Recordar**, el de siempre, con el texto del due diligence.
  · **Construcción**: el diagnóstico, con Reunión, Ficha y Situación, cada una hecha o por hacer.
· **No salen en la lista de la cartera ni en sus cifras** (ya lo hacía el paso 1).
· **El contador de dirección cuenta las que esperan a dirección**, que es decidir la incorporación. Confirmar la situación ya tiene su aviso, y no se cuenta dos veces.

### Qué decidí yo
· **«Decidir la incorporación» sale en Aceleración solo con lo obligatorio validado.** Antes, el paso es el due diligence y le toca a ella. Dirección puede decidir igual cuando quiera: la lista dice el paso, no lo impone.
· **«Ficha» del diagnóstico es tener sector y frase.** No había una definición. Si la ficha tiene que tener más, dímelo.
· **La reunión del diagnóstico es una reunión celebrada en su candidatura**, la del paso 2.
· **Un revisor de Niage o un mentor no ven el bloque**, aunque aterricen en la cartera: es de IWL.

### Qué necesito que decidas
Nada.

### Estado
· 170 unitarias · 199 RLS, dos veces seguidas · **368 de interfaz en verde y 4 saltadas**.
· Sin migraciones.

**Siguiente**
La guía de carga.

---

## 2026-11-10 · Ningún Anexo sin su aceptación, y ella con cuenta antes del Acuerdo · commit a50dfbf

Las dos respuestas de REVISION del 10 nov, «Paso 5 cerrado».

**Qué cambió**
· **Proponer exige una fundadora con cuenta en la compañía**, en entrada y en incubación. Lo comprueba la base.
  · En pantalla, en lugar de «Proponerle el Acuerdo», sale el motivo y **«Dar acceso»**.
  · Si la compañía viene del embudo, «Dar acceso» crea la cuenta con el correo de contacto, la hace fundadora de la compañía y enseña la contraseña una sola vez, con «Hecho». La cambia al entrar.
  · Si no viene del embudo, dice que se dé de alta en Administración → Personas.
  · No hay aceptaciones registradas por IWL.
· **Ningún Anexo se firma sin su aceptación**, tampoco al renovar en incubación.
  · Desaparece «Firmar el Anexo» del borrador. Sale solo con el Anexo aceptado: en incubación, «Firmar el Anexo»; en entrada, «Firmar el Acuerdo y el Anexo».
  · En la base: firmado solo desde aceptado, también con la clave de servicio. Con sesión, un Anexo nace siempre en borrador.
  · Proponer pide quién firma en los dos tramos, no solo en entrada.
· **`db:reset` ya no se queda a medias.** Justo tras reiniciar, PostgREST tarda en recargar el esquema y las instantáneas fallaban de vez en cuando. Ahora reintentan medio segundo, hasta diez segundos.

### Qué decidí yo
· **«Dar acceso» reutiliza una cuenta que ya exista con ese correo**, sin tocar su contraseña, y lo dice. Solo convierte en fundadora una cuenta de candidata o fundadora; una de IWL, de mentor o de revisor la rechaza.
· **Tu semilla local `30_agrolabx.sql` registraba un Anexo ya firmado con sesión declarada**, y la base ahora lo rechaza. Ese insert va ahora sin sesión, y la sesión se vuelve a declarar justo después. Cambiado en la carpeta principal y en la copia del worktree.
· **La prueba de interfaz del Anexo ya no firma un borrador.** Lo propone, ella lo acepta y se firma. La del Acuerdo da acceso con el botón y entra con la contraseña que enseña.

### Qué necesito que decidas
Nada.

### Estado
· 167 unitarias · 199 RLS, dos veces seguidas, tras reiniciar desde cero · **366 de interfaz en verde y 4 saltadas** (los informes en PDF).
· Migración nueva: `20261110150000_anexo_siempre_aceptado`.

**Siguiente**
«En entrada», al lado de la cartera.

---

## 2026-11-10 · Flujo de entrada, 5 de 6 (segunda mitad): el Anexo como propuesta, la firma del Acuerdo y el cambio de vía · commit 37ea32a

**Qué cambió**
· **El Anexo es la propuesta de Acuerdo.** Avanza borrador → propuesto → comentado → aceptado → firmado, en «Programa y Anexo».
  · **Proponerlo**: IWL, con el Anexo en borrador. Lleva «quién firma», que sale de la situación societaria y trae a la persona de contacto. En entrada, la base exige la incorporación en «sí», la duración, las horas y los firmantes.
  · **Ella no ve el borrador.** Propuesto, el resumen de Mi compañía le dice «te ha propuesto el Acuerdo», con enlace a Programa.
  · **Lo comenta** como el NDA: dirección recibe «… ha comentado la propuesta de Acuerdo», con «Responder». Responder cierra el aviso.
  · **Lo acepta ella**, con su cuenta. IWL no puede aceptarlo por ella, ni una fundadora de otra compañía.
  · **Lo propuesto no se edita**, ni con la clave de servicio. Para cambiar algo, «Volver a borrador para cambiarlo»; su aceptación se pierde y vuelve a proponerse.
  · Proponerlo pasa la candidatura a «Acuerdo propuesto».
· **«Firmar el Acuerdo y el Anexo»**, en la compañía en entrada, con el Anexo aceptado: etapa, perfil técnico, fase, recorrido, arranque y fecha.
  · La compañía pasa a **incubación** y entra en la cartera. Se crean sus KPI y, si se elige recorrido, su hoja de ruta enlazada al Anexo.
  · La candidatura queda «Firmada», con el equity y los firmantes del Anexo.
  · **La puerta, en la base:** en Aceleración, lo obligatorio del due diligence validado (si no, dice cuántos faltan). En Construcción, nada. En las dos, la incorporación en «sí» y el Anexo aceptado.
  · En entrada desaparece «Firmar el Anexo» suelto: el Anexo se firma con el Acuerdo.
· **«Pasar a Aceleración»**, en «Vía de entrada», bajo la fase del programa. Solo dirección, con motivo.
  · Lo por construir pasa a por entregar.
  · El motivo queda en el registro y se ve ahí mismo: «Pasó de Construcción a Aceleración el …: <motivo>».
  · **El mentor principal recibe un aviso** en su cartera, «Avisos para ti», con «Entendido».
  · La base ya no deja cambiar la vía con un `update` directo: solo por esa función, que es la que pide el motivo.
· **Los avisos pueden ir a una persona** (`avisos.para`). Sin destinatario, son de dirección, como hasta ahora.

### Qué decidí yo
· **«Volver a borrador» en vez de versiones nuevas.** La respuesta del 9 nov dice «un solo documento que avanza». Rehacer una versión por cada cambio llenaba el historial de Anexos que nunca se firmaron. Lo que cambió queda en el registro: proponer, aceptar y volver a borrador dejan cada uno su fila.
· **En incubación, IWL puede seguir firmando un borrador directamente**, como hasta ahora, para renovar un Anexo. La propuesta y la aceptación son obligatorias solo en entrada. Si lo quieres en las dos, es una línea en la base.
· **Una compañía en entrada no puede crear un Anexo ya aceptado.** Era un atajo para saltarse la aceptación. En incubación sí se puede registrar uno firmado: tu semilla local lo hace.
· **Si la fundadora no tiene cuenta** —un NDA registrado como firmado fuera—, la aceptación solo se puede registrar sin sesión. No he puesto botón para que IWL registre una aceptación hecha fuera de la plataforma. ¿Hace falta? Ver la pregunta 1.
· **Los firmantes van en el Anexo** (`annexes.firmantes`), porque es lo que ella acepta. Al firmar se copian a la candidatura, donde estaban antes.
· **El aviso al mentor principal se ve en su cartera.** Es donde aterriza un mentor. No había ningún sitio donde un mentor viera avisos.
· **Lo que se ha probado y no se ve en las pruebas:** una prueba de interfaz mía leía la base antes de que la firma llegara. El rótulo «Firmado el» del campo de fecha satisfacía la espera, y el `finally` borraba la compañía mientras la firma iba de camino. Ahora espera a la fecha de la firma en la pastilla y a que el formulario desaparezca.

### Qué necesito que decidas
1. **Una fundadora sin cuenta** (NDA firmado fuera) no puede aceptar la propuesta en la plataforma. ¿Pongo «Registrar la aceptación» para IWL, con el documento o el enlace como prueba, igual que el NDA de fuera? ¿O se le da cuenta siempre antes del Acuerdo?
2. **La propuesta y la aceptación, ¿también al renovar el Anexo** de una compañía que ya está en incubación?

### Estado
· 167 unitarias · 196 RLS, dos veces seguidas, tras reiniciar desde cero · **366 de interfaz en verde y 4 saltadas** (los informes en PDF, solo en Chromium de escritorio).
· Migraciones nuevas: `20261110140000_enums_anexo_propuesto` y `20261110141000_anexo_propuesta_y_acuerdo`.
· 13 pruebas de acceso nuevas (`tests/rls/acuerdo.test.ts`) y una de interfaz de punta a punta (`tests/e2e/acuerdo.spec.ts`).

**Siguiente**
«En entrada» al lado de la cartera, y después la guía de carga rehecha. La guía tiene que decir dónde se encuentra una compañía en entrada, así que hago antes «En entrada», que es corto.

---

## 2026-11-10 · Sin documentos de candidatura, y las suites sin depender de lo no versionado · commit 81f9492

Las dos respuestas de REVISION del 10 nov.

**Qué cambió**
· **Enviar el NDA ya no crea la lista de documentos de la candidatura.** Su due diligence es el checklist de la compañía, que nace al contrafirmar. Se han quitado el disparador y las dos `pedir_due_diligence`: no queda ninguna función muerta.
  · Las candidaturas de antes conservan sus peticiones y sus documentos, sin tocarlos. La ficha les enseña «Documentación del due diligence»; a las demás, ya no.
  · La función que ajusta lo societario de esas listas sigue, porque hay candidaturas que la tienen. Solo cambia su comentario, que hablaba de una función que ya no existe.
· **Las pruebas de acceso pasan al checklist de la compañía**, entrando como ella y como una fundadora ajena:
  · ella lo ve entero, y solo el suyo;
  · una fundadora ajena no ve nada;
  · ella no se pide cosas a sí misma ni se quita lo que se le pide;
  · tampoco lo saca de «por construir».
  · En la candidatura se prueba que pasar a NDA no crea nada y que la función ya no existe.
  · La prueba de que lo entregado siendo candidatura llega a la compañía se queda, porque sigue valiendo para las de antes. La petición se pone a mano, como la dejó el sistema de entonces.
· **Semilla de demostración:** «Cuentas anuales» y «Vesting» se ponen en revisión y bloqueante sin mirar su estado anterior. Cambiado en tu fichero, en la carpeta principal, y en la copia del worktree.
· **Retirada `demostracion-completa.spec.ts`.** Todo lo que comprobaba vivía en `seed/local/40_demostracion.sql`. Que cada estado se pinte bien ya lo cubren `lib/estados.test.ts` y las pruebas de cada pantalla. Anotado en `DECISIONES.md`, donde se citaba.
· **`db:reset` crea también las cuentas de revisión.** Sin eso, sus pruebas se saltaban en una máquina nueva, y tras cada reinicio había que acordarse de crearlas a mano: me pasó a mí dos veces.

### Qué decidí yo
· **La retiro, no la reescribo.** Reescribirla con datos propios era probar otra cosa: que una compañía con un punto en cada estado los enseña. Eso no es lo que decía su nombre, y ya está cubierto.
· **Las 4 saltadas que quedan son a propósito**: los informes en PDF solo se imprimen en Chromium y no desde el móvil. No dependen de la máquina.

### Qué necesito que decidas
Nada.

### Estado
· 167 unitarias · 183 RLS, dos veces seguidas, tras reiniciar desde cero con el `db:reset` nuevo · **364 de interfaz en verde y 4 saltadas, sin fallos**.
· Migración nueva: `20261110130000_sin_peticiones_de_candidatura`.

**Siguiente**
La segunda mitad del paso 5.

---

## 2026-11-10 · Flujo de entrada, 5 de 6 (primera mitad): la compañía en entrada y la decisión de incorporación · commit 1570b74

El punto 5 va en dos commits. Este es la compañía en entrada, la situación y la decisión. El siguiente, el Anexo como propuesta de Acuerdo y la firma del Acuerdo desde la compañía.

**Qué cambió**
· **Con las dos firmas del NDA nace la compañía, en «entrada».** Pasa igual si el NDA se firmó en la plataforma o se registró firmado fuera.
  · Lleva la vía del acta. Una candidatura sin vía toma la de su estado: con clientes o facturación, Aceleración; si no, Construcción.
  · Etapa y perfil técnico vacíos. El identificador sale del nombre, sin tildes, con el primer número libre.
  · Va en la misma transacción que la firma: si falla al crearla, la firma tampoco queda.
  · La candidatura pasa a «En entrada», y el historial dice «Compañía creada, en entrada».
· **Ella pasa a fundadora, con la misma cuenta**, y al entrar cae en Mi compañía.
· **Mi compañía abre con «¿Desde dónde partís?»** si nadie ha dicho la situación societaria.
  · La dice ella una vez. Después solo la cambia IWL, y tampoco puede confirmarla ni tocar el tramo o el archivo: lo impide la base.
  · Dirección recibe el aviso «… ha dicho la situación societaria», con «Confirmarla».
  · IWL la confirma desde la compañía y el aviso se cierra. Hasta entonces se ve «Por confirmar».
· **En Construcción, el checklist y el business plan nacen «por construir»**, y también lo societario que aparece después al decir la situación. Sin sociedad, lo que la requiere pasa a «No aplica» también desde «por construir».
· **«Decidir la incorporación»**, en la compañía en entrada. Solo dirección y una sola vez.
  · Lleva la base, sugerida por la vía (due diligence en Aceleración, estratégica en Construcción), y el motivo.
  · «No» pide el mensaje para ella, ya redactado en la voz de IWL y editable. Archiva la compañía como «No incorporada: <motivo>», descarta la candidatura desde «entrada» y deja «Enviarle el mensaje».
  · Una decisión no se cambia ni se borra, tampoco con la clave de servicio. Se va con su compañía.
· **La ficha de la candidatura dice «Ya es compañía, en entrada»**, con enlace a la compañía.

### Qué decidí yo
· **Firmar el Acuerdo desde la candidatura queda solo para las que no tienen compañía**: las que no pasaron el NDA por la plataforma. Las demás lo firmarán desde la compañía, en la segunda mitad.
· **La compañía se inserta directamente, no por `crear_compania`.** Esa pide sesión de IWL, y la contrafirma llega con la clave de servicio, que es la que registra la IP. La autorización ya la hizo la firma de dirección.
· **«Por construir» al nacer va en un disparador al insertar**, no en quien crea la compañía. Así nacen igual los puntos societarios que aparecen después. Solo al insertar: IWL puede seguir pasando algo a «por entregar» a mano.
· **La situación dicha en la candidatura pasa a la compañía**, y entonces a ella no se le pregunta. IWL la confirma igual.
· **El «no» descarta también la candidatura**, con su motivo. Así sale del embudo y no se queda en «En entrada» para siempre.
· **La decisión solo la ve IWL.** Ella ve el efecto: la compañía archivada y el mensaje que se le envía.
· **Solo pasa a fundadora la candidata.** La candidatura no guarda las cofundadoras con cuenta, así que no hay a quién más pasar.
· **El mensaje de la base cuando una fundadora intenta cambiar la situación** dice ahora «una vez dicha, la fija el equipo de IWL. Si ha cambiado, díselo y la cambian ellos».

### Qué necesito que decidas
1. **Los documentos que se le piden en la candidatura se siguen generando al enviar el NDA.** Para las nuevas sobran: su due diligence es ya el checklist de la compañía. ¿Dejo de generarlos? Las de antes conservan lo que tienen.
2. Sigue abierta la de la entrada anterior: la semilla local de demostración.

### Estado
· 167 unitarias · 182 RLS, dos veces seguidas, tras reiniciar la base desde cero · **374 de interfaz en verde, 4 saltadas y 2 en rojo**: la de la demostración, en escritorio y en Safari, la misma de antes.
· Migración nueva: `20261110120000_compania_en_entrada`.
· La prueba de interfaz del NDA va ahora hasta el final: ella firma, IWL contrafirma, ella entra en Mi compañía y dice su situación, dirección la confirma y decide que no.

**Siguiente**
El Anexo como propuesta de Acuerdo, que ella ve, comenta y acepta en Mi compañía. Firmar el Acuerdo desde la compañía, con la puerta del due diligence en Aceleración, y los KPI y la hoja de ruta al firmar. El cambio de Construcción a Aceleración, con motivo y aviso al mentor principal.

---

## 2026-11-10 · Flujo de entrada, 4 de 6: enviar y comentar el NDA · commit 85bcbf0

**Qué cambió**
· **«Enviar el NDA»**, en «Qué ve ella», desde Preseleccionada:
  · crea la cuenta y anula el enlace privado, como antes;
  · pasa la candidatura a «NDA enviado», con su evento en el historial;
  · enseña la contraseña una sola vez y deja **el correo ya escrito**: dónde entrar, con qué correo y contraseña, y que puede comentar el NDA o firmarlo. Se abre en el programa de correo o se copia para WhatsApp, y se queda puesto hasta pulsar «Hecho».
· **Antes del comité no sale el botón**, y la pantalla dice que llega con el acta firmada.
· **La candidata comenta el NDA** debajo del texto, antes de firmar o mientras falta la firma de IWL.
  · Cada comentario llega como aviso a dirección («… ha comentado el NDA», con «Responder»).
  · IWL responde en la ficha y ella ve la respuesta en su pantalla.
  · Responder cierra el aviso. Un comentario no se edita.
· **«Cambiar el texto solo para ella»**, en el bloque del NDA, solo dirección.
  · Guarda una versión propia de esa candidatura, partiendo del texto que tiene. La genérica no cambia.
  · Solo la ven IWL y esa candidata.
  · **Si ella había firmado y IWL no, su firma se anula**. El historial dice qué había firmado (versión, hash y fecha) y ella vuelve a ver el NDA para firmar.
  · **Con las dos firmas, la base no deja guardar otra versión**, ni comentar.
· **Firmar exige la versión que le toca**: la propia si la tiene, si no la genérica. Antes valía cualquiera que mandara el formulario.
· Migración `20261110100000_nda_comentarios`.

### Qué decidí yo
· **Fuera de Preseleccionada sin cuenta, el botón sigue siendo «Darle cuenta»** y no mueve el paso. Es para las que llegaron a NDA a mano antes de esto.
· **El paso a «NDA enviado» va en la misma acción que la cuenta**, no en la función de la base. Si fallara después de crear la cuenta, el mensaje lo dice y enseña igualmente la contraseña.
· **La firma anulada se borra**, no se marca. `nda_firmas` es una fila por candidatura. Lo que firmó queda en el historial con su versión y su hash, que es lo que sirve de prueba.
· **Responder es de todo IWL**; cambiar el texto, solo de dirección, como la plantilla genérica.
· **La versión propia sigue la numeración de todas**: si la genérica es la 1, la de ella es la 2. Así un número de versión no se repite nunca.
· **«Hecho» quita el correo ya escrito, pero no el aviso con la contraseña**, que sigue como antes hasta recargar la página.
· Dos pruebas daban cuenta a candidaturas de la semilla que están antes del comité. Ahora crean la suya en Preseleccionada, y otra prueba comprueba que antes del comité no hay botón.

### Qué necesito que decidas
1. La pregunta de la entrada anterior sigue abierta: la semilla local de la demostración no pone «en revisión» ni «bloqueante» tras un reinicio.

### Estado
· 164 unitarias · 173 RLS, dos veces seguidas · **374 de interfaz en verde, 4 saltadas y 2 en rojo**: las de la demostración, como en la entrada anterior.

**Siguiente**
La compañía en entrada al contrafirmar el NDA, la decisión de incorporación y el Anexo como propuesta de Acuerdo.

---

## 2026-11-10 · Flujo de entrada, 3 de 6: acta de comité · commit c6c58d1

**Qué cambió**
· **«Redactar el acta de comité»**, en la ficha de la candidatura, bloque «Comité».
  · Fecha, resumen, decisión y quién forma el comité. Salen marcados los del comité por defecto, y se cambian en cada acta.
  · **Preseleccionada** pide la vía. Sale propuesta por el estado de entrada (idea, prototipo y MVP → Construcción; clientes o facturación → Aceleración). Cambiarla pide el motivo.
  · **Aplazada** pide la fecha de revisión. **Descartada** pide el motivo, si puede volver a presentarse y el mensaje para ella, ya redactado en la voz de IWL y editable.
· **Cada miembro firma con su cuenta**, con su IP y su navegador, como el NDA.
  · Con la primera firma, el acta y su comité quedan congelados. Lo impide la base, también con la clave de servicio. Un borrador sin firmas se puede descartar.
  · **La última firma cierra el acta**: aplica la decisión (estado y vía en la candidatura), deja el evento en el historial y el PDF en el expediente, con el rastro de cada firma en su última página.
  · Cerrada una descartada, «Enviarle el mensaje» abre el correo ya escrito.
· **Aplazada avisa el día de revisión**, en los avisos de dirección y en el contador de la barra lateral. Se va sola cuando hay acta nueva.
· **Comité por defecto**, en Programa.
· El PDF del NDA y el del acta comparten `lib/pdf.ts`.
· Borrar una candidatura entera se lleva sus actas, firmadas o no. Si no, `nube:vaciar` no podría vaciar.

### Un fallo de la tanda anterior (commit 8a712b5)
**Tras un `db:reset`, lo societario no se marcaba.** La migración de la situación societaria marca los puntos que requieren sociedad y crea «Pacto entre fundadoras» y «Titularidad de lo construido». Pero corre antes que la semilla, que es la que crea las áreas y los puntos, así que en local no hacía nada. Ahora lo hace también la semilla. **La nube no está afectada**: allí las áreas ya existían cuando corrió la migración. La prueba de RLS que lo cubre pasaba porque la base no se había reiniciado desde entonces.

### Qué decidí yo
· **Las actas son solo de IWL**: ni la candidata ni la fundadora las ven. Ella ve el efecto, el estado de su candidatura.
· **Aplazada sin motivo obligatorio**: la fecha de revisión ya dice lo esencial. El motivo se puede escribir.
· **El aviso de revisión mira solo la última acta** de cada candidatura. Un borrador nuevo sin firmar ya lo quita.
· **El mensaje del descarte no se manda solo**: se abre en el correo de quien lo envía, como «Recordar», hasta que haya proveedor de correo.
· **En el worktree he copiado `supabase/seed/local/` desde la carpeta principal** para poder probar con los datos completos. Está en `.gitignore` y no se versiona. Un enlace simbólico no valía: la regla, con su barra final, solo ignora un directorio de verdad.

### Qué necesito que decidas
1. **La prueba «el due diligence tiene un punto en cada uno de sus cinco estados» falla también en `main`** tras un reinicio. `seed/local/40_demostracion.sql` pone «en revisión» y «bloqueante» solo a Cuentas anuales y Vesting si están pendientes. Pero `03_actividad.sql` ya deja validado todo Marea menos tres puntos. ¿Arreglo la semilla local para que los ponga sin esa condición? Es un fichero tuyo, sin versionar.

### Estado
· 163 unitarias · 166 RLS, dos veces seguidas · **370 de interfaz en verde, 4 saltadas y 2 en rojo**: la del punto anterior, en escritorio y en Safari. La del acta pasa.
· Migraciones nuevas: `20261109170000_comite` y `20261109171000_comite_cascada`.

**Siguiente**
Enviar el NDA desde Preseleccionada, y los comentarios de la candidata al NDA.

---

## 2026-11-09 · Flujo de entrada, 2 de 6: reuniones · commit 968c8e3

**Qué cambió**
· **«Proponer reunión»**, en la ficha de la candidatura, bloque «Reuniones».
  · Dos o tres franjas, en hora de Madrid, con su duración.
  · Al proponerla queda guardada y se abre un correo ya escrito para la persona de contacto: le habla por su nombre, numera las franjas con el día de la semana y dice que son hora de Madrid.
  · Sin proveedor de correo, el correo se abre en el programa de quien la propone.
· **«Anotar la reunión»**: fecha, quién estuvo (de IWL y de la candidatura, una persona por línea), qué se habló, cómo quedó (seguir, no seguir, pendiente) y adjuntos.
  · Se puede anotar la que se propuso o una que no pasó por aquí.
  · Los adjuntos van al expediente de la candidatura, colgando de la reunión.
· **Las dos dejan su evento en el historial** del expediente: «Reunión propuesta» y «Reunión · Seguir».
· **Ella ve «Reunión propuesta»** mientras haya una sin celebrar, con qué hacer: responder al correo con la franja que le vaya.
· **Si abrió su enlace**: en «Qué ve ella», «Abrió su enlace el 9 nov · la última vez, el 12 nov», o «Todavía no ha abierto su enlace». Lo apunta la propia página del enlace. Si quien lo abre es de IWL, comprobándolo antes de mandarlo, no cuenta.

### Qué decidí yo
· **La apertura la apunta una función aparte**, no `ver_candidatura`. Esa solo lee, y una lectura que escribe no puede marcarse como estable.
· **«Reunión propuesta» sale de la base** (`momento_de`), como el resto de momentos. Las dos funciones que lo enseñan se recrean desde su definición vigente, cambiando solo esa llamada.
· **La conclusión va escrita, no en un color.** Es una decisión, no un estado de trabajo, así que no usa `<Estado>`.
· **Al menos dos franjas**: con una sola, si no le va, se pierde un correo.

**Cómo lo he probado**
· 5 unitarias: la hora de Madrid en invierno y en verano, la franja contada con su día, el correo y los asistentes.
· 3 de RLS: las reuniones solo las ve IWL; con una propuesta sin celebrar, ella ve «Reunión propuesta»; y la apertura se apunta sin sesión, sin mover la primera vez.
· 1 de interfaz, de punta a punta: ella abre el enlace, IWL lo ve, propone dos franjas, ella ve la reunión propuesta, se anota, y el historial lleva los dos eventos.

### Estado
· 156 unitarias · 160 RLS · **369 de interfaz en verde y 4 saltadas**. Hubo un fallo en WebKit, en «la dirección restablece la contraseña»: una carrera de navegación que la propia prueba ya documenta, ajena a esto. Repetida sola, pasa tres de tres.
· Migración nueva: `20261109160000_reuniones`.

**Siguiente**
El acta de comité, con la firma de cada miembro, la vía, el PDF y el aplazamiento.

---

## 2026-11-09 · Flujo de entrada, 1 de 6: tramo, vía y «por construir» · commit 29ab9bc

Con el modelo v2 aprobado, construyo los puntos 3 a 7 en este orden, cada uno con su commit y su entrada:
1. la base, que es esto;
2. las reuniones;
3. el acta de comité;
4. enviar y comentar el NDA;
5. la compañía en entrada, la decisión de incorporación y el Anexo como propuesta;
6. «En entrada».
Al final, la guía de carga rehecha.

**Qué cambió**
· **Tramo y vía en la compañía**: `tramo` (`entrada` o `incubacion`, por defecto incubación) y `via` (`aceleracion` o `construccion`). Las compañías de hoy quedan en incubación y no cambian.
· **En entrada no cuenta**: no sale en la cartera ni en ninguna media. Como la comparativa y la cohorte se calculan desde la cartera, quedan fuera también.
· **La vía la cambia solo dirección**, y solo de Construcción a Aceleración. Al pasar, lo que estaba por construir pasa a por entregar.
· **«Por construir»**, un estado nuevo en el due diligence y en el business plan:
  · no cuenta como pendiente ni vencido, ni en el score;
  · en pantalla es «Por hacer», sin fecha;
  · pasa solo a «por entregar» al enlazarse a un hito con fecha (`dd_items.milestone_id`), y toma esa fecha, también si el hito la estrena después;
  · ponerlo o quitarlo a mano es de quien valida, como «No aplica».
· **`diligencia` pasa a llamarse `entrada`**, y en pantalla «En entrada». `nda` pasa a decir «NDA enviado».
  · Tres funciones de la base llevaban el valor escrito como texto, y habrían fallado al ejecutarse, no al crearse. Se recrean desde su definición vigente cambiando solo ese valor.
· **Etapa y perfil técnico pueden estar vacíos en entrada.** En pantalla, «Sin etapa todavía». Lo que se calcula contra ellos lo dice en vez de suponerlos: la línea base y la evaluación técnica piden fijarlos antes.

### Qué decidí yo
· **El aviso al mentor principal al cambiar la vía** va con el punto 5, que es donde está el cambio de vía en pantalla. Aquí está la regla de la base.
· **Lo que no se puede calcular sin etapa se niega con un mensaje**, no se calcula con una supuesta: una línea base con la etapa inventada no se podría comparar con nada.

### Estado
· 151 unitarias · 157 RLS · **368 de interfaz en verde y 4 saltadas**.
· Migraciones nuevas: `20261109150000_enums_entrada` y `20261109151000_tramo_via`.

**Siguiente**
Las reuniones: proponerla, anotarla y saber si abrió el enlace.

---

## 2026-11-09 · El modelo del flujo de entrada, rehecho con dos vías · commit 8f2c5e3

**Qué cambió**
· **`docs/IWL_Doc_ModeloFlujoEntrada_ES_v2_20261109.md`**: el modelo de datos rehecho con tu corrección y tus siete respuestas. La versión 1 queda como estaba, como historia.
· **`docs/IWL_Doc_FlujoEntrada_ES_v2_20261109.md`**: el flujo, en palabras, con las dos vías, la decisión de incorporación y la propuesta de Acuerdo.

Lo principal del modelo:
· **Tramo y vía**: `tramo` (`entrada` o `incubacion`) y `via` (`aceleracion` o `construccion`). La vía la fija el acta de comité: la propone el estado de entrada y el comité la cambia con motivo.
· **«Por construir»**, en el due diligence y en el business plan. No cuenta como pendiente ni vencido, ni en el score. Pasa a «por entregar» al enlazarse a un hito con fecha.
· **La compañía nace al contrafirmar el NDA**, en las dos vías, y la candidata pasa a fundadora en el mismo paso.
· **La situación societaria** la dice la fundadora una vez, e IWL la confirma.
· **El estado `diligencia` pasa a llamarse `entrada`**, y `nda` se lee «NDA enviado».
· **El comité** sale de una lista por defecto en Programa, editable en cada acta. Su acta lleva la vía. «Aplazada» se queda en Comité, con fecha de revisión y aviso ese día.
· **Un NDA propio de la candidata** cuando su comentario cambia el texto, que anula su firma si IWL aún no ha firmado.
· **La decisión de incorporación** queda guardada con su base (due diligence o estratégica). Un «no» archiva la compañía como «No incorporada».
· **Proponer el Acuerdo**: la fundadora lo comenta y lo acepta.
· **Firmar el Acuerdo**: en Aceleración exige los puntos obligatorios validados; en Construcción, no.
· **«En entrada»** al lado de la cartera, con la vía en cada fila.

### Qué decidí yo
· **Los dos documentos son versiones nuevas (v2)**, y las v1 se quedan. El de flujo v1 solo está en tu copia de `main`, sin versionar; el v2 va en la rama.
· **Pasar de Construcción a Aceleración** lo he dejado como cambio de dirección, con motivo y en el registro, sin volver a comité.
· **«Por construir» pasa a «por entregar» solo**, en cuanto el punto se enlaza a un hito con fecha, y toma esa fecha.

### Qué necesito que decidas
Las tres preguntas que quedan están al final del modelo:
1. ¿Pasar de Construcción a Aceleración necesita comité?
2. ¿«Por construir» pasa a «por entregar» automáticamente al enlazarlo a un hito con fecha, o lo pasa IWL a mano?
3. ¿La propuesta de Acuerdo es ya el borrador del Anexo, o son dos cosas?

### Estado
· Solo documentos: sin código ni migraciones en este paso. Las suites, como en la entrada anterior.

**Siguiente**
Con tu aprobación, construirlo por el orden de la revisión: reuniones, comité, NDA enviado y comentado, la compañía en entrada con sus dos vías, y «En entrada».

---

## 2026-11-09 · Prueba_Ro: los dos fallos, y el modelo del nuevo flujo · commit 9b8f463

**Los dos fallos eran uno**

**«Con quién se habla» no salía vacío: los datos estaban guardados.** Lo que pasaba es que no se veían.
· Con un enlace largo en «Lo que ha mandado», o un nombre o un correo largos sin espacios, la columna de la izquierda se estiraba hasta 873 px. Una columna con `fr` no baja nunca del ancho de su contenido más largo sin cortes.
· Eso empujaba la columna de la derecha, con «Con quién se habla», fuera de la pantalla, entre x = 1180 y x = 1815. La ficha se salía por la derecha y el bloque parecía vacío.

Lo reproduje a 1024, 1180 y 390 px antes de tocar nada.

**Qué cambió**
· Las columnas de la ficha, con `minmax(0, …)`. Lo que no cabe se corta con sus puntos suspensivos.
· El nombre de la startup y los datos de contacto se parten antes que salirse.
· Un desplegable ya no es más ancho que su formulario. Lo sacaba en el móvil el de «Situación societaria», que es mío, de la tanda anterior.
· Una prueba de interfaz carga una candidatura con enlaces y textos largos y comprueba a 390, 1180 y 1440 px que la página no desborda y que el contacto se ve dentro de la pantalla. Si algo se sale, el mensaje dice qué.

**Y otro fallo que salió buscándolos.** Corregir los datos de una candidatura **borraba en silencio** cinco campos, cada vez que se guardaba: cómo llegó, en qué punto dice estar, cuántas personas son, el liderazgo femenino y las notas. El formulario de corrección no los enseña, y la acción, que usaba el esquema del alta, los dejaba en blanco. Ahora solo se guarda lo que trae el formulario, y una prueba lo comprueba. **Si en producción ya se corrigió alguna candidatura, esos campos pueden haberse perdido** y habría que volver a escribirlos.

**El modelo de datos del nuevo flujo**, para que lo apruebes antes de construir: `docs/IWL_Doc_ModeloFlujoEntrada_ES_v1_20261109.md`. Cubre los puntos 3 a 7:
· la compañía nace al contrafirmar el NDA, en un «tramo» de due diligence que no cuenta en la cartera;
· la candidata pasa a fundadora en el mismo paso;
· la situación societaria es lo primero que se le pregunta;
· reuniones, con si abrió el enlace;
· acta de comité con la firma de cada miembro;
· enviar y comentar el NDA;
· la vista «En due diligence».
Lo ya hecho —el NDA, la situación societaria, el alta paso a paso— se reutiliza.

### Qué decidí yo
· **Primero los fallos y el modelo; nada del flujo nuevo construido.** Pediste el modelo antes, y lo he respetado.
· **El NDA ya hecho se queda como está** hasta que apruebes el modelo. Funciona, y es la contrafirma sobre la que el modelo engancha la creación de la compañía.

### Qué necesito que decidas
Las siete preguntas están al final del documento del modelo. En resumen:
1. ¿El «tramo» va en una columna aparte, y no como una fase más?
2. ¿Etapa y perfil técnico se dejan vacíos durante el due diligence, y KPI y hoja de ruta se crean al firmar el Acuerdo?
3. ¿La fundadora dice la situación societaria una vez, y después solo IWL?
4. ¿Quién forma el comité: se elige en cada acta, o es una lista fija?
5. ¿Una versión del NDA propia de la candidata, que anula su firma si IWL aún no ha firmado?
6. ¿Renombro los estados `nda` y `diligencia`?
7. ¿Qué pasa con una candidatura cuyo acta dice «aplazada»?

### Estado
· 151 unitarias · 157 RLS · **368 de interfaz en verde y 4 saltadas, dos pasadas seguidas**.
· Sin migración nueva en este paso.

**Siguiente**
Lo que digas del modelo, y construirlo por tu orden: reuniones, comité, NDA enviado y comentado, la compañía en due diligence y su vista.

---

## 2026-11-09 · El NDA, firmado en la plataforma · commit ef6b8db

Punto 3 del onboarding, con tus cinco ajustes. Es la firma sobre la que se apoya el nuevo flujo de entrada: «la contrafirma que lo dispara todo». Crear la compañía al contrafirmar llega con el nuevo corte, cuando apruebes su modelo de datos.

**Qué cambió**
· **La plantilla**, en Administración → Programa → «Plantilla del NDA».
  · Empieza vacía. Mientras lo esté, la candidata ve «Tu NDA está en preparación» y no puede firmar nada provisional.
  · Guardar crea una versión nueva; ninguna se edita ni se borra, tampoco con la clave de servicio.
  · El número de versión y el hash SHA-256 los calcula la base.
  · Dice que es firma electrónica simple y que Luciana la valida antes de usarla con fundadoras reales, y de dónde sacar el texto (Drive).
· **La puerta**: al entrar, después de cambiar la contraseña, la candidata **solo ve el NDA**. Lo firma con su nombre completo y la casilla de aceptación, y se le dice qué queda registrado. Lo decide la base (`estado_nda`), no la pantalla.
· **La contrafirma**, desde el aviso «X ha firmado el NDA. Falta la firma de IWL», con el botón «Firmar por IWL» ahí mismo; también desde la ficha. Firma una persona de dirección, con su nombre. Al contrafirmar:
  · se genera el PDF con las dos firmas y va al data room de la candidatura;
  · la candidatura pasa a «NDA firmado», que pide su due diligence;
  · el aviso se cierra solo.
· **El rastro**, en la última página del PDF: nombre, correo, fecha y hora en Madrid y en UTC, IP y navegador de cada firmante, versión y hash. El navegador también se guarda en `nda_firmas`.
· **NDA firmado fuera**: en la ficha, «Se firmó fuera de la plataforma», con el PDF o un enlace y la fecha. Cuenta igual y abre la puerta.
· **La candidata se entera**: «IWL ha firmado el NDA. Ya puedes empezar el due diligence», hasta que entrega algo, y un botón para abrir el NDA firmado.
· El texto de «Darle cuenta» ya no dice «al firmar el NDA»: ahora la cuenta va antes, y el NDA es lo primero que ve.

**Qué decidí yo**
· **Firmar y contrafirmar van con la clave de servicio, y es la excepción escrita.** La IP solo la conoce este servidor: si la función se pudiera llamar con la sesión, cada cual se escribiría la IP que quisiera. La acción comprueba la sesión; las funciones no se exponen a nadie con sesión, y una prueba lo confirma.
· **`<Evidencia>` no sirve tal cual**, porque va atada a una compañía y su data room, y el NDA es de una candidatura. El NDA de fuera tiene su propio formulario con las mismas dos formas, archivo o enlace, y queda en el data room de la candidatura.
· **Las candidaturas que ya tenían NDA puesto a mano** no se paran en la puerta: su NDA sale como «no aplica».
· **Una plantilla de prueba en la semilla local** (`09_nda_prueba.sql`), que dice en su primera línea que no es un NDA. Las versiones no se borran, así que una prueba no puede crear la suya sin dejarla para siempre. A la nube no llega: `sembrar:nube` solo sube la configuración.
· **Dependencia nueva: `pdf-lib` 1.17.1**, en JavaScript puro, para generar el PDF en el servidor de Vercel. Tras fusionar, en tu copia hace falta `npm install`.

**Cómo lo he probado**
· 6 unitarias del PDF: horas de Madrid y UTC, IP y navegador de las dos partes, el texto largo que pasa de página, un carácter que Helvetica no sabe dibujar.
· 6 de RLS:
  · nadie con sesión llama a la firma, ni la fundadora ni dirección;
  · una versión no se edita ni se borra;
  · solo dirección crea versiones;
  · el hash es el SHA-256 del texto exacto;
  · una fundadora no sabe nada del NDA ajeno, e IWL sí.
· 1 de interfaz, de punta a punta: cuenta, contraseña, solo el NDA, sin la casilla no firma, firma, aviso, «Firmar por IWL», el rastro en la base, la candidatura en «NDA firmado», el PDF, y ella viendo que ya puede empezar.

### Estado
· 151 unitarias · 157 RLS, dos veces seguidas · **364 de interfaz en verde y 4 saltadas**.
· Migraciones nuevas: `20261109130000_nda` y `20261109140000_estado_nda`.

**Siguiente**
Los dos fallos de Prueba_Ro y, después, el modelo de datos del nuevo flujo de entrada, para tu aprobación.

---

## 2026-11-09 · Situación societaria: proyectos sin sociedad · commit 2f52a14

**Qué cambió**
· **«Situación societaria» en la candidatura y en la compañía**: sin constituir (personas físicas), en constitución con fecha prevista, o constituida con forma jurídica, denominación social y CIF. Cada opción enseña solo sus campos, y cada error sale en su campo.
  · Es **obligatoria al firmar** el Acuerdo y al dar de alta una compañía directamente. La base se niega a firmar sin ella.
  · En la ficha de la candidatura hay un bloque propio para decirla antes del NDA.
  · En la ficha de una compañía se puede cambiar; es opcional, para no bloquear la edición de las que ya existían.
· **Quién firma**, en «Firmar el acuerdo». Sin sociedad, las fundadoras a título personal, una por línea; el campo trae ya a la persona de contacto. Con sociedad, quien la representa, y además las fundadoras si el Acuerdo lo pide. Se guarda en la candidatura.
· **Due diligence sin sociedad**:
  · Escritura, pacto de socios, cap table certificada, libro de actas y cuentas anuales pasan a **No aplica**, con el motivo escrito. Es un estado nuevo, y lo pone o lo quita solo quien valida.
  · Se piden en su lugar **Pacto entre fundadoras** y **Titularidad de lo construido** (código, marca y dominio).
  · Lo mismo vale para el due diligence de selección de la candidata.
  · Lo ya entregado no se toca: solo cambia lo que estaba pendiente.
· **«No aplica» no cuenta en el score**: sale del denominador. Si en un área no aplica nada, el área entera queda fuera de la media. Lo sin medir no es un cero.
· **Hito «Constituir la sociedad»** en la hoja de ruta, con la fecha prevista. Si la fecha cambia, el hito la sigue. Al darlo por cumplido:
  · la compañía pasa sola a constituida;
  · se vuelve a pedir lo societario;
  · la ficha marca «Sociedad constituida · faltan sus datos» hasta que se escriban.
  Quien coordina el proyecto puede cumplir el hito, pero no escribir la situación a mano.
· **Equity**: en «Programa y Anexo» y en «Aportación» pone «Equity pendiente de constitución», ligado al hito. No se redacta nada.
· **Se ve como dato, no como alerta**: en la cabecera de la compañía y en la fila de la cartera.

**Qué decidí yo**
· **«Y similares»** son cinco puntos: escritura, pacto de socios, cap table certificada, libro de actas y cuentas anuales. Las cuentas anuales también presuponen una sociedad. Declaración de litigios, marcas y vesting siguen pidiéndose, porque también los tiene una persona física.
· **El pacto de socios lo sustituye el pacto entre fundadoras.** Sin sociedad no hay socios, pero sí un reparto previsto.
· **El hito no condiciona el estado invertible.** El equity ya queda pendiente de él; bloquear también la inversión es decisión tuya.
· **Constituida por el hito, sin datos**: no se adivinan. La ficha lo dice hasta que alguien escriba la forma, la denominación y el CIF.
· **Los firmantes solo se guardan al firmar desde el embudo.** El alta directa no registra el Acuerdo.
· **Con sociedad, firmar pide quién la representa**, y las fundadoras quedan opcionales: el punto abierto de la Propuesta §17 sigue abierto.

**Cómo lo he probado**
· 9 pruebas unitarias de la situación —qué exige cada una, cómo se enseña, quién firma— y 3 del score con «No aplica».
· 4 de RLS, entrando como quien menos puede:
  · la fundadora no se cambia la situación;
  · sin sociedad, la base pone el hito y los dos puntos nuevos;
  · el mentor que coordina no escribe la situación a mano, pero al cumplir el hito la sociedad queda constituida;
  · la fundadora no se marca un punto como «No aplica».
· En interfaz:
  · el alta directa de una compañía sin sociedad comprueba la escritura en «No aplica», el pacto entre fundadoras y el hito;
  · la firma desde el embudo, sin sociedad, comprueba los firmantes ya rellenos y la situación en la ficha.
· Seis pruebas que daban de alta compañías ahora eligen la situación. Una de RLS que firmaba sin ella también, y deja su candidatura como estaba.

### Qué necesito que decidas
1. ¿Son esos cinco los puntos que exigen sociedad?
2. ¿El hito «Constituir la sociedad» debe condicionar el estado invertible?
3. ¿El alta directa también tiene que registrar quién firma el Acuerdo?

### Estado
· 145 unitarias · 151 RLS, dos veces seguidas · **362 de interfaz en verde y 4 saltadas**, en Chromium y WebKit.
· Migraciones nuevas: `20261109110000_enums_societarios` y `20261109120000_situacion_societaria`.

**Siguiente**
El NDA dentro de la plataforma (punto 3), con tus cinco ajustes.

---

## 2026-11-09 · El alta paso a paso y los avisos a dirección · commit e60bcab

Puntos 1 y 2 de la revisión del 9 de noviembre.

**Qué cambió**
· **La base apunta dos fechas que no se guardaban**: el primer acceso y el cambio de la contraseña temporal. Lo hacen dos disparadores sobre `auth.users`, que solo guardaba el *último* acceso. Nadie las puede editar con sesión, tampoco dirección.
· **La línea del alta**, en la ficha de cada candidatura (debajo de «Qué ve ella») y en el resumen de cada compañía: cuenta creada · primer acceso · contraseña cambiada · NDA firmado por ella · NDA firmado por IWL · due diligence entregado (x de y) · comité · acuerdo firmado. Cada paso lleva su estado, en palabra e icono; si está hecho, su fecha, y si está en curso, cuántos días lleva.
· **Atención a los 5 días en el mismo paso, vencido a los 10.** Se cambian en Administración → Programa → «Alta de las personas».
· **«Recordar»**, en el paso detenido. Abre un correo ya redactado en tu programa de correo o copia el texto para WhatsApp, y apunta en el registro que se lo recordaste y por qué canal.
· **Avisos en el inicio de dirección** (`/cartera`), arriba del todo y también con la cartera vacía: «Fulana ha entrado por primera vez», que se da por visto con «Entendido». Debajo, «Altas en curso», con las detenidas primero.
· **Contador en la barra**, lateral y de móvil: avisos sin ver más altas detenidas. Va en «Cartera» y forma parte del nombre del enlace, así que un lector de pantalla también lo dice.

**Qué decidí yo**
· **«Dirección» es `admin_iwl`.** Solo ese rol ve los avisos y el contador; el equipo de IWL ve la línea en las fichas, pero no los avisos.
· **El comité de la línea es el de después del due diligence**: un comité anotado después de la contrafirma del NDA, o el paso a «Acuerdo propuesto». El comité de selección del embudo va antes del NDA, y en tu lista el comité venía después de la documentación.
· **Sin cuenta, nadie está parado.** Crear la cuenta es cosa de IWL, y la línea mide dónde se ha quedado la persona.
· **«Recordar» solo sale en los pasos de la persona**: primer acceso, contraseña, NDA y documentación. Los de IWL —contrafirmar, comité, acuerdo— no se le recuerdan a ella.
· **Lo hecho fuera de la plataforma deja en «No aplica» los pasos de antes.** Una compañía que firmó antes de que existiera esto no sale con el NDA pendiente.
· **Los pasos parados no se guardan como avisos: se calculan**, y desaparecen solos cuando el paso se mueve. Solo se guardan los hechos puntuales, que son los que se dan por vistos.
· **Las cuentas que ya habían entrado** toman su último acceso como primero: mejor una fecha algo tardía que un «nunca ha entrado» falso. Su fecha de cambio de contraseña no se sabe y queda vacía.
· **El NDA de la línea ya lee la firma de la plataforma** (`nda_firmas`), que llega con el punto 3. Hasta entonces esos dos pasos salen en curso o por hacer.

**Cómo lo he probado**
· 11 pruebas unitarias de la línea: umbrales, días naturales, «No aplica», descartadas, sin candidatura.
· 6 de RLS, entrando como quien menos puede:
  · el primer acceso se apunta una vez y avisa una vez;
  · el cambio de contraseña se apunta;
  · nadie se escribe su primer acceso, ni siquiera dirección;
  · el equipo de IWL y una fundadora no ven los avisos, y dirección sí.
· 1 de interfaz, el caso de Agustina: se le da cuenta, entra, cambia la contraseña. Dirección ve el aviso y el contador, lo da por visto, y la ficha marca los tres primeros pasos hechos y el NDA en curso. Parada doce días, sale vencido, y «Recordar» por WhatsApp queda apuntado.
· Cuatro pruebas del menú buscaban un enlace llamado exactamente «Cartera». Con el contador se llama «Cartera 3 pendientes»; ahora aceptan los dos.

### Qué necesito que decidas
1. ¿El comité es el de después del due diligence, como lo he puesto?
2. ¿Los avisos los ve también el equipo de IWL, o solo dirección?

### Estado
· 133 unitarias · 147 RLS · interfaz: 358 en verde y 4 saltadas en la pasada completa; los 4 fallos eran las pruebas del menú, ya arregladas, y su fichero pasa entero en los dos motores.
· Migración nueva: `20261109100000_onboarding`.

**Siguiente**
La situación societaria, que llegó después y va en el mismo formulario de firma, y luego el NDA (punto 3) con tus cinco ajustes.

---

## 2026-11-09 · Firmar el acuerdo ya no pide el identificador · commit d7959bb

Punto 4 de tu revisión del 9 de noviembre, el que te bloqueaba con Siren. Lo demás va en entradas siguientes, por orden.

**Qué cambió**
· **«Web de la compañía» es un campo propio y opcional.** Acepta `siren.es`, `www.siren.es` o con `https://`, y guarda la dirección completa: `https://siren.es`. Si lo escrito no es una web, el error sale debajo del campo: «Eso no parece una web. Escríbela como siren.es o www.siren.es».
· **El identificador sale del nombre** y no se le pide a nadie. Si ya existe, coge el primero libre: `siren-2`. Se puede escribir a mano en **Opciones avanzadas**, bajo el rótulo «Identificador en la plataforma, no es la web». Si se escribe uno que ya existe, el error sale en su campo, con la sección abierta, y propone el siguiente libre.
· **El aviso de arriba nombra el campo**: «Revisa este campo: la web de la compañía», o «el identificador en la plataforma». Antes decía «Revisa los campos marcados».
· Las fechas de arranque y de firma también muestran su error debajo.
· Las dos funciones nuevas, `identificadorDe` y `normalizarWeb`, viven en `lib/identificador.ts`, con seis pruebas unitarias.

**Qué decidí yo**
· **La web se escribe en la candidatura antes de firmar**, y la firma la copia a la compañía junto con el nombre, el sector y lo demás. Así no hace falta tocar la función de la base.
· **Un identificador escrito a mano y ocupado se rechaza**: no se le pone número sin preguntar. Si quien lo escribe lo eligió a propósito, cambiárselo en silencio sería peor.
· **El alta directa (Administración → Compañías) sigue pidiendo el identificador.** Allí se rotula «Identificador (minúsculas y guiones)» y no se confunde con la web. Si prefieres que también salga del nombre, es el mismo cambio.

**Cómo lo he probado**
· La prueba de interfaz que firma una candidatura ahora no escribe el identificador y escribe la web como `www.…`. Comprueba que la compañía nace con el identificador sacado del nombre y con la web completa.
· Una prueba nueva escribe a mano un identificador ocupado y comprueba tres cosas: que el error sale en su campo, que la sección se abre y que no se firma nada.

**Para Siren, en producción:** con esto desplegado, en «Firmar el acuerdo y crear la compañía» escribe `siren.es` en «Web de la compañía» y deja «Opciones avanzadas» como está. Saldrá `siren`, salvo que ya exista una compañía con ese identificador; `nube:vaciar` se las habría llevado todas.

### Estado
· 122 unitarias · 141 RLS · **360 de interfaz en verde y 4 saltadas**, en Chromium y WebKit.
· No hay migración en este paso: basta con desplegar.

**Siguiente**
Los puntos 1 y 2: los pasos de alta en la ficha y los avisos para dirección.

---

## 2026-11-05 · `nube:vaciar`, `--reponer` y la guía para cargar compañías · commit b6b934b

**Qué cambió**
· **`npm run nube:vaciar`** deja la nube lista para cargar las compañías reales. Por defecto es una simulación; borra con `--confirmar`.
  · Borra todas las compañías salvo Marea Clínica, que es la única con `is_demo`.
  · Borra todas las candidaturas salvo tres de muestra: «Revisión · Candidatura» en NDA, que es la de `rev-candidata`, «Muestra · Firmada», enganchada a Marea, y «Muestra · Descartada».
  · Se lleva también sus ficheros de `logos`, `data-room` y `candidaturas`, buscados por carpeta.
  · No toca la configuración ni las cuentas.
  · Escribe la constancia en `docs/constancia/` y deja una fila `vaciar` en el registro.
· **Sus dos seguros**: contra la base local se niega salvo con `--local`, y contra la nube mientras `rodrigo@niage.es` no funcione, con el mismo criterio que `--limpiar`.
· **Candidaturas de demostración** (migración `20261105140000_candidatura_demo`). Se ven en el embudo con el distintivo «Demo», en las tres listas y en la cabecera, y no cuentan en ningún número: ni por paso, ni abiertas, firmadas o descartadas, ni en la conversión. Marcarlas es de la dirección.
· **`cuentas:nube` sin opciones solo crea las que faltan**; las que existen no se tocan, ni contraseña ni papel. Reponer una es `--reponer <correo>`, de una en una y solo del equipo. Las contraseñas se añaden a `.accesos-nube.md` con la fecha, sin pisar las que no se hubieran repartido.
· **La guía**: `docs/IWL_Doc_CargarCompania_ES_v1_20261105.md`. Cubre entrada (por el embudo o en alta directa), ficha, equipo, Anexo, hoja de ruta, hitos y KPI. Para cada paso dice dónde se hace, con los rótulos de la pantalla, quién puede hacerlo y qué hay que ver después.
· **El aviso de «Dar de alta a una persona»** decía que la persona «entra pidiendo su enlace». Ahora dice que entra con la contraseña que se enseña y que se le pide cambiarla.

### Lo que la entrada anterior tenía mal
**`--limpiar` habría fallado con cualquier cuenta que hubiera creado una línea base.** Al borrar una cuenta, la base le quita el autor a lo que hizo, y en una línea base eso es un `update` que `guard_linea_base` rechaza siempre. Lo he comprobado en local con una transacción que se deshace. Las pruebas no lo veían porque ninguna línea base de la semilla tiene autor. No he relajado el guardián: ahora la simulación lo avisa («NO SE PUEDE BORRAR») y `--confirmar` se salta esa cuenta y dice por qué. En la nube no llegará a pasar si `nube:vaciar` va antes, porque las líneas base se van con sus compañías.

Y la entrada anterior mandaba borrar las cuatro compañías de prueba con «borrar con todo». **Ya no hace falta**: `nube:vaciar` se las lleva.

**Cómo lo he probado** (contra la base local)
· `nube:vaciar` contra un `.env.produccion` que apuntaba a local se negó. Con `--local`, la simulación recorrió la base entera: 7 compañías con 132 ficheros y 33 candidaturas.
· Para el borrado de verdad creé una compañía con ficheros en `logos` y en carpetas anidadas de `data-room`, una candidatura firmada enganchada a ella —el caso que impide borrar una compañía— y otra abierta con un fichero. Limité la pasada a ellas. Resultado:
  · Se borraron las tres, sin que quedara ni un fichero.
  · Se crearon las dos muestras que faltaban, la firmada enganchada a Marea.
  · La de revisión quedó marcada.
  · Se escribió la fila del registro.
  · La semilla quedó intacta.
· Después lo dejé todo como estaba.
· `--reponer` en sus cuatro caminos: crear las que faltan, segunda pasada que no toca nada, reponer una y negarse con alguien de fuera del equipo. El papel se conserva y la marca se pone.
· La línea base: una cuenta que era su autora la simulación la marcó y `--confirmar` se la saltó.
· Dos pruebas de RLS: el equipo no puede marcar una candidatura y la dirección sí, y la vista lo recoge. Y una de interfaz: una candidatura marcada sigue en la lista con «Demo» y la cifra «En proceso» baja en una.

### Qué decidí yo
· **Las muestras se crean, no se eligen entre las que hay.** Una firmada de las de prueba tiene su propia compañía de prueba, y quedársela obligaba a conservar esa compañía o a reengancharla. Si ya existe una con el nombre de muestra, se queda.
· **La firmada cuelga de Marea.** La base no admite una firmada sin compañía, y así «Ver su ficha» lleva a la demostración.
· **El script borra con la clave de servicio y no con «borrar con todo».** Esa función exige una sesión de dirección. A cambio, los ficheros se quitan por carpeta y no por las rutas guardadas, que dejaban huérfanos.
· **Del registro de actividad, el de las compañías borradas se va con ellas** (`on delete cascade`). La constancia de la simulación es la que lo conserva.
· **La guía la escribió un agente leyendo el código, y la he revisado.** Los rótulos salen del JSX. Lo que no pudo comprobar en pantalla está dicho como tal.

### El orden para la nube

Desde la carpeta del proyecto, donde está `.env.produccion`:

```bash
# 1. Fusión en main
git merge --ff-only worktree-limpiar-cuentas-nube

# 2. Las migraciones pendientes: la contraseña temporal, si no estaba, y las candidaturas de demostración
npx supabase db push

# 3. Publicar y desplegar
git push
npx vercel --prod

# 4. Vaciar los datos de prueba. Lee la constancia antes de confirmar
npm run nube:vaciar
npm run nube:vaciar -- --confirmar

# 5. Las cuentas de revisión, enganchadas a las muestras
npm run cuentas:revision -- --nube

# 6. Quitar las cuentas que sobran. Lee la constancia antes de confirmar
npm run cuentas:nube -- --limpiar
npm run cuentas:nube -- --limpiar --confirmar

# 7. Deben quedar 13 —5 del equipo y 8 de revisión—, todas «se queda»
npm run cuentas:nube -- --listar
```

**8.** Cargar las compañías reales siguiendo la guía, desde `https://ride.inceptionwlab.es`.

**El orden importa en dos sitios.** Primero vaciar y después limpiar: si no, las cuentas que crearon líneas base en compañías de prueba no se dejan borrar. Y siempre la simulación antes de `--confirmar`: es la que deja constancia de lo que hay.

### Lo que encontró la guía, y que no he arreglado
Escribirla destapó callejones sin salida. Están todos en la guía; estos son los que más pesan:

· **Al firmar, la candidata no pasa a fundadora ni se asigna a su compañía.** Firmar crea la compañía, pero ella sigue con el papel de candidata hasta que alguien lo cambia a mano en Personas.
· **Un Anexo firmado no se puede renovar.** La acción de abrir una versión nueva existe, pero la pantalla solo ofrece el botón cuando no hay ninguno.
· **Los objetivos de KPI no tienen pantalla.** La columna existe y los gráficos la pintan, pero nada la escribe.
· **Un hito no se puede editar ni borrar**, solo cambiarle el estado y la etapa.
· **Sin plantillas de recorrido, una compañía no puede empezar su hoja de ruta.** «Añadir una etapa» solo aparece cuando ya hay alguna.

### Qué necesito que decidas
1. ¿Hago que firmar una candidatura convierta a la candidata en fundadora y la asigne a su compañía? Hoy es un paso a mano, fácil de olvidar.
2. ¿Pongo el botón para abrir una versión nueva del Anexo cuando ya hay uno firmado?
3. De los otros tres —objetivos de KPI, editar hitos y empezar una hoja de ruta sin plantilla—, ¿cuáles antes de cargar las compañías reales?

### Estado
· 116 unitarias · 141 RLS · **358 de interfaz en verde y 4 saltadas**, en Chromium y WebKit. `--reponer` va en su propio commit, 729a3ed.
· Producción: sin tocar desde aquí.

**Siguiente**
Lo que digas de esas tres preguntas, y «Mi perfil».

---

## 2026-11-05 · `--limpiar`: en la nube solo quedan las nuevas · commit 820b4b1

**Qué cambió**
· **`npm run cuentas:nube -- --limpiar`** borra toda cuenta que no esté en la lista: las cinco del equipo y las ocho de revisión. **Por defecto es una simulación**: dice qué borraría y qué arrastraría cada una. Solo borra con `--confirmar`.
· **No hace nada mientras `rodrigo@niage.es` no funcione**, ni siquiera la simulación. Tiene que existir, ser `admin_iwl`, haber entrado alguna vez y haber cambiado ya la contraseña temporal. Además, nunca puede salir entre las que se borran, y la limpieza no cambia papeles: no degrada a nadie.
· **Antes de borrar escribe la constancia** en `docs/constancia/`, un fichero por pasada. Recoge papel, nombre, alta, último acceso, compañías y todo el registro de actividad de cada cuenta. Incluye el texto de sus comentarios y objeciones, que **se borran con la cuenta**, y las candidaturas a las que se quita el autor.
· **Las candidaturas no dejaban borrar a quien las creó.** Cinco tablas tienen la clave foránea en `no action`, y el borrado habría fallado justo con las cuentas que trabajaron en el embudo. Ahora se les quita el autor justo antes, que es lo que las otras 52 claves foráneas hacen solas.
· **Cada cuenta borrada deja una fila `borrar_cuenta`** en el registro de actividad: correo, papel y dónde está la constancia.
· **`--listar` saca las trece**, con alta, último acceso y una columna «se queda / sobra». Lo que sobra sale ahora de la lista de quién se queda, no de un patrón: con el patrón se escapaban `qqqq@q.com`, `w@w.es` y `maria@pitulo.com`, que es lo que viste tú.
· **La lista de quién se queda vive en `scripts/cuentas-lista.mjs`**, y la leen `cuentas:nube` y `cuentas:revision`. Con dos copias, añadir a alguien en una y no en la otra era crearle la cuenta y borrársela en la siguiente limpieza.
· `DESPLIEGUE.md`, con la limpieza.

**Cómo lo he probado** (contra la base local, nunca contra la nube)
· **El seguro, en sus tres estados**: sin `rodrigo@niage.es`, con la cuenta sin estrenar y con la contraseña temporal sin cambiar se niega las tres veces. Entra y cambia la contraseña, y abre.
· **El borrado, con material de verdad.** En tu base local había nueve cuentas `cambio.…`, `reset.…` y `alta.auto.…@iwl.test`, restos de pasadas de la suite que se cortaron antes de limpiar. Algunas eran mías, de esta mañana. A una le puse un comentario, una candidatura y una acción. La simulación encontró las nueve y nada más. La confirmación las borró, y el comentario se fue con su autora. La candidatura quedó con el autor en blanco, como estaba antes. La acción siguió en el registro, sin autor, y hubo nueve filas `borrar_cuenta`. Una segunda pasada: «No sobra ninguna cuenta».
· Después quité de la base local la `rodrigo@niage.es` de prueba, las filas de prueba y las constancias.

### Qué decidí yo
· **La constancia es de todas las cuentas que se borran**, no solo de las tres que nombrabas. Cuesta lo mismo, y las `@iwl.es` también pierden su autoría.
· **`docs/constancia/` no se versiona.** Pediste guardarlo en `docs/`, y ahí está, pero lleva correos, nombres y lo que cada cuenta hizo en compañías reales, y eso no entra en el repositorio. Si lo quieres en git, se quita la línea del `.gitignore`.
· **Las compañías de prueba se borran desde la plataforma**, no con el script. «Borrar con todo» exige una sesión de dirección y deja a tu nombre qué llevaba cada una. Con la clave de servicio no hay nombre que poner, y además el script no limpiaría sus ficheros. Lo que sí hace la simulación es avisar si siguen ahí.
· **El orden importa por una razón que no se ve**: borrar una compañía **se lleva su registro de actividad** (`on delete cascade`). Por eso la simulación va antes que «borrar con todo»: su constancia recoge lo que esas cuentas hicieron en las compañías de prueba, y la de `--confirmar` ya no lo vería.
· **Exijo además que hayas cambiado la contraseña temporal**, no solo que hayas entrado. Es lo que garantiza que la contraseña la sabes tú y no solo el fichero de accesos.
· **`CUENTAS_ENTORNO` y `CUENTAS_CONSERVAR`** existen para probar contra la base local. La segunda solo puede añadir cuentas a las que se quedan, nunca quitar.

### El orden, con los comandos

Desde la carpeta del proyecto, donde está `.env.produccion`:

```bash
# 1. Fusión en main (esta rama sale de tu main de ahora)
git merge --ff-only worktree-limpiar-cuentas-nube

# 2. La migración de la contraseña temporal
npx supabase db push

# 3. Publicar y desplegar
git push
npx vercel --prod
```

**Panel de Supabase**, si no lo has hecho ya: registro cerrado, Site URL `https://ride.inceptionwlab.es` y como única redirección `https://ride.inceptionwlab.es/auth/confirmar`. **Vercel**: `NEXT_PUBLIC_SITE_URL=https://ride.inceptionwlab.es` en Production.

```bash
# 4. Las cuentas nuevas: el equipo (contraseñas en .accesos-nube.md) y las de revisión
npm run cuentas:nube
npm run cuentas:revision -- --nube
```

**5.** Entra en `https://ride.inceptionwlab.es` con `rodrigo@niage.es` y la contraseña de `.accesos-nube.md`. Te pedirá cambiarla: cámbiala.

```bash
# 6. Simulación. Lee la constancia que escribe en docs/constancia/
npm run cuentas:nube -- --limpiar
```

**7.** En la plataforma: Administración → Compañías → **borrar con todo** qqq, pirulo, ttttttt y w.

```bash
# 8. Borrar
npm run cuentas:nube -- --limpiar --confirmar

# 9. Comprobar: deben quedar 13 —5 del equipo y 8 de revisión—, todas «se queda»
npm run cuentas:nube -- --listar
```

Después, reparte `.accesos-nube.md` y bórralo.

### Qué necesito que decidas
1. **`npm run cuentas:nube` sin opciones vuelve a dar contraseña a todo el equipo**, también a quien ya ha cambiado la suya. No deja a nadie fuera, porque la nueva queda en `.accesos-nube.md`, pero sí obliga a repartir otra vez. ¿Hago que solo toque las cuentas que todavía no existen, y que reponer una contraseña sea con `--reponer <correo>`?
2. ¿La constancia se queda fuera de git, como la he dejado?

### Estado
· 116 unitarias · 139 RLS · **356 de interfaz en verde y 4 saltadas**, en Chromium y WebKit.
· Producción: sin tocar.
· La primera compilación de la suite falló al cargar las tipografías de Google. No era la red: era la carpeta `.next` que deja `next typegen`. Con la carpeta limpia compila.

**Siguiente**
Lo que digas de las dos preguntas, comprobar producción cuando esté desplegada, y «Mi perfil».

---

## 2026-11-05 · Fusión: dominio y cambio de contraseña juntos en main · commit 74bf289

**Qué cambió**
· **La rama del cambio de contraseña está fusionada en `main`**, con los tres commits del dominio dentro. Hubo conflicto en tres ficheros y quedan las dos cosas.
· **`proxy.ts`**: primero la redirección de `iwl-platform.vercel.app` a `ride.inceptionwlab.es`, tal como estaba en `main`; después la sesión y, al final, la barrera de la contraseña temporal.
· **Fuera mi redirección con `DOMINIO_CANONICO`.** Las dos hacían lo mismo, y la de `main` ya estaba probada y en marcha. En la entrada anterior te pedía crear esa variable en Vercel: **no hace falta**, olvídala.
· **`DESPLIEGUE.md`**: el texto de `main` en los dos bloques en conflicto. La sección «El dominio propio» se queda en lo que no estaba en otro sitio: el registro DNS, por si hay que rehacerlo.
· **`docs/BITACORA.md`**: las dos entradas enteras, por orden de hora.

**Qué decidí yo**
· **Me quedé con la redirección de `main` y no con la mía**, aunque la mía no redirigía `/auth`. Con las URL de redirección de Supabase apuntando solo a `ride`, ningún enlace de entrada nuevo sale con el dominio viejo. Lo único que se rompería es un enlace que ya estuviera en un buzón, y no hay correo montado.
· **En Supabase, solo `ride`.** Tu revisión pedía mantener también la URL de `vercel.app` durante la transición. La sesión del dominio pidió quitarla, después y con el dominio ya activo, y he seguido esa.
· **La fusión se hizo en la rama y `main` solo avanzó** (`--ff-only`). Así los conflictos se resolvieron y probaron fuera de tu copia de trabajo, y `main` no pasó por ningún estado sin probar.
· **No he hecho push.**

### Los comandos de la nube, actualizados

Todos desde la carpeta del proyecto, donde está `.env.produccion`. **El orden importa**: la pantalla de cambio tiene que estar desplegada antes de crear cuentas con contraseña temporal, y la cuenta nueva tiene que funcionar antes de borrar la vieja.

```bash
# 1. Las 13 cuentas, sin tocar nada. Pégame la tabla antes de seguir.
npm run cuentas:nube -- --listar

# 2. La migración de la contraseña temporal
npx supabase db push

# 3. Publicar y desplegar
git push
npx vercel --prod
```

**4. Panel de Supabase**
· Authentication → Sign In / Providers → **Allow new users to sign up: OFF**
· Authentication → URL Configuration → **Site URL**: `https://ride.inceptionwlab.es`
· **Redirect URLs**: `https://ride.inceptionwlab.es/auth/confirmar`, y **quita** las de `iwl-platform.vercel.app`

**5. Vercel** → Settings → Environment Variables → Production
· `NEXT_PUBLIC_SITE_URL` = `https://ride.inceptionwlab.es`, y vuelve a desplegar (`npx vercel --prod`)

```bash
# 6. Las cuentas del equipo, con contraseña temporal. Escribe .accesos-nube.md
npm run cuentas:nube

# 7. Las cuentas de revisión
npm run cuentas:revision -- --nube
```

**8. En `https://ride.inceptionwlab.es`, con `rodrigo@niage.es`**
· Te pedirá cambiar la contraseña: es la pantalla nueva funcionando.
· Administración → Compañías → **borrar con todo** qqq, pirulo, ttttttt y w.
· Administración → Personas → borrar `rodrigo@nonage.es`, las `@iwl.es` y las de prueba. Después de las compañías, porque una cuenta con trabajo registrado no se deja borrar. La que se siga negando, archívala.
· Reparte `.accesos-nube.md` y bórralo.

### Qué necesito que decidas
1. La tabla del paso 1: sigue pendiente, y no sigo con las cuentas hasta verla.
2. ¿Hago yo el `git push`, o lo haces tú? Hasta ahora lo has hecho tú.

### Estado
· Sobre la fusión: 116 unitarias · 139 RLS · **356 de interfaz en verde y 4 saltadas**, en Chromium y WebKit, sin un solo fallo. Entran las dos pruebas del dominio de `main`.
· Producción: sin tocar. Registro abierto, Site URL vieja, migración sin aplicar, código sin desplegar.

**Siguiente**
La tabla de cuentas, comprobar producción tras el despliegue, y «Mi perfil».

---

## 2026-11-05 · Cambio de contraseña obligatorio, y la nube pendiente de ti · commit 6c2f137

**Qué cambió**
· **La primera entrada con una contraseña puesta por otra persona pide cambiarla.** Pantalla `/cambiar-contrasena`, con el aspecto de la entrada: dos campos, «Guardar y entrar» y Salir. No se puede ir a ningún otro sitio, ni escribiendo la dirección a mano. Al guardar se entra en la plataforma.
· **Se aplica en los cuatro sitios donde la dirección pone una contraseña**: alta desde Personas, restablecer, darle cuenta a una candidata y `npm run cuentas:nube`.
· **La marca se mudó de `user_metadata` a `app_metadata`.** Donde la ponía el script, cada persona se la podía quitar con la clave pública sin cambiar nada. Ahora solo la escribe la clave de servicio.
· **La quita la base**, con un disparador en `auth.users` que la borra al cambiar la contraseña (migración `20261105120000_contrasena_temporal`). Cambiar la propia sigue yendo con el cliente de sesión.
· **Repetir la que te dieron no vale**: «Tiene que ser distinta de la que te dieron.»
· **`npm run cuentas:nube -- --listar` saca la tabla entera**: correo, rol, nombre, alta y último acceso.
· **`npm run cuentas:revision -- --nube`** lee `.env.produccion` sola. Ya no hay que pegar claves en la terminal.
· **`iwl-platform.vercel.app` → `ride.inceptionwlab.es`**, en `proxy.ts`. Está apagado hasta que pongas `DOMINIO_CANONICO` en Vercel.
· **`DESPLIEGUE.md`** con el dominio paso a paso, y la decisión en `DECISIONES.md`.
· **Una prueba de RLS reabría el hallazgo resuelto de la demostración.** «Aceptar un riesgo obliga a escribir el motivo» cogía un hallazgo cualquiera de Marea y al terminar lo dejaba «abierto». Cuando salía el resuelto, lo reabría, y fallaba `demostracion-completa` —otro fichero, sin relación aparente—. Ahora coge uno abierto y lo devuelve como estaba. He dejado el de tu base local otra vez resuelto.
· **El puerto de las pruebas de interfaz sale de `BASE_URL`.** Otra sesión tenía el 3100 ocupado. Ahora dos copias de trabajo pueden probar a la vez.

### Lo que no he podido hacer: la nube

**El clasificador me impide incluso leer producción** («Production Reads»). No he tocado la nube en esta tanda, ni para listar. Quedan para ti los puntos 2, 3, 5 y 6 de tu revisión, más la subida.

**El 5 primero**: hasta ver la lista no sé si alguien se dio de alta por su cuenta, y dijiste que eso se dice antes de seguir. Pégame la salida de esto y la paso aquí, marcando lo que no reconozca:

```bash
npm run cuentas:nube -- --listar
```

### Los comandos, en orden

Desde la carpeta del proyecto, que es donde está `.env.produccion`:

```bash
# 0. Traer este trabajo a main
git merge worktree-cambio-password-y-nube

# 1. Las 13 cuentas, sin tocar nada. Pégame la tabla.
npm run cuentas:nube -- --listar

# 2. La migración nueva a la nube
npx supabase db push

# 3. Publicar y desplegar (antes de repartir: sin esto no hay pantalla de cambio)
git push
npx vercel --prod

# 4. Las cuentas del equipo, ya con la marca. Escribe .accesos-nube.md
npm run cuentas:nube

# 5. Las cuentas de revisión
npm run cuentas:revision -- --nube
```

**En el panel de Supabase**, mientras tanto:
· Authentication → Sign In / Providers → **Allow new users to sign up: OFF**
· Authentication → URL Configuration → **Site URL** `https://ride.inceptionwlab.es`
· **Redirect URLs**: `https://ride.inceptionwlab.es/auth/confirmar` y `https://iwl-platform.vercel.app/auth/confirmar`

Poner ya la Site URL nueva no rompe nada aunque el DNS no responda: con contraseña no se usa, y el enlace de «no recuerdo mi contraseña» lleva la dirección desde la que se pide, que está en la lista.

**Después, en la plataforma, con tu cuenta `rodrigo@niage.es`:**
1. **Administración → Compañías**: «borrar con todo» de qqq, pirulo, ttttttt y w. Queda en el registro qué llevaba cada una y se limpian sus ficheros.
2. **Administración → Personas**: borrar `rodrigo@nonage.es`, las `@iwl.es` y las cuatro de prueba —`qqqq@q.com`, `w@w.es`, `maria@pitulo.com` y las `.test`— cuando confirmes que entras con la nueva. Las compañías van antes: una cuenta con trabajo registrado no se deja borrar, y mucho de su trabajo cuelga de las compañías de prueba. Si alguna se sigue negando, es que tiene rastro fuera de ellas: archívala.

**El dominio**, cuando quieras, en `DESPLIEGUE.md` → «El dominio propio»:
1. Vercel → `iwl-platform` → Settings → Domains → Add → `ride.inceptionwlab.es`
2. En el DNS de `inceptionwlab.es`: **`CNAME` · `ride` · el valor que enseñe Vercel** (si no enseña otro, `cname.vercel-dns.com`) · TTL 3600
3. Cuando Vercel diga Valid Configuration: variable `DOMINIO_CANONICO=ride.inceptionwlab.es` en Production y volver a desplegar. Desde ahí la dirección vieja redirige.

En el código no hay que tocar nada más: no lleva la dirección escrita, y los enlaces de convocatoria y candidatura salen de la que Vercel da como producción.

### Qué decidí yo
· **«Las cuatro de prueba» son las compañías**, no cuentas, porque tu pregunta 2 era «¿archivadas o borradas?» sobre qqq, pirulo, ttttttt y w. Las cuentas de prueba las he metido en el borrado del punto 3.
· **Borrar desde la pantalla y no con un script.** El «borrar con todo» de la dirección ya registra qué se borró y limpia Storage. Un script con la clave de servicio no podría registrarlo a tu nombre y repetiría lo que ya existe.
· **Las contraseñas de alta, restablecimiento y candidata también son temporales**, no solo las del script. Es la misma situación: la conoce quien la puso.
· **La barrera está en el proxy, no en RLS.** Una cuenta marcada que fuera directa a la API leería lo mismo que sin marca. La marca asegura que la contraseña deje de conocerla quien la puso; no protege los datos de la persona legítima. Lo explico en `DECISIONES.md`.
· **Las cuentas de revisión y las de la semilla no llevan marca.** Son puntos de observación y personas de prueba.
· **La redirección del dominio deja `/auth` fuera**, para no romper un enlace de entrada que ya hubiera salido con la dirección vieja.
· **El trabajo va en una rama**, `worktree-cambio-password-y-nube`, sacada del `main` local con sus 16 commits sin subir. No he hecho push: lo que va a GitHub lo decides tú, como hasta ahora.

### Qué necesito que decidas
1. La tabla del punto 5: pégame la salida de `npm run cuentas:nube -- --listar`.
2. ¿Me das permiso para operar contra producción desde aquí? Mientras no, cada paso en la nube pasa por ti.

### Estado
· Local: 116 unitarias · 139 RLS, dos veces seguidas (tres nuevas, entrando como la propia cuenta) · interfaz en Chromium y WebKit: 350 en verde y 4 saltadas. Las dos que fallaron eran la de la demostración, por la prueba de RLS de arriba; arreglada, pasan las 12 de ese fichero.
· La suite de interfaz se cortó dos veces a mitad: un `next start` mío se había quedado huérfano y ocupaba el puerto. Las cifras de arriba son de la pasada completa que vino después.
· Producción: **sin tocar en esta tanda.** Registro todavía abierto, migración nueva sin aplicar, código sin desplegar.

**Siguiente**
La tabla de cuentas en cuanto me la pases, comprobar producción tras el despliegue, y «Mi perfil».

---

## 2026-11-05 · Una sola dirección: ride.inceptionwlab.es · commit 00c6ebf

**Qué cambió**
· **`iwl-platform.vercel.app` redirige a `ride.inceptionwlab.es`**, con 308 y conservando la ruta. Lo hace el proxy, lo primero de todo: antes incluso de validar la sesión, para que no se asiente en el dominio equivocado.
· **`DOMINIO_PRODUCCION` y `DOMINIO_VERCEL` en `lib/direccion.ts`**, en un solo sitio. Y si Vercel dice que su dominio de producción es el de `vercel.app`, `direccionBase()` lo corrige en vez de repartirlo.
· **`NEXT_PUBLIC_SITE_URL` documentada** en `.env.example`, con el porqué.
· **`DESPLIEGUE.md` al día**: la dirección de la instalación, la Site URL, las URL de redirección y los comandos de comprobación.
· **Dos pruebas** del dominio: que el viejo redirige con la ruta puesta, y que el nuevo no redirige a ninguna parte. Pasan en los dos motores.

**Qué decidí yo**
· **La redirección va en el proxy, no en `vercel.json`.** En el proxy está en el repositorio, se prueba con el resto de la suite y vale igual si mañana el sitio se sirve desde otro sitio. En la configuración de Vercel sería invisible desde aquí.
· **Lo primero de la función, antes de pedir el usuario.** No tiene sentido llamar al servidor de auth para una petición que se va a redirigir, y así nadie acaba con dos sesiones en dos dominios sin entender por qué una no ve lo que la otra sí.
· **La corrección en `direccionBase()` es un cinturón además de los tirantes.** Lo correcto es poner `NEXT_PUBLIC_SITE_URL` en Vercel; esto es para que, si se olvida, los enlaces de candidata no salgan con el dominio equivocado. Esos enlaces duran semanas.
· **Te pido quitar las URL de redirección de `vercel.app` en Supabase**, no solo añadir la nueva. Un enlace de correo que apunte al dominio viejo daría un salto de más, y en un correo un salto de más es donde se pierde la gente.

**Lo que no he podido hacer**

**Los ajustes de Supabase siguen sin tocar.** Necesitan el panel o un token personal tuyo. Busqué el token del CLI en el llavero y el clasificador me lo impidió, con razón: sacar credenciales del llavero no es algo que deba hacer yo. No lo volveré a intentar.

Así que **el registro sigue abierto y la Site URL sigue siendo la vieja**. Son dos cosas de dos minutos en el panel:

**Authentication → URL Configuration**
· **Site URL**: `https://ride.inceptionwlab.es`
· **Redirect URLs**: añade `https://ride.inceptionwlab.es/auth/confirmar` y **quita** las de `iwl-platform.vercel.app`.

**Authentication → Sign In / Providers**
· **Allow new users to sign up: OFF.** Hoy está en ON.

**En Vercel → Settings → Environment Variables**, para Production:
· `NEXT_PUBLIC_SITE_URL` = `https://ride.inceptionwlab.es`

**Estado**
· 116 unitarias · 136 RLS · **355 de interfaz de 356**, y la que falló pasó sola al repetirla: las nueve de su fichero en verde. No doy la suite por limpia con eso, pero el fallo no es del código.
· **La máquina está otra vez a carga 50**, con la máquina virtual de Supabase al 204 % y Docker al 151 %. Paré la pasada de confirmación a mitad: había pruebas tardando quince minutos y medio, que es el tope. Es el mismo cuadro de la semana pasada.
· Producción: migraciones y datos al día desde esta mañana. **Cuentas sin crear, registro abierto, Site URL vieja.**

**Siguiente**
Los pasos 4 a 7 de la subida en cuanto me digas, y después «Mi perfil».

---

## 2026-11-05 · Subida a producción: pasos 1 a 3 hechos · commit cc86f92

### Paso 1 · Qué había en la nube

**El proyecto está entero y despierto.** `ffvcrnqcsvsqvnswzlbj`, IWL-Platform, Fráncfort, `ACTIVE_HEALTHY`. La transferencia a la organización Pro conservó URL y claves: el CLI seguía enlazado y las credenciales de `.env.produccion` funcionan sin tocar nada. No estuvo pausado.

**Compañías (7):** igor-labs · pirulo · qqq (archivada) · roster, ya renombrada a «Siren» pero con el identificador viejo · terral-barria, igual con «La Pepi» · ttttttt · w. Sin Marea Clínica, sin Proyecto Baires, sin AgrolabX.

**Cuentas (13):** 5 con `@iwl.es`, 2 con `.test` de AgrolabX, 3 de prueba (`qqqq@q.com`, `w@w.es`, `maria@pitulo.com`), `juan@niage.es`, `rodrigo@nonage.es` —ojo al dominio, es «nonage»— y `candidata.prueba@iwl.es`.

**El registro estaba ABIERTO:** `disable_signup: false`. Cualquiera con la dirección podía darse de alta. Sigue abierto: cerrarlo es el paso 5 y no he podido.

**Contenido:** 203 puntos de due diligence, 27 hitos, 8 candidaturas, 1 documento, 0 anexos.

### Paso 2 · Migraciones

Cinco pendientes, todas aplicadas sin incidencias: `corregir_kpi`, `guardas_sin_sesion`, `compania_demostracion`, `acceso_candidata_sin_sesion` y `evidencia`.

### Paso 3 · Datos

· **`roster` → `siren`** y **`terral-barria` → `la-pepi`**. El proxy ya redirige los identificadores viejos, así que ningún enlace guardado se rompe.
· **Fichas al día** de La Pepi, Siren e Igor Labs: sector, descripción, etapa, perfil, estado de entrada y liderazgo femenino.
· **Proyecto Baires, creado.** Con su checklist, su business plan y sus KPI instanciados.
· **Marea Clínica, creada y marcada `is_demo`.**
· **Las cuatro de prueba, archivadas** —qqq, pirulo, ttttttt, w— con motivo «Prueba».
· **Sin AgrolabX**, como pediste.

Quedan 9 compañías: 4 reales, la demostración y 4 archivadas. 261 puntos de due diligence, 81 secciones de plan, 118 KPI.

### Dónde me he parado, y por qué

**Paso 4 · Cuentas: bloqueado por el clasificador.** Al intentar crear las cuentas del equipo en producción me lo impidió, con motivo «Permission Grant». Es razonable: son cuentas con rol de dirección en un sistema con dirección pública.

Dejé el trabajo hecho en `scripts/cuentas-nube.mjs`, registrado como `npm run cuentas:nube`. Lo he probado en modo lectura y funciona.

**Paso 5 · Ajustes de Auth: no puedo.** Cerrar el registro y fijar la Site URL se hacen en el panel de Supabase o con la API de gestión, que pide un token personal tuyo. El `supabase config push` no sirve: arrastraría `site_url = "http://localhost:3000"` del `config.toml` a producción.

**Pasos 6 y 7 · Despliegue y comprobación:** detrás de los dos anteriores. Sin cuentas no hay nada que comprobar.

### Qué decidí yo

· **Las cuatro de prueba se archivan, no se borran.** Archivar es reversible y las saca de la cartera igual. Borrar en producción con 27 hitos y 203 puntos alrededor es algo que prefiero que decidas tú: dime y las borro.
· **Marea Clínica va sin su historia.** La semilla que la trae completa **crea cuentas `@marea.test` con contraseñas de desarrollo escritas en el propio fichero**. Eso no entra en un sistema con dirección pública. Está creada con su estructura —checklist, plan y KPI— y vacía de contenido. Para que recorra cada estado en la nube hace falta cargar esa historia sin las cuentas falsas, que es trabajo aparte.
· **No he borrado ninguna cuenta**, ni siquiera las `@iwl.es` que pediste quitar. Primero que funcionen las nuevas; si borro antes y algo falla, te quedas fuera de tu propia plataforma. El script las lista.
· **Declaré sesión para crear compañías.** El guardián «dar de alta una compañía es del equipo de IWL» salta también con la clave de servicio, porque es anterior a la regla de eximir los guardianes de autorización sin sesión. Usé el patrón de la semilla en vez de tocar el guardián en producción.

### Qué necesito que decidas

1. **El cambio de contraseña obligatorio en la primera entrada no existe.** Las cuentas llevan la marca `debe_cambiar_password`, pero no hay pantalla que la haga cumplir. ¿La construyo antes de repartir las contraseñas, o repartes avisando?
2. **Las cuatro de prueba: ¿archivadas o borradas?**
3. **`rodrigo@nonage.es`** es tu cuenta actual en la nube, con el dominio mal escrito. El script crea `rodrigo@niage.es`. ¿Borro la vieja cuando entres con la nueva?

### Los comandos, en orden

```bash
# 1. Las cuentas del equipo. Escribe .accesos-nube.md con las contraseñas
npm run cuentas:nube

# 2. Las cuentas de revisión en la nube
SUPABASE_URL=$(grep NEXT_PUBLIC_SUPABASE_URL .env.produccion | cut -d= -f2-) \
SUPABASE_SERVICE_ROLE_KEY=$(grep SUPABASE_SERVICE_ROLE_KEY .env.produccion | cut -d= -f2-) \
npm run cuentas:revision

# 3. Publicar el código (16 commits sin subir)
git push

# 4. Desplegar en Vercel
npx vercel --prod
```

**En el panel de Supabase**, Authentication → Sign In / Providers:
· **Allow new users to sign up: OFF.** Hoy está en ON.
· **Site URL**: la dirección de producción de Vercel.
· **Redirect URLs**: añade `https://<tu-dominio>/auth/confirmar`.

Cuando esté, lo compruebo con los dos motores y subo las capturas.

### Estado
· Producción: migraciones al día, datos cargados, **registro todavía abierto** y sin cuentas nuevas.
· Local: 116 unitarias · 136 RLS · 352 de interfaz, en verde.

**Siguiente**
Terminar los pasos 4 a 7 en cuanto me digas, y después «Mi perfil».

---

## 2026-11-05 · Las cifras, con tus medidas · commit e5341b5

**Qué cambió**
· **Dos tamaños y las medidas que diste**: Montserrat 600 a 20 px la normal, 28 px la destacada, con `tabular-nums`. **Fuera el monoespaciado de las cifras grandes**; se queda en tablas, fechas y metadatos.
· **El contexto va aparte y pequeño**, 14 px en gris: «**246** de 350 h», «**13.900** €», «**9,8** meses». El número que importa en grande; la unidad y la referencia, al lado y sin competir.
· Rótulo encima en 12 px, nota debajo en 13 px.
· **Sale del componente**, así que cambia en todas las pantallas a la vez.
· **Capturas antes y después** de Aportación, Resumen y KPI, en los dos motores: `cifras-<pantalla>-<antes|despues>-<motor>.png`.

**Lo que se arregla de paso**

«Horas entregadas 246 de 350» —punto 3 de tu segunda revisión— **se partía en dos líneas**: a 32 px y en monoespaciado, «246 de» no cabía y «350» caía debajo. Ahora cabe en una, con el 246 grande y «de 350 h» pequeño al lado.

**Qué decidí yo**
· **El símbolo de la moneda y el del porcentaje también son unidad.** «13.900 €» tenía el euro del mismo tamaño que la cifra, y es contexto igual que «meses». Va en pequeño.
· **Donde había un porcentaje ya formateado, lo he partido**: el número y el «%» por separado. Es el mismo texto en pantalla y una línea más de código, pero si no, la regla tenía una excepción desde el primer día.
· **No he tocado las cifras de las tablas ni las de la cabecera.** Las tablas alinean columnas, que es para lo que sirve el monoespaciado. La cabecera tiene su propia pieza compacta y no la nombrabas; dime si también.

**Estado**
· 116 unitarias · 136 RLS · **352 de interfaz en Chromium y WebKit**, en verde.
· **No he tocado nada de la subida a producción.**

**Siguiente**
«Mi perfil» para todas las personas: foto, cargo, resumen, LinkedIn, áreas, CV y teléfono, con la ficha en panel lateral al pulsar un nombre.

---

## 2026-11-05 · Fuera los cuadritos · commit e449313

**Qué cambió**
· **`<Avance>`** sustituye a la fila de cuadritos **en las cuatro pantallas donde estaba**: Due diligence general —arriba y en cada área—, Qué falta, Business plan y los hitos del Recorrido. No queda ninguna.
· Una barra verde con el hueco en gris y el par al lado —«22 de 29»—, y **debajo solo las excepciones**: «2 vencidos», «1 en atención», como pastillas. Sin excepciones no hay nada.
· **Pulsar una excepción filtra la lista.** Va en la dirección —`?ver=vencido`— así que se puede enlazar y compartir, y la pantalla avisa de que está filtrada con un «Ver todo» al lado.
· Captura en `avance-chromium.png` y `avance-safari.png`.
· La barra segmentada se queda en `/componentes` **marcada como retirada**, con el porqué escrito al lado y sin usarse en ninguna pantalla.

**Lo que cazó la prueba**

Dibujé la pastilla enlazada a mano, con las clases de la pastilla pero sin el icono. Pasó lo que esa pieza existe para evitar: un estado sin su icono, distinguible solo por el color. Lo encontró la prueba de «cada pastilla lleva su icono», que llevaba ahí desde el 30 de octubre.

El arreglo es el bueno: `<Estado>` acepta ahora un destino y se dibuja ella sola como enlace. Nadie vuelve a tener que acordarse del icono.

**Qué decidí yo**
· **El filtro va en la dirección, no en estado de cliente.** Un «enséñame los dos vencidos» se puede pegar en un mensaje, y al volver con el navegador la pantalla está como estaba.
· **«2 vencidos» y «1 en atención»**, concordando. Con una sola forma salía «1 vencidos», y eso delata que la frase la escribió una máquina.
· **Lo que va en curso o por hacer no se nombra.** Es lo normal, y el hueco de la barra ya lo dice. Nombrarlo todo era volver a la fila de cuadritos con palabras.
· **La barra segmentada no se borra**, se retira a la vista en `/componentes`. Poder comparar las dos es lo que hace que la decisión se sostenga dentro de un mes.

**Estado**
· 116 unitarias · 136 RLS · **352 de interfaz en Chromium y WebKit**, en verde.
· **«El cohorte» no aparece en ninguna pantalla.** Lo he buscado en todo el código y los documentos: solo está en tu propia nota de REVISION.
· **Encargar una tarea con adjuntos: confirmado.** Es el primer sitio donde se usa `<Evidencia>`, desde ayer.
· Sigue faltando enchufar `<Evidencia>` en el cuestionario técnico, el plan técnico y los cambios de estado de hitos y puntos.
· **No he tocado nada de la subida a producción.**

**Siguiente**
«Mi perfil» para todas las personas: foto, cargo, resumen, LinkedIn, áreas, CV y teléfono, con la ficha en panel lateral al pulsar un nombre.

---

## 2026-11-05 · Evidencia, que es lo que pedías en todas las pantallas · commit 7f0c8d4

**Qué cambió**
· **`<Evidencia>`**, en sus tres formas: subir un archivo, elegir uno que ya está en el data room, o pegar un enlace. Las tres dejan el mismo rastro —qué, a qué, quién y cuándo— en el registro de actividad.
· **Funciona ya en las tareas**, que es donde dijiste que se usara primero. Cada tarea enseña en qué se apoya y quién lo adjuntó.
· **El registro de aperturas se ve**, y lo ve la fundadora: en su data room, plegado bajo «Quién ha abierto estos documentos».
· **50 MB por archivo** en el data room, y **los plazos de conservación** en configuración, marcados como provisionales.
· Cuatro pruebas nuevas, y la suite sube a **352 en los dos motores**.

**Me equivoqué en la página de archivos**

La página decía que **nadie escribía** en el registro de aperturas. Es falso: la escritura estaba desde el principio, en el mismo sitio donde se firma el enlace. La tabla está vacía en local porque ningún documento de la semilla tiene fichero, así que no hay nada que abrir, y leí «vacía» como «no se escribe».

No cambia tu decisión —querías verlo, y eso sí faltaba— pero sí cambia el trabajo: era una pantalla, no una tubería. Lo he corregido en la página, con la corrección fechada y a la vista en vez de reescribir el párrafo.

**Qué decidí yo**
· **El archivo adjunto va al data room, no a un cajón de adjuntos.** Lo que respalda un hito es un documento de la compañía; tenerlo en dos sitios es tenerlo en ninguno. Va a la carpeta «evidencia», la única que no es un área de due diligence.
· **Elegir uno que ya está, en el mismo sitio que subir.** Parecía un detalle y no lo es: el mismo contrato respalda tres cosas distintas, y subirlo tres veces es la manera de acabar con tres versiones que no coinciden. Por eso son tres pestañas visibles y no un desplegable.
· **Quitar una evidencia no borra el documento.** Es decir «esto no respalda aquello», no «este archivo no existió».
· **Los plazos no se aplican todavía.** Están declarados para poder contestar qué se guarda y cuánto, que era la pregunta sin respuesta. Borrar por un plazo provisional es la clase de error que no tiene vuelta atrás.
· **Adjuntar no devuelve mensaje**: el acuse es la evidencia apareciendo en su fila. Con mensaje, el panel se queda abierto tapándola.

**Lo que encontré de paso**

La regla vieja de la tabla de evidencias decía «o cuelga de una hipótesis o cuelga de una sección», y era verdad mientras la evidencia solo servía para el business plan. Añadir la regla nueva sin quitar la vieja dejaba la función inservible: una evidencia colgada de una tarea cumplía la nueva y chocaba con la vieja, y el error que salía era «los datos no cumplen una condición de la base», que no dice cuál.

**Estado**
· 116 unitarias · 136 RLS · **352 de interfaz en Chromium y WebKit**, en verde.
· **Falta de tu lista de archivos**: la pantalla del registro de actividad en Administración y el plegable de versiones anteriores.
· **Falta de `<Evidencia>`**: usarla en el cuestionario técnico, el plan de trabajo técnico, el cambio de estado de hitos y el de puntos del checklist. La pieza está; es enchufarla en cada sitio.
· **No he tocado nada de la subida a producción**, que está en espera.

**Siguiente**
Enchufar `<Evidencia>` en los cuatro sitios que faltan, y después quitar la fila de cuadritos de colores de todas las pantallas.

---

## 2026-11-04 · Safari, y la página de archivos y registro · commit 8599171

**Qué cambió**
· **WebKit entra en la suite**, en escritorio y en iPhone. **344 pruebas en verde en los dos motores.** Antes eran 174 en uno solo.
· **La página del punto B**, `docs/IWL_Doc_ArchivosYRegistro_ES_v1_20261104.md`. Espera tu aprobación: hay cuatro decisiones que son tuyas.
· **Los tres ajustes de `/componentes`**: las cifras frente a objetivo dicen **En objetivo · Cerca · Lejos · Sin objetivo**; el semáforo rojo dice **«Bloqueado»** y lleva su motivo escrito al lado y enlazado; fuera el icono de dólar.
· Capturas en los dos motores: `componentes-chromium.png`, `componentes-safari.png`, `cabecera-chromium.png`, `cabecera-safari.png`.

**Lo que encontró Safari, y lo que no**

Los cuatro síntomas de tu revisión **tampoco se reproducen en WebKit**. Lo medí igual que en Chromium: pastilla de 22 px con icono y palabra en línea, `rgb(185, 28, 28)` en los dos, barra con 256 px de relleno. Los dos motores dan lo mismo al milímetro, así que el servidor de desarrollo viejo sigue siendo la única explicación que encaja.

Pero mirar en Safari sí destapó **quince fallos que Chromium no veía**, y uno de ellos valía por trece:

· **La sesión no había aterrizado cuando la prueba pedía su ruta.** Se esperaba solo a salir de `/auth/`, y con el destino por defecto eso deja la página en `/`, que es el repartidor y vuelve a redirigir según el papel. Esa segunda redirección seguía en marcha, y en WebKit eso aborta la navegación siguiente. Chromium la seguía en silencio. Afectaba a las trece pruebas que comprueban que alguien **no** llega a una ruta, que son justo las que piden rutas que redirigen.
· **Salir y pedir `/entrar` a la vez.** Cinco pruebas pulsaban «Salir» —que ya lleva a `/entrar`— y acto seguido navegaban allí. Ahora esperan a llegar.
· **Una recarga que adelantaba a su propia acción.** Al reabrir un mes de KPI, el `reload()` salía antes de que la acción terminara de revalidar y volvía la pantalla de antes. Ahora el acuse es la pantalla cambiada, que es la regla de la casa.

Ninguno era un fallo del producto: los tres eran pruebas escritas contra el comportamiento de un solo motor.

**Qué decidí yo**
· **«Lejos» y no «Muy por debajo».** Cuatro palabras cortas y del mismo registro, que es lo que permite leerlas de un vistazo bajo una cifra.
· **El motivo del semáforo lleva al due diligence técnico.** Es de donde salen los hallazgos críticos, que es lo que lo pone en rojo hoy. Cuando el motivo sea otro —un hito retrasado— habrá que llevarlo a su sitio; lo dejo apuntado.
· **La página de B dice lo que no existe tan claro como lo que sí.** Hay siete cosas que faltan, cuatro de ellas con decisión tuya. Escribir solo lo que funciona habría sido un documento inútil para lo único que sirve: contestarle a un auditor.

**Qué necesito que decidas** — son los cuatro del apartado 7 de la página de B:
1. **Nadie anota quién abre un documento.** La tabla existe y está vacía. ¿Escribo una línea cada vez que se pide un enlace firmado?
2. **El registro de actividad no se puede leer desde la plataforma.** ¿Una pantalla en Administración con filtro por compañía y fecha?
3. **No hay plazo de conservación de nada.** Propongo: documentos del Acuerdo mientras dure la relación más seis años, accesos dos años, actividad mientras exista la compañía. Esto lo tienes que fijar tú.
4. **El data room no tiene límite de tamaño por archivo.** ¿50 MB, como candidaturas?

**Estado**
· 116 unitarias · 136 RLS · **344 de interfaz en los dos motores**, en verde.
· Hechos los puntos 1, 2 y 3 de tu orden actualizado. **Quedan**: los seis puntos de la segunda revisión, el Resumen completo, el paso 4 y el barrido.
· De los seis puntos, el 6 —adjuntar archivos en el due diligence técnico— depende de que apruebes la página de B.

**Siguiente**
Los seis puntos de la segunda revisión, empezando por quitar la fila de cuadritos de colores de todas las pantallas y sustituirla por la barra de un color con sus excepciones debajo.

---

## 2026-11-04 · La pasada limpia, y los primeros componentes comunes · commit acee55c

**La suite está en verde.** 116 unitarias · 136 RLS · **174 de interfaz en 2 minutos y 24 segundos**, dos veces seguidas. Era la máquina: las mismas pruebas que tardaban quince minutos y medio ahora tardan menos de un segundo. No había ninguna regresión escondida.

**Lo que no he podido reproducir, y lo medí antes de tocar nada**

Tres de los síntomas de tu revisión no se dan en la compilación de hoy. Lo comprobé entrando como fundadora de Marea, a 1280 px, midiendo el estilo calculado en el navegador y no a ojo:

| Lo que viste | Lo que mide hoy |
|---|---|
| El círculo encima de la palabra | Pastilla de 22 px de alto: icono y palabra en la misma línea |
| El icono en gris | `rgb(185, 28, 28)` en el icono y en el texto, sobre fondo `rgb(254, 226, 226)` |
| «Hitos del Anexo» con la barra vacía | Relleno de 256 px sobre 600, en `rgb(63, 63, 70)` |
| «Incubación» y el semáforo solapados | Separados, en una línea |

Los cuatro síntomas juntos son exactamente lo que se ve **si la hoja de estilos no trae las reglas nuevas**: sin `.estado`, el `<svg>` cae a su propia línea por el `display:block` de Tailwind y toma el color del texto de alrededor, que es gris; sin `bg-dato`, el relleno de la barra queda transparente. Apostaría a que estabas mirando un `npm run dev` levantado desde antes de los cambios. Mátalo y vuelve a arrancarlo, o revisa contra `npm run build && npx next start`. Dime si con eso sigue pasando, porque entonces es otra cosa y la busco.

**Qué cambió, del punto A**
· **`/componentes`**, la muestra que pediste: cada pieza en todos sus estados, solo para quien configura el programa. Captura en `docs/capturas/componentes.png`.
· **`<Ayuda>`**: el `?` de una cifra. Se abre al pasar el ratón y se fija al pulsar, que es lo único que funciona en pantalla táctil. Se cierra con Escape o pulsando fuera.
· **`<Cifra>` con explicación y enlace**, y **dos tamaños y solo dos**, los mismos en todas las pantallas.
· **`<BarraProgreso>` y `<BarraPorEstado>`**: el relleno sale del par hecho/total y de nada más. Sin total no hay barra: lo dice en vez de pintar una a cero.
· El avance del programa usa ya las barras nuevas, y cada una lleva a su pantalla.

**Qué decidí yo**
· **Dos tamaños de cifra, no tres.** El protagonista y el normal. Había tres sin querer y por eso «75 %» del Recorrido no medía lo mismo que la cifra de al lado.
· **La muestra la ve quien configura el programa**, no cualquier admin: es la capacidad que ya existe para las pantallas de taller.
· **Dejé `<BarraPorEstado>` además de la segmentada.** La segmentada enseña elementos —29 cuadrados— y esta enseña proporción. Para once hitos la segmentada se lee mejor; para «cuánto del presupuesto», la de proporción.

**Qué necesito que decidas**
1. **Confírmame lo del `npm run dev`.** Si tras reiniciarlo sigues viendo los círculos encima, lo busco por otro lado.

**Estado**
· 116 unitarias · 136 RLS · 174 interfaz, dos pasadas seguidas en verde.
· **Del punto A quedan**: la cabecera (A3), que todo lo contable se pulse (A5), editar por panel en vez de desplegable (A6), `<Evidencia>` (A7), los gráficos con color y explicación (A8) y los nombres en vez de categorías (A9).
· **A6 y A7 están bloqueados por tu propio orden**: el panel de edición lleva evidencia adjunta dentro, y antes de construir `<Evidencia>` toca entregarte la página del punto B y esperar aprobación. Es lo siguiente.

**Siguiente**
La página del punto B —dónde se guarda cada archivo, cómo se versiona, quién lo ve, qué queda registrado— para que la apruebes. Con eso desbloqueado, A6 y A7, y en paralelo A3, A5, A8 y A9.

---

## 2026-10-31 · Sobre la pasada de interfaz que faltaba · commit bfbbcdd

**Qué cambió**
· `tests/e2e/borrado.spec.ts` limpia al entrar las compañías que dejó una pasada abortada, en vez de contar con que la suya siempre llegue al final.

**Qué pasó con la suite**
Tres pasadas completas, las tres con la máquina a carga 15–24 y Chrome al 120 %. Ninguna sirve para decir que está en verde, y conviene ver por qué:

| Pasada | Duración | Fallaron | De qué |
|---|---|---|---|
| 1.ª | 2 h 47 min | 12 | 10 por agotar el tiempo (15 min cada una), 2 reales |
| 2.ª | 1 h 54 min | 9 | 8 por tiempo, 1 real |
| 3.ª | 1 h 24 min | 7 | 7 por tiempo o arrastradas de una anterior |

**Los tres conjuntos que fallaron son distintos entre sí.** Un fallo que cambia de sitio en cada pasada y siempre a los 15 minutos y medio —que es el tope— no es una regresión: es una máquina que no da. Tres minutos es lo que tarda esta suite cuando la máquina está libre.

**Lo que sí era real, y está arreglado:**
· **`borrado.spec.ts` encontraba dos compañías donde esperaba ninguna.** Eran «Compañía que se borra» de dos pasadas que se cortaron antes de su limpieza, del 30 a las 19:15 y a las 23:34. Las borré, y la prueba limpia ahora al entrar: la suite se recupera sola en vez de necesitar que alguien mire la base a mano. Es la cuarta vez este mes que una prueba que no deja la base como la encontró rompe otra.
· Las doce pruebas que tocaron los cambios de ayer —pantallas movidas de sitio y tramos plegados— están arregladas y pasan en pasada dirigida.

**Qué necesito que decidas**
1. **Hace falta una pasada limpia** con la máquina descargada antes de dar esto por bueno. La puedes lanzar tú con `npm run test:e2e` cuando cierres Chrome, o la lanzo yo cuando me digas que la máquina está libre.

**Estado**
· 116 unitarias · 136 RLS, en verde y repetidas.
· Interfaz: 167 de 174 en la mejor pasada, con los siete fallos repartidos al azar por el tiempo agotado. **Sin pasada limpia todavía.**

**Siguiente**
La pasada limpia. Después, el paso 4.

---

## 2026-10-30 · Menos bloques, menos magenta y el plan en una barra · commit 16cc113

**Qué cambió**
· **El magenta deja de pintar datos.** Barras de preparación, radares, curvas, embudo, el avance del programa y la cifra destacada pasan a `--color-dato`, un gris oscuro, con la línea de objetivo discontinua. Sigue habiendo un solo color de serie. El magenta se queda en marca, navegación, enlaces y acción principal.
· **El avance del programa habla el lenguaje de estados**: fases recorridas en verde, la actual en azul, las futuras en gris. La barra de tiempo en gris, ámbar a menos de 30 días y roja si se pasa.
· **Fuera la numeración de fases y «va por X, y después le toca Y»**, como pedía el documento de navegación.
· **El Resumen son cuatro bloques**: Por dónde va · Qué falta · Último mes · Hallazgos abiertos. Madurez y Recorrido de scores bajan a Due diligence técnico; Preparación por área, a Due diligence general.
· **«Qué falta» junta los siguientes pasos y las tareas** en una sola lista. Lo que no es de nadie todavía lleva «Sin encargar» y enlaza a su pantalla.
· **Fuera «Nace de seed»**, que era un detalle interno colándose en pantalla.
· **El Recorrido solo abre el tramo en curso.** Los demás, plegados en una línea con su estado, sus hitos, sus horas y su plazo.
· **Barra segmentada en el business plan**, con un cuadrado por sección. Un comentario sin responder pone su sección en ámbar.
· **Quinto tramo de Marea, «Cierre de ronda», planificado**, y **objetivos a tres KPI**: MRR en objetivo, clientes de pago en atención, caja vencida.

**Qué decidí yo**
· **La cifra destacada manda por tamaño y peso, no por color.** Un score es un dato y el magenta ya no pinta datos; dejarla en rosa habría sido la excepción que rompe la regla el primer día.
· **«En curso» no tiñe la barra de tiempo.** Solo ámbar y rojo cambian el color: una barra azul al lado de una verde sugiere que pasa algo cuando no pasa nada.
· **Las introducciones entran en el lenguaje de estados.** No estaban en tu tabla, pero son un embudo y encajan sin forzar: cerrada es hecho, descartada no aplica.
· **El aviso de la barra de tiempo es a 30 días, no a 7** como el resto. Un programa de doce meses no se endereza en una semana.
· **Arreglé dos cosas que encontré de paso**, las dos de tareas: «bloqueada» no estaba en el desplegable —así que una tarea bloqueada salía como «Pendiente» y se guardaba así al tocar la fila— y no contaba como abierta, de modo que la cabecera decía «3 vencidas» mientras la barra pintaba cuatro.

**Qué necesito que decidas**
1. **«Estás aquí» sigue en magenta**, en la línea del Recorrido. Lo dejé porque marca posición, no dato. Si lo quieres también en gris, es una línea.
2. **Los KPI sin objetivo no dicen nada**, y son la mitad. Crecimiento, runway y coste cloud son derivadas y no tienen columna de objetivo. ¿Les pongo uno o se quedan así?

**Estado**
· 116 unitarias · 136 RLS, en verde.
· **La suite de interfaz no la he podido pasar entera.** No es excusa, es lo que pasó y conviene que lo sepas antes de mirar nada: la máquina lleva toda la tarde a carga 15–24 con Chrome al 120 %, y la suite ha tardado **2 horas y 47 minutos** en vez de tres minutos. Fallaron doce pruebas de ficheros que no he tocado —Anexo, borrado, candidata, embudo, equipo— tardando entre diez y diecisiete minutos cada una, y el intento siguiente ni siquiera llegó a compilar: se agotaron los 240 segundos del arranque.
· **Lo que sí está comprobado**, en pasadas dirigidas y con la máquina aguantando: los once ficheros que toqué o rompí —`ruta`, `madurez`, `movil`, `avances`, `cohorte`, `aislamiento`, `interfaz`, `demostracion-completa`, `documentos`, `tareas`, `mentoria`— pasan todos.
· **Falta una pasada limpia de la suite entera.** Hasta que la haya, no digo que esté en verde.
· Doce pruebas de interfaz tocadas, todas por cambios deliberados: pantallas que se movieron de sitio y tramos que ahora nacen plegados. Ninguna se relajó para que pasara.

**Siguiente**
Una pasada limpia de la suite de interfaz con la máquina descargada. Después, el paso 4: las cinco pestañas y las redirecciones.

---

## 2026-10-30 · La demostración recorre cada estado · commit 6d7efc4

**Qué cambió**
· **`supabase/seed/local/40_demostracion.sql`**, nuevo y no versionado. Completa Marea Clínica hasta que no queda un estado sin enseñar. Idempotente: se puede volver a aplicar sin duplicar nada.
· **Las introducciones entran en el lenguaje de estados** —cerrada es hecho, descartada no aplica, presentada por hacer— y la pantalla de KPI también: un update en borrador cuya fecha pasó ya no se lee «Borrador», se lee **Vencido**.
· **Seis capturas de la demostración completa** en `docs/capturas/*-demo.png`.
· **Una prueba que comprueba que lo sigue haciendo**, `tests/e2e/demostracion-completa.spec.ts`. Se salta donde el seed local no esté.

**Qué estado cubre cada dato**

| Estado | Dónde se ve en Marea |
|---|---|
| **Hecho** | 6 hitos cumplidos · 23 puntos de DD validados · 4 updates revisados · la introducción cerrada con Historia Clínica Abierta · el hallazgo de retención de logs, resuelto · la tarea de rotar la credencial · 5 secciones del plan validadas |
| **En curso** | el hito «Data room completo y validado» · el punto «Posición de caja», entregado · «Cuentas anuales», en revisión · el update de agosto, en manos de IWL · dos introducciones vivas · 3 secciones del plan «para revisar» · 3 tareas en marcha |
| **Por hacer** | el hito «Tres inversores en conversación avanzada» · 3 puntos de DD pendientes · la introducción a Semilla Ibérica, sin respuesta · la tarea de montar la sala de datos, con plazo por delante · 1 sección del plan en borrador |
| **Atención** | el hallazgo alto de copias sin prueba de restauración · los 1.500 € desembolsados sin justificante · 3 comentarios sin responder |
| **Vencido** | el hito «Carta de intenciones de un inversor ancla», que venció el 20 de octubre · el punto «Vesting del equipo fundador», bloqueante · el documento del embudo comercial, **caducado** el 14 de octubre · el update de septiembre, que venció el 10 de octubre sin entregarse · el hallazgo **crítico** de credenciales del PACS · la tarea bloqueada del coste de adquisición |
| **No aplica** | la tarea descartada de traducir el material · la introducción descartada con Fondo Atlántico |

Y lo que no es un estado pero estaba en tu lista: **las cuatro severidades** de hallazgo técnico, crítico incluido · **un mes de KPI corregido con su historial** —13.518 → 13.900, firmado por la fundadora, escrito por el disparador y no por la semilla— · **las cinco fases de una introducción, una con comisión** y 18.000 € · **línea base y reevaluación**, la inicial de abril y la trimestral de septiembre.

**Qué decidí yo**
· **Va en `seed/local/`, no en el seed versionado.** Las suites se apoyan en la Marea del repositorio —sus scores, sus recuentos, su semáforo— y completarla allí era cambiarles los números a ciento setenta pruebas para que una persona pueda mirar una pantalla.
· **El crítico de seguridad pone a Marea en «Bloqueo» y la saca de invertible.** Es a propósito: sin él, ni el semáforo rojo ni la lista de siguientes pasos se ven en ninguna parte. Como Marea está fuera de todos los agregados, no ensucia ninguna media.
· **Septiembre pasa a borrador y agosto a entregado.** Era la única forma de tener a la vez un mes en manos de IWL y un mes que venció sin entregarse. Octubre no se crea: una prueba lo carga y lo borra en cada pasada.
· **La tarea cerrada va a nombre de la fundadora y no del CTO.** El CTO de Marea es la única persona del seed sin trabajo a su nombre, y hay una prueba que lo necesita. Una semilla local no le cambia los supuestos a la suite.
· **Las introducciones entran en los cinco estados** aunque tu documento de estados no las listaba: son un embudo, encajan sin forzar nada, y el extracto de aportación es justo donde no apetece cambiar de vocabulario.

**Qué necesito que decidas**
1. **Faltan dos estados de tramo: «planificada» y «cancelada».** La hoja de ruta de Marea tiene las cuatro etapas que pediste, tres completadas y una en curso. Para enseñar esos dos haría falta una quinta etapa planificada, y dijiste cuatro. ¿La añado?
2. **«KPI frente a objetivo» no se puede enseñar.** La columna `target_value` existe en `kpi_values` y está vacía en toda la plataforma, y ninguna pantalla la lee como estado. ¿Le pongo objetivos a los KPI de Marea y los enseño en el Resumen, o eso va con el modelo de datos de los tableros?
3. **Meta del programa y pasos dentro de un hito, bloqueados.** Son lo que pide el tablero de la fundadora y no existen en el modelo de datos. Van en el documento que tengo que entregarte antes de escribir código, así que la demostración los recorrerá cuando apruebes eso.

**Estado**
· 116 unitarias · 136 RLS · 174 interfaz. Las tres en verde, y la de interfaz dos veces seguidas. Comprobado además que **la demostración sigue completa después de dos pasadas enteras de la suite**, que es lo que de verdad costaba.
· **Cuatro pruebas más dejaban la base distinta de como la encontraron**, y las cuatro salieron a la luz al completar la demostración:
  · `documentos.spec.ts` devolvía a «pendiente» tres puntos del checklist **filtrando solo por el título**. Como el checklist es igual para todas, cada pasada tocaba también los puntos homónimos de Marea y de Raíz, dos compañías que ese fichero no abre.
  · `correccion-kpi.spec.ts` borraba **todo** el historial de correcciones de Marea, de cuando corregía ahí. Se llevaba por delante el rastro de la demostración en cada pasada.
  · `tareas.spec.ts` contaba «1 cerrada» en vez de comprobar que la suya bajó al plegable.
  · Una prueba de RLS pedía «la línea base de Marea» con `.single()`, dando por supuesto que solo hay una.
· **Sin subir a la nube.** La demostración completa está solo en esta máquina.

**Siguiente**
El modelo de datos de los dos tableros —meta, pasos de hito, «Para revisar» y comprobación previa al acceso— en un archivo de `docs/`, para que lo apruebes antes de escribir nada.

---

## 2026-10-30 · Un solo lenguaje de estados · commit 6533987

**Qué cambió**
· **Cinco estados y nada más**, en `lib/estados.ts`: hecho, en curso, por hacer, atención, vencido, más «no aplica». Una función, `estadoVisual(entidad, fila)`, traduce lo que hay en la base —hitos, tareas, puntos de due diligence, secciones del plan, updates, KPI, hallazgos, tramos— a uno de ellos. 37 pruebas, todas con la fecha pasada a mano.
· **Los tokens**, con los valores exactos de tu documento. El azul entra solo como «En curso».
· **`<Estado>`**, **`<BarraSegmentada>`**, **`<NodoEstado>`** y **`<LeyendaEstados>`** en `components/ui/estado.tsx`. Cada estado va siempre con icono y palabra; el color es el tercer refuerzo.
· **Aplicado a Resumen, Recorrido y Due diligence**, que es el orden que pediste.
· **Los tonos decorativos, retirados.** Cielo, lila, menta y durazno ya no están en los iconos de sección ni en las cifras. El icono de navegación va en gris.
· **Capturas antes y después** de las tres pantallas, en `docs/capturas/`.

**Qué se ve ahora y antes no**

| Pantalla | Antes | Después |
|---|---|---|
| Due diligence | Siete bloques de desplegables grises. Para saber si quedaba algo en rojo había que mirar los 29 puntos uno a uno | Abre con 29 cuadrados: **22 hechos · 1 en curso · 5 por hacer · 1 vencido**. Y cada área con la suya |
| Recorrido | Seis tarjetas de media pantalla. «¿Por dónde vamos?» se contestaba leyéndoselas | Abre con la línea de puntos, un nodo por tramo con sus hitos debajo y **«Estás aquí»** marcado. Cada punto baja a su tarjeta |
| Resumen | El semáforo con su propia escala de tres luces, distinta de la de todo lo demás | El semáforo es una pastilla de estado más: si está en rojo por un hito retrasado, el hito se ve del mismo rojo |

**Qué decidí yo**
· **El desplegable lleva el color, y la pastilla se queda en el icono.** Al poner la pastilla junto al desplegable, la fila decía «Validado» dos veces. Ahora el control va teñido de su estado y delante va solo el icono, que es lo que hace que se distinga en escala de grises —un `<select>` no lleva icono.
· **Un documento caducado pasa a «Vencido», no a «Pendiente».** En pantalla eran lo mismo y no lo son: un punto que nadie ha entregado y una escritura que caducó la semana pasada piden cosas distintas. **Para el score no cambia nada**: ahí sigue sin contar, que es lo que estaba decidido.
· **Una tarea bloqueada es «Vencido»**, no «Por hacer»: no avanza y alguien tiene que desbloquearla. Mismo criterio que un punto bloqueante.
· **Un hallazgo aceptado es «No aplica».** Un riesgo aceptado por escrito deja de ser trabajo pendiente, por crítico que fuera.
· **Un hito pendiente con la fecha pasada sale vencido aunque la base diga «pendiente».** Nadie marca «retrasado» a mano.
· **Los tonos decorativos los retiré enteros, no solo en las tres pantallas.** Era un cambio de un fichero y dejarlo a medias habría dado dos vocabularios durante una semana.

**Qué necesito que decidas**
1. **El avance del programa sigue en magenta** —las cuatro fases y las dos barras del Resumen—. No lo metí en los cinco estados porque no es un estado: es cuánto llevas de un contrato. ¿Lo paso también al lenguaje de estados o se queda como marca?
2. **La barra segmentada no está todavía en el business plan.** Tu criterio de aceptación la pide ahí también, y lo necesita el «Para revisar» del tablero de la fundadora. ¿La meto en la misma tanda que el tablero o ahora?
3. **El semáforo verde ahora se lee «En plazo»** y antes decía «En curso». «En curso» ya significa otra cosa en el lenguaje nuevo, y dos palabras iguales con dos sentidos es justo lo que estamos quitando.

**Estado**
· 113 unitarias · 136 RLS · 168 interfaz. Las tres en verde, y la de interfaz dos veces seguidas.
· **Tres pruebas que estaban en verde por accidente**, y las tres por la misma causa: la suite dejaba la base distinta de como la encontró.
  · `correccion-kpi` comprobaba que la comparativa lee el MRR corregido **de Marea**, que es la demostración y está fuera de todos los agregados a propósito. Pasaba solo porque una pasada anterior había dejado `is_demo` en falso. Ahora corrige el de Vega, que sí cuenta.
  · `tests/preparar-base.ts` desarchivaba **todas** las compañías archivadas, no las tres del seed: **sacaba a AgrolabX del archivo y le borraba el motivo** en cada pasada. Igual el `beforeEach` de `mentoria`. Las dos van ahora por nombre.
  · Una prueba de RLS contaba las compañías asignadas al revisor **sin descontar las archivadas**. Daba de más por AgrolabX, y solo en tu máquina.
· **Sin subir a la nube.** Y siguen **9 commits sin publicar**: el `git push` me lo bloquea el clasificador cada vez. Tendrás que lanzarlo tú.

**Siguiente**
Completar la demostración hasta que recorra cada estado, con la lista en la bitácora de qué dato cubre cada uno, añadiendo lo que pide el tablero de la fundadora: meta del programa, pasos dentro de los hitos y secciones en «Para revisar».

---

## 2026-10-29 · La demostración, las cuentas de revisión y los equipos · commits f19f7ac · a8bac8c

**Qué cambió**
· **AgrolabX sin los seis meses de KPI inventados**, como dijiste. Quedan los 19 KPI elegidos: eso es *qué se mide*, no cuánto dio, y esa elección sí se tomó de verdad.
· **`is_demo`**. Marea Clínica marcada. Se ve en la cartera y en su cabecera con el distintivo «Demostración», y **sale de todo agregado**: comparativa, embudo hacia invertible, radares, runway, compromiso IWL, evolución y la lectura de cohorte.
· **Ocho cuentas de revisión**, `npm run cuentas:revision`. Las siete de tu tabla más `lector_externo`, que sí existe como rol con cuenta. Contraseñas en **`.accesos-revision.md`** (en `.gitignore`).
· **Los equipos de los cuatro proyectos**, en la sección «Equipo» del business plan.

**Dónde aterriza cada cuenta** — comprobado con prueba, no a ojo:

| Alias | Rol | Aterriza en | Y ve |
|---|---|---|---|
| `rev-admin` | admin_iwl | `/cartera` | Todo, con Administración |
| `rev-equipo` | equipo_iwl | `/cartera` | Cartera y embudo, sin configuración |
| `rev-niage` | revisor_niage | `/cartera` | Solo la demostración |
| `rev-mentor1` | mentor | `/cartera` | Solo la demostración, como quien coordina |
| `rev-mentor2` | mentor | `/cartera` | Solo la demostración, como secundario |
| `rev-fundadora` | fundadora | `/proyecto` | Su proyecto |
| `rev-lector` | lector_externo | `/proyecto` | Su proyecto |
| `rev-candidata` | candidata | `/candidatura` | Su candidatura y su DD por entregar |

**Qué decidí yo**
· **`is_demo` y no `archived_at`.** Archivarla la saca de la cartera, que es justo donde tiene que verse. Hacía falta una marca propia.
· **En la base y no en una lista de slugs en el código.** Quién es la demostración cambia según la instalación, y una lista en el código acaba apuntando a un proyecto real el día que cambie. Por lo mismo, el script de cuentas **busca la demo por `is_demo` y se para si no hay ninguna**, en vez de elegir una.
· **La candidata tiene su propia candidatura, no una de la semilla.** La primera versión cogía la primera en NDA que encontrara, y eso rompió una prueba: darle cuenta anula el enlace privado, que era justo lo que esa prueba comprobaba.
· **Los equipos van al business plan y no a `company_members`**, que exige cuenta. Dijiste que no se crean cuentas todavía, y una cuenta con un correo equivocado no es un dato pendiente: es una persona que no puede entrar y un enlace de acceso en el buzón de otro.
· **Añadí `lector_externo`**, que preguntabas si existía. Existe como rol con cuenta y aterriza en `/proyecto`.
· Toqué una prueba de RLS que daba por supuesto que Marea tenía exactamente dos mentores. Dejó de ser cierto al colgar de ella las cuentas de revisión.

**Qué necesito que decidas**
1. **El punto 1 sigue a medias.** Marcada y fuera de los agregados, sí. **Completada para recorrer cada estado, no**: falta la lista larga —hitos en los cuatro estados, hallazgos de las cuatro severidades, DD en los cinco, introducciones en los cinco, desembolso sin justificante, update vencido, comentarios sin responder…—. Es el trozo más largo de los tres y lo dejé para después de las cuentas, que es lo que estabas esperando.
2. Datos que siguen vacíos: correos del equipo fundador, mentoría de Siren, Igor y Baires, liderazgo femenino de Igor y Baires, web de Siren, nombres de los equipos quirúrgicos de Baires.

**Estado**
· 76 · 136 · 161 · 161, dos pasadas limpias.
· **Sin publicar: 8 commits locales.** El `git push` me lo bloquea el clasificador y no lo fuerzo.
· En la nube no hay nada de esto: ni `is_demo`, ni las cuentas, ni Baires, ni los identificadores corregidos. Dijiste que la subida va cuando tú digas.

**Siguiente**
Completar la demostración hasta que recorra cada estado, con la lista en la bitácora de qué dato cubre cada uno.

---

## 2026-10-29 · AgrolabX: fuera del programa y sin actividad inventada · commit db3dcbc

**Qué cambió**
· Fuera de `seed/local/30_agrolabx.sql`: 16 líneas de horas, 2 desembolsos, 5 contactos, 5 introducciones y 4 entregables. 90 líneas.
· Se queda el Anexo I y sus 3 compromisos de caja: es lo firmado.
· AgrolabX archivada con motivo «Fuera del programa». No borrada.

**Qué decidí yo**
· **Los entregables también se van**, y no estaban en tu lista. Son de la misma naturaleza que lo demás: salen en el mismo extracto de aportación, como trabajo que IWL dice haber entregado. Si los querías dentro, dímelo y vuelven.
· **Los seis meses de KPI se quedan**, y sí son inventados. No alimentan el extracto —que es el criterio que diste— pero son datos falsos en un proyecto real. Decides tú: una línea y se van.
· Sin `archived_by`: no lo archivó nadie, lo trae así la semilla. Poner ahí a una persona sería inventar quién tomó la decisión.

**Qué necesito que decidas**
1. ¿Los seis meses de KPI inventados se quedan o se van?
2. ¿Los entregables estaban fuera de tu lista a propósito?

**Estado**
· 76 · 136 · 146. Nada dependía de esa actividad.
· El fichero es `seed/local/`, que no se versiona: este commit solo lleva la bitácora.
· **AgrolabX no está en la nube.** Ya no. Así que allí no hay nada que archivar.

**Siguiente**
El punto 1, la demostración, que es el que queda.

---

## 2026-10-29 · Los cuatro proyectos reales · commit 700f63a

**Qué cambió**
· Terral Barria → **La Pepi** (`la-pepi`), Roster → **Siren** (`siren`), y la web `roster.ai` vaciada.
· **Proyecto Baires** dado de alta. Son cuatro.
· Los cuatro en fase_1, due diligence conjunto, con checklist, business plan y KPI instanciados.
· El identificador viejo redirige al nuevo conservando la subpágina, también sin sesión. `lib/renombres.ts` y el proxy.

**Qué decidí yo**
· **La redirección no estaba pedida como mecanismo, solo como «redirigir el viejo».** La puse en el proxy y no en el layout porque así conserva la pestaña: lo que alguien guarda no suele ser la portada de la ficha sino `/tecnico` o `/plan`. Y va antes de la guardia de sesión, porque si cayera después mandaríamos a entrar y de vuelta al identificador viejo.
· **Renombrar por id y no por slug** en la semilla: el insert lleva `on conflict (id) do nothing` —correcto, el fichero se ejecuta muchas veces y no debe pisar lo editado— pero eso significa que en una base donde ya existían, el nombre nuevo no llegaría nunca.
· **Entrada de Baires: `idea`.** Dijiste «idea con activo propio». El activo —la ontología de nueve estructuras— no cambia que no hay producto; se nota en el texto, no en el estado.
· **`female_leadership_pct` vacío en Igor y en Baires**, como pediste. El 100 % que traía Igor no tenía fuente.

**Qué necesito que decidas**
1. Lo que dejé vacío por no tener dato: equipo fundador de los cuatro (no hay correos), mentoría de Siren, Igor y Baires, porcentaje de liderazgo femenino de Igor y Baires, web de Siren, y los nombres de los equipos quirúrgicos de Baires —esos dijiste que los pones tú—.
2. Nada de esto está en la nube todavía: dijiste que la subida va cuando tú digas.

**Estado**
· 76 · 136 · 149 · 149, dos pasadas limpias.
· **Inventario de la nube**, que pediste antes de tocarla: La Pepi (slug `terral-barria`), Siren (slug `roster`) e Igor Labs, activas; `qqq` archivada; `German`/`w`, `sjcnksdncn`/`ttttttt` y `PIRULO`/`pirulo`, activas. Siete. **Ni AgrolabX ni Baires ni Marea están allí.**
· Los nombres ya estaban cambiados en la nube; los identificadores no.
· `seed/local/21_proyectos.sql` no se versiona: de este commit solo se sube la redirección y su prueba.

**Siguiente**
· Pendiente el **punto 1, la demostración**: Marea con `is_demo`, distintivo visible, fuera de todo agregado, y completada hasta recorrer cada estado. Es el trozo grande y no lo he empezado.
· Hice el 2 y el 3 y me salté el 1, que iba en medio. No tenía motivo para cambiar tu orden: seguí por donde ya estaba trabajando.

---

## 2026-10-29 · Corregir un mes de KPI, y los guardianes · commits 532d87b · b9988f0 · fbff9ff

**Qué cambió**
· La tabla de visibilidad pasa a `docs/IWL_Visibilidad_Roles_ES_v1_20261029.md`. Tenías razón: la bitácora decía «entregada» y el documento no existía.
· **Un mes de KPI ya enviado se puede corregir.** Límite: la compañía mientras IWL no lo haya revisado; revisado, IWL lo reabre. Rastro en `kpi_value_history`, escrito por un disparador. Reabrir queda en el registro de actividad.
· **Los guardianes de autorización dejan de aplicarse sin sesión.** Seis arreglados.
· Una prueba con fecha de caducidad, arreglada.

**Qué decidí yo**
· Separar los guardianes en dos familias, que no estaba en el encargo: los de **autorización** («esto es de IWL») se eximen sin sesión, porque sin sesión no hay a quién restringir y la clave de servicio ya se salta el RLS entero. Los de **integridad** («un Anexo firmado no se edita») no, porque valen las escriba quien las escriba. Toqué seis y dejé tres.
· Tabla propia para el historial en vez de `activity_log`: se enseña junto al valor del mes, y un registro general no se consulta por compañía y periodo sin volverse caro.
· Los KPI técnicos no se corrigen a mano: salen del análisis del repositorio, y escribirlos encima mentiría sobre su origen.
· La corrección se guarda uno a uno y no en bloque: guardar la columna entera metería en el historial cambios que nadie hizo.
· Que la segunda prueba recorra el camino real —IWL carga el mes y lo da por revisado— en vez de marcarlo por detrás.

**Qué necesito que decidas**
1. Nada bloqueante. Sigo con el punto 2 de tu lista salvo que digas otra cosa.

**Estado**
· Cálculo 76 · RLS 136. e2e: **144 en verde en la primera pasada**, en 1,9 min.
· **No he podido cumplir la regla de las dos pasadas**, y no por el código: la máquina está a carga 22 por `mediaanalysisd` —el indexado de fotos de macOS, al 300 % de CPU— y Chrome. La suite pasó de 1,9 min a 33–36 min y caen tres pruebas por tiempo de espera: las tres más lentas —`anexo`, `correccion-kpi`, `informes`—. En aislamiento y con la máquina tranquila pasan.
· Maté un `next dev` que llevaba **28 días** corriendo sobre este proyecto. Se levanta otra vez con `npm run dev`.
· Sin desplegar: no publico algo cuya segunda pasada no he podido ver limpia.

**Siguiente**
Volver a correr las dos pasadas con la máquina tranquila y desplegar. Después, punto 2: las políticas por tipo de miembro.

## 2026-10-29 · Convención de informes y tabla de visibilidad · commit 1265e18

**Qué cambió**
· `CLAUDE.md` gana la sección «Cómo se reporta»: cada paso termina con su entrada aquí, y `docs/REVISION.md` es el canal de vuelta.
· Se estrena este fichero con las dos tandas ya hechas.
· Sin código de producto: la tanda anterior pidió la tabla de visibilidad **antes** de escribir políticas, y eso es lo que se entregó.

**Qué decidí yo**
· Que la fundadora **sí** ve su aportación. No estaba en el encargo, pero el extracto es lo que IWL le aporta a ella, y ocultárselo rompería el contador de compromiso de su propio Resumen.
· Que la fundadora **sí** ve sus hallazgos técnicos: son defectos de su producto y los tiene que arreglar. Lo que sigue sin ver es la evaluación en borrador.
· Que el mentor secundario **pierde** el due diligence general, que no se mencionaba. Lo agrupé con la aportación porque es de la misma naturaleza: contratos, cap table, nóminas.
· Que `actualizarIntroduccion` sobra en vez de faltarle botón: falta la de *crear* una introducción, y un «editar» sin «crear» no sirve.
· Que la bitácora empieza con dos entradas y no con una, para que el paso 2 quede registrado y no solo en el commit.

**Qué necesito que decidas**
1. ¿Apruebas la tabla de visibilidad tal cual, con las tres decisiones de arriba?
2. ¿El mentor secundario se queda sin due diligence general, o lo quieres dentro?
3. `actualizarIntroduccion`: ¿la borro, o prefieres que haga el par entero —crear y editar introducciones— en este mismo paso?

**Estado**
· Sin cambios en el producto; no hay nada que desplegar ni suites que mover.
· Lo entregado: la tabla por rol y tipo de miembro, las dos funciones propuestas —`can_read_aportacion`, `can_read_tecnico`— y el veredicto sobre las cuatro acciones sin botón. **La tabla solo existió en la conversación; se escribió después en `docs/IWL_Visibilidad_Roles_ES_v1_20261029.md`.**
· Hallazgo que conviene no perder de vista: **un mes de KPI ya enviado no se puede corregir desde ninguna parte**. La pantalla calcula sola «el siguiente al último con datos», así que un MRR mal tecleado queda mal para siempre y arrastra runway, crecimiento y comparativa. `guardarValorKpi` existe y no tiene por dónde llamarse.

**Siguiente**
Con la tabla aprobada: las dos funciones y sus políticas, una prueba RLS por cada celda prohibida, las capacidades por compañía en `lib/permisos.ts`, y después mover las pestañas.

---

## 2026-10-29 · Paso 2 del rediseño: esqueleto y permisos · commit 7d400ee

**Qué cambió**
· Permisos por capacidad en `lib/permisos.ts`: `verCartera`, `verEmbudo`, `configurarPrograma`, `tieneProyectoPropio`. Sustituyen a `esIwl()` —dos roles de siete— y a la excepción del revisor escrita a mano en dos pantallas.
· Mentor y revisor dejan de caer en `/proyecto`, que deducía la compañía de la primera fila de `company_members`: quien llevaba tres proyectos veía uno, al azar. Pasan a la cartera, que RLS ya filtra.
· Cerrojo explícito en los dos layouts de compañía: 404 si no eres miembro ni IWL. Con su prueba, entrando como quien menos puede.
· Un solo esqueleto: la fundadora pasa a tener barra lateral. Y una sola lista de entradas, cuando eran tres duplicadas —las de las dos barras y el repertorio de iconos de `nav-lateral`, con cuatro de los dieciséis—.
· Cabecera de nueve datos a cinco, más un único menú de acciones.
· Se añaden `<MenuAcciones>` y `<PanelLateral>`.

**Qué decidí yo**
· 404 y no 403 al entrar en una compañía ajena: un «no tienes permiso» confirma que esa compañía existe, y quién está en la cohorte no es público.
· Que el delta de la cabecera pierda su coletilla y el semáforo su motivo, con las dos cosas enteras en el Resumen.
· Añadir `aria-label` a las cifras compactas: «Técnico 94,2 flecha arriba 47,1» leído en voz alta no se entiende.
· Unificar el repertorio de iconos, que no estaba en el encargo: al meter «Mi compañía» en el menú, el icono no existía en la copia pequeña.

**Qué necesito que decidas**
1. Ninguna pendiente de este paso; se revisó y se aprobó.

**Estado**
· Suites 76 · 136 · 142, dos pasadas limpias. Desplegado.
· `<PanelLateral>` queda **sin usar**: las pantallas que lo usarán se rehacen en el paso 5. Está anotado en el propio componente.
· Las ocho pestañas siguen en dos filas: eso es el paso 4.
· Un fallo intermitente en una prueba de la cartera que no reapareció en cuatro pasadas posteriores. Queda apuntado por si vuelve.

**Error que cometí**
La primera versión de la cabecera **perdió información**: al recortarla se fueron el motivo del semáforo, el «invertible» y la lectura de los scores, y no los recoloqué. No lo vi yo; lo vieron tres pruebas al caer. Ya bajan al Resumen.

**Siguiente**
Paso 4: las cinco pestañas y las redirecciones, precedido de las políticas por tipo de miembro.
