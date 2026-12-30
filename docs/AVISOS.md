# Inventario de avisos

REVISION, 18 nov: «cada aviso lleva al botón exacto, caduca cuando ya no toca
y enlaza con el paso siguiente». **Revisado y aprobado por Rodrigo el 19 nov**,
con seis avisos que faltaban, ya añadidos, y la sección «Lo que le toca a
ella». **El 20 nov**, «Lo que le toca a ella» aprobada con dos filas más, y
«Proponerle el Acuerdo» como aviso calculado. **El 25 dic**, con los pasos
que avanzan solos y los dos comités. **El 23 nov**, puesto al día
con el modelo nuevo (bloques 1 a 8): NDA al inicio, filtro, estadios,
tramos, actas y cierre.

## Las reglas

1. **Un aviso es una acción pendiente de quien lo ve.** Si no le pide nada a
   esa persona, va al historial y no es un aviso.
2. **Cada aviso tiene tres partes:**
   - qué pasó, con el dato y la fecha;
   - qué te toca;
   - un botón con ese verbo.
3. **El botón lleva al sitio exacto**, con ancla. Arriba de la página aparece
   la franja «Has venido a: …», con el dato y la acción ahí mismo, y el
   bloque de destino queda resaltado.
4. **Al hacer la acción, la franja dice qué viene después** y quién lo hace.
5. **Un aviso se cierra solo** cuando alguien hace la acción, sea quien sea,
   o cuando la acción ya no tiene sentido:
   - la fecha ha pasado;
   - la candidatura está descartada;
   - la compañía está archivada;
   - la compañía está cerrada (graduada o finalizada): al cerrarla se cierran
     todos sus avisos abiertos, y no se crea ninguno más. Si dirección la
     reabre, esos avisos siguen cerrados.
6. **Lo que viene después de una fecha se avisa al llegar la fecha.**
7. **El aviso dice de dónde viene y qué va después.** Lo saca del recorrido,
   no de un texto escrito a mano en cada aviso.

## Los que quedan

En la tabla, **«Se cierra cuando»** dice qué cierra el aviso además de la
acción. Si pone «— », solo lo cierra la acción.

