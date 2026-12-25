<!--
  Las convenciones viven aquí y no en AGENTS.md.

  Next 16 regenera AGENTS.md en cada `next dev` y, si existe, lo escribe
  encima de CLAUDE.md. Por eso AGENTS.md está en .gitignore y este fichero se
  mantiene a mano, con `agentRules: false` en next.config.ts para que Next no
  lo pise.

  Durante un tiempo este fichero contenía solo «@AGENTS.md», una importación
  de algo que nunca llegó a escribirse.
-->

# Plataforma IWL · convenciones del proyecto

Seguimiento de la cohorte de Inception Woman Lab, desde que una startup se
presenta hasta que se gradúa. Dos vistas sobre los mismos datos: la compañía ve
su proyecto, IWL ve la cartera. El due diligence técnico —que hace Niage— es el
módulo central, y todo se evalúa contra la etapa de cada compañía, no contra un
ideal.

Antes de la cartera está el **embudo**: convocatoria, NDA, candidaturas, comité
de preselección, due diligence, comité de selección y acuerdo. Una candidatura
no es una compañía —la mayoría no llegan— así que vive en sus propias tablas;
la compañía nace con el acta de preselección y entra en la cartera al firmar.

La especificación completa está en
`IWL_Doc_EspecPlataformaSeguimiento_ES_v2_20260923.md`. Las decisiones tomadas
y por qué, en `DECISIONES.md`: **cuando algo parezca raro, mirar ahí antes de
cambiarlo**.

## Arranque

```bash
npx supabase start     # Postgres, Auth y Storage en local
npm run db:reset       # migraciones + semillas + instantáneas + cuentas locales
npm run dev            # http://localhost:3000
```

Los enlaces de entrada no salen a internet: llegan a la bandeja local en
http://127.0.0.1:54324. Las personas de prueba están en el README.

| Comando | Qué hace |
|---|---|
| `npm test` | Cálculo puro: scores, madurez, derivadas |
| `npm run test:rls` | Quién ve y escribe qué, contra la base de verdad |
| `npm run test:e2e` | La interfaz, en escritorio y en móvil |
| `npm run db:types` | Regenera los tipos tras tocar una migración |
| `npm run informes` | Los cuatro informes de una compañía en PDF |

**Tras cambiar una migración**: `npm run db:reset` y `npm run db:types`. Sin lo
segundo, TypeScript sigue con el esquema viejo.

**Una vista se recrea desde su última definición**, no desde la primera que
aparezca al buscarla. `admin_personas` se rehízo una vez a partir de una
versión vieja y perdió por el camino las horas asignadas y las imputadas;
la pantalla del equipo se quedó enseñando «0,0 de — h» sin que fallara
nada.

## Cómo está montado

- **Next 16** con App Router y Server Actions. `proxy.ts`, no `middleware.ts`.
- **Supabase**: Postgres 17 con Row Level Security, Auth con contraseña,
  Storage privado. PostgREST solo expone `public`; lo interno vive en `app`.
- **Tailwind 4** con tokens en `@theme`. El tema lo decide `<Marco>`.

```
lib/scoring/    Cálculo puro y probado. Sin base de datos, sin React.
lib/datos/      Lectura. Usa el cliente de sesión, así que manda RLS.
lib/acciones/   Server Actions, con Zod validando en la entrada.
components/     vistas/ (compuestas) · formularios/ (cliente) · ui/ (primitivas)
supabase/       migrations/ (ordenadas) · seed/ (versionado) · seed/local/ (no)
```

### Las tres pantallas sin sesión

Casi todo pide cuenta. Tres no, y conviene saber por qué cada una:

- `/entrar` — la puerta.
- `/presentarse` — el formulario de candidatura. Quien se presenta no tiene
  cuenta y no la tendrá hasta que la preseleccionen, si llega.
- `/candidatura/<testigo>` — el enlace privado de una candidata. El testigo
  lleva 192 bits de aleatorio y va en la propia dirección.

Las dos últimas **no escriben por una política para `anon`**. Lo hacen por
funciones `security definer` que reciben solo los campos del formulario y
ponen ellas la cohorte, el estado y las fechas. Con una política de `insert`,
cualquiera con la clave pública —que va en el navegador— podría darse de alta
ya preseleccionado.

El proxy las deja pasar por nombre, y `/candidatura/` lleva barra a propósito:
sin ella abriría también `/candidatura`, que es la pantalla de quien ya tiene
cuenta.

## Reglas que no se rompen

**Quien autoriza es la base.** Toda escritura va con el cliente de sesión. La
interfaz esconde lo que la base prohíbe, nunca al revés: si discrepan, manda la
base y en pantalla solo se vería un botón que da error. La única excepción es
crear cuentas en `auth.users`, que necesita la clave de servicio; ahí se
comprueba la autorización a mano y está comentado por qué.

**Una política no se salta el RLS de las tablas que consulta.** Las políticas
no son `security definer`: una subconsulta dentro de un `using (...)` pasa por
las políticas de la tabla que lee, así que desde una fundadora puede estar
mirando una tabla vacía y dar falso siempre. Cuando una política necesita
preguntar algo sobre otra tabla, la pregunta va en una función
`security definer` que responde eso y nada más —`app.can_read_company`,
`app.puede_ver_expediente`—. Y se prueba **entrando como quien tiene menos
permisos**: una prueba que solo entra como IWL pasa en verde con la política
rota.

**Nadie valida su propio trabajo.** Una fundadora no puntúa ni valida sus
puntos. Es criterio de aceptación y no se relaja. Para el mentor que coordina
sí se relajó, a propósito y documentado.

**De un módulo `"use client"` no se llama a una función desde el servidor.**
Next lo rechaza en ejecución, no al compilar: el tipado no avisa y la
pantalla se cae con un error de servidor. Lo compartido entre los dos lados
—mapas, constantes, funciones puras— vive en `lib/`, como `lib/secciones.ts`.

**El cálculo vive en `lib/scoring`.** Una sola vez. Las instantáneas y los
informes lo reutilizan; no se reimplementa en SQL ni en un componente.

**Lo sin medir no es un cero.** Un score se reparte sobre lo que de verdad
tiene datos. Un proyecto sin evaluar tiene que parecer no evaluado, no malo.

**Lo congelado no se edita.** Líneas base, instantáneas y Anexos firmados. Las
tarifas se copian en cada línea de horas, no se referencian: cambiar una tarifa
no puede reescribir el histórico.

**Las plantillas se copian al instanciar.** Checklist, business plan y hojas de
ruta. Editar la plantilla no toca lo que está en marcha, y al revés.

**Nada identificable en el repositorio.** Nombres de compañías y personas
reales van a `supabase/seed/local/`, que está en `.gitignore`. El worker nunca
almacena código, y un secreto se registra como tipo y ubicación, jamás su
valor.

## Interfaz

**Se trabaja sobre papel; lo oscuro es la marca.** El área de trabajo va en
claro en las dos vistas. Lo oscuro se reserva para la barra lateral y la
pantalla de entrada, que es lo que da carácter sin convertir la pantalla en
una cueva. Antes la consola de IWL era oscura de arriba abajo y sobre negro
puro: se veía plana, porque sin sitio por debajo ninguna tarjeta puede
levantarse.

Una isla oscura dentro de una página clara se hace con `<Oscuro>`, que
redefine los tokens. Ningún componente sabe en qué tema está.

**Nunca negro puro.** El lienzo oscuro es carbón, `#0d0d11`, y los escalones
de superficie se separan de verdad. Con `#000000` los tres niveles iban 0 → 9
→ 24 sobre 255, una diferencia que no se ve.