| Aviso | Lo recibe | Qué pasó | Qué te toca · botón | Lleva a | Se cierra cuando | Después |
|---|---|---|---|---|---|---|
| **Situación dicha** (`situacion_dicha`) | Dirección | «Alba dijo su situación: sin constituir, el 10 nov» | Confirmarla · **Confirmar** / **Cambiarla** | `/cartera/<slug>#situacion` | Alguien la confirma; la compañía se archiva | Según su estadio: el diagnóstico en idea o el due diligence en el resto, y el comité de selección |
| **Comentario al Acuerdo** (`anexo_comentario`) | Dirección | «Alba comentó la propuesta de Acuerdo el 12 nov» | Responderle · **Responder** | `/cartera/<slug>/programa#anexo` | Alguien de IWL responde; la compañía se archiva | Ella acepta la propuesta |
| **Otras fechas** (`reunion_contrapropuesta`) | Dirección | «Marta propone otras fechas: 3 franjas, el 12 nov» | Aceptar una o proponer otras · **Elegir fecha** | `/embudo/<id>#reunion` | IWL acepta o propone; pasan todas sus fechas (sale «sin fecha»); la candidatura se descarta | Se celebra la reunión y se anota |
| **Reunión sin fecha** (`reunion_caducada`) | Dirección | «Pasaron todas las fechas con Marta sin elegir ninguna» | Proponer otras · **Proponer fechas** | `/embudo/<id>#reunion` | IWL propone otras o cancela; la candidatura se descarta | Ella elige fecha |
| **Anota la reunión** (`reunion_anotar`), **nuevo** | Quien la propuso y quien fue de IWL | «La reunión del 13 nov con Tarulo ya pasó» | Anotarla · **Anotar** | `/embudo/<id>#reunion` | Alguien la anota; la candidatura se descarta | Redactar el acta, que la pasa a comité, o descartarla |
| **Hito entregado** (`hito_entregado`) | Mentor principal y revisor encargado; sin ninguno, dirección | «Alba entregó el hito "20 entrevistas" el 18 nov» | Revisarlo · **Validar** / **Pedir cambios** | `/cartera/<slug>/ruta#hito-<id>` | Alguien lo valida o pide cambios; la compañía se archiva | Siguiente hito del tramo; si era el último, se cierra el tramo |
| **Cambio de estadio** (`cambio_estadio`; antes `cambio_via`) | Mentor principal | «Siren pasó de idea a MVP sin piloto el 12 nov» | Revisar lo que pasa a por entregar · **Revisar** y, en la franja, **Revisado** | `/cartera/<slug>/diligencia#puntos` | Lo marca «Revisado» quien lo revisa (no hay otro hecho que lo cierre); la compañía se archiva | Ella entrega lo que falta |
| **Hito sin revisar** (`hito_sin_revisar`) | Dirección, a los 7 días de entregado | «"20 entrevistas" lleva más de 7 días entregado sin revisar» | Revisarlo · **Validar** / **Pedir cambios** | `/cartera/<slug>/ruta#hito-<id>` | Igual que el anterior | Igual que el anterior |
| **Candidatura nueva** (`candidatura_nueva`), **19 nov**; desde el **22 nov**, solo si pasa el filtro o va a revisión manual | Dirección y equipo | «Marta presentó Tarulo el 14 nov» | Revisarla · **Abrir**. Desde el **25 dic**, abrirla es la acción: pasa sola a «En revisión» y la franja sale en «Hecho» | `/embudo/<id>#pasos` | Pasa a «En revisión» o a cualquier otro paso; la candidatura se descarta; en revisión manual, se decide que no pasa | Tener la reunión |
| **Confirmar la recomendación** (`recomendacion_pendiente`), **22 nov** | La persona de IWL que eligió ella como quien la recomienda (una idea) | «Tarulo se presenta como idea y te pone como quien la recomienda, el 14 nov» | Confirmarla o decir que no · **Responder**; en la franja, **Confirmar la recomendación** / **No la recomiendo** | `/embudo/<id>#filtro` | Responde | Si la confirma, pasa el filtro y llega a IWL como candidatura nueva; si no, no pasa y a ella le llega el motivo |
| **Acta pendiente de tu firma** (`acta_por_firmar`), **19 nov** | Cada miembro del comité que falta, uno por persona | «Firma el acta del comité de preselección de «Tarulo»: te espera desde el 14 nov», o «del comité de selección» | Firmarla · **Firmar el acta**; en la franja, la firma en un clic | `/embudo/<id>#comite` | Firma (se cierra el suyo, no el de los demás); sale del comité; el borrador se borra; la candidatura se descarta | Lo que decida el acta |
| **Propuesta de Acuerdo aceptada** (`anexo_aceptado`), **19 nov** | Dirección | «Alba aceptó la propuesta de Acuerdo el 15 nov» | Firmar el Acuerdo · **Firmar** | `/cartera/<slug>/programa#anexo` | Se firma; vuelve a borrador; la compañía se archiva | Se firma y pasa a Seleccionada. **30 dic**: si la propuesta lleva el texto del Acuerdo, el aviso no sale al aceptarla sino cuando han firmado todas, y lo que toca es contrafirmar |
| **Documento entregado** (`documento_entregado`), **19 nov** | Quien lo pidió (un punto que alguien de IWL añadió a mano); si nadie, dirección y equipo | «Alba entregó "Escritura de constitución" el 16 nov» | Revisarlo · **Revisar**; en la franja, **Validar** / **Pedir cambios** | `/cartera/<slug>/diligencia#punto-<id>` | Se valida, se piden cambios, se marca bloqueante o no aplica; la compañía se archiva | Ella entrega el siguiente punto |
| **Correos sin enviar** (`correos_sin_enviar`), **19 nov** | Dirección; uno solo aunque sean varios | «3 correos sin enviar desde el 12 nov» | Reintentarlos · **Reintentar** | `/admin/correos#correos` | No queda ninguno sin enviar | — |
| **Horas por confirmar** (`sesion_por_confirmar`), **20 nov** | Cada fundadora con cuenta, y por correo al registrarla y cada vez que le vuelve (corregida, mantenida o con el acta confirmada corregida) | «Marta Mentora ha registrado 2 h de sesión del 12 nov» | Confirmarlas o decir qué no cuadra · **Revisar** | `/proyecto/sesiones#sesion-<id>` | Confirma, dice que no cuadra, se anula, o pasan 7 días (se confirma sola); la compañía se archiva | Cuentan para el Anexo |
| **No cuadra** (`sesion_no_cuadra`), **20 nov** | Quien registró la sesión | «Alba dice que no cuadran las horas de "Precios", del 12 nov» | Responder: corregirlas o mantenerlas · **Responder** | `/cartera/<slug>/sesiones#sesion-<id>` | Las corrige o las mantiene (vuelve a ella), se lleva a dirección o se anula | Ella vuelve a confirmar |
| **Horas en dirección** (`sesion_en_direccion`), **20 nov** | Dirección | «Las horas de "Precios" con Marea no cuadran y han llegado a dirección» | Decidir y cerrar · **Decidir** | `/cartera/<slug>/sesiones#sesion-<id>` | Dirección decide, o se anula | Cuentan para el Anexo; a ella le llega un correo con la decisión |