**Un estado se pinta con `<Estado>`, nunca a mano.** Cinco —hecho, en
curso, por hacer, atención, vencido— más un «no aplica», iguales para los
tres públicos. La traducción de lo que hay en la base a uno de ellos está
en `lib/estados.ts`, en `estadoVisual(entidad, fila)`, y el dibujo en
`components/ui/estado.tsx`. Cada uno va **siempre con icono y palabra**: el
color es el tercer refuerzo, y con la pantalla en gris el estado se sigue
leyendo. Lo que no es una pastilla —una fecha, una barra, un filete— toma el
tono con `.es-<estado>` más `texto-estado`, `relleno-estado` o
`filete-estado`. El azul existe solo para «En curso» y no entra en enlaces,
botones ni gráficos.

**El magenta no pinta datos.** Ni estados, ni scores, ni barras, ni series
de gráfico. Es marca: navegación, enlaces, la acción principal y el filete
de los bloques. Lo tuvo todo —las barras de preparación, los radares, las
curvas, la cifra destacada— y con los cinco estados en pantalla eso era un
segundo vocabulario de color que no significaba nada, compitiendo justo con
el que sí. Decisión de Rodrigo, 30 oct 2026.

**Dos registros de color, y no se mezclan:**

- **Los datos van en gris oscuro**, `--color-dato`, con la línea de
  objetivo discontinua en `--color-dato-tenue`. **Un solo color de serie**:
  las series se distinguen por relleno, trazo y etiqueta de texto, nunca
  por tono. Esto no se relaja: es de lo que depende que la pantalla se lea
  con daltonismo.
- **Los estados tienen su paleta**, la de `lib/estados.ts`, con una
  condición: **el color nunca es la única señal**. Una pastilla lleva su
  palabra y su icono. Quien no distinga el tono lee exactamente lo mismo.
  Los cuatro tonos decorativos —cielo, lila, menta, durazno— se retiraron.

**Los valores salen de inceptionwomanlab.es**: grises de zinc, rosa `#FF007A`
y titulares en Zalando Sans Expanded, en mayúsculas y apretados. Esa
tipografía solo va en los titulares grandes: en una tabla o en un párrafo
largo cansa.

El amarillo de la web vive en `--color-filete-marca` y es **solo un filete
de 1 px** bajo el título de cada bloque. No entra en ningún gráfico: no
lleva información, es el acabado de un borde, y así la regla del color
único en los gráficos queda intacta.

Sobre papel, `#FF007A` se queda en 3,8 contra el blanco: vale para un filete
o una barra, no para leer. Ahí el texto usa `--color-acento-texto` y los
botones `--color-acento-solido`, que son el mismo tono más oscuro.

**Las etiquetas de dato van en texto normal**, no en mayúscula monoespaciada.
Lo estuvieron, encima de cada cifra y en cada esquina de bloque, y era el
rasgo que convertía la pantalla en un panel técnico de plantilla. El
monoespaciado se queda en las cifras, que es donde sirve para alinear.

**Las piezas con relieve**, en `globals.css`: `.tarjeta` (superficie, filete,
esquina y sombra), `.chip-icono` (icono en su mancha de color), `.pastilla`
(etiqueta con su palabra dentro) y `.item-lateral` (enlace de la barra). El
tono se pasa con `--tono` desde el marcado, y las clases lo toman **como
valor de reserva en el punto de uso**, no declarándolo: declararlo pierde
contra la utilidad de Tailwind, que tiene la misma especificidad y va antes
en la hoja.

Sobre papel, `#FF007A` se queda en 3,8 contra el blanco: vale para un filete
o una barra, no para leer. Ahí el texto usa `--color-acento-texto` y los
botones `--color-acento-solido`, que son el mismo tono más oscuro.

**Qué se puede pulsar se ve sin pasar el ratón.** La convención, en
`globals.css`:

- `.enlace` — lleva a otra página. Subrayado permanente, en `currentColor` al
  60 %: con un gris fijo desaparecía sobre el lienzo negro.
- `.accion` — hace algo aquí mismo. Cápsula con borde y superficie,
  visible sin pasar el ratón. Fue un subrayado discontinuo y no bastaba:
  distingue un enlace de un párrafo, no un control de un enlace.