| **Tramo cerrado** (`tramo_cerrado`, a dirección; `tramo_cerrado_ella`, a ella), **23 nov** | Dirección y las fundadoras de la compañía | «Raíz cerró un tramo de su hoja de ruta el 3 dic» | Ver cómo sigue · **Ver** | `/cartera/<slug>/ruta#seguimiento` · ella, `/proyecto/ruta#seguimiento` | Lo cierra quien lo lee | El tramo siguiente |
| **Lista para graduar** (`listo_para_invertible`), **23 nov** | Dirección | «Raíz cerró el tramo 4 el 3 dic. Lista para graduar: confirma si es invertible» | Lista para graduar: confirma si es invertible · **Confirmar** | `/cartera/<slug>#cierre` | Lo cierra quien lo lee; se cierra la compañía | Si es invertible, se gradúa: **Cerrar la compañía**. «Graduada» solo se puede elegir con validados los hitos que condicionan invertible |
| **Plazo vencido** (`plazo_vencido`), **23 nov** | Dirección, una vez por compañía | «A Raíz se le ha acabado el plazo máximo de su hoja de ruta» | Decidir el cierre · **Revisar** | `/cartera/<slug>#cierre` | Lo cierra quien lo lee; se cierra la compañía | **Cerrar la compañía**: graduada, salida o baja. No se cierra nada solo |
| **Contrafirmar el Acuerdo de mentor** (`mentor_por_contrafirmar`), **28 dic** | Dirección; solo puede firmar la persona elegida en Programa | «Contrafirma el Acuerdo de mentor de Marta» | Firmarlo por IWL · **Contrafirmar** | `/admin/personas/<id>#acuerdo-mentor` | Se contrafirma; el mentor corrige y firma otra vez (sale el nuevo); la cuenta se borra o deja de ser mentor | Se le puede asignar una compañía |
| **Mentores sin su Acuerdo** (`mentores_sin_acuerdo`), **28 dic** | Dirección, uno solo, al cargar la primera plantilla | Los mentores que ya tenían compañías, con una semana para firmarlo | Ver quiénes son · **Ver quiénes** | `/admin/personas#mentores-sin-acuerdo` | No queda ninguno sin firmar | Pasada la semana, dejan de ver sus compañías hasta tener las dos firmas |

## Los calculados

No se guardan: salen cada vez del estado, así que desaparecen solos cuando la
acción se hace.

**En el resumen diario, 21 nov**: van el día que aparecen y el día que pasan
a vencidos, no cada mañana. Lo que ya se contó a cada cual queda en
`digest_computed_notices`. Van «¿La llevamos a comité o la descartamos?», «Lista para el comité de selección» y «Proponerle el
Acuerdo» a dirección, el hito vencido al mentor principal, y el avance del mes
y los hitos que vencen a ella, que por eso también recibe el resumen. La
revisión en comité y el alta detenida no van.

| Aviso | Lo recibe | Qué te toca · botón | Lleva a | Desaparece cuando |
|---|---|---|---|---|
| **Revisión en comité** | Dirección | Volver a mirarla · **Redactar el acta** | `/embudo/<id>#comite` | Hay acta nueva o se descarta |
| **¿La llevamos a comité o la descartamos?**, **25 dic**: en «Reunión», con la última reunión celebrada y anotada, sin otra en marcha y sin acta. En atención a los 7 días de la reunión, vencido a los 14; se cambian en Programa | Dirección | Redactar el acta o descartarla · **Decidir** | `/embudo/<id>?aviso=decidir#comite` | Hay acta, otra reunión, o se descarta |
| **Lista para el comité de selección**, **24 dic** (antes, «Decidir la incorporación»): con lo obligatorio del due diligence validado, o el diagnóstico revisado en idea. También al pasar el tope de días, y lo dice | Dirección | Convocarlo · **Convocar el comité de selección** | `/cartera/<slug>?aviso=seleccion#seleccion` | Hay acta de selección o se descarta |
| **Proponerle el Acuerdo**, **20 nov**: el comité de selección dice «entra» y no hay Anexo propuesto | Dirección (el botón, a cualquiera de IWL) | Proponerlo · **Proponer el Acuerdo** | `/cartera/<slug>/programa?aviso=proponer#anexo`. Sin hoja de ruta, el botón está apagado y lleva al asistente (26 dic) | Se propone o se archiva |
| **Hito vencido sin entregar**, **20 nov** | Mentor principal de la compañía | Hablar con ella · **Ver el hito** | `/cartera/<slug>/ruta#hito-<id>` | Ella lo entrega, se cumple o cambia la fecha |
| **Revisa la propuesta de Acuerdo de IWL**, **30 dic** | Cada fundadora con cuenta, también en el resumen diario | Leerla, comentarla y aceptarla · **Ver la propuesta** | `/proyecto/programa#propuesta` | La acepta, o IWL la devuelve a borrador. Leerla o comentarla no la quita |
| **Firma el Acuerdo con IWL**, **30 dic**: aceptada, con el texto del Acuerdo dentro | Cada fundadora que no haya firmado | Firmarlo · **Firmar** | `/proyecto/programa#propuesta` | Firma, o IWL la devuelve a borrador |
| **Alta detenida** | Dirección | Recordárselo · **Recordar** (ahí mismo) | — | Ella da el paso |