- `.fila-enlace` — una fila o tarjeta que lleva a otro sitio: se ilumina al
  pasar y enciende una flecha, que es un enlace de verdad.
- `.pestana` — navegación. La abierta lleva fondo y color de acento.
- Botón en cápsula, en mayúsculas — la acción principal de un formulario.

`.estirado` cubre el contenedor entero, pero **solo en listas**: sobre un
`<tr>`, `position: relative` no crea bloque contenedor en todos los
navegadores y la capa acaba en otro sitio.

**Que algo se pueda pulsar no puede depender de que haya un ratón.** Las
pestañas y las acciones llevan borde y superficie en reposo. Se intentó dos
veces con señales que solo aparecían al pasar por encima —texto gris que
cambiaba de color, subrayado discontinuo— y las dos veces Rodrigo dijo que
no se notaban. En una pantalla táctil no hay `hover` que valga.

Todo lo pulsable tiene foco visible. Quitarlo no es una opción.

**Lo impone `<Formulario>`: `onOk` solo corre si la acción no devuelve
mensaje.** Casi todos los `onOk` cierran su panel, y cerrarlo desmonta el
formulario con el mensaje dentro. Pasó siete veces —la peor, al restablecer
una contraseña: el mensaje *era* la contraseña—. Escribir la regla aquí no
bastó, así que vive en el código.

Consecuencia práctica: si una acción devuelve mensaje, su panel **se queda
abierto** y lo cierra quien lo lee. Si lo que quieres es que se cierre solo,
devuelve `ok()` sin mensaje y deja que el acuse sea la pantalla cambiada.

**Un formulario no vive dentro de una condición que su propio éxito vuelve
falsa.** El mensaje de resultado está dentro del `<Formulario>`: si al
acabar se desmonta —porque el panel se cierra solo, o porque la rama que lo
envolvía deja de cumplirse— se lleva su propia confirmación y la acción
parece no haber hecho nada. O el formulario se queda montado, o **el acuse
es la pantalla cambiada**, y entonces es eso lo que comprueba la prueba, no
un mensaje que ya no existe. Ha pasado cuatro veces: con el logo, al firmar
una candidatura, al descartarla y al restablecer una contraseña —esta la
peor, porque el mensaje llevaba la contraseña y el panel se lo llevaba al
cerrarse: quedaba una cuenta con una clave que no sabía nadie.

**Lo que se enseña una sola vez se cierra a mano.** Una contraseña recién
puesta, un testigo, cualquier cosa que no se pueda volver a consultar: el
panel se queda puesto con un botón de Hecho, nunca se cierra solo al
guardar.

**Los estados vacíos dicen qué hacer**, no que no hay nada. Y los errores se
escriben como se los diría una persona a otra: qué ha pasado y qué hacer, sin
signos de exclamación.

## Cómo se reporta

**Al terminar cada paso o cada encargo, la entrada va en `docs/BITACORA.md`**,
la más reciente arriba. Solo se añaden entradas: una escrita no se reescribe
nunca, ni para corregirla. Si algo resultó estar mal, se dice en la entrada
siguiente.

```
## AAAA-MM-DD · <título corto> · commit <hash>
**Qué cambió** · lo hecho, en frases cortas
**Qué decidí yo** · lo que se interpretó sin que lo dijeran
**Qué necesito que decidas** · preguntas numeradas, una por línea
**Estado** · suites, despliegue, lo que queda sin usar o pendiente
**Siguiente** · lo próximo que se haría
```

«Qué decidí yo» no es opcional ni de relleno: es donde se ve lo que se dio
por supuesto. Un encargo sin interpretaciones es raro; si esa sección sale
vacía, casi siempre es que no se ha mirado.

Es complementario a `DECISIONES.md`, no lo sustituye. La bitácora cuenta
**qué pasó en cada tanda**; `DECISIONES.md` cuenta **por qué algo es como
es**, y se lee cuando ese algo parece raro.

**`docs/REVISION.md` es el canal de vuelta.** Cuando se diga «lee
docs/REVISION.md», ahí están las respuestas y los encargos nuevos: se
trabaja sobre la entrada más reciente.