## Los que salen de avisos

| Aviso | Por qué | Dónde queda |
|---|---|---|
| **Primer acceso** (`primer_acceso`) | No pide nada: es un hecho. | En «Altas en curso» y en el recorrido de la candidata |
| **Ha elegido fecha** (`reunion_elegida`) | La reunión quedó confirmada al elegir, y el correo con la invitación ya llega a IWL, con el enlace, que sale en ese momento (30 dic). Lo que toca después es anotarla, y eso es «Anota la reunión». | En «Qué ha pasado» de la candidatura |
| **NDA firmado** (`nda_firmado`), **22 nov** | El NDA se acepta con una casilla al presentarse, sin contrafirma de IWL: no queda nada que hacer. | En la candidatura, con el PDF del NDA aceptado |
| **Comentario al NDA** (`nda_comentario`), **22 nov** | Ya no se comenta: se acepta antes de presentar nada. Si tiene dudas, escribe antes de aceptarlo. | — |

Los avisos de estos dos tipos que estaban abiertos se cierran con la
migración `20261118120000_avisos_con_accion`. También se cierran los que ya
no tocan:
- los de reuniones pasadas;
- los de candidaturas descartadas;
- los de compañías archivadas.

Cada cierre queda en el registro como `avisos_cerrados_por_revision`, con
cuántos de cada tipo.

## Lo que quedó decidido el 19 nov

- **Cambio de vía**: se queda como aviso con acción, y lo cierra «Revisado».
- **Correos sin enviar**: aviso a dirección, uno solo, que se cierra cuando no
  queda ninguno. Lleva a **Administración → Correos**, que no existía: hasta
  ahora los correos solo se veían en la ficha de cada candidatura o compañía,
  y los que no son de ninguna —el resumen diario, los de acceso— no se veían
  en ningún sitio.
- **Validar hitos**: dirección y el mentor principal; el técnico o el revisor,
  solo si está encargado de ese hito.
- **Hito sin revisar**: a los 7 días.

## Lo que quedó decidido el 20 nov

- **Proponerle el Acuerdo**: aviso calculado a dirección, en «Los calculados».
- **La firma del Acuerdo** se queda en Programa (`#anexo`), donde está el
  botón.

## Lo que quedó decidido el 23 nov

- **El cierre cierra los avisos**: al cerrar una compañía, graduada o
  finalizada, se cierran todos sus avisos abiertos. La compañía desaparece
  para todos menos dirección, así que un aviso suyo no podría llevar a
  ningún sitio.
- **«Lista para graduar» y «Plazo vencido» llevan al cierre**
  (`#cierre`, en la ficha), que es donde se decide.

## Lo que quedó decidido el 24 y el 25 dic

- **Los pasos avanzan solos**: abrir una candidatura nueva cierra su aviso.
- **«Decidir la incorporación» ya no existe**: lo sustituye «Lista para el
  comité de selección».
- **La firma pendiente dice de qué comité es**, preselección o selección.
- **Cerrada el acta de preselección, no hay aviso de dar acceso**: la cuenta
  se crea sola y el correo sale solo. Si algo falla, queda en «Qué ha pasado»
  o en «Correos sin enviar».
- **¿La llevamos a comité o la descartamos?**: los plazos, 7 y 14 días, se
  cambian en **Administración → Programa y umbrales**.