## Al escribir

En castellano: identificadores, comentarios, mensajes y commits. Los nombres de
tablas y columnas van en inglés, que es la convención de Postgres y de Supabase.

Los comentarios explican **por qué**, no qué. Si el qué no se entiende leyendo
el código, el problema es el código.

**Cada cambio termina con las tres suites en verde**, y las pruebas tienen que
poder pasar dos veces seguidas: la que toca configuración la restaura por fuera
del camino que prueba, y la que crea datos los limpia.

**Un guardián de autorización se exime sin sesión; uno de integridad, no.**
«Esto es de IWL» no significa nada cuando no hay nadie: la clave de
servicio ya se salta el RLS entero, así que bloquearla no protege y sí
impide restaurar una prueba o correr un script. «Un Anexo firmado no se
edita» sí vale siempre, lo escriba quien lo escriba; la semilla desactiva
ese disparador a mano cuando lo necesita, y así se ve. Si la semilla quiere
que un guardián de autorización se aplique, se declara una sesión con
`set_config('request.jwt.claims', …)`.

**Lo que prepara la suite se nombra, no se barre.** El arranque de las
pruebas de interfaz desarchivaba «todas las compañías archivadas» para
dejar visibles las tres del seed. El día que hubo una archivada a propósito
—AgrolabX, fuera del programa— cada pasada la sacaba del archivo y le
borraba el motivo, en silencio. Un filtro por lo que se quiere, nunca por
lo que sobra.

**Restaurar y borrar no son lo mismo.** Lo que la prueba creó se borra —cuentas
incluidas, que viven en `auth.users` y no se van con el perfil—; lo que
encontró se deja como estaba. Un `delete` sobre una fila de la semilla hace
fallar a otra prueba, de otro fichero, por un motivo sin relación aparente.

**La suite de interfaz corre contra una compilación**, no contra
`next dev`: `npm run build` y `next start` en el puerto 3100, cada vez. Se
hizo porque un servidor de desarrollo que lleva horas puesto se degrada —la
suite pasó de minuto y medio a ocho, fallando en sitios distintos en cada
pasada— y el síntoma apunta siempre a lo último que se tocó. Con la
compilación la suite tarda lo mismo siempre, y de paso destapó un fallo que
solo existía en producción: una página pública que se prerrenderizaba.

**La semilla se mueve con el calendario.** Las fechas de las etapas van
contra `current_date`, así que según pasan las semanas más etapas quedan
atrás y más hitos salen cumplidos. Una prueba que da por supuesto el estado
de hoy deja de comprobar lo que dice sin que nadie se entere —y sigue en
verde mientras nadie reinicie la base—. Si una prueba necesita una
condición, se la crea y la restaura en un `finally`.

**Una pantalla se prueba con una compañía recién creada, no con las de la
semilla.** Las de la semilla traen evaluación técnica, Anexo y hoja de ruta,
así que ninguna enseña su estado inicial —y el estado inicial es justo el
que ve una compañía nueva—. Han aparecido así dos callejones sin salida: el
due diligence técnico y el Anexo de Programa, los dos diciendo «todavía no
hay» sin ofrecer por dónde empezar. Un módulo entero muerto y nadie lo veía.

**Una acción sin botón no existe.** `borrarEtapa` y `moverHito` estaban
escritas, con sus tipos y su validación, y no se podían llamar desde
ninguna pantalla. El tipado no lo detecta y la prueba de la acción tampoco:
solo se encuentra usando la aplicación. Al añadir una acción, se añade su
punto de entrada en el mismo cambio.

**Un diseño se comprueba en varios anchos, no en la ventana que uno tenga
abierta.** Sobre todo justo antes y justo después de cada punto de corte, que
es donde se rompe: una rejilla de anchos fijos que cabe a 1512 px puede
solaparse a 1180. Hay pruebas para siete anchos en `tests/e2e/interfaz.spec.ts`.
