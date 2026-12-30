# DECISIONES.md

Registro de decisiones técnicas y de producto. Una entrada por decisión, con fecha, opción elegida y motivo.
Cuando algo no está resuelto en `IWL_Doc_EspecPlataformaSeguimiento_ES_v2_20260923.md`, se decide aquí y se sigue.

---

## 2026-09-23 · Gestor de paquetes: npm

El documento no fija gestor. `pnpm` no está instalado en la máquina de desarrollo; `npm` 11 sí. Se usa npm y se versiona `package-lock.json`.

## 2026-09-23 · Next.js 16 con Turbopack

`create-next-app` instala Next 16.3.6 y React 19.2. Implicaciones que afectan a cómo se escribe el código en este repositorio:

- Turbopack es el compilador por defecto en `next dev` y `next build`. No se añade configuración de webpack.
- **APIs de request asíncronas.** `cookies()`, `headers()`, `draftMode()`, y `params` y `searchParams` en páginas y layouts son promesas. Siempre `await`.
- **`middleware.ts` se llama ahora `proxy.ts`**, con función exportada `proxy` y runtime Node.js fijo. Ahí va el refresco de sesión de Supabase.
- Tipos de ruta generados: se usan los helpers globales `PageProps<'/ruta'>`, `LayoutProps<'/ruta'>` y `RouteContext<'/ruta'>` en lugar de tipar props a mano.
- `next lint` ya no existe. El script `lint` invoca ESLint directamente con la configuración plana.
- `revalidateTag` exige segundo argumento (perfil de `cacheLife`). Para escrituras con lectura inmediata del propio cambio se usa `updateTag` dentro de Server Actions.

## 2026-09-23 · `@types/node` en ^24

El scaffold fija `@types/node@^20`, que entra en conflicto con el peer de Vitest 5 (`^22 || >=24`). Se sube a `^24`, alineado con el Node 24 de desarrollo y con el runtime de Vercel.

## 2026-09-23 · Sin modo oscuro · REVERTIDA el 2026-09-24

Se decidió papel blanco siguiendo el §8. Rodrigo pidió después el tema oscuro para que resalte el fucsia. Ver la entrada del 24 de septiembre.

## 2026-09-23 · Tokens de color con nombre en español

Los colores se exponen en Tailwind como `papel`, `titular`, `secundario`, `metadato`, `filete`, `acento` y `acento-texto`, no como `primary`/`muted`. El nombre dice el papel que cumple el color en la identidad de IWL, lo que evita que el acento magenta se use como color de fondo o de texto grande, que es justo lo que el documento prohíbe.

## 2026-09-23 · Supabase solo en local durante la fase 1

Decidido con Rodrigo. Migraciones y datos semilla versionados en el repositorio, base levantada con `supabase start` sobre Docker. El proyecto cloud en región UE se crea cuando haya algo que enseñar. Consecuencia: ninguna credencial real entra en el repositorio durante esta fase.

## 2026-09-24 · Cuánto vale cada estado de un punto de due diligence

El documento define los estados (§4.3) pero no su peso en el score de preparación. Se fija en `lib/scoring/score-preparacion.ts`, no en la interfaz: pendiente 0 · entregado 0,5 · en revisión 0,75 · validado 1 · bloqueante 0.

Entregado ya suma porque el trabajo de la compañía está hecho y lo que falta es la revisión de IWL: si no sumara, el score castigaría a la fundadora por la cola de trabajo de IWL. Bloqueante suma cero aunque haya documento, porque hay algo que impide seguir. Los puntos opcionales suman si están y no restan si faltan.

## 2026-09-24 · Umbrales del estado invertible

El documento define «proyecto invertible» en prosa (§3) y dice que lo calcula la plataforma. Los números concretos se fijan en `UMBRALES_INVERTIBLE`: score técnico ≥ 80, score de preparación ≥ 80 y runway ≥ 6 meses, además de cero hallazgos críticos abiertos y los hitos del Anexo que condicionan el estado.

Están expuestos como constante para que la administración los pueda mover. **Pendiente de confirmar con IWL**: son una primera propuesta, no una decisión de producto tomada.

## 2026-09-24 · El runway es una métrica derivada, no un KPI que se teclea

La §4.6 lo menciona en el núcleo común y otra vez entre las derivadas. Se implementa solo como derivada, calculada de caja entre burn mensual. Tecleado además sería pedir dos veces el mismo dato y abrir la puerta a que no cuadren, que es justo lo contrario del principio de carga única.

## 2026-09-24 · Plantilla de checklist de due diligence

El documento habla de `dd_items` por compañía pero no de dónde salen. Se añade `dd_item_templates` como configuración, y `app.instanciar_checklist_dd()` la copia al dar de alta una compañía. La copia guarda título, descripción y validez en el punto: cambiar la plantilla después no reescribe el historial de las compañías ya evaluadas.

Lo mismo para las secciones del business plan (`bp_section_templates`) y para el núcleo de KPI.

## 2026-09-24 · Validar se impide con triggers, no solo con políticas

«Una fundadora no puede validar ni puntuar sus propios puntos» necesita que la fundadora **sí** pueda editar la fila (adjuntar documento, marcar entregado) pero **no** ponerla en cierto estado. Una política RLS decide si se puede escribir la fila entera, no a qué valor: por eso los estados `validado` y `bloqueante` los corta un trigger `BEFORE`, que además sella quién validó y cuándo.

Mismo patrón en las secciones del business plan y en el update mensual.

## 2026-09-24 · Enlaces de entrada en flujo implícito

El flujo propio de la aplicación es PKCE y se cierra en servidor (`/auth/confirmar`). Algunos enlaces llegan con el token en el fragmento de la URL, que nunca viaja al servidor. En lugar de dejarlo en un error, se derivan a `/auth/sesion`, una página cliente que lee el fragmento, establece la sesión y lo borra de la barra de direcciones para que no quede un token en el historial.

## 2026-09-24 · `agentRules: false` en next.config

Next 16 escribe un fichero de reglas para agentes en cada `next dev` y, sin `AGENTS.md` presente, lo escribe **encima de CLAUDE.md**. Aquí CLAUDE.md lo mantenemos a mano con las convenciones del proyecto, así que esa generación se desactiva. Lo específico de Next 16 está en este mismo fichero.

## 2026-09-24 · Los tests restauran lo que tocan

Los tests de RLS y de interfaz trabajan contra los datos semilla, que son también los datos con los que se enseña la plataforma. Todo test que escriba restaura el valor anterior con la clave de servicio. Se descubrió al ver cadenas como «Revisión 1790234166797» en el nombre de una compañía en pantalla.

## 2026-09-24 · La validación de identificadores no usa `z.uuid()`

Zod 4 valida los UUID según el RFC, comprobando versión y variante. El tipo `uuid` de Postgres no: acepta cualquier hexadecimal con formato 8-4-4-4-12. Con `z.uuid()`, las Server Actions rechazaban identificadores que la base acepta sin problema, incluidos los de los datos semilla y cualquier UUID v1 o v7.

Se sustituye por una expresión regular que comprueba solo el formato. La regla general: **la validación de entrada nunca puede ser más estricta que la columna**, porque entonces rechaza datos válidos y el fallo aparece lejos de su causa.

Se descubrió probando a guardar una puntuación desde el navegador: la acción devolvía «Revisa los campos marcados» sin marcar ningún campo, porque el identificador que fallaba iba en un campo oculto. Cubierto ahora por `lib/acciones/resultado.test.ts`.

## 2026-09-24 · La interfaz oculta lo que la base prohíbe, y no al revés

A la fundadora no se le ofrece el estado «validado» ni el formulario de puntuar. No porque eso la detenga (quien la detiene es un trigger), sino porque enseñar un control que va a fallar al pulsarlo es una mala interfaz.

Las dos capas son independientes a propósito: `lib/datos/permisos.ts` decide qué se enseña, las políticas y los triggers deciden qué se puede. Si discrepan, manda la base y lo único que se ve es un botón que da error. Nunca al contrario.

## 2026-09-24 · Un campo no controlado necesita `key` para seguir al servidor

Los selects de estado se montan con `defaultValue`. Tras guardar, el Server Component vuelve a renderizar con el valor nuevo, pero React no actualiza un campo no controlado que ya estaba montado: se guardaba bien y la pantalla seguía enseñando el estado anterior hasta recargar.

Se resuelve dando al campo una `key` con el valor que viene del servidor, de modo que React lo vuelva a montar cuando cambia. Aplicado a los estados de punto de due diligence, de punto de plan, de sección del business plan y de update mensual.

Se descubrió con un test de interfaz que subía un documento y comprobaba que su punto del checklist quedaba en entregado: la base lo tenía, la pantalla no.

## 2026-09-24 · El data room guarda los ficheros bajo el id de la compañía

Ruta en Storage: `<company_id>/<area>/<document_id>/<fichero>`. La primera carpeta es lo que permite que las políticas de `storage.objects` apliquen a los ficheros el mismo aislamiento que a las filas, reutilizando `app.can_read_company` y `app.can_write_company`.

El bucket es privado y no hay URL pública: cada consulta se sirve con un enlace firmado de un minuto y queda registrada en `document_access_log`.

Al subir un documento enlazado a un punto del checklist, ese punto pasa a entregado y hereda la caducidad. Es carga única aplicada al data room: entregar un documento y decir que lo has entregado son el mismo gesto.

## 2026-09-24 · Acceso abierto durante el desarrollo · PENDIENTE de cerrar

Ahora mismo cualquiera que escriba un correo en `/entrar` se crea una cuenta, con rol `fundadora` y sin compañía. Se deja así a propósito para poder recorrer la plataforma sin fricción, decidido con Rodrigo.

**Antes de cualquier despliegue hay que cerrarlo.** Aquí se guarda el due diligence de las compañías de la cohorte y no puede haber autoservicio. El cierre son dos cambios:

- `enable_signup = false` en la sección `[auth]` de `supabase/config.toml`.
- `shouldCreateUser: false` en `signInWithOtp`, en `app/entrar/formulario.tsx`.

**Cuidado con un detalle que cuesta una tarde:** poner `enable_signup = false` en `[auth.email]` **apaga el inicio de sesión por correo entero**, no solo el registro. La respuesta del servidor es `email_provider_disabled` y no entra nadie, tampoco quien ya tenía cuenta. Lo que hay que cerrar es el de `[auth]`.

El alta la hace IWL con `npm run alta -- <correo> <rol> [slug] [papel]`, que crea la cuenta, fija el rol y la asigna a una compañía. Es lo que sustituye a la pantalla de administración hasta que exista.

## 2026-09-24 · Movimiento: instantáneas congeladas, no recálculo

Tras revisar CRRATE con Rodrigo, se añade lo que el propio documento pedía y no estaba: la evolución en el tiempo (§4.4), la comparativa entre compañías y el embudo visual (§4.7).

El movimiento se apoya en `readiness_snapshots`: una fila congela los dos scores y el estado invertible en una fecha. **No se recalculan.** Si al cambiar los niveles objetivo se recalculara la historia, una compañía «mejoraría» sin haber tocado nada, y el recorrido dejaría de significar algo. La primera instantánea de cada compañía es su línea base.

Las genera `npm run snapshots`, encadenado a `npm run db:reset`. El script usa el mismo `lib/scoring` que la pantalla: una función SQL habría sido más corta pero habría creado una segunda implementación del mismo score, y las dos acabarían divergiendo.

El score de preparación histórico se reconstruye de `dd_item_status_history`, que ya existía. Un punto sin cambios anteriores a esa fecha cuenta como pendiente: el checklist se instancia entero al dar de alta la compañía, así que existía aunque nadie lo hubiera tocado.

## 2026-09-24 · La evolución va en dos paneles, no en un gráfico de dos series

La identidad de IWL tiene un solo color cromático. Una segunda serie tendría que ir en gris, y esa pareja (`#D6005F` con `#3F3F46`) no separa lo suficiente para quien no distingue el color: el validador da ΔE 7,6 en protanopia, por debajo del umbral. Dos paneles con el mismo eje de 0 a 100 resuelven la comparación sin pedir prestado un color que la identidad no tiene.

La misma razón por la que en el scorecard radar el objetivo es un contorno discontinuo y no una segunda serie de color.

## 2026-09-24 · Bandas de preparación

Un 64 no dice nada; «en desarrollo» sí. Cuatro tramos configurables en `platform_settings`: Inicio, En desarrollo, Consolidada, Preparada.

**No son el estado invertible.** Estar en la banda alta es tener buen score de preparación; ser invertible además exige cero hallazgos críticos abiertos, los hitos del Anexo y runway suficiente. La interfaz lo dice explícitamente debajo del embudo, porque confundir las dos cosas sería justo el tipo de error que esta plataforma existe para evitar.

## 2026-09-24 · Mapa de intervención

Idea tomada de CRRATE, que no estaba en el documento de alcance. Agrega, por dimensión técnica, el peso multiplicado por los niveles que faltan en toda la cohorte, y ordena por ese número. Responde «dónde pongo la capacidad de mentoría este trimestre», que es una pregunta que IWL se hace de verdad y que hasta ahora obligaba a abrir las tres fichas y sumar a mano.

Ordena por demanda acumulada y no por número de compañías afectadas: una brecha grande donde el peso es alto rinde más que varias pequeñas donde pesa poco.

## 2026-09-24 · La comparativa mide contra el objetivo de cada etapa

Poner el nivel bruto de una pre-semilla al lado del de una serie A en la misma columna sería engañoso: un 2 no significa lo mismo en las dos. La tabla enseña siempre «nivel / objetivo de su etapa» y la etapa en la cabecera de cada columna.

Los KPI de sector (unidades fabricadas, coste de inferencia) quedan fuera de la comparativa: no se comparan entre compañías de sectores distintos.

## 2026-09-24 · Tema oscuro · se aparta del §8 a petición de Rodrigo

El documento fija papel blanco (§8). Rodrigo pide gris oscuro para que el fucsia resalte, y se hace. Queda anotado que es una desviación consciente del documento de alcance, no un descuido.

Lo que **no** cambia: sigue habiendo un solo color cromático. Lo que cambia es el lienzo, y con él los pasos de gris, que se invierten. Y los informes en PDF siguen siendo papel blanco: son documentos para imprimir y enviar a un inversor, no pantallas.

Tres niveles de elevación y no más: en una interfaz densa, cada nivel extra de profundidad es una decisión menos clara sobre qué importa. La profundidad se consigue con superficie más clara que el fondo, borde superior que recoge luz y sombra; no con relieve simulado, que en una herramienta de due diligence envejece mal y resta credibilidad.

## 2026-09-24 · Los gráficos usan una sola serie, siempre

Sobre el fondo oscuro se volvió a validar la paleta, como exige cambiar de superficie. El acento `#FF007A` pasa todas las comprobaciones en solitario. Una rampa de cuatro pasos para severidad **no** pasa: los pasos adyacentes quedan a ΔE 5,4 en deuteranopia y 6,7 en visión normal, muy por debajo del suelo de 15, y los dos pasos oscuros bajan de 3:1 de contraste.

Conclusión, que vale para todo gráfico nuevo: **una serie de datos en acento, y la diferencia por etiqueta de texto**. Las referencias (objetivo, línea base, umbral) van en trazo discontinuo gris, que se distingue por la forma y no por el color. Cuando hay dos medidas que comparar, dos paneles con el mismo eje, no dos series en uno.

## 2026-09-24 · Cuatro gráficos nuevos en el dashboard

- **Preparación en el tiempo**: media de la cohorte, agrupada por mes. Solo cuenta a quien ya estaba: una compañía que entra en junio no arrastra la media de marzo.
- **Hallazgos por severidad**: los críticos en el tono de alerta, porque bloquean el estado invertible.
- **Meses de caja**: barras por compañía con el umbral de 6 meses marcado. Quien está por debajo va en el tono de alerta y además lleva su cifra escrita.
- **Scorecards de la cohorte**: un radar por compañía, en paralelo. No superpuestos, que necesitaría un color por compañía; en paralelo se comparan las formas, que es lo que se quiere ver.

## 2026-09-24 · Las cuentas de desarrollo sobreviven a `db:reset`

`npm run db:reset` recrea los usuarios, así que cualquier cuenta que no esté en los datos semilla desaparece. Con el registro abierto, al volver a entrar se crea otra con rol `fundadora` y sin compañía, y la persona acaba en «sin compañía asignada» sin relacionarlo con el reset que hizo diez minutos antes.

Pasó dos veces con la cuenta de Rodrigo. Se arregla en el sitio correcto: `npm run db:reset` encadena ahora `altas:locales`, que lee `.altas-locales.json` y vuelve a dar de alta esas cuentas con su rol. El fichero no se versiona, porque son correos reales de personas concretas; hay un ejemplo versionado al lado.

La lección, que vale para más sitios: cuando algo se rompe de forma repetida por un efecto secundario previsible de un comando del proyecto, el arreglo va en el comando, no en las instrucciones de recuperación.

## 2026-09-24 · Tema por vista: documento claro, consola oscura

El oscuro en toda la plataforma pesaba demasiado. Se reparte según lo que se hace en cada sitio, que es una razón de producto y no una preferencia:

- **Vista de la compañía, clara.** Ahí se redacta el business plan, se lee el checklist y se trabaja con texto largo. El papel sigue siendo mejor para eso, y además devuelve el §8 justo donde importa.
- **Consola de IWL, oscura.** Se mira de seguido, está llena de gráficos y el fucsia se enciende sobre el gris.

Lo decide el layout de cada grupo de rutas con `<Marco tema="...">`, que solo redefine tokens. **Ningún componente sabe en qué tema está**: todos leen los mismos nombres y aquí se decide qué valen. Los gráficos también, con `var(--color-...)` en los atributos de SVG, que los navegadores resuelven; con hexadecimales fijos habría que duplicar cada componente.

Sobre papel cambian dos cosas: el acento para texto pequeño baja a `#C4005C`, porque el magenta puro no tiene contraste suficiente sobre blanco, y desaparecen el brillo y las sombras largas, que sobre claro solo ensucian.

## 2026-09-24 · Registro de aportación y línea base

Del documento `IWL_Doc_PlataformaAportacionYBaseline_ES_v1_20260924.md`, que mide a la incubadora donde la v2 solo medía a la compañía. Entra en fase 1, antes del business plan, como dice su §11.

**Las tarifas se copian, no se referencian.** Cada línea de horas guarda la tarifa que tenía el día que se imputó. Si se referenciara `rate_cards`, cambiar una tarifa reescribiría el valor de las horas ya registradas y el extracto dejaría de cuadrar con lo que se comunicó en su día. Cubierto por un test que cambia la tarifa y comprueba que lo ya imputado no se mueve.

**La línea base no se edita: se crea otra.** Lo corta un trigger que ni siquiera la clave de servicio esquiva. El contenido se congela en JSON y no como referencias a otras tablas: si fueran referencias, editar un KPI de hace seis meses cambiaría el punto de partida.

**Un Anexo firmado no se reescribe: se firma una versión nueva.** Es el documento que sostiene el equity.

**Confirmar un hito es de IWL.** La compañía lo mueve a «en curso» y aporta evidencia; darlo por cumplido es valoración, y vale la misma regla que en el resto.

### Decisiones del §7, tomadas con Rodrigo

- **§7.1** La fundadora ve las horas y su valor en euros. Es el argumento del equity.
- **§7.2** Las horas no necesitan confirmación previa, pero la compañía puede objetar. Tabla `objections`: sin ella, ese derecho sería una frase en un documento.
- **§7.3** Solo IWL crea introducciones; la compañía actualiza el resultado.
- **§7.4** Comisión: la marca IWL al crear la introducción, con **ventana de 18 meses** desde la presentación. La ventana se guarda en la fila y no se calcula al vuelo, para que cambiar la política mañana no reescriba lo ya acordado.
- **§7.7** Si no llega el update: recordatorio, aviso al responsable y **marca visible en la cartera**. Nada se bloquea.
- **§7.8** La fundadora ve el **informe técnico completo**, con hallazgos. Es su plan de trabajo.

Pendientes de §7 que no bloquean y siguen abiertos: qué consecuencia tiene que IWL incumpla su compromiso de horas (§7.6). El contador ya lo hace visible en los dos sentidos; la consecuencia es una decisión de negocio.

## 2026-09-24 · La compañía ve el contacto de su propia introducción

La agenda de contactos es de IWL y se comparte entre la cartera: ninguna compañía tiene por qué verla entera. Pero con solo esa regla, el extracto de la fundadora decía «reunión celebrada con alguien», que no es información.

Se añade una política: se puede leer un contacto si existe una introducción de tu compañía con él. La introducción es parte de lo que IWL aporta y saber con quién fue es la mitad de su valor.

## 2026-09-24 · Un score sin evaluaciones es un hueco, no un número

El proyecto de referencia entró con el estado técnico sin evaluar y la cabecera enseñaba «4,5». Ese número salía de las dimensiones cuyo objetivo en pre-semilla es 0, que cuentan como cubiertas. Técnicamente correcto y completamente engañoso: parecía una medición y era la ausencia de una.

Ahora, sin ninguna dimensión evaluada, la cifra es «—» y la nota dice «Due diligence técnico pendiente». `ScoreTecnico` lleva `evaluadas` y `aplicables` para poder distinguir los tres casos: sin evaluar, a medias, y completo.

## 2026-09-24 · Los tests no cuentan filas que dependen de datos locales

Dos tests de RLS y uno de interfaz se rompieron al cargar el proyecto de referencia desde una semilla local, porque afirmaban que la cohorte tenía exactamente tres compañías. Una instalación puede tener semillas locales con proyectos reales, y un test que cuenta filas empieza a fallar por una razón que no tiene nada que ver con lo que prueba.

Ahora comprueban la relación —ve todas las que hay, ve exactamente las que tiene asignadas— leyendo las asignaciones de la base en vez de escribirlas en el test.

## 2026-09-24 · Separador de miles también en cuatro dígitos

El español escribe 9000 sin punto, pero en una columna donde conviven 9.000 y 14.500 eso hace que dos cifras del mismo tipo se lean distinto. En una tabla financiera manda la legibilidad de la columna, así que `euros` y `numero` fuerzan `useGrouping: "always"`. El porcentaje usa espacio duro antes del símbolo, igual que hace Intl con el euro.

## 2026-09-25 · Los umbrales del estado invertible salen del código

Vivían en `UMBRALES_INVERTIBLE`, una constante de TypeScript donde IWL no los podía tocar. El documento define «proyecto invertible» en prosa y deja los números abiertos: son suyos. Ahora están en `platform_settings` y se editan desde la administración.

La constante sigue existiendo como valor por defecto, para que el cálculo funcione aunque falte la configuración. Lo que **no** se configura y bloquea siempre: un hallazgo crítico abierto, un punto bloqueante y los hitos del Anexo que condicionan el estado.

## 2026-09-25 · Dar de alta una compañía instancia todo, en la misma transacción

`app.crear_compania` crea la fila y además el checklist de due diligence, las nueve secciones del business plan y los KPI que le tocan por perfil. Van juntas porque una compañía sin nada de eso no es una compañía: es una ficha vacía en la que no se puede trabajar. Y en la misma transacción, para que no pueda quedar a medias.

La función vive en `app`, que es donde está lo interno, con una puerta en `public` que solo delega: PostgREST solo expone `public`, y no tiene sentido abrir el esquema entero para una llamada.

## 2026-09-25 · Una compañía nueva ya puede cargar su primer KPI

La vista de KPI devolvía temprano cuando no había valores y el formulario de carga quedaba fuera. Para cargar el primer dato hacía falta tener datos, así que una compañía recién dada de alta se quedaba atascada.

Lo encontró el test de administración que da de alta una compañía y comprueba que queda lista para trabajar. Es el tipo de fallo que no aparece con datos semilla, porque ahí todas las compañías ya tienen meses cargados.

## 2026-09-25 · La clave de servicio aparece en un solo sitio

Todas las acciones escriben con el cliente de sesión, para que mande RLS. La excepción es el alta de personas: crear una cuenta en `auth.users` no se puede hacer de otra forma. Ahí, y solo ahí, se comprueba la autorización a mano antes de usar la clave, y está comentado por qué.

## 2026-09-25 · El estado de entrada es otro eje, distinto de la etapa de inversión

`stage` (pre-semilla, semilla, serie A) responde a «cuánto ha levantado». `entry_state` (idea, prototipo, MVP, primeros clientes, facturación) responde a «qué tiene construido». Son independientes: se puede facturar sin haber levantado nada.

Hacía falta el segundo porque es el que decide el recorrido. Una incubadora boutique no tiene un programa, tiene varios, y el que le toca a un proyecto depende de lo que trae hecho, no de lo que ha recaudado.

## 2026-09-25 · La hoja de ruta se copia de una plantilla, no la referencia

Al aplicar un recorrido a una compañía se copian sus etapas y sus hitos. A partir de ahí son de ese proyecto y editarlos no toca la plantilla; y al revés, reorganizar el catálogo no reescribe el plan de nadie que esté en marcha.

Es el mismo patrón del checklist de due diligence y de las secciones del business plan, y por la misma razón. La plantilla es el punto de partida, no el corsé: eso es lo que significa «a medida».

## 2026-09-25 · Borrar una etapa no borra sus hitos

`milestones.stage_id` es `on delete set null`. Un hito acordado con la compañía no desaparece porque IWL reorganice los tramos del plan: pasa a la lista de hitos sin etapa y sigue contando para el estado invertible.

Lo mismo vale para los que nacen del plan técnico o del due diligence, que aparecen cuando aparecen y no siempre encajan en un tramo previsto.

## 2026-09-25 · El carril de un avance lo decide la base, no el formulario

`progress_entries.side` lo pone un trigger según quién escribe: IWL en su carril, la compañía en el suyo. No es un campo que se elija.

Si se pudiera elegir, IWL podría apuntarse avances en el carril de la compañía y al revés, y los dos carriles dejarían de significar nada. Un avance tampoco cambia de carril al editarlo.

## 2026-09-25 · La aportación existe aunque no haya Anexo firmado

La pantalla de aportación se cortaba entera cuando faltaba el Anexo y escondía las horas y el dinero ya puestos. El Anexo fija el compromiso —contra qué se mide—, pero lo entregado existe desde el primer día.

Ahora se avisa de que no hay compromiso contra el que medir y se enseña todo lo demás. Lo encontró mirar la ficha de una compañía real en el navegador, no un test.

## 2026-09-25 · Compras, eventos y reuniones se registran aparte de las horas

Hasta ahora la aportación recogía horas, caja, introducciones y entregables. Faltaba lo que IWL pone y no es ninguna de esas cuatro cosas: una licencia que asume, un estand al que lleva al proyecto, una tarde de reuniones que organiza.

Cada línea lleva dos importes: lo que le cuesta a IWL y lo que le costaría a la compañía por su cuenta. La diferencia es la aportación real, igual que con las tarifas. Un estand cuesta lo mismo lo pague quien lo pague, pero una compañía sola no entra en la agenda de un fondo.

No sustituye a `introductions`: una introducción es presentar a alguien y seguir el embudo hasta el final; una reunión de aquí es una reunión concreta con su fecha y su resultado.

## 2026-09-25 · El índice de madurez no rellena huecos

Cinco ejes: tecnología, gobierno, plan, tracción y solidez. Todos se calculan con datos que alguien ya ha validado; ninguno se estima.

Un eje sin datos no cuenta como cero: el índice se reparte sobre el peso de los ejes que sí se pueden medir, como en el score técnico. Un proyecto sin evaluar tiene que parecer no evaluado, no inmaduro. La pantalla dice siempre qué parte del peso está medida.

El eje de plan se mide contra los hitos que **ya vencían**, no contra todo el recorrido. Si no, un proyecto que va perfecto en su primer mes puntuaría bajísimo solo por tener el plan por delante, y la madurez bajaría cada vez que se alarga la hoja de ruta.

## 2026-09-25 · La línea base guarda las entradas del cálculo, no su resultado

El contenido congelado incluye los números que alimentan el índice de madurez, no el índice ya calculado. Así, si IWL cambia los pesos de los ejes, los dos extremos de la comparación se recalculan con la misma vara.

Guardar el resultado compararía dos formas distintas de medir y el salto entre el inicio y hoy dejaría de significar nada.

## 2026-09-25 · Las pruebas restauran la configuración por fuera de lo que prueban

Los tests de interfaz que tocan umbrales o pesos los devolvían a su sitio usando el mismo formulario que estaban probando. Si el test se cortaba a mitad, el valor quedaba cambiado y la siguiente pasada fallaba por algo que no tenía que ver con lo que se quería comprobar.

Ahora se restauran con la clave de servicio en un `afterEach`. Lo mismo con los datos: el test que crea una hoja de ruta borra también sus hitos, porque borrar la etapa no los borra a ellos.

## 2026-09-25 · Los hitos vuelven a contar para el estado invertible

`leerCompania` pasaba `hitos: []` con un comentario que decía «llegan con el Anexo, en fase 2». Cuando llegaron, nadie quitó el array vacío: el cálculo los daba por cumplidos sin decirlo, y una compañía podía salir «invertible» con los hitos de producto y tracción pendientes, que es precisamente lo que la definición exige.

Lo destapó la hoja de ruta, que es la primera que genera hitos para todas las compañías. Un valor de relleno con un comentario que anuncia su caducidad se queda ahí hasta que algo lo rompe.

## 2026-09-25 · Los informes se imprimen desde el navegador, no se generan en el servidor

Un motor de PDF en el servidor obligaría a rehacer la maquetación con sus primitivas, y los radares de Recharts no sobreviven: habría que reimplementar los gráficos. Chromium headless en Vercel son cincuenta megas de dependencia frágil.

Las páginas de informe con CSS de impresión reutilizan el diseño que ya existe, los SVG salen tal cual y las fuentes ya están cargadas. El PDF es idéntico a lo que se ve.

Lo que se pierde: no se puede adjuntar un PDF a un correo automáticamente. Cuando lleguen las alertas se enviará el enlace, no el archivo. Para generarlos en lote está `npm run informes`, que usa el Chromium de Playwright desde la máquina local sin arrastrarlo a producción.

## 2026-09-25 · El informe de inversor no describe lo que sigue abierto

Es la misma regla del worker: los problemas se cuentan por tipo y ubicación, nunca con lo que haría falta para aprovecharlos. Un informe de due diligence circula por correo y acaba en carpetas que nadie controla.

La versión de inversor lleva el score, el scorecard entero y el recuento por severidad. El detalle de cada hallazgo —descripción, evidencia, recomendación— se queda en la versión interna. Hay una prueba que extrae las evidencias del informe interno y comprueba que ninguna aparece en el de inversor: quitar la sección no basta si el mismo texto se cuela en otro sitio.

## 2026-09-25 · Los informes se prueban generando el PDF de verdad

Las pruebas emulan el medio de impresión y llaman a `page.pdf()`. Comprueban que el archivo empieza por `%PDF`, que tiene tamaño de documento con contenido y que el botón de imprimir desaparece en papel.

Un informe que se ve bien en pantalla y sale roto al imprimirlo es exactamente el fallo que ninguna aserción sobre el DOM detecta.

## 2026-09-25 · Las compañías de demostración tienen Anexo firmado

Las únicas con Anexo eran las de los datos locales y, peor, los que dejaban los tests de RLS al pasar: el extracto de Marea salía con 100 horas comprometidas y un cumplimiento del 238 %, cifras que no venía de ninguna parte.

Ahora el seed trae Anexo, pilares, partidas de caja y desembolsos, con las horas y el dinero cuadrando con lo que reparte cada hoja de ruta por etapa. Si no cuadraran, el contador mediría contra un número que el plan nunca pretendió cumplir. De paso, los tests ya no crean Anexos: encuentran el que hay.

## 2026-09-25 · El valor de un KPI se formatea en un solo sitio

`unit` guarda el tipo de magnitud («moneda», «numero», «porcentaje»), no el símbolo. El informe mensual lo concatenó tal cual y enseñaba «15.079 moneda» y «99,9 porcentaje».

La vista de KPI ya tenía la función bien resuelta; el informe la reimplementó mal. Ahora está en `lib/etiquetas` y la usan las dos, junto con los nombres de etapa, perfil y estado de entrada, que estaban repetidos en cada pantalla.

## 2026-09-28 · El papel de un mentor va en la asignación, no en la persona

`company_member_role` gana `mentor_principal` y `mentor_secundario`. El rol de la persona sigue siendo `mentor` a secas; lo que cambia por proyecto es qué papel tiene en cada uno.

Sale de cómo trabaja IWL: la misma mentora coordina un proyecto y entra de apoyo en otro. Si el permiso dependiera de su rol global, coordinaría las dos o ninguna.

El valor `mentor` se queda en el enum porque Postgres no deja quitarlo sin recrear el tipo, y recrearlo obligaría a reescribir todas las políticas que lo comparan. Ninguna pantalla lo ofrece.

## 2026-09-28 · El mentor principal es parte de IWL en su proyecto

Decisión de Rodrigo. Quien coordina puntúa el due diligence, confirma hitos, mueve el plan y revisa el update mensual, en los proyectos donde es principal. No ve la cartera ni toca la configuración: eso sigue siendo de IWL.

Esto flexibiliza a propósito la regla de que quien hace el trabajo no lo certifica. El documento la puso para la fundadora (§5, §11) y ahí sigue intacta: una fundadora no puede puntuarse ni validarse, y eso es criterio de aceptación. Para el coordinador se acepta porque en una incubadora boutique es quien conoce el proyecto, y esperar a la dirección para cada confirmación paraliza.

Lo que no toca un mentor ni siendo principal: el Anexo y el equity, la caja, las objeciones de la compañía sobre horas —que pueden ser a las suyas—, congelar líneas base, y el alta de personas.

La función `app.coordina_company` es lo que sustituye a `app.is_iwl()` en todo lo que es de un proyecto y no del programa.

## 2026-09-28 · Cada mentor imputa sus propias horas

El libro de horas era solo de IWL. Con mentores externos eso significa que lo rellena la dirección, y un libro que no rellena quien trabaja no se rellena.

Ahora un mentor puede insertar horas donde `profile_id = auth.uid()`, en cualquier proyecto que lea. Lo que no puede es imputarlas a nombre de otra persona ni corregir las de nadie más.

## 2026-09-28 · Las tareas se asignan desde el programa, no desde la compañía

Una fundadora se apunta trabajo propio, pero no puede crear tareas a nombre de un mentor: la lista de pendientes de la mentoría la llenaría la compañía. Pedir es otra cosa y ya tenía su sitio, el apartado «qué pide a IWL» del update mensual.

La comprobación está en un trigger y no en la política porque necesita mirar `company_members`.

## 2026-09-28 · Archivar conserva, borrar es para lo vacío

Decisión de Rodrigo. Una compañía con due diligence, horas imputadas y equity acordado se archiva: sale de la cartera y su equipo deja de verla, pero el histórico sigue entero y se puede restaurar. El extracto de aportación justifica una participación y esa prueba tiene que sobrevivir a que el proyecto salga del programa.

El borrado real solo para lo creado por error. Y quien decide si hay algo dentro es la base, no el formulario: una comprobación que vive en la interfaz se salta con una llamada directa, y esto no tiene deshacer. La interfaz solo la consulta para no ofrecer lo imposible.

Lo mismo con las personas: quien ha imputado horas o validado algo se archiva. Un extracto donde las horas las puso «alguien que ya no está» no justifica nada.

## 2026-09-28 · La cartera no enseña las archivadas

Lo encontró el test de archivado: se archivaba una compañía y seguía en `/cartera` con todos sus datos.

IWL sigue viéndolas desde administración, porque el archivo es suyo. Pero la cartera es la lista de proyectos vivos: una graduada de hace dos años arrastrando el score de su último mes ensucia todas las medias de la cohorte.

## 2026-09-28 · Qué se puede pulsar se ve sin pasar el ratón

Los enlaces solo se subrayaban al hacer hover, así que en reposo eran texto normal: había que ir probando dónde. Con una tipografía sobria y sin color en el cuerpo, el subrayado es lo único que queda para decir «esto lleva a otro sitio».

La convención, en `globals.css`: `.enlace` navega y lleva subrayado fino permanente; `.accion` hace algo en la misma página y lleva subrayado discontinuo; el botón con fondo es la acción principal de un formulario. Todo lo pulsable tiene foco visible, que el navegador ya daba y muchos diseños quitan.

Lo señaló Rodrigo mirando la aplicación: «es difícil darse cuenta de qué es clicable».

## 2026-09-28 · Cada persona lleva su cargo y en qué entra

Asignar mentoría era elegir un nombre de una lista y acordarse de a qué se dedica. Ahora el perfil guarda cargo y áreas, y las áreas van en un array y no en una frase: la pregunta al montar un equipo es «quién sabe de fondeo», y eso no se responde buscando subcadenas.

Al elegir a alguien se ve además cuántos proyectos lleva y cuántas horas tiene comprometidas. Poner a alguien en su quinto proyecto es una decisión distinta de ponerla en el primero.

## 2026-09-28 · El equipo se monta desde el proyecto

Asignar solo se podía desde la ficha de cada persona, de una en una: para poner a cuatro mentoras en un proyecto había que recorrer la lista entera cuatro veces. La pregunta real es «quién lleva este proyecto» y se hace mirando el proyecto.

Las dos vías coexisten, porque la pregunta inversa —«qué lleva esta persona»— también es real y se hace desde su ficha.

## 2026-09-28 · El correo se corrige hasta el primer acceso

El correo es la identidad en `auth.users`, así que cambiarlo después de que alguien entre la dejaría fuera. Pero al dar de alta a un equipo entero se teclean correos, y un error de escritura no puede obligar a borrar la cuenta y crearla otra vez.

La base comprueba `last_sign_in_at`. Hasta el primer acceso no hay nada que romper; después, la interfaz explica por qué no se puede y qué hacer en cambio.

## 2026-09-28 · Faltaban las convenciones del proyecto

`CLAUDE.md` contenía una sola línea, `@AGENTS.md`: una importación de algo que nunca llegó a escribirse. Y no podía escribirse, porque AGENTS.md está en `.gitignore` desde el principio —Next 16 lo regenera en cada arranque— así que aunque se hubiera creado no habría llegado al repositorio.

La decisión original ya estaba tomada y anotada en `next.config.ts`: las convenciones van en CLAUDE.md, a mano, con `agentRules: false` para que Next no lo pise. Simplemente no se llegó a hacer. La especificación lo pedía en su §12 y llevaba sin cumplirse desde el primer commit, sin que se notara porque el trabajo seguía saliendo.

## 2026-09-28 · Las etiquetas de los enums, en un solo sitio

La misma etiqueta se escribía distinta en cada pantalla: «Coordina» en personas y «coordina» en compañías. Lo encontró una prueba que buscaba una y encontraba la otra.

Están en `lib/etiquetas.ts`, junto a las de etapa, perfil y estado de entrada, que ya se habían duplicado antes por lo mismo.

## 2026-09-28 · Una persona sin nombre no se enseña en blanco

El desplegable de asignación mostraba opciones vacías. La causa venía de lejos: `scripts/alta.mjs` creaba las cuentas con el rol en los metadatos pero sin nombre, así que el perfil nacía sin él. Y como esos metadatos solo se envían al crear, una cuenta antigua se quedaba en blanco para siempre.

Tres arreglos, de fondo a superficie: el script pone nombre siempre, derivándolo del correo si no se le da uno; al actualizar una cuenta que ya existía también lo escribe; y la interfaz nunca deja un hueco —si no hay nombre usa el correo, y si tampoco lo dice—.

Lo señaló Rodrigo: «se asigna un mentor pero no el nombre».

## 2026-09-28 · Las pruebas borran las cuentas que crean

La prueba que da de alta a alguien dejaba la cuenta puesta. Al cabo de unas cuantas pasadas había nueve «Persona de prueba» en el desplegable de asignación y encontrar a alguien de verdad era imposible.

Borrar el perfil no basta, porque la cuenta vive en `auth.users` y el perfil se recrearía. El helper `borrarCuenta` quita las dos cosas.

Es el mismo problema que ya había aparecido con los ajustes de configuración y con las hojas de ruta: una prueba que no limpia lo que crea envenena la base de desarrollo, y el síntoma aparece semanas después en un sitio que no tiene nada que ver.

## 2026-09-28 · Las compañías de demostración se archivan, no se borran

Una instalación de trabajo tiene proyectos de verdad y las tres ficticias solo estorban: ensucian las medias de la cohorte y hacen ruido en los listados. Pero no se pueden quitar del repositorio, por dos razones que van en direcciones opuestas y las dos mandan.

La especificación las pide (§10): son lo único que puede llevar el seed versionado, porque ahí nunca van nombres reales. Y las pruebas se apoyan en ellas, que es lo mismo dicho de otra forma: en cualquier otra máquina son las únicas compañías que existen.

Así que el seed local las archiva —Marea Clínica se queda como ejemplo, porque es la que tiene hoja de ruta, avances por los dos lados, línea base y los cuatro informes— y las suites las desarchivan al arrancar, en `tests/preparar-base.ts`. Sin eso, media suite de RLS no encontraba nada: una compañía archivada deja de ser visible para su equipo fundador, que es justo lo que esas pruebas comprueban.

No se restaura el estado al terminar. Quien trabaja con proyectos reales recupera su vista con `npm run db:reset`; dejarlas como estaban obligaría a adivinar cuáles se archivaron a propósito y cuáles las archivó una prueba.

## 2026-09-28 · Los estilos salen de inceptionwomanlab.es, medidos y no copiados a ojo

El acento ya coincidía: la plataforma usaba `#FF007A`, el mismo de la web. Lo que la separaba era el lienzo —un gris azulado frente al negro puro— y sobre todo la tipografía.

Se ha traído lo que da la cara de la marca: Zalando Sans Expanded en los titulares, en mayúsculas y con el tracking apretado de la web; el lienzo negro con los grises de zinc; los botones en cápsula, en mayúsculas y con la letra separada.

Y lo que no se ha traído, con su motivo. El amarillo `#FFD600` de los antetítulos es muy característico, pero un segundo color cromático obliga a rehacer el sistema de gráficos, donde las series se distinguen por relleno y trazo precisamente para no depender del color. Tampoco se ha copiado el botón rosa con texto blanco: en la web se queda en 3,8 de contraste y no llega al mínimo legible. Se usa el mismo tono cinco puntos más oscuro, que llega a 4,6.

Los valores se sacaron leyendo el estilo calculado de la web, no mirando capturas.

## 2026-09-28 · Qué se puede pulsar, segunda vuelta

La primera vez se puso subrayado permanente a los enlaces, y no sirvió: el subrayado usaba un gris de filete fijo que sobre el lienzo negro es invisible. El problema siguió ahí hasta que Rodrigo lo señaló por segunda vez, ahora nombrando los sitios —la cartera, el menú, administración—.

Tres cosas faltaban. El subrayado ahora sale de `currentColor`, así que se ve sobre cualquier fondo. El menú y las secciones de administración se leen como pestañas, con la abierta marcada: antes eran texto que solo cambiaba de color al pasar, y sin pasar no decían nada. Y una fila de tabla se ilumina y enciende una flecha al final.

La flecha es un enlace de verdad y no un adorno. La primera versión estiraba el enlace del nombre sobre la fila entera, que es la técnica habitual, pero sobre un `<tr>` no funciona: `position: relative` en una fila de tabla no crea bloque contenedor en todos los navegadores y la capa acaba cubriendo otra cosa. Lo encontró la prueba que intentaba pulsar en una celda del medio. En las listas, donde sí es de fiar, se mantiene.

Hay pruebas de todo esto para que no se pierda en el siguiente retoque.

## 2026-09-28 · Se entra con contraseña, y la pone la dirección

Decidido con Rodrigo para poder enseñar la plataforma a unas cuantas personas sin montar antes el envío de correo. El enlace mágico sigue estando como segunda vía, para quien no recuerde su contraseña, pero ya no es la puerta principal.

Esto resuelve además un problema que arrastrábamos: con contraseña, **los correos no tienen que ser buzones reales**. Una cuenta se puede dar de alta con la dirección que le corresponde a esa persona aunque todavía no la use, que es justo el caso del equipo de IWL.

La dirección pone la contraseña al dar de alta y la plataforma la enseña **una sola vez**, para copiarla y pasarla. No se guarda en claro en ninguna parte: Supabase conserva el hash, y en el registro de actividad queda que se cambió y para quién, nunca el valor. Un historial se consulta y se exporta; una contraseña ahí dentro es una contraseña filtrada.

Si no se escribe ninguna, se genera: tres palabras y un número, que se dicta por teléfono sin deletrear y aguanta mucho mejor que la que se inventa quien está dando de alta a siete personas seguidas.

Lo que esto tiene de malo, y hay que saberlo: mientras nadie cambie la suya, la dirección las conoce, y hay que pasarlas por algún canal. Para una cohorte pequeña es asumible. Cada persona puede cambiarla desde Mi cuenta, y esa pantalla lo dice.

## 2026-09-28 · El registro queda cerrado

`enable_signup = false` en `[auth]`. Aquí está el due diligence de la cohorte y no puede haber autoservicio: el alta la hace la dirección desde administración, que usa la clave de servicio y por tanto no pasa por esa comprobación.

Llevaba abierto desde el principio, a propósito, para poder recorrer la plataforma sin fricción. Cerrarlo era condición para sacarla a internet.

Ojo con el sitio: `enable_signup = false` en `[auth.email]` apaga el inicio de sesión por correo entero, no solo el registro. Ya pasó una vez.

## 2026-09-28 · El mensaje de acceso fallido no distingue el caso

«El correo o la contraseña no son correctos», tanto si la contraseña está mal como si el correo no existe. Distinguirlos le confirmaría a cualquiera qué direcciones están dadas de alta, y aquí las direcciones son las de las fundadoras de la cohorte.

## 2026-09-28 · Tras entrar, navegación completa y no `router.push`

El inicio de sesión dejaba a veces en la raíz sin pasar al proyecto. Era una carrera: la cookie de sesión la acaba de escribir el navegador y el servidor tiene que leerla para decidir a dónde va cada persona, pero con una navegación de cliente unas veces llega y otras la página se renderiza todavía sin sesión.

Fallaba una de cada varias veces, que es la peor forma de fallar: parece cosa del navegador de quien lo sufre. Lo encontró la prueba nueva de acceso al correrla dentro de la suite entera, no en aislamiento.

## 2026-09-28 · Las pruebas limpian lo que tocan, y lo que no se veía

Tres cosas aparecieron a la vez al perseguir unos fallos que cambiaban de sitio en cada pasada.

Las pruebas de administración dejaban una compañía por ejecución: había seis en la base antes de que nadie lo mirara. La de mentoría cambiaba una puntuación de Marea y no la reponía, y eso hacía fallar a otra prueba **de otro fichero** —la del revisor de Niage, que comprueba que el score se mueve al puntuar— porque el score de partida ya no era el de la semilla. El síntoma aparecía a un mundo de distancia de la causa.

Y el tercero no era de las pruebas: en desarrollo, Next compila cada página la primera vez que alguien la pide, y esa espera se la comía la primera prueba que tocara cada ruta. El arranque de la suite las pide todas una vez, en fila, antes de empezar.

Es la cuarta vez que aparece lo mismo, así que queda en las convenciones: **una prueba que crea algo lo borra, la que cambia algo lo repone, y ninguna de las dos usa para ello el camino que está probando.**

## 2026-09-28 · El alta por línea de comandos también pone contraseña

`scripts/alta.mjs` creaba las cuentas sin contraseña, así que solo podían entrar por enlace de correo. Se vio al preguntar Rodrigo si `iwl-local-2026` valía para todas: valía, pero porque esas cuentas las crea el seed, no el script.

Ahora genera una —tres palabras y un número— y la imprime al terminar, o acepta la que se le pase como sexto argumento.

## 2026-09-28 · Qué se puede pulsar, tercera vuelta

«Redactar la sección» era un `<button>` sin ninguna marca: el control con el que se escribe todo el business plan parecía una línea de texto suelta. Los barridos anteriores no lo cogieron porque buscaban las clases que ya tenían forma de enlace, y este no tenía ninguna.

Y el `<details>` tampoco se anunciaba: el triángulo que pone el navegador es diminuto y del color del texto, y sobre el lienzo negro no se ve. Ahora lleva una flecha propia en el acento que gira al abrir.

Para que no haya una cuarta vuelta, hay una prueba que **recorre todos los botones y desplegables de una página** y falla si alguno no tiene ni fondo, ni borde, ni subrayado. Es la única forma de que esto no dependa de acordarse.

## 2026-09-29 · La contraseña del seed no puede viajar a la nube

Los seeds locales crean al equipo de IWL con `crypt('iwl-local-2026')`: la misma contraseña para las siete cuentas, dos de ellas de dirección, y escrita en claro en el propio fichero. En el portátil de cada cual eso es cómodo y no expone nada, porque la base solo escucha en `localhost`.

Al sembrar el proyecto de la nube esa contraseña se fue con los datos. La base pasó a tener una dirección pública y siete cuentas abiertas con una clave que está en un archivo.

La respuesta no es quitar la contraseña del seed —hace falta para entrar en local sin montar el envío de correo—, sino que **sembrar la nube obligue a rotarlas antes de dar la dirección a nadie**. Eso es `scripts/claves.mjs`: pone una contraseña distinta a cada cuenta y deja la tabla en `.accesos-nube.md`, que está en `.gitignore` y se borra después de repartirla. El script de siembra lo avisa al terminar y la guía de despliegue lo pone como paso obligatorio, no como recomendación.

Las cuentas de dominio `.test` se saltan: son marcadores de los seeds y no las usa nadie.

## 2026-09-29 · El estado de entrada de AgrolabX vive con AgrolabX

`21_proyectos.sql` ponía `entry_state = 'mvp'` a AgrolabX con un `update ... where slug = 'agrolabx'`, y lo hacía desde ahí para no tocar el fichero que lleva sus condiciones comerciales. Funcionaba mientras AgrolabX se cargaba en `10_agrolabx.sql`, antes.

Al renombrarlo a `30_agrolabx.sql` —para que la configuración y el equipo entren primero— el orden se invirtió: el `update` pasó a ejecutarse cuando la compañía todavía no existía, no encontraba fila, y AgrolabX se quedaba sin estado. No falló nada; simplemente salía en blanco en la nube.

Un `update` a una fila que crea otro fichero depende del orden de los ficheros, y el orden de los ficheros es un nombre que alguien puede cambiar. Ahora el estado se pone en el mismo fichero que crea la compañía.

## 2026-09-29 · Un fallo que parecía nuestro y era del Supabase local

La prueba de subir un documento al data room empezó a fallar con «No se ha podido subir el fichero: database error, code: 42P10». El 42P10 de Postgres es *no hay ninguna restricción única que case con el ON CONFLICT*, así que lo primero fue buscar el upsert en nuestro código. No había ninguno: la acción solo hace `insert`.

El registro del contenedor de Storage dio la consulta entera. La emite el propio servicio:

```
insert into storage.objects (name, owner, owner_id, bucket_id, metadata, user_metadata, version)
values (…) on conflict (name, bucket_id) do update set …
```

Y los únicos índices únicos de esa tabla son `(bucket_id, name, version)` y dos **parciales** —`where archived_at is null` y `where not is_versioned`—. Postgres solo acepta un índice parcial como árbitro si la propia sentencia lleva un `where` que lo implique, y esta no lo lleva. El servicio estaba pidiendo algo que su propio esquema no permite: la imagen `storage-api:v1.72.1` había aplicado las migraciones del esquema versionado pero seguía emitiendo la consulta de antes.

Se arregla actualizando el CLI, que es quien elige las imágenes: v1.72.1 → v1.77.5. La versión queda fijada en `package.json` para que no dependa de lo que tenga cada portátil en la caché.

Lo importante es que **no afectaba a la nube**: allí el servicio va al día. Se comprobó subiendo y borrando un fichero contra el Storage del proyecto antes de tocar nada en local, precisamente para no salir a arreglar un problema que no existía.

## 2026-09-29 · El mínimo de doce caracteres no estaba puesto donde se lee

`config.toml` tenía `minimum_password_length = 12` bajo `[auth.email]`, con un comentario explicando por qué doce. Gotrue no lee esa clave de ahí: solo la de `[auth]`, que seguía en 6. El CLI la acepta sin quejarse, así que no había nada que lo avisara.

Se vio mirando el entorno del contenedor —`GOTRUE_PASSWORD_MIN_LENGTH=6`— en vez de fiarse de lo que decía el fichero. La validación del formulario de administración sí exigía doce, o sea que en la práctica nadie llegó a poner una corta por esa vía, pero el suelo del servicio estaba donde no tocaba y cualquier otro camino lo habría saltado.

Queda como costumbre: **un ajuste de configuración se comprueba en lo que corre, no en lo que está escrito.**

## 2026-09-29 · El rol de una cuenta lo pedía quien se registraba

Antes de desplegar comprobé qué rol recibe una cuenta que se crea sola, porque el registro en la nube estaba abierto —es como nace todo proyecto de Supabase— y eso decidía si se podía publicar sin cerrarlo primero.

`app.handle_new_user()` sacaba el rol de `raw_user_meta_data`. Ahí es donde gotrue guarda el objeto `data` que manda el cliente en la petición de registro. Lo escribe quien se da de alta. Probado contra la instancia local, con el registro abierto un momento:

```
POST /auth/v1/signup
{"email":"…","password":"…","data":{"role":"admin_iwl"}}
→ 200, y el perfil queda con rol admin_iwl
```

Eso es la cartera entera y el due diligence de todas las compañías, para cualquiera que diera con la dirección.

Ahora hay dos cierres, y el de la base es el que manda:

1. **El registro cerrado** en la configuración de auth. Es la puerta, y una puerta se puede quedar abierta por un descuido o por una prueba que no se limpia.
2. **El trigger no lee nada del cliente.** Una cuenta nueva nace con `fundadora`, que es el rol de menos alcance —no uno inofensivo: no da acceso a nada por sí mismo, porque lo que deja ver una compañía es estar en `company_members`—. Quien deba tener otro rol lo recibe después y con la clave de servicio.

Eso último no costó nada porque `scripts/alta.mjs` y la acción de administración **ya** actualizaban `profiles.role` justo después de crear la cuenta: el rol de los metadatos era redundante en los dos. Las únicas que dependían del trigger eran las semillas, que ahora lo ponen con un `update` explícito.

El nombre sí se sigue leyendo de los metadatos. Es presentación: quien se lo invente solo consigue salir con un nombre falso en una pantalla a la que no llega.

Queda en `tests/rls/registro.test.ts`, que crea cuentas pidiendo cada rol elevado y comprueba que todas salen con el de menos alcance, y que una recién creada no ve ninguna compañía.

**Lo general:** un dato que viene del cliente no puede decidir una autorización, por muy de sistema que parezca el sitio donde viaja. `raw_user_meta_data` suena a interno y no lo es.

## 2026-09-30 · Ni negro puro ni pantalla de un solo tono

Rodrigo pasó cuatro referencias y dijo que la plataforma se veía «demasiado oscura y algo estática/plana». Lo de plana tenía una causa concreta y medible: `--color-lienzo` era **`#000000`**, negro puro, y los tres escalones de superficie iban `#000000` → `#09090b` → `#18181b`. Eso son 9 y 24 puntos de luminancia sobre 255. No se ven.

Con negro de fondo no queda sitio por debajo: una tarjeta solo puede subir, y subía tan poco que no se separaba de nada. Ninguna de las cuatro referencias usa negro —carbón, gris muy oscuro, azul marino, índigo—, y no es una casualidad estética.

Tres cambios en los cimientos:

- **El lienzo oscuro pasa a carbón** (`#0d0d11`), y las superficies se separan de verdad. Además se recuperan las sombras, que en oscuro existían pero en claro eran un píxel al 4 %, o sea nada.
- **La escala de radios de Tailwind sube** en vez de tocar las clases de cada componente. `rounded-md` aparecía veintiuna veces; redefinir `--radius-md` de 6 a 10 px y `--radius-lg` de 8 a 16 px redondea todo a la vez y deja un solo sitio donde cambiarlo.
- **Lo oscuro y lo claro conviven en la misma pantalla.** La consola de IWL era oscura de arriba abajo; ahora el área de trabajo es clara —como la de la compañía, donde ya lo era— y lo oscuro se concentra en la barra de navegación, que es la franja de la marca.

Para lo último hizo falta que `oscuro` fuese un selector y no solo el valor de arranque de `@theme`: sin eso no se puede pintar una isla oscura dentro de una página clara. Ahora `<Oscuro>` funciona a cualquier profundidad y ningún componente se entera, que era la regla de siempre.

### Y la regla del color único

Las referencias usan de cuatro a seis colores. La regla dice uno, y existe por una razón concreta: que los gráficos se lean con daltonismo.

Se resolvió separando las dos cosas, que nunca debieron ir juntas. **Los gráficos no han cambiado**: un acento, y las series se distinguen por relleno, trazo y etiqueta. Lo que hay ahora es una paleta funcional —cielo, lila, menta, durazno— **solo para iconos, pastillas y estados**, y con una condición que es la que salva la regla: el color nunca es la única señal. Un chip lleva su palabra dentro, un icono lleva su rótulo al lado. Quien no distinga el tono lee exactamente lo mismo.

Dicho de otro modo: la regla protegía la legibilidad de los datos, no prohibía el color en la decoración. Ya había cuatro tonos cromáticos en los tokens —verde, ámbar, rosa y el magenta— y nadie los contaba como una infracción, precisamente porque siempre iban con texto.

### Un detalle de cascada que costó un rato

`.chip-icono` declaraba `--tono: var(--color-acento)` como valor por defecto, y la utilidad que lo fija desde el marcado tiene **la misma especificidad**. Como `globals.css` va después de las utilidades de Tailwind, ganaba siempre la clase y los cuatro chips salían del mismo rosa.

Un valor por defecto en CSS no se declara: se pone como reserva en el punto de uso, `var(--tono, var(--color-acento))`. Así lo de fuera gana sin depender del orden de la hoja.

### Los iconos no cuestan dependencia

`lucide-react` estaba **instalado y sin usar en ningún sitio**. Se pasan por nombre a `NavSecciones` —quien llama es casi siempre un componente de servidor, y una función no cruza esa frontera— y como componente a `Cifra`, que se renderiza en servidor.

Y van siempre acompañados de su rótulo. Un icono suelto es una adivinanza.

## 2026-09-30 · Un ancho fijo siempre encuentra una ventana donde no cabe

Rodrigo abrió la cartera rediseñada y la vio rota: textos superpuestos y el menú todavía arriba. Las dos cosas tenían la misma raíz, y la raíz era mía: **probé el diseño a un solo ancho, y con ventana de sobra.**

La lista de la cohorte se montó con una rejilla de siete columnas declaradas en rem. Sumaban unos 936 px. Con los 256 de la barra lateral, una fila pedía cerca de 1200 px de ventana. Pero la barra lateral aparecía a partir de 1024, así que **entre 1024 y 1200 la barra ya estaba pero la fila no cabía**: las columnas se aplastaban por debajo de su contenido y los textos chocaban. A 1512, que es donde yo miraba, no pasaba nada.

Y el menú arriba era lo mismo por el otro lado: con el corte en `lg`, cualquier ventana de portátil sin maximizar se quedaba con la barra compacta, que es justo lo que el rediseño quería dejar atrás.

Tres cambios:

- **La fila deja de tener anchos fijos.** Dos líneas: arriba quién es y cómo está, abajo lo que mide, en una fila que envuelve. Se coloca sola donde haya sitio.
- **La barra lateral aparece en `md`**, 768 px, no en `lg`.
- **La barra compacta envuelve en dos líneas.** A 390 px, marca más tres pastillas más el botón de salir sumaban más que la pantalla y empujaban el documento entero.

Queda una prueba que recorre **siete anchos** —390, 760, 768, 900, 1024, 1180 y 1440— y falla si el documento se desborda en horizontal en cualquiera de ellos, más otra que comprueba que a cada ancho se ve **exactamente un menú**, ni los dos ni ninguno. Los anchos están elegidos a propósito: uno justo antes de cada corte y otro justo después, que es donde se rompe.

**La regla:** un diseño no se comprueba en la ventana que uno tiene abierta. Se comprueba en el intervalo donde cambia de forma, y sobre todo justo después de cada punto de corte.

Y la de siempre, otra vez: cuando algo se ve mal, se mide antes de opinar. El culpable se encontró recorriendo el DOM y preguntando qué elemento tiene el borde derecho más allá del ancho de la ventana, no mirando la pantalla.

## 2026-09-30 · El logo de cada compañía

Rodrigo lo pidió para la lista de la cohorte, y tiene sentido más allá de ahí: en los siguientes pasos y en los scorecards cada compañía salía con un cuadro de iniciales, que identifica, pero un logo identifica mejor y es lo que una fundadora reconoce como suyo.

Se guarda **la ruta en Storage, no la dirección**, y el bucket es privado con la dirección firmada al leer, igual que el data room. Un logo no es secreto, pero la lista de quién está en la cohorte sí: un bucket público con rutas predecibles deja enumerarla.

Quién lo pone: **solo IWL**. Una fundadora carga su business plan y sus documentos, pero el logo es un dato de ficha y las fichas las lleva la incubadora. Lo impide la política de Storage, no la pantalla.

La ruta lleva marca de tiempo. Reusar el nombre al cambiar el logo deja el anterior en pantalla hasta que caduca la caché de Storage; con un nombre nuevo el cambio se ve al momento, y el fichero viejo se borra después de que el nuevo entre bien.

Las direcciones se firman **todas de una vez** en `lib/datos/logos.ts`. Una por compañía serían tantas llamadas como filas tenga la cohorte.

### Un formulario no puede vivir dentro de una condición que su propio éxito vuelve falsa

Dos veces el mismo error, en el mismo componente.

El formulario de subir se cerraba solo al acabar bien, con `onOk`. Como el mensaje de resultado vive **dentro** del formulario, cerrarlo lo desmontaba antes de que nadie lo leyera: la subida funcionaba y no decía que hubiera funcionado.

Y el de quitar estaba dentro de un `{logo ? ... : null}`. Quitar el logo deja `logo` en nulo, la rama se desmonta, y otra vez se lleva por delante su propia confirmación. Ahora el formulario se monta siempre y lo que aparece y desaparece es su botón.

Las dos las cogió la prueba, no la vista: en pantalla, con el chip actualizándose detrás, era fácil dar por bueno que «algo había pasado».

## 2026-09-30 · Al recrear una vista, partir de su última definición

`20260930120000_logos.sql` necesitaba añadir una columna a `admin_companias`, y `create or replace view` no deja meterla en medio de la lista. Así que la recreó entera copiando la definición de `20260928140000_vista_personas.sql`, que es donde la vista nació.

Pero `20260928150000_perfiles.sql` la había ampliado después con el cargo, las horas asignadas y las imputadas. Recrearla desde la copia vieja las borró, y la pantalla de equipo pasó a enseñar «0,0 de — h» para todo el mundo.

Nadie lo vio en pantalla: «0,0 de — h» parece un dato vacío legítimo. Lo cogió una prueba que esperaba «de 80 h» después de asignar ochenta horas.

**La regla:** buscar el nombre de una vista devuelve la migración donde nació, que casi nunca es la que manda. Antes de recrearla hay que mirar **todas** las migraciones que la tocan y partir de la última.

## 2026-09-30 · Calentar las rutas sin sesión no calienta nada

Había un calentamiento en el arranque de las pruebas, puesto justamente para que Next compilara las páginas antes de que la primera prueba las pidiera. Pedía las rutas con un `fetch` **sin cookies**: todas devolvían la redirección a `/entrar` y la página de verdad no llegaba a compilarse nunca.

O sea, el remedio estaba escrito, comentado y explicado, y no hacía lo que decía. Los plantones de treinta segundos siguieron saliendo, solo que de tarde en tarde y por eso más difíciles de atribuir: una pasada tardaba 2,2 minutos y la siguiente 5, con dos fallos en sitios distintos.

Ahora el arranque abre un navegador, entra como dirección y como fundadora, y visita las rutas de cada una. Las pasadas pasan a durar lo mismo y la suite pasa dos veces seguidas, que es la condición.

**Lo general:** una mitigación que no se comprueba es una creencia. Si el arranque dice que calienta, hay que mirar si la respuesta que recibe es la página o un 307.

## 2026-09-30 · Estaba lento porque el código corría en Washington

Rodrigo notó que la plataforma iba lenta y propuso moverla a AWS. La causa no era el alojamiento.

La cabecera lo decía:

```
x-vercel-id: cdg1::iad1::…
```

`cdg1` es el borde de París, que es el que recibe la petición. Pero **`iad1` es Washington**, y ahí es donde se ejecutaba el código. La base está en Fráncfort. O sea que cada consulta SQL cruzaba el Atlántico: unos 90 ms de ida y vuelta.

Y no es una consulta por página. `leerCartera` resuelve **compañía por compañía** con `leerCompania`, que hace dieciséis consultas cada una. Van en paralelo entre compañías, pero eso siguen siendo dieciséis viajes transatlánticos encadenados por carga de cartera: más de un segundo solo en latencia, antes de calcular nada.

Se arregla con tres líneas en `vercel.json`: `"regions": ["fra1"]`. Medido en `/entrar`, que apenas toca la base, el primer byte pasó de 302 a 231 ms —unos 70 ms, que es justo un viaje ahorrado—, y en las pantallas que consultan de verdad el ahorro se multiplica por dieciséis.

**Mover a AWS no habría arreglado esto**, y podría haberlo empeorado: el problema no era quién aloja, sino que el cómputo y los datos estaban en continentes distintos. Poner la aplicación en AWS Fráncfort daría la misma mejora que estas tres líneas, a cambio de mantener la infraestructura a mano.

Lo que queda por ahí, y es de otra naturaleza: dieciséis consultas por compañía es un patrón N+1. Con la latencia en cinco milisegundos ya no duele, pero el día que la cohorte tenga treinta compañías volverá a doler. Está anotado en el propio `leerCartera`: si crece, pasa a una vista materializada.

**Lo general:** «va lento» tiene casi siempre una causa concreta y medible. Antes de cambiar de plataforma conviene mirar la cabecera.

## 2026-10-01 · El embudo de selección: todo lo que pasa antes de ser compañía

La plataforma empezaba cuando una startup ya estaba dentro. Pero el trabajo empieza mucho antes: se abre una convocatoria, se presentan, se revisa lo que mandan, hay una reunión, hay un comité que escribe un informe y decide, se firma un NDA, se hace el due diligence, se propone un acuerdo con su equity, y solo entonces —si se firma— hay compañía. Todo eso vivía en Drive y en la cabeza de quien lo llevaba.

### Tabla aparte, no compañía desde el día cero

Fue la decisión de arquitectura, y hay tres razones:

- **La mayoría de las candidaturas no llegan a compañía.** Meterlas en `companies` llenaría la cartera de proyectos que no existen, y la cartera es la lista de lo que IWL acompaña.
- **Una candidata no tiene equipo con cuenta.** Todo el aislamiento se apoya en `company_members`, y ahí no habría a quién dar acceso.
- **Lo que se quiere saber de una candidata** —por qué se descartó, en qué paso, cuánto tardó— no tiene sitio en la ficha de una compañía.

Al firmar, la candidatura crea su compañía con `app.crear_compania`, que es la misma puerta que el alta manual, y se queda apuntando a ella. Así una compañía nacida del embudo es idéntica a cualquier otra, y de cualquiera se puede llegar a cómo entró.

### El descarte guarda desde dónde se cayó

`descartada_desde` además del motivo. Sin eso, «descartada» solo dice que no entró; con eso se puede ver que la mitad se caen antes del comité, que es el tipo de cosa por la que se cambia un proceso. La pantalla lo enseña agregado.

### El formulario público no es un `insert` con política para `anon`

Es la parte delicada. Quien se presenta no tiene cuenta, así que hace falta dejar escribir a `anon`. Una política de `insert` sobre la tabla dejaría a cualquiera con la clave pública —que va en el navegador de todo el mundo— darse de alta **ya preseleccionada**, o con un equity pactado, o en una cohorte cerrada.

En su lugar hay una función `security definer` que recibe solo los campos del formulario y pone ella la cohorte, el estado inicial y las fechas. `anon` tiene permiso sobre esa función y sobre nada más: no puede leer ni su propia candidatura.

Las envolturas públicas de esas dos funciones van en `security definer`, al revés que el resto. `anon` no tiene USAGE sobre el esquema `app` y no conviene dárselo: le abriría todas las funciones de ahí.

Hay además una trampa para robots —un campo invisible— y, si viene relleno, se responde que todo ha ido bien sin guardar nada. Decirle que se le ha visto solo le enseña a esquivarla.

### El histórico lo escribe la base

Los cambios de paso los registra un disparador, no la pantalla. Así el recorrido de una candidatura está completo aunque alguien la mueva desde otro sitio, y «cuánto lleva en comité» es un dato y no una reconstrucción.

### Lo que encontré por el camino

**`numeroOpcional` no toleraba que el campo faltara.** `z.string()` con un campo que el formulario no envía recibe `undefined` y falla, y el formulario entero devolvía «revisa los campos marcados» sin marcar ninguno. `.optional()` va antes del transform, igual que en `textoOpcional`.

**El constraint `firmada_tiene_compania` hizo bien su trabajo y rompió mi limpieza.** Borrar la compañía deja `company_id` en nulo por la clave ajena, y entonces la candidatura sigue siendo `firmada` sin compañía. Había que borrar la candidatura primero. La regla estaba bien; el orden, mal.

## 2026-10-01 · Un formulario no vive dentro de una condición que su propio éxito vuelve falsa

Cuatro veces el mismo fallo en dos días: el logo al subirlo, el logo al quitarlo, firmar una candidatura y descartarla.

El mensaje de resultado vive **dentro** del `<Formulario>`. Si al acabar bien el formulario se desmonta —porque el panel se cierra solo, o porque la rama que lo envolvía deja de cumplirse— se lleva su propia confirmación. La acción funciona y parece no haber hecho nada.

Y es un patrón que aparece solo: un panel de «descartar» se enseña a las que no están descartadas, uno de «firmar» a las que no han firmado. El éxito de la acción es exactamente lo que hace falsa la condición.

Dos salidas, y las dos valen:

- **El formulario se queda montado** y lo que aparece y desaparece es su botón. Es lo que se hizo con el logo.
- **El acuse es la pantalla cambiada.** Después de firmar sale el bloque «Firmada» con el enlace a su ficha; después de descartar, el motivo y desde dónde se cayó. Eso informa mejor que un mensaje, y entonces **es eso lo que comprueba la prueba**, no un texto que ya no existe.

Queda en las convenciones. Lo caro no fue arreglarlo: fue encontrarlo cuatro veces, porque en pantalla —con la página actualizándose detrás— es facilísimo dar por bueno que algo ha pasado.

## 2026-10-01 · Un servidor de desarrollo que lleva horas puesto miente

Después de añadir el embudo, la suite de navegador pasó de 2,7 a entre 7 y 9 minutos, con dos o tres fallos por pasada, siempre en pruebas distintas y siempre esperas de treinta segundos. Añadir cinco pruebas no triplica una suite, así que parecía que algo del módulo nuevo había ensuciado el conjunto.

No había tal. El `next dev` llevaba horas en marcha y acumulaba treinta y cinco minutos de CPU. Matarlo, borrar `.next/cache` y volver a arrancarlo dejó la suite en **114 pruebas en 2,5 minutos, dos pasadas seguidas**.

Lo que cuesta de esto es que el síntoma apunta a donde uno acaba de tocar. Antes de buscar la causa en el código nuevo conviene descartar el entorno, que es más barato: reiniciar el servidor cuesta treinta segundos y leer un diff de mil líneas buscando un cuello de botella que no existe, una tarde.

Queda en las convenciones, al lado de la regla de pasar dos veces: **si la suite se vuelve lenta y falla en sitios que cambian, reiniciar el servidor de desarrollo antes de sospechar del código.**

## 2026-10-01 · Qué ve la candidata, y por qué dos accesos distintos

El embudo daba control a IWL y dejaba al candidato a oscuras: rellenaba el formulario, leía «recibida» y no volvía a saber nada. Rodrigo preguntó justo por eso.

Dos puertas, y cada una llega cuando hace falta:

**Un enlace privado desde que se presenta.** Una dirección con 192 bits de aleatorio. Sin cuenta ni contraseña: pedirle que se registre para ver si le han leído el pitch es pedirle demasiado, y lo que más pasa después de mandar una candidatura es acordarse de algo que faltaba. Ahí ve en qué punto está y puede añadirlo.

**Una cuenta al firmar el NDA.** Es cuando empieza a entregar material del due diligence, y es cuando un enlace deja de bastar: una dirección se reenvía y no se puede retirar. **Al dar la cuenta, el enlace se anula**, y las dos cosas van juntas en la misma función de la base para que nadie pueda hacer una sin la otra. Tener la puerta buena y la mala abiertas a la vez no es tener dos puertas.

### Cuatro momentos, no nueve pasos

A la candidata no se le enseña el estado interno. «Comité» o «due diligence» son jerga de dentro, y saber el punto exacto no le aporta nada: invita a interpretar silencios. Se agrupa en cuatro —recibida, en estudio, avanzando, cerrada— y cada uno dice en una frase qué toca.

**Y no ve el motivo del descarte.** Está escrito para decidir, no para comunicar: «el equipo no tiene perfil técnico» es una frase útil en un comité y una mala forma de enterarse. Se le dice que el proceso se cerró y que hablaréis; eso se cuenta por teléfono, no en una pantalla. Hay una prueba que comprueba que el motivo no aparece por ninguna parte.

Un enlace inventado y uno anulado dan el mismo 404. Distinguirlos le diría a quien va probando que ha acertado con una dirección real.

### Lo que salió mal, y una lección que ya estaba escrita

**`gen_random_bytes` no estaba donde la función lo buscaba.** Es de pgcrypto, y en Supabase pgcrypto vive en `extensions`, no en `public`. Una función con `search_path` fijado a `public` la tiene delante y no la ve. El error que llegaba a quien se presentaba era «la función no existe», que no señala a ninguna parte.

**Una vista congela sus columnas al crearse.** `embudo_candidaturas` se creó con `c.*`, y las columnas que añadió esta migración no aparecían. Segunda vez en el proyecto; esta vez al menos se recreó desde la definición buena.

**Y la quinta vez del formulario dentro de su propia condición.** Escribí la convención por la mañana y por la tarde construí otro. Este era el peor de todos: **el mensaje llevaba la contraseña**, que se enseña una sola vez. Darle la cuenta hacía falsa la rama que contenía el formulario, y la credencial desaparecía antes de que nadie pudiera copiarla. Arreglado en el componente, no en la prueba: el formulario se monta siempre y lo que aparece y desaparece es su contenido.

Que una regla esté escrita no impide repetirla. Lo que sí la coge es una prueba que mire el mensaje —y en este caso, que mire que la contraseña sigue en pantalla.

### Una aserción que pasaba por el motivo equivocado

`expect(error).not.toBeNull()` después de un `update` que RLS no deja pasar. No falla: una escritura sin política afecta a cero filas, y PostgREST lo devuelve como correcto. La prueba habría seguido pasando el día que la política desapareciera. Ahora comprueba que la fila no cambió.

## 2026-10-01 · Cómo entrega una candidata la documentación del due diligence

Rodrigo preguntó dónde se carga la información cuando una candidatura llega a due diligence, y la pregunta destapó que había construido media funcionalidad: la candidata podía subir ficheros a su sala de datos, pero **IWL no los veía en ninguna parte** y **nadie le decía qué mandar**. Una subida sin el otro lado es tanto como no tenerla.

### Se reutiliza el checklist que ya existe

La plataforma ya tenía un catálogo de due diligence: 7 áreas y 29 puntos, el que se aplica a las compañías. Al pasar una candidatura a NDA se instancia ese mismo catálogo.

No se inventó una lista nueva a propósito. Si la información que hace falta para decidir es la misma, la lista tiene que ser la misma: dos catálogos paralelos se desincronizan el primer mes, y entonces nadie sabe cuál es el bueno.

Se pide **al entrar en NDA**, con un disparador y no con un botón: el NDA es exactamente el momento en que se puede pedir —antes no hay confidencialidad que lo cubra— y una lista que llega tarde es una semana de correos preguntando qué hace falta.

### Cada punto lleva su propia subida

En la pantalla de la candidata, cada documento pedido tiene su propio campo. Un único «sube aquí tus documentos» obligaría a las dos partes a adivinar qué responde a qué: a ella a nombrar bien los ficheros, y a IWL a abrirlos para saberlo.

Y lo que falta va arriba. Lo entregado se queda, pero apagado: lo que se mira al abrir esa página es qué queda por hacer.

### Lo que no puede hacer la candidata

**Pedirse cosas a sí misma.** Lo que hay que entregar lo decide quien evalúa; si la candidata pudiera escribir su propia lista, «qué falta» dejaría de significar nada.

**Retirar lo entregado.** Si se equivoca de fichero sube el bueno y lo dice. Dejar que borre convierte el expediente en algo que no se puede citar en un comité.

### Las direcciones se firman al pulsar, no al pintar

Un documento entregado se abre con una dirección firmada que dura cinco minutos, generada al hacer clic. No se pintan enlaces firmados en la página: estarían en el HTML de todas las fichas abiertas, y una dirección a documentación de due diligence que vive en una pestaña olvidada es una dirección que acaba reenviada.

### Lo que queda, y es una decisión de verdad

Cuando la candidata firma, esos documentos **no pasan a la sala de datos de la compañía**. Hoy se le volvería a pedir lo mismo, y eso choca de frente con el primer principio del proyecto: un dato se introduce una vez.

No se ha hecho aquí porque copiar veintinueve ficheros entre buckets dentro de una acción de servidor roza el límite de tiempo del plan de Vercel, y conviene pensarlo antes: o se copian en segundo plano, o la ficha de la compañía lee del expediente de su candidatura sin copiar nada. Queda anotado y sin resolver.

## 2026-10-01 · Lo entregado en la selección no se vuelve a pedir

Al firmar, una candidatura se convierte en compañía y la compañía estrena su checklist de due diligence: los mismos veintinueve puntos que ya había entregado siendo candidata. Pedírselos otra vez choca con el primer principio del proyecto.

Rodrigo eligió, entre las dos salidas, **no copiar nada**: la ficha de la compañía lee del expediente de su candidatura.

Es la buena. Copiar veintinueve ficheros entre buckets dentro de una acción de servidor roza el límite de tiempo del alojamiento, duplica el almacenamiento y crea dos copias que pueden divergir. Y conceptualmente el expediente de la candidatura **es** el sitio donde pasó: es su procedencia, no un trasto heredado.

El puente lo da el catálogo. `candidatura_peticiones.item_template_id` y `dd_items.template_id` salen de la misma tabla de plantillas, así que el punto del checklist de la compañía y lo que entregó siendo candidata se reconocen sin inventar ninguna correspondencia. En la pantalla de due diligence, cada punto que ya se entregó lo dice y enlaza con el documento.

### Una política no se salta el RLS de las tablas que consulta

La primera versión de la política era una subconsulta directa:

```sql
using (exists (select 1 from candidaturas c where c.id = ... and app.can_read_company(c.company_id)))
```

Y no funcionaba desde una fundadora. Las políticas **no** son `security definer`: la subconsulta a `candidaturas` pasa por el RLS de `candidaturas`, que solo deja a IWL. Desde una fundadora, ese `exists` mira una tabla vacía y da falso siempre.

La salida es la que ya usaba el resto del proyecto sin que yo hubiera entendido del todo por qué: una función `security definer` que responde la pregunta concreta —`app.puede_ver_expediente`— y nada más. Es el mismo patrón de `app.can_read_company`.

Lo cogió una prueba que entra como fundadora de la compañía resultante. Una que solo probara con IWL habría pasado.

### Y la otra mitad: lo que no firmó sigue cerrado

Abrir el expediente al equipo de la compañía no puede abrir de paso el de las candidaturas que se quedaron por el camino. Hay una prueba que lo comprueba: una fundadora no ve los documentos de una candidatura sin firmar.

### Una limpieza que borraba la semilla

El `afterAll` de la prueba nueva hacía `delete` sobre Cauce Salud, que es una fila de la semilla. La pasada siguiente no la encontraba y fallaba **otra** prueba, de otro bloque, por un motivo sin relación aparente.

Restaurar y borrar no son lo mismo: lo que la prueba creó se borra, lo que encontró se deja como estaba.

## 2026-10-01 · Las pruebas de interfaz corren contra una compilación, no contra `next dev`

Tercera vez que la suite se degradaba: pasaba de dos minutos y medio a nueve, con dos o cinco fallos por pasada, siempre en pruebas distintas y siempre esperas de treinta segundos. La causa estaba identificada —un `next dev` de varias horas se ensucia— y el remedio era reiniciarlo a mano, que no es un remedio.

Las pruebas reutilizaban el servidor de desarrollo (`reuseExistingServer: true`), que es justamente el que se degrada. Ahora levantan **una compilación de producción en el puerto 3100**, y nunca tocan el 3000 donde vive `npm run dev`.

Lo que se gana:

- **De 3,5–8 minutos a 1,3.** Y estable: dos pasadas seguidas sin un fallo.
- **Se va el calentamiento entero.** Existía porque `next dev` compila cada ruta la primera vez que se pide; había que mantener una lista de veintitantas rutas y acordarse de ampliarla con cada pantalla nueva. Contra una compilación no hay nada que compilar. Quitar la causa salió más barato que sostener el remedio.
- **Se prueba lo que se publica.** Que es lo que encontró el fallo de abajo.

Cuesta una compilación al empezar, unos cuarenta segundos. Barato.

### Y lo que apareció en cuanto se hizo

`/presentarse` salía como `○` en la compilación: **prerenderizada**. No usa cookies ni nada dinámico, así que Next la daba por estática y la congelaba con el estado que tuviera la convocatoria el día del despliegue.

O sea: la plataforma ya publicada estaba sirviendo «no hay ninguna convocatoria abierta» de forma permanente. Abrirla desde el embudo no habría cambiado la página pública. Rodrigo lo habría descubierto repartiendo un enlace que no funcionaba.

Arreglado con `export const dynamic = "force-dynamic"`. Es una página que se pide poco y tiene que decir la verdad: renderizarla en cada petición no cuesta nada comparado con eso.

**Contra `next dev` esto no se ve nunca**, porque ahí todo es dinámico. Es exactamente la clase de fallo que solo aparece cuando se prueba lo que de verdad se publica, y la razón por la que el cambio mereció la pena el mismo día.

## 2026-10-02 · Faltaba el paso en que la candidata se presenta

Rodrigo abrió el enlace de una candidata y le daba las gracias por un material que no había mandado. Tenía razón: faltaba el paso.

Había **dos caminos** y solo uno estaba construido.

El del formulario público funcionaba: ella rellena, se crea la candidatura con lo que escribió. Pero **al terminar no recibía su enlace**: la pantalla le decía «te escribimos al correo» y no hay envío de correo montado, así que su candidatura desaparecía de su vista al cerrar la pestaña. Ahora se le enseña la dirección para que la guarde, con su botón de copiar.

El de la invitación no estaba. IWL conoce a alguien en un evento, la da de alta a mano con el nombre y un correo, y le manda el enlace. Ella llegaba a una pantalla que le agradecía algo que no había hecho y **no tenía dónde contar quién es**: la ficha la había escrito IWL con dos campos. Ahora el enlace lleva el mismo juego de campos que el formulario público, y la cabecera cambia: en vez de «Recibida, gracias» dice «Cuéntanos quiénes sois».

### Lo que distingue un camino del otro no son los campos

La primera versión miraba si faltaban datos. No sirve: una candidatura dada de alta a mano puede tener sector y descripción —escritos por IWL— y aun así ella no haber mandado nada.

Lo que lo distingue es **quién la creó**. `created_by` va relleno cuando la da de alta alguien de IWL y vacío cuando entra por el formulario público, donde lo escribió ella. Esa es la señal.

### Un `update` parcial no borra lo que ya estaba

`app.completar_candidatura` actualiza solo los campos que llegan con algo. Si IWL apuntó el sector al darla de alta y ella deja ese campo vacío, el sector se queda. Vaciar un campo a propósito es una conversación, no un descuido de formulario.

## 2026-10-02 · Una prueba que pasaba porque la fila ya estaba como ella quería

La prueba de abrir la convocatoria llevaba días pasando y empezó a fallar en cuanto otro fichero dejó la fila cerrada antes de que le tocara.

La secuencia era: pulsar Guardar, esperar al mensaje, leer la fila. El mensaje aparece en cuanto la acción devuelve, pero la fila tarda un instante más en verse desde otra conexión. O sea que la lectura era una carrera —y la ganaba solo porque la convocatoria ya estaba abierta de la pasada anterior.

Dos lecciones, y la segunda es la que cuesta:

- **Una aserción sobre un sistema externo después de una acción de interfaz se espera, no se supone.** `expect.poll` en vez de una lectura directa.
- **Una prueba que depende del estado que dejó la anterior pasa por el motivo equivocado.** Esta llevaba días en verde sin comprobar nada: la fila ya valía lo que ella esperaba.

Encontrarlo costó un rato largo, y lo que más lo alargó fue dar por hecho que el mensaje y la fila van a la vez. Separar «la acción terminó bien» de «el dato quedó escrito» es lo que hizo que el fallo señalara a dónde mirar.

### Y de paso, un fallo silencioso de verdad

`configurarConvocatoria` hacía el `update` y devolvía «Convocatoria abierta» sin mirar si había cambiado algo. Un `update` que una política no deja pasar afecta a cero filas y **no devuelve error**. Ahora pide `select` y comprueba que volvió una fila: si no, lo dice. Es la peor forma de fallar, la que parece que ha funcionado, y es la segunda vez que aparece en este proyecto.

## 2026-10-02 · La dirección que se reparte tiene que verse

Rodrigo abrió la convocatoria y no encontró por dónde se entra al formulario. Normal: **no había ningún enlace a `/presentarse` en toda la plataforma**. La ruta existía en el código y en el comentario de un panel, y para repartirla había que acordarse y escribirla a mano.

Es un error de bulto por mi parte, y de una clase concreta: construir una pantalla pública y no preguntarse cómo llega nadie hasta ella. Una página sin cuenta no sale en ningún menú —por definición, quien la usa no ha entrado— así que la única forma de que exista para el equipo es ponerla donde el equipo la va a buscar.

Ahora, al abrir la convocatoria, el embudo enseña la dirección entera con su botón de copiar y un «abrir». Está al lado de donde se abre y se cierra, que es donde se piensa en ella.

La composición de la dirección vive en `lib/direccion.ts`, porque hacía falta en dos sitios —ese enlace y el privado de cada candidata— y ya estaba duplicada. En Vercel sale de `VERCEL_PROJECT_PRODUCTION_URL`, que apunta siempre al dominio de producción aunque se esté mirando un despliegue de vista previa: el enlace que se reparte no puede ser el de una rama.

Hay una prueba que falla si deja de verse.

## 2026-10-02 · Un formulario que se vacía al fallar

Rodrigo rellenó el formulario público entero —una startup llamada dronesec—, pulsó enviar, y se encontró con «revisa los campos marcados», **ninguno marcado**, y el formulario en blanco. Todo lo escrito, perdido.

Tres fallos encadenados, y los tres daban la misma sensación de que la plataforma se había tragado el trabajo:

### Un porcentaje se escribe como lo escribe una persona

El campo pide un porcentaje y él puso `50 %`. También habría puesto `33,3`. `Number()` devuelve `NaN` con las dos cosas, así que la validación lo rechazaba sin más.

Ahora hay `numeroEscritoAMano()`: quita el signo de porcentaje y los espacios, cambia la coma por el punto, y entonces convierte. Si después de eso sigue sin ser un número, es que de verdad no lo es. Pedirle a alguien que escriba un número «bien» cuando el ordenador puede entenderlo es trasladarle un problema nuestro.

### Si algo falla, se dice cuál

El mensaje decía «revisa los campos marcados» y no había ninguno marcado: los `<Campo>` del formulario público no estaban conectados a sus errores. Dos arreglos: los once campos llevan ya el suyo, y el mensaje de cabecera **nombra los campos**, con las palabras de la pantalla y no con el nombre de la columna. «Revisa este campo: liderazgo femenino» sirve aunque el marcado se pierda de vista al hacer scroll.

Solo los nombra si sabe decirlos **todos** en castellano, y si no vuelve al genérico. Las columnas van en inglés —es la convención de Postgres— y un diccionario de ciento y pico entradas no se mantiene; enseñar `evidence_url` sería peor que no decir nada, porque además suena a avería. Están los del formulario público, que es el que rellena gente de fuera.

### Y lo escrito se queda donde estaba

Esto no era de esta pantalla: **React 19 reinicia un formulario no controlado después de cada acción**. Es lo que se quiere cuando la acción va bien —el formulario queda limpio para lo siguiente— y es lo peor que puede pasar cuando va mal.

`<Formulario>` guarda ahora lo enviado y lo devuelve a su sitio cuando el resultado no es `ok`. Los ficheros no: el navegador no deja escribir el valor de un `input[type=file]`, así que ese sí hay que volver a elegirlo.

Va en el componente común a propósito. Era un agujero de **todos** los formularios de la plataforma, no del público, y arreglarlo en uno solo habría dejado los otros quince esperando a que alguien se encontrara con lo mismo.

## 2026-10-02 · Restablecer una contraseña: estaba, no se encontraba, y no funcionaba

Rodrigo dijo que no había forma de resetear contraseñas desde el panel. La
había —`/admin/personas`, en la fila de cada persona— y eso ya es un fallo:
una función que no se encuentra no existe. Pero al mirarla de cerca había dos
cosas peores.

### Escrita igual que las otras cuatro

«Poner contraseña» era uno de cinco enlaces grises de 12 px —Editar, Corregir
el correo, Poner contraseña, Archivar, Borrar— y en la primera fila caía justo
detrás de una frase explicativa igual de gris. El ojo pasaba por encima.

Ahora lleva icono de llave en magenta y el texto en el color del titular. Es
la única de la fila que destaca, **a propósito**: a las demás se llega estando
ya aquí, y a esta se viene buscándola, normalmente con alguien al teléfono que
no puede entrar.

Y cambia el verbo según el caso: «Poner contraseña» si no ha entrado nunca,
«Restablecer contraseña» si ya entró. Es la palabra que uno busca, y el dato
ya estaba —`correo_editable` es exactamente `last_sign_in_at is null`.

### El panel se cerraba y se llevaba la contraseña

Cuarta vez que aparece el mismo fallo, y la más cara. El `<Formulario>` vivía
dentro de `if (abierto)` y el `onOk` hacía `setAbierto(false)`: al guardar se
desmontaba y se llevaba por delante el acuse **y la contraseña recién
generada**. Pulsabas Generar, pulsabas Guardar, y el panel se cerraba sin
decir nada. Parecía que no había funcionado; había funcionado del todo, que es
peor: la cuenta quedaba con una contraseña que no sabía nadie.

Ahora el panel se queda puesto hasta que se pulsa Hecho, con la contraseña a
la vista, en monoespaciado y con botón de copiar.

### Y la propia no se cambia desde ahí

Al probarlo salió una tercera, que no se buscaba. Restablecerse **la propia**
contraseña desde el panel te echa: va por la clave de servicio, y cambiar así
una contraseña invalida las sesiones de esa persona. El servidor te saca en el
mismo instante en que se guarda, así que la contraseña nueva queda puesta y no
se enseña nunca. Te quedas fuera de tu propia cuenta —y si eres la única
dirección, no hay quien te la vuelva a poner.

En esa fila ya no sale el botón: sale «Tu contraseña se cambia en Mi cuenta»,
que va por el cliente de sesión y la renueva sin tirarte.

### Lo que sigue sin haber

No hay «he olvidado mi contraseña». Hace falta un proveedor de correo, que se
dejó para más adelante a propósito. Mientras tanto, quien se queda fuera se lo
pide a la dirección y esto es lo que la dirección usa.

## 2026-10-02 · Nueve correcciones de Rodrigo, probando la plataforma

### Lo pulsable, por tercera vez

«Siguen sin parecer botones, solo te das cuenta si pones el mouse arriba.»
Dicho para la ficha de empresa y para administración, que resultaron ser la
misma clase CSS.

Dos convenciones no bastaban. `.pestana` inactiva era texto gris suelto y
`.accion` era un subrayado discontinuo: las dos solo se delataban al pasar
el ratón, y **en una pantalla táctil no hay ratón que pasar**. Ahora las dos
llevan cápsula con borde y superficie, visibles en reposo.

La lección, que ya iba por la tercera vuelta: un subrayado distingue un
enlace de un párrafo, pero no distingue un control de un enlace. Cuando hay
cinco acciones seguidas en una fila, lo que hace falta es que se vean cinco
controles.

Y los iconos de sección llevan tono propio —cielo, lila, menta, durazno—
que se pasa al acento cuando la pestaña está abierta. Decorativo y nada
más: el rótulo va siempre al lado.

### El amarillo de la web, de vuelta, con una condición

Se dejó fuera en su día para no meter un segundo color cromático en los
gráficos. Vuelve como `--color-filete-marca`, un pelo de 1 px bajo el
título de cada bloque, y **no entra en ningún gráfico**. No lleva
información: es el acabado de un borde, así que la regla de los gráficos
—una sola serie cromática, el resto por relleno, trazo y etiqueta— queda
intacta.

### «Graduación» no era la palabra

La fase 3 se llamaba «Cierre y graduación». Esto no es una escuela y lo que
termina es un proceso de aceleración. Pasa a «Fin del programa», en una
migración y no solo en la semilla: la semilla inserta con `on conflict do
nothing` y en la nube no habría cambiado nada.

### El due diligence técnico era un callejón sin salida

Rodrigo preguntó cómo se carga la información de esa sección. La respuesta
era: no se puede. La pantalla decía «todavía no hay una evaluación técnica
publicada» y no había forma de abrir una; las tres que existían venían de la
semilla, así que **cualquier compañía nueva se quedaba con el módulo central
muerto para siempre**.

Faltaban dos cosas y sobraba una. Faltaban abrir y publicar. Y sobraba un
filtro: la vista leía solo `status = 'publicada'`, así que escondía el
borrador a su propio autor. Ahora no filtra y manda RLS, que ya decía
exactamente lo que había que decir —quien evalúa ve el borrador, la
compañía no—.

Al abrirla se repitió por **quinta vez** el formulario que vive dentro de
una condición que su propio éxito vuelve falsa. Aquí la salida buena es la
documentada: el acuse es la pantalla cambiada. Donde había un hueco aparece
el scorecard con su aviso de borrador, y eso es lo que comprueba la prueba.

### Subir un documento desde su propia línea

El data room tenía un único formulario al final de la página donde había que
volver a elegir el área y el punto que ya estabas mirando. En una checklist
de treinta líneas, eso es bajar y buscar treinta veces.

Y la transición cambia: subir deja el punto **en revisión**, no en
«entregado». Entregar y que alguien lo mire son dos cosas, y la segunda es
la que le interesa saber a quien acaba de subir el fichero. Desde ahí solo
lo mueve IWL, y lo impone un disparador, no la pantalla.

El disparador lleva `auth.uid() is not null`: sin sesión no hay a quién
restringir, y la clave de servicio ya se salta el RLS entero por diseño.
Bloquearla no protegía nada y sí impedía que una prueba dejase las cosas
como las encontró.

Sobre apuntar todos a un Drive con una carpeta por candidato: no hace
falta. El data room ya es privado, con enlace firmado por consulta, versiones
y registro de accesos. Un Drive compartido da menos y hay que mantenerlo a
mano.

### La comparativa eran dos hojas de cálculo

«Poco clara», y con razón: dos tablas anchas de las que había que sacar las
conclusiones a ojo. Ahora son tres gráficos, cada uno con una pregunta por
título:

- **¿Quién va por delante?** — no niveles brutos, sino **cuánto lleva cada
  una de lo que exige su etapa**, en porcentaje. Es la única forma honesta
  de ponerlas en la misma barra: un 2 en pre-semilla y un 2 en serie A no
  significan lo mismo. 100 es llegar.
- **¿Dónde flojea la cohorte?** — brecha media por dimensión, lo peor
  arriba, con cuántas compañías están por debajo. Si fallan varias en lo
  mismo es trabajo de programa; si falla una, de su mentoría.
- **¿A quién se le acaba el dinero?** — el gráfico de runway que ya existía.

La tabla no se borra: baja al final como «Las cifras, una a una». Los
gráficos contestan preguntas; la tabla sirve para cuando hace falta el dato
exacto. Arriba estorbaba porque era lo primero que se veía y no contestaba
nada.

### Administración de personas: una lista para buscar, una ficha para leer

La lista llevaba dentro todo lo que se sabe de cada persona —cargo, áreas,
biografía, cada asignación con sus horas, sus tareas y sus fechas— y con
diecinueve personas era un muro por el que no se podía buscar a nadie.

La lista se queda con nombre, posición, correo y dónde está asignada. Todo
lo demás vive en `/admin/personas/<id>`. En una lista se busca; lo que esa
persona es se lee cuando ya la has encontrado.

### Adjuntar, no extraer

Rodrigo pidió cargar un business plan ya hecho y que el sistema extrajera la
información a sus secciones, y lo mismo con un CV o un LinkedIn. Se le
ofrecieron tres caminos y eligió el de adjuntar sin IA.

Es la decisión correcta por ahora: extraer necesita una IA leyendo
documentos, con su dependencia, su clave y su coste por uso, y lo que
resuelve de verdad —no volver a buscar el documento en un correo de hace
meses— se consigue adjuntándolo.

Dos sitios distintos porque son dos cosas distintas. El business plan es de
una compañía y vive en `documents`, que ya tiene versiones, caducidad y
registro de accesos; solo le faltaba una columna `kind` para poder decir
«este documento es EL business plan», con índice único porque es singular.
El CV es de una persona, y `documents` cuelga de una compañía: va a su
propio bucket con la misma forma que el logo. Lo ve IWL y su dueña, nadie
más: un CV es un documento personal, no un dato del programa.

## 2026-10-03 · Segunda ronda de pruebas de Rodrigo

Sesenta y ocho filas del checklist rellenadas, cuatro fallos y dos a medias.
Lo que salió, y lo que se hizo con cada cosa.

### El Anexo era otro callejón sin salida

«En todos me aparece que el Anexo no está firmado pero tampoco veo cómo
firmarlo.» Y con eso se le cayeron tres módulos de golpe: Programa,
Aportación y el registro de horas.

Exactamente el mismo agujero que el due diligence técnico de la ronda
anterior: los tres Anexos de la semilla existían, no había forma de crear
uno, y cualquier compañía nueva se quedaba sin la mitad de la plataforma.
Ahora se abre en borrador, se rellena y se firma.

**Dos veces el mismo patrón en dos semanas no es casualidad.** Lo que falla
es cómo se construyó: primero la semilla con datos completos, después las
pantallas que los leen. Una pantalla que solo se prueba con datos de semilla
nunca enseña su estado inicial, y el estado inicial es justo el que ve una
compañía nueva. Queda apuntado en `CLAUDE.md`: **una pantalla se prueba con
una compañía recién creada, no con las de la semilla**.

### Y por sexta vez, el formulario que se lleva su propio acuse

Abrir el Anexo y firmarlo volvieron a caer en lo mismo: el formulario vive
dentro de una condición que su propio éxito vuelve falsa. Van seis, y dos
las he escrito yo después de documentar la regla.

La regla se endurece: cuando el éxito desmonta el formulario, **la acción
devuelve `ok()` sin mensaje**, con un comentario diciendo por qué. Un
mensaje que no se puede leer es un error que se detecta leyendo la acción,
no esperando a que alguien lo note probando.

### Una candidatura firmada se podía editar

«Una firmada no se edita → Si deja cambiarlo.» `guardarAcuerdo` no miraba el
estado, así que se podía cambiar el equity de algo ya firmado. Ahora lo
impide un disparador, no la acción: es la regla «lo congelado no se edita» y
quien la impone es la base. Mismo patrón que `annexes`.

### A quien ya ha pasado por una reunión no se le pide que se presente

«Aparece todo el formulario de cuéntanos quiénes sois», estando en comité.

`le_toca_a_ella` miraba solo si faltaban datos, en cualquier paso. Pero una
candidatura en comité ya se ha hablado: pedirle que cuente quién es le dice
que no la hemos mirado. Ahora solo se le pide mientras está en «presentada»
o «en revisión», y después el formulario sigue existiendo —un dato puede
cambiar— pero plegado bajo «Corregir nuestros datos».

### Los siguientes pasos no llevaban a ninguna parte

Eran frases sueltas. Se leían, y había que buscar a mano la sección donde
actuar. Ahora cada paso sabe a qué sección pertenece —`PasoPendiente`, con
`texto` y `seccion`— y la fila entera es una entrada con su flecha.

El tipo cambió en `lib/scoring`, que es código puro y probado, así que lo
pin una prueba: **todo paso tiene que decir en qué sección se hace**. Si
alguien añade uno y se olvida, falla.

### Dos acciones que existían sin botón

`borrarEtapa` y `moverHito` estaban escritas, probadas por tipos y
**inalcanzables desde la pantalla**. Una etapa mal creada se quedaba para
siempre y un hito en el carril equivocado también.

Es una familia de fallo que conviene nombrar: la acción existe, el tipado
pasa, las pruebas de la acción pasan, y nadie puede llamarla. Solo se
encuentra usando la aplicación.

### Lo pequeño

- **«Escríbenos» sin decir dónde**, en dos sitios. Un «escríbenos» sin
  dirección no es una invitación, es un callejón. Sale de
  `NEXT_PUBLIC_CORREO_CONTACTO`, con un valor por defecto **que hay que
  confirmar**: si ese buzón no existe, los correos se pierden.
- **Asterisco en los campos obligatorios** del formulario público. Quien lo
  rellena quiere saber cuánto le queda sin descubrirlo al enviar.
- **La caja «lo que nos has mandado» en una candidatura cerrada.** Decía
  «todavía no nos has mandado ningún documento»: cierto, y ya da igual. Una
  caja vacía con un reproche es lo último que tiene que leer.
- **Las peticiones de documentos al retroceder de paso.** No se borran —lo
  entregado no se tira por un paso atrás— pero dejan de enseñarse mientras
  el proceso no esté en ese tramo.
- **El desplegable que volvía atrás tras guardar.** «Si recargas la página
  sí quedó guardado»: un campo no controlado conserva el valor con el que se
  montó. La `key` con el valor fuerza el remontaje. Ya estaba resuelto en el
  checklist de diligencia y faltaba aquí.
- **«Estado verificado» no se encontraba** porque nadie lo busca con ese
  nombre. Pasa a «Etapa, tras el due diligence».

## 2026-10-03 · Borrar compañías, y la pregunta que no se podía esquivar

### «No está la opción de eliminar compañías»

Sí estaba, y solo en las vacías. Eso lo decidió Rodrigo en su día —archivar
conserva, borrar es para lo creado por error— y la regla sigue siendo buena:
un extracto de aportación justifica una participación y esa prueba tiene que
sobrevivir a que el proyecto salga del programa.

Lo que no era bueno es el callejón. Probando se crean compañías que en
cuanto tienen una hoja de ruta o un Anexo ya no se quitan, y la pantalla se
limitaba a decir «no se puede borrar: tiene trabajo registrado». Un «no» sin
salida.

Ahora lo primero que se ofrece sigue siendo archivar, con su explicación. Y
debajo, plegada, está la salida: **borrar con su histórico**, que enseña la
cuenta exacta de lo que destruye —«3 horas imputadas, 1 Anexo y 12 valores
de KPI»— y pide escribir el identificador. Solo la dirección, nunca el
equipo, y queda en el registro de actividad qué se borró y cuánto llevaba
dentro.

La comprobación sigue viviendo en la base: `borrar_compania` se niega si hay
algo, y `borrar_compania_con_todo` es una función aparte que hay que pedir
expresamente. Una comprobación que vive en la interfaz se salta con una
llamada directa, y esto no tiene deshacer.

### Lo que cambia la respuesta de una pantalla tiene que invalidarla

Al montarlo salió un fallo de los silenciosos: abrías un Anexo y
administración seguía ofreciendo «Borrar» a secas, porque `refrescar()` de
cada módulo invalidaba la cartera y el proyecto pero no `/admin`. La base
habría rechazado ese borrado, así que no se perdía nada, pero se ofrecía una
acción que iba a fallar.

Cualquier cosa que se registre sobre una compañía —un Anexo, un hito, un
documento, horas, un KPI, una línea base— cambia si esa compañía se puede
borrar, y eso lo enseña administración. Ahora todos los `refrescar`
invalidan también `/admin`.

De paso, una lección sobre diagnosticar: lo primero que hice fue marcar la
ruta como `force-dynamic`, convencido de que era caché de Next. No lo era, y
además la prueba que lo «confirmaba» tenía dentro una carrera —leía la base
antes de que la acción hubiera terminado— que enmascaraba el resultado. Dos
hipótesis equivocadas seguidas por no separar los dos fallos. El
`force-dynamic` está revertido.

### «Prefiero no decirlo» fuera

En el formulario público, la primera opción de «¿en qué punto estáis?» era
«Prefiero no decirlo». Decisión de Rodrigo: quitarla, porque es la pregunta
que sitúa a una startup.

No se puede quitar sin más: el navegador elegiría «Idea» por defecto y
apuntaríamos eso de quien ni siquiera miró el desplegable, que es peor que
no saberlo. Queda una opción vacía, deshabilitada, que dice «Elige una», con
`required` y con el campo marcado con asterisco.

Y comprobado **también en el servidor**: el `required` del navegador se
salta llamando a la API directamente, y el esquema tenía `.catch(null)`, que
dejaba pasar un envío vacío sin decir nada.

## 2026-10-06 · Editar los datos de una startup, y la regla que se mudó al código

### «Necesito que los datos de las startups los pueda editar»

Se podía, con dos agujeros.

**En la cartera**: el formulario existía, pero solo en Administración →
Compañías, y había que saber que estaba allí. Desde la ficha de la
compañía —que es donde uno está mirando cuando se da cuenta de que el
nombre está mal— no había nada que pulsar. Ahora hay un «Editar la ficha»
al lado del nombre, y lleva al formulario **ya abierto** por
`?editar=<slug>`, sin tener que buscar la fila otra vez.

Y le faltaban tres campos que llevaban desde el principio en la tabla sin
poder tocarse: la web, la fecha de constitución y el liderazgo femenino.
Los tres se escriben mal o no se saben el día del alta, y el último es el
que sostiene el criterio 2X.

**En el embudo**: no se podía en absoluto. `editarCandidatura` era otra
acción sin botón —la tercera de la familia, después de `borrarEtapa` y
`moverHito`—. Una startup con el nombre mal escrito o el correo equivocado
se quedaba así hasta firmar.

El slug no se edita, y es deliberado: es la dirección de la compañía, y
cambiarlo rompe cualquier enlace que alguien haya guardado.

### La séptima vez fue la última: la regla se mudó al código

Editar una ficha volvió a caer en lo de siempre: `onOk` cerraba el panel,
cerrar el panel desmontaba el formulario, y el formulario se llevaba el
«Ficha actualizada.» que la acción acababa de devolver. Séptima vez. Dos de
ellas las escribí yo **después** de documentar la regla.

Documentar no funcionaba, así que ahora lo impone `<Formulario>`: **`onOk`
solo se ejecuta si la acción no devuelve mensaje.** Si hay algo que decir,
el panel se queda puesto para decirlo y lo cierra quien lo lee; si no hay
nada, no hay nada que perder.

Diez formularios se cerraban solos. De la suite entera se movieron cuatro
pruebas, y las cuatro hacia mejor: tres daban por hecho que el panel se
cierra y ahora comprueban que el acuse se lee.

La única que era una regresión de verdad fue el formulario público, que
quiere cambiar de pantalla al enviarse. Ahí la solución correcta no era una
excepción en el componente sino quitar el mensaje de la acción: el acuse de
presentarse es la pantalla de gracias con su enlace, no una línea de texto
que nadie ve. Es exactamente lo que la regla dice que hay que hacer.

## 2026-10-27 · Simplificar, y por dónde va cada proyecto

Rodrigo, navegando: «poco intuitiva, no es simple moverse, no se resalta lo
más importante de lo menos, en el embudo hay demasiada información». Y dos
peticiones concretas: ver **por qué punto va cada proyecto**, y poder
**asignar tareas**.

### «Por dónde va» no estaba en ninguna parte

La fase del programa salía en letra pequeña en la cabecera —«Incubación»— y
no decía ni cuántas fases hay, ni cuál viene después, ni cuánto queda. Para
saber si un proyecto iba bien había que leerse cinco bloques y sumarlos de
cabeza.

Ahora es lo primero de la ficha: las cuatro fases como un recorrido, con la
actual marcada y las pasadas con su verificado, una frase que dice por dónde
va y qué toca después, y dos barras con lo recorrido a la izquierda y lo que
falta a la derecha —hitos del Anexo y tiempo del programa—.

No inventa métricas: sale de las fases, de los hitos y de las fechas del
Anexo, que ya estaban. Lo que faltaba era enseñarlo junto.

Pasarse de plazo no recorta la barra: la tiñe. Un programa que se alarga es
justo lo que hay que ver.

### Las tareas eran un módulo entero que solo existía en la base

`tasks` llevaba desde septiembre con su tabla, sus políticas, su disparador
de quién puede asignar a quién y hasta la columna que engancha las horas a
la tarea que las generó. **Sin una sola línea de pantalla.**

Es la cuarta de la familia «existe y no tiene botón» —después de
`borrarEtapa`, `moverHito` y `editarCandidatura`— y de lejos la más cara: no
era una acción suelta, era un módulo.

Al enseñarlo salió algo que lo dice todo: la semilla **ya tenía tareas
dentro**, tres de ellas vencidas desde septiembre, y nadie las había visto
nunca.

El bloque va pegado a «Siguientes pasos», y es deliberado: los siguientes
pasos dicen lo que falta, las tareas dicen quién lo está haciendo. En
pantallas distintas obligaba a cruzar las dos listas de cabeza.

La regla de quién asigna a quién no se repite en la acción. La impone
`app.guard_asignacion_tarea` y duplicarla sería tener la misma regla en dos
sitios que pueden discrepar.

### El embudo decía lo mismo dos veces

Cuatro tarjetas con cifras arriba y, justo debajo, una rejilla de ocho
celdas con pastilla, cifra y dos líneas de descripción cada una. Media
pantalla para repetir lo de arriba, y sin leerse como un recorrido: se leía
como una tabla.

Ahora el recorrido es un embudo de verdad: una barra por paso, con el ancho
proporcional a su cuenta. El estrechamiento se ve solo —que es toda la
gracia— y dónde se acumula el trabajo salta sin contar nada. El ancho no es
la única señal: cada barra lleva su cifra y su nombre.

Y las candidaturas pasan de cuatro líneas a una. Lo que se viene a hacer
ahí es encontrar una y entrar, no leerse la descripción de las ocho.

## 2026-10-29 · Paso 2 del rediseño: el esqueleto

Sobre `docs/IWL_Doc_NavegacionUX_ES_v1_20261029.md`. El mapa del paso 1 está
en `docs/IWL_Mapa_Actual_ES_v1_20261029.md`.

### Permisos por capacidad, en un solo sitio

`esIwl()` no daba para esto. Cubría dos roles de siete, y el revisor de
Niage entraba en la cartera por una excepción escrita a mano en dos
pantallas —`!esIwl(role) && role !== "revisor_niage"`—. Cada rol nuevo era
buscar todas esas condiciones, y dejarse una no fallaba: solo dejaba a
alguien fuera, o dentro, sin que nadie lo notara.

Ahora se pregunta por capacidad —`verCartera`, `verEmbudo`,
`configurarPrograma`, `tieneProyectoPropio`— y la tabla de qué puede cada
rol vive en `lib/permisos.ts`. Añadir un rol es una fila.

Las capacidades **por compañía** siguen donde estaban, en
`lib/datos/permisos.ts`: dependen de la asignación, no del rol.

### Mentor y revisor dejan de caer en `/proyecto`

`/proyecto` deduce la compañía de la **primera** fila de `company_members`.
Un mentor que lleva tres proyectos veía uno, al azar, y no tenía forma de
llegar a los otros dos. Pasan a la cartera, que RLS ya filtra a lo suyo sin
que la pantalla tenga que hacer nada.

### El cerrojo de arriba, explícito

Las rutas de compañía no miraban el rol: se apoyaban en que RLS no
devolviera filas y en que la consulta de abajo redirigiera al no encontrar
nada. Funciona, y RLS sigue siendo quien autoriza. Pero una comprobación
que solo existe como efecto secundario de una consulta no se puede leer ni
probar, y basta con añadir una lectura que no pase por RLS para abrirla sin
que falle nada.

Ahora los dos layouts lo dicen en voz alta. Y **404, no 403**: decir «no
tienes permiso» confirma que esa compañía existe, y quién está en la
cohorte no es público. Una prueba lo sujeta entrando como quien menos
puede.

### Un solo esqueleto y una sola lista

La fundadora tenía solo la franja de arriba y IWL la barra lateral: lo que
aprendía una persona no le servía para la otra vista. Ahora las dos tienen
barra lateral, y la compacta de móvil es la misma lista, no otra.

Eran **tres** listas duplicadas, no dos: las entradas en `barra-lateral` y
`barra-superior`, y el repertorio de iconos otra vez en `nav-lateral`
—cuatro iconos— frente al de `nav-secciones` —dieciséis—. Al meter «Mi
compañía» en el menú el icono no existía en la copia pequeña. Las tres son
ahora una.

### La cabecera, de nueve datos a cinco

Llevaba nombre, sector, dos enlaces de administración, descripción, fase,
etapa, perfil, semáforo y tres cifras con dos líneas de nota cada una,
repetido en las ocho pantallas de la compañía. Queda **nombre · fase ·
semáforo · score técnico · preparación**, más un único menú de acciones.

Lo quitado no se ha perdido, y esto importa: la primera versión de este
cambio **sí lo perdió**. Al correr la suite, tres pruebas cayeron señalando
que el motivo del semáforo, el «invertible» y la lectura de los scores
habían desaparecido de la pantalla. No estaban en el documento como cosas a
recolocar y yo tampoco las recoloqué. Ahora bajan al Resumen, que es donde
se leen una vez en vez de ocho.

El delta pierde su coletilla —«↑ 47,1» en vez de «↑ 47,1 desde el
inicio»—, y el semáforo su motivo. Las dos cosas enteras están en el
Resumen. Y la cifra compacta lleva `aria-label`: «Técnico 94,2 flecha
arriba 47,1» no se entiende leído en voz alta.

### Lo que se añade sin usar

`<PanelLateral>` y `<MenuAcciones>`. El menú ya se usa; el panel no lo usa
nadie todavía —las pantallas que lo van a usar se rehacen en el paso 5— y
está anotado en el propio componente para que nadie piense que se olvidó.

## 2026-10-29 · Corregir un mes de KPI, y dos cosas que salieron al hacerlo

### Un mes enviado no se podía corregir

La pantalla de carga calcula sola el mes: «el siguiente al último con
datos». Así que un MRR mal tecleado quedaba mal para siempre, y arrastraba
el runway, el crecimiento y la comparativa de toda la cohorte.
`guardarValorKpi` existía desde el principio y no tenía por dónde llamarse.

Corregir un número ya entregado no es lo mismo que cargarlo: alguien pudo
decidir con el valor viejo. Así que no basta con dejar escribir encima.

**El límite.** Mientras IWL no haya revisado el mes, lo corrige la
compañía. Revisado, hace falta que IWL lo reabra —y reabrir queda en el
registro de actividad, porque deshacer una validación tiene que poder
explicarse—.

**El rastro.** Tabla propia, `kpi_value_history`, y no `activity_log`: esto
se enseña en la pantalla del mes junto al valor, y un registro general no
se consulta por compañía y periodo sin volverse caro. Lo escribe un
disparador y no la acción: si dependiera de que la acción se acuerde,
bastaría una corrección por otro camino para que el rastro mintiera por
omisión. Un rastro con huecos es peor que no tenerlo, porque invita a
confiar en él.

Las derivadas y la comparativa no hacen nada especial: leen `kpi_values`,
así que recalculan solas. Las instantáneas no, y eso es a propósito: están
congeladas para poder comparar.

### Una prueba con fecha de caducidad

Al reiniciar la base cayó «un hito del plan sin cumplir bloquea el estado
invertible». No por el cambio: la semilla marca como cumplidos los hitos de
las etapas ya terminadas, y las fechas de las etapas van contra
`current_date`. Según pasan las semanas, más etapas quedan atrás y más
hitos salen cumplidos. El día que se cerraron los cuatro que condicionan el
estado invertible, la prueba pasó a comprobar lo contrario de lo que dice.

Llevaba semanas en verde porque nadie reiniciaba la base. Es la segunda vez
que aparece este patrón —la primera fue la convocatoria, en octubre— y la
lección es la misma: **una prueba que depende de cómo está la semilla hoy
no comprueba lo que dice.** Ahora se crea su propia condición y la
restaura en un `finally`.

### Los guardianes y la clave de servicio

Cuarta vez que una prueba no podía dejar la semilla como la encontró: usa
la clave de servicio —que es como se restaura, por fuera del camino que se
prueba— y un disparador la rechazaba diciendo «eso es de IWL». Sin sesión
no hay un «quién» a quien restringir, y la clave de servicio ya se salta el
RLS entero por diseño: bloquearla no protege nada y sí impide lo legítimo.

Se arregla de una vez, con una distinción que conviene no mezclar:

- **Guardián de autorización** —«esto es de IWL», «esto es de quien
  coordina»— se exime sin sesión. Son seis.
- **Guardián de integridad** —«un Anexo firmado no se edita», «una línea
  base no se edita», «no hay tarifa vigente»— **no** se exime: esas reglas
  valen las escriba quien las escriba. Son tres, y la semilla ya desactiva
  el disparador a mano cuando necesita saltárselas, que es como debe verse.

Y cuando la semilla quiere que un guardián de autorización sí se aplique,
se declara una sesión con `set_config('request.jwt.claims', …)`, que es lo
que ya hace `seed/03_actividad.sql`.

### Un solo lenguaje de estados

La plataforma tenía tres vocabularios de color a la vez. El due diligence
sacaba una etiqueta gris con la palabra dentro; el hito, una palabra sin
color; la compañía, un semáforo de tres luces —verde, ámbar, rojo— con su
propia escala; y por encima de todo eso, cuatro tonos decorativos en los
iconos de sección que no significaban nada. En una pantalla con las dos
cosas, el color que no significa nada es exactamente el que más se mira.

Ahora son cinco estados —hecho, en curso, por hacer, atención, vencido— más
un «no aplica», iguales para fundadora, IWL y mentor. La traducción de
cualquier estado de la base a uno de los cinco está en `lib/estados.ts` y
solo ahí; el dibujo, en `components/ui/estado.tsx`. **Ninguna pantalla
elige un color de estado por su cuenta**: los tres sitios donde hacía falta
pintar algo que no es una pastilla —la fecha de un hito vencido, la barra de
un plazo pasado, el filete de una tarjeta— usan `.es-<estado>` con
`texto-estado`, `relleno-estado` o `filete-estado`, que salen de los mismos
tokens.

Tres consecuencias que conviene saber antes de cambiarlas:

- **Un documento caducado se ve «Vencido», aunque para el score siga
  contando como pendiente.** No es incoherencia: el score mide qué hay
  entregado y válido, y ahí un caducado no cuenta, igual que uno que nunca
  llegó. En pantalla sí son distintos, porque piden cosas distintas.
- **El desplegable que cambia un estado va teñido de ese estado, y a su
  lado solo el icono.** Con la pastilla entera al lado, la fila decía
  «Validado» dos veces. El icono se queda porque un `<select>` no lo lleva,
  y sin él el estado no se distingue en escala de grises.
- **El semáforo verde se lee «En plazo»**, no «En curso». «En curso» pasó a
  significar «alguien está trabajando en ello», y una misma palabra con dos
  sentidos en la misma pantalla es justo lo que se estaba quitando.

El magenta sigue siendo marca —navegación, enlaces, acción principal, series
de gráfico— y el azul existe solo para «En curso». Los dos registros no se
cruzan.

### Una prueba deja como estaba lo que no creó ella, también al desarchivar

`tests/preparar-base.ts` desarchivaba **todas** las compañías archivadas
antes de cada pasada de interfaz, porque las tres del seed versionado se
archivan en una instalación de trabajo y las pruebas las necesitan
visibles. El día que hubo una compañía real archivada a propósito
—AgrolabX, fuera del programa— cada pasada la sacaba del archivo y le
borraba el motivo. El mismo `beforeEach` de `mentoria.spec.ts` hacía lo
mismo.

Las dos van ahora por nombre: `marea-clinica`, `vega-predictiva`,
`raiz-sensorica`. Y de paso destapó tres pruebas que estaban en verde por
accidente, las tres apoyadas en que la pasada anterior había dejado la base
distinta de como la encontró. Es la regla de siempre —lo que la prueba creó
se borra, lo que encontró se deja— aplicada a un sitio donde no se había
mirado: el arranque de la suite.

### La demostración completa vive en la semilla local

Marea Clínica está en el seed versionado porque las suites la necesitan, y
está marcada como demostración porque es la compañía que enseña la
plataforma. Las dos cosas tiran en direcciones contrarias: una suite quiere
datos quietos y conocidos, y una demostración quiere datos que recorran
cada estado —un hallazgo crítico, un punto bloqueante, un mes que venció
sin entregarse—.

Se resuelve separándolas. La Marea del repositorio se queda como estaba, y
`supabase/seed/local/40_demostracion.sql` —que no se versiona— la completa
en la máquina de quien revisa. Completarla en el seed versionado habría
sido cambiarle los números a ciento setenta pruebas para que una persona
pueda mirar una pantalla.

Tiene un coste que conviene saber: **la demostración completa no existe en
una máquina recién clonada**. Hubo una prueba,
`demostracion-completa.spec.ts`, que comprobaba que la demostración seguía
recorriendo cada estado y se saltaba donde no estuviera. Se retiró el 10 nov
2026: **ninguna prueba versionada depende de un fichero sin versionar**
(Rodrigo). Lo que comprobaba solo existía en ese fichero, y una prueba que
pasa o se salta según la máquina no dice nada de la plataforma. Que cada
estado se pinte bien lo cubren `lib/estados.test.ts` y las pruebas de cada
pantalla.

Y tiene una consecuencia que costó cuatro arreglos: una suite que deja la
base distinta de como la encontró se come la demostración. Aparecieron
cuatro casos el mismo día —un restore filtrado solo por el título del
punto, un borrado de todo el historial de correcciones de una compañía, un
recuento de tareas cerradas y un `.single()` sobre una tabla que admite
varias filas— y todos eran la misma regla sin aplicar: **lo que la prueba
creó se borra; lo que encontró se deja**. Con una compañía que tiene que
estar completa para que alguien la revise, dejar de cumplirla ya no pasa
desapercibido.

### El magenta no pinta datos

La plataforma tenía el acento en todo: las barras de preparación por área,
los radares, las curvas del recorrido, el embudo, la cifra destacada de
cada bloque y tres cuartas partes del avance del programa. Era coherente
mientras el magenta era el único color con peso en la pantalla.

Dejó de serlo el día que entraron los cinco estados. Con verde, azul, ámbar
y rojo diciendo cosas concretas, una barra magenta al lado parece
significar algo y no significa nada —y es, además, la que más se mira,
porque es la más saturada—. Dos vocabularios de color en la misma pantalla
y solo uno con contenido.

Ahora los datos van en `--color-dato`, un gris oscuro, con la línea de
objetivo discontinua en `--color-dato-tenue`. **Sigue habiendo un solo
color de serie**, que es la regla que de verdad importaba: las series se
distinguen por relleno, trazo y etiqueta, nunca por tono. El magenta se
queda donde es marca: navegación, enlaces, acción principal y el filete de
los bloques.

La cifra destacada perdió el acento y manda ahora por tamaño y por peso. Un
score es un dato.

### El Resumen son cuatro bloques

Llegó a tener ocho: por dónde va, siguientes pasos, quién hace qué,
madurez, recorrido de scores, último mes, hallazgos y preparación por área.
Cada uno llegó por una razón buena y el conjunto era ilegible: la pregunta
que contesta el Resumen es «¿qué hago hoy?», y para contestarla había que
bajar ocho veces.

Se queda en cuatro:

- **Por dónde va** — la fase, el semáforo y el avance del programa.
- **Qué falta** — los siguientes pasos hacia invertible y las tareas, en
  una sola lista. Eran dos bloques seguidos que había que cruzar de
  cabeza: uno decía lo que falta y el otro quién lo estaba haciendo.
- **Último mes** — los KPI, con su estado cuando tienen objetivo.
- **Hallazgos abiertos**.

Lo demás no se borró, se mudó a donde se trabaja sobre ello: **madurez y
recorrido de scores al due diligence técnico**, que es de donde salen, y
**preparación por área al due diligence general**, donde cada barra es un
área de ese mismo checklist. Cuando llegue el tablero de la fundadora, el
Resumen se convierte en él.

### El Recorrido solo abre el tramo en curso

Seis tramos abiertos eran tres pantallas de scroll para llegar al único
sobre el que se puede hacer algo hoy. Los demás se pliegan en una línea con
su estado y sus cifras —hitos, horas, plazo— y siguen a un clic:
consultarlos es legítimo, solo que no es lo que se viene a hacer.

Tiene una consecuencia para las pruebas que conviene saber: **lo que está
dentro de un tramo plegado existe en el marcado y no es visible**. Una
prueba que busque «el primero» de algo encuentra el del tramo cerrado. Se
busca el primero visible, o se abre el tramo como lo abriría una persona.

## 2026-11-05 · La contraseña que pone otra persona es temporal

Antes de repartir las contraseñas de producción. Quien entra con una contraseña que puso la dirección —alta, restablecimiento, acceso de una candidata o `npm run cuentas:nube`— no puede hacer nada más que cambiarla o salir.

- **La marca va en `app_metadata`, no en `user_metadata`.** El script la ponía en los metadatos de usuario, y esos los escribe el propio usuario con la clave pública: cualquiera se la quitaba con `updateUser({ data: … })` sin cambiar nada. Los de aplicación solo los escribe la clave de servicio. Lo prueba `tests/rls/contrasena-temporal.test.ts`, entrando como la propia cuenta.
- **La quita la base, no la aplicación.** El disparador `app.olvidar_contrasena_temporal` sobre `auth.users` la borra cada vez que cambia `encrypted_password`. Así cambiar la propia contraseña sigue yendo con el cliente de sesión, sin clave de servicio, como manda la regla general.
- **Consecuencia que hay que recordar:** al poner una contraseña temporal, la marca va **en una llamada aparte y después** (`marcarContrasenaTemporal` en `lib/supabase/servicio.ts`). En la misma llamada que la contraseña, el disparador la borraría en el acto.
- **La barrera está en `proxy.ts`**, que lee la marca de `getUser` —del servidor, no del token—. El token la conserva hasta que se renueva: leída de ahí, quien acaba de cambiarla se quedaría una hora encerrado en la pantalla de cambio.
- **No está en RLS.** Una cuenta marcada que llamara a la API directamente con su sesión leería lo mismo que sin marca. Se aceptó: la marca no protege los datos de quien tiene la contraseña —esa persona es la legítima—, sino que asegura que la contraseña deje de conocerla quien la puso. Ponerla en cada política costaba mucho más de lo que añadía.
- **Repetir la contraseña recibida no vale.** Lo rechaza el propio servidor de acceso y la pantalla lo traduce.
- **Las cuentas de revisión y las de la semilla no llevan marca.** Son puntos de observación y personas de prueba: pedirles el cambio rompería las pruebas sin proteger nada.

## 2026-11-05 · Candidaturas de demostración, y vaciar la nube en orden

La nube se vacía de pruebas (`npm run nube:vaciar`) y del embudo se quedan tres candidaturas de muestra: abierta, firmada y descartada.

- **`candidaturas.is_demo`, como `companies.is_demo`.** Se ven en el embudo con su distintivo y no entran en ningún número: ni por paso, ni abiertas, firmadas o descartadas, ni en la conversión. Solo las cuenta `leerEmbudo()`, que separa las listas —todas— de las cifras —las reales—. Marcarla es de la dirección (`app.guard_candidatura_demo`), exento sin sesión como todo guardián de autorización.
- **La vista `embudo_candidaturas` se recreó desde su última definición**, la de `20261001130000_acceso_candidata.sql`. Es la tercera vez que una columna nueva obliga a hacerlo.
- **Las muestras se buscan por nombre y viven en `scripts/muestras.mjs`.** La abierta es la de la cuenta de revisión `candidata`, así que `cuentas:revision` y `nube:vaciar` leen la misma definición: dos copias acabarían creando dos candidaturas.
- **La firmada cuelga de la compañía de demostración.** La base no admite una firmada sin compañía (`firmada_tiene_compania`), y no puede ser una real.
- **El orden al vaciar no es arbitrario:**
  1. Las candidaturas primero: una firmada no deja borrar su compañía, porque quitarle la compañía violaría ese mismo check.
  2. Después las muestras, porque una compañía solo puede venir de una candidatura (`company_id` es único).
  3. Después las compañías.
  4. Los ficheros, al final: si la base se negara, siguen donde estaban.
- **El script borra directamente y no por `borrar_compania_con_todo`.** Esa función exige una sesión de dirección y con la clave de servicio no la hay. Los ficheros se quitan por carpeta (`<id>/` en `logos`, `data-room` y `candidaturas`), no por las rutas que guarda la base, que dejaban huérfanos.
- **Quien creó una línea base no se puede borrar.** Quitarle el autor es un `update`, y `guard_linea_base` rechaza todos. No se ha relajado el guardián: `cuentas:nube -- --limpiar` lo avisa y se salta la cuenta. Vaciar antes de limpiar lo evita, porque la línea base se va con su compañía.

## 2026-11-10 · El NDA con formato: marcas en la plantilla, un solo intérprete

El NDA salía en PDF como texto plano. Ahora la plantilla lleva marcas —una lista cerrada, como los marcadores— y un solo intérprete, `lib/nda-formato.ts`, las convierte en piezas que pintan el PDF (`lib/nda-pdf.ts`) y la pantalla en la que ella lee antes de firmar (`components/vistas/texto-nda.tsx`).

- **Marcas propias y no Markdown entero.** Lo que no está en la lista se pinta como texto. Un documento firmado no puede depender de cómo interprete un enlace o una tabla una librería que cambia de versión.
- **El hash no cambia de base.** Se calcula sobre el texto completado con sus marcas. El formato es cómo se pinta lo firmado, no parte de otro texto.
- **Ninguna marca usa corchetes**, porque un corchete es un hueco sin rellenar y bloquea el envío.
- **Una marca mal puesta no deja guardar, y eso lo comprueba el servidor de la aplicación, no la base.** Los marcadores sí los comprueba la base. Repetir en SQL un intérprete de formato serían dos implementaciones de lo mismo, y el intérprete no falla nunca: una marca rota se pinta como texto.
- **Las fuentes van incrustadas desde `lib/fuentes/`** (Montserrat y Roboto Mono, licencia OFL). Se leen del disco, así que `next.config.ts` las incluye en el despliegue con `outputFileTracingIncludes`. Sin eso, en Vercel el PDF falla al contrafirmar y en local no se ve.
- **`lineasFirma` y `FirmaNda` viven en `lib/pdf.ts`.** El acta de comité las usa, y `lib/comite` llega a componentes de cliente. Si las importara de `lib/nda-pdf`, que lee del disco, el navegador recibiría un `fs`.
- **`npm run nda:muestra`** genera el PDF de una plantilla en sus dos variantes, con datos inventados. Sirve para mirar una plantilla antes de pegarla en Programa.

## 2026-11-11 · Una sola plantilla de documento IWL, y el hash del acta

El NDA y el acta de comité salen de la misma plantilla, `DocumentoIwl` en `lib/pdf.ts`. Lo mismo valdrá para el Acuerdo y el Anexo. Cada documento decide qué dice y la plantilla decide cómo se ve: membrete en la primera página, cabecera en las demás, pie con folio y el registro de firmas en página aparte.

- **`lib/pdf.ts` lee del disco, así que es solo de servidor.** Lo que puede llegar al navegador —`hora`, `lineasFirma`— vive en `lib/firmas.ts`, y `lib/comite.ts` ya no importa nada de PDF. El PDF del acta está en `lib/acta-pdf.ts`.
- **Los datos de la sociedad están en un solo sitio**, `lib/iwl.ts`. El membrete los lee de ahí.
- **Un párrafo se parte entre páginas**, pero sin dejar una línea suelta arriba ni abajo, y un rótulo va con las dos primeras líneas de lo que le sigue. Las cláusulas enteras juntas dejaban un tercio de página en blanco. Los bloques de firmas, la decisión del acta y cada firmante del registro no se parten.
- **El hash del acta es el de `contenidoActa`.** Recoge los campos que el acta congela desde la primera firma y a los miembros por su id: si cambia un nombre, el hash no. El mensaje de un descarte no entra, porque es comunicación y no deliberación.
- **Lo calcula la aplicación al cerrar el acta y lo guarda la base** (`comite_actas.contenido_hash`). Una vez puesto no cambia, ni sin sesión, porque es integridad. Las actas cerradas antes de existir el hash lo guardan la primera vez que dirección regenera su PDF, y el PDF lo dice.
- **Regenerar no borra el PDF de antes.** Queda en el expediente, y el acta apunta al nuevo.

## 2026-11-11 · El correo, y la reunión acordada en la plataforma

- **Una sola entrada para el correo, `notificar`**, y un adaptador por proveedor (`lib/correo/proveedores.ts`). Cambiar de proveedor es escribir otro adaptador.
- **Nunca hace fallar la acción que lo provoca.** Si el correo no sale, queda «sin enviar» en `correos`, con «Reintentar» en la ficha.
- **En `correos` se guardan el evento y sus datos, no el correo escrito.** Al reintentar se vuelve a escribir. El enlace para elegir contraseña del correo del NDA se genera en cada envío y no se guarda: quien lo tuviera entraría en su cuenta.
- **La reunión la acuerdan las dos partes en la plataforma.** Estados: propuesta → contrapropuesta → confirmada → celebrada / cancelada. Ella responde por `reunion_elegir` y `reunion_contraproponer`, funciones `security definer` que reciben su testigo o miran su sesión, como todo lo que hace desde el enlace privado. No hay política para `anon`.
- **Una franja pasada no se elige**, y la base lo comprueba. Si pasan todas sin elegir, la reunión está caducada: se calcula al leer (`caducada` en `lib/reuniones.ts`), y el cron diario deja un aviso a IWL una sola vez (`avisar_reuniones_caducadas`).
- **Las acciones de IWL sobre la reunión no devuelven mensaje.** Proponer, aceptar o cancelar cambian el estado, y con él desaparece el formulario que lo hizo. El acuse es la reunión cambiada, y si el correo salió lo dice el bloque «Correos» de la misma ficha.
- **«Añadir a mi calendario» es un `.ics` en un enlace `data:`.** Sin integración con Google, que sigue aparcada, y sin ruta que proteger.

## 2026-11-11 · Se entra con contraseña, y quien la olvida pide otra

`/entrar` tiene correo, contraseña y «¿Has olvidado tu contraseña?», que manda un enlace de recuperación (`resetPasswordForEmail`) a `/cambiar-contrasena?recuperar=1`. **No hay enlace para entrar sin contraseña**: lo hubo como segunda vía (28 sep) y, con la recuperación, eran dos correos de acceso parecidos para la misma persona. Decisión de Rodrigo.

Lo que se dice tras pedir la recuperación es lo mismo exista o no la cuenta: si no, el formulario serviría para averiguar qué correos están dados de alta.

La pestaña «Magic link» de las plantillas de Supabase no se usa, y por eso no tiene plantilla en `supabase/templates/`. Las pruebas de interfaz siguen entrando con `generateLink` de tipo `magiclink` (`tests/e2e/entrada.ts`), que no manda correo: es la clave de servicio preparando una sesión, no una vía de entrada.

El enlace de recuperación y el del NDA pasan por `/auth/confirmar`, que intercambia el código por la sesión y lleva a `?siguiente=`.

## 2026-11-13 · La foto de cada persona: se reduce dos veces, y la ve quien ya ve a la persona

- **El navegador la recorta y la reduce antes de mandarla** (`components/formularios/foto.tsx`): un cuadrado de 512 px, del centro. Una Server Action no admite más de 1 MB, y una foto de móvil pesa tres o cuatro.
- **El servidor la rehace con sharp** a 256 × 256 en WebP (`subirMiFoto`). Lo guardado no depende de lo que haya hecho el navegador, y de paso se van los metadatos, que en una foto de móvil dicen dónde se hizo. sharp va declarado en `package.json`: Next lo traía, pero como dependencia opcional suya.
- **Bucket `fotos`, privado, con la foto en la carpeta de su dueña.** La sube y la quita solo ella; tampoco la dirección. La ve quien ya puede ver a esa persona: la política pregunta a `profiles`, y que esa pregunta pase por las políticas de `profiles` es justo lo que se quiere. La base no deja que un perfil apunte a una foto de otra carpeta.
- **El LinkedIn se guarda en una sola forma**, `https://www.linkedin.com/in/<identificador>`. Lo pegado se limpia (`lib/linkedin.ts`), y la base solo admite esa forma. El campo es de texto y no `type="url"`: el navegador rechazaría «linkedin.com/in/…» antes de poder limpiarlo.
- Ni la foto ni el LinkedIn entran en los PDF ni en los correos.

## 2026-11-13 · Los ficheros suben directos a Storage, con dirección firmada

Una Server Action no admite más de 1 MB, y Vercel corta en 4,5. Hasta ahora todos los ficheros pasaban por una, así que un PDF de cuentas normal no llegaba. Las pruebas no lo vieron porque subían ficheros de unos bytes.

- **El servidor firma, el navegador sube y el servidor registra.**
  - `prepararSubida` (`lib/acciones/subidas.ts`) decide la ruta y comprueba tamaño y tipo. Firma la dirección con la sesión de quien sube, y Storage aplica las políticas de `storage.objects` al firmar: quien no puede escribir en esa carpeta no obtiene dirección.
  - `useSubidas` (`components/ui/subida.tsx`) sube con barra de progreso.
  - La acción de siempre recibe la ruta y lee de Storage el tamaño y el tipo con `leerSubida` (`lib/subidas-servidor.ts`). No se fía de lo que diga el formulario.
- **Los límites viven en un solo sitio**, `lib/subidas.ts`, y también en los buckets, porque una dirección firmada habla con Storage y no con la aplicación:
  - documentos, evidencias, expediente de candidatura y adjuntos: 25 MB;
  - CV: 10 MB;
  - foto: 5 MB;
  - logo: 2 MB.
- **El id del documento va en la ruta** (`<compañía>/<área>/<id>/<fichero>`). El servidor lo genera al firmar, y el documento se registra con ese mismo id.
- **La foto no sube directa.** El navegador ya la reduce a menos de 1 MB antes de mandarla, y el servidor necesita tenerla para rehacerla con sharp. El límite de 5 MB es el del fichero que se elige.
- **Una subida que no se llega a registrar deja el fichero sin documento.** Ocupa sitio pero no se ve. Si la acción la rechaza, la borra (`descartarSubida`, con la clave de servicio: quien la subió no siempre puede borrar en ese bucket).

## 2026-11-13 · Los ficheros sueltos se borran a las 24 horas, en el cron de siempre

- **Un fichero suelto cumple todo esto a la vez:** está en un bucket donde se sube a mano, ninguna fila lo apunta y tiene más de 24 horas. Lo decide la base, `app.ficheros_sueltos`. Las 24 horas son para no llevarse una subida que se está registrando.
- **Nunca se borra algo con nombre de documento firmado** (NDA, acta, Anexo, Acuerdo), **ni nada de una compañía archivada.** Un firmado siempre está apuntado, así que en la práctica no filtra nada. Es la red por si un día deja de estarlo: antes que borrar un firmado, que ocupe sitio.
- **La base lista y el cron borra por la API de Storage.** Storage no deja borrar con SQL (`protect_objects_delete`), porque el fichero de verdad vive fuera de la base.
- **Va dentro del cron diario que ya existía** (`/api/cron/resumen-avisos`), después del resumen, y si falla no lo tumba. El plan de Vercel limita cuántos crons se pueden tener.
- **Queda constancia en `activity_log`** (`ficheros_sueltos_borrados`): cuántos, qué rutas y cuánto ocupaban. Los días sin nada que borrar no escribe.

## 2026-11-13 · Enlaces pegados, contraseñas a la vista y correos de reunión con enlaces

- **Ningún campo de enlace es `type="url"`.** El navegador rechazaba `meet.google.com/…` sin `https://` antes de que el servidor pudiera arreglarlo. Ahora todos son de texto, y lo pegado se arregla en el servidor con `normalizarEnlace` (`lib/enlaces.ts`): quita espacios, saca la primera dirección si se pega la invitación entera y añade `https://` si falta. En los esquemas de Zod se usa con `enlaceOpcional` y `enlaceObligatorio`, en `lib/acciones/resultado.ts`.
- **`<CampoContrasena>` es el único campo de contraseña.** Oculta por defecto, con el ojo dentro, y vuelve a ocultarse al enviar el formulario: escucha el `submit` del formulario que la contiene. La nueva y la repetida comparten un solo ojo. Las contraseñas de Administración siguen a la vista a propósito, porque la dirección las acaba de poner y las tiene que dictar o copiar.
- **`<Campo htmlFor>`** etiqueta por `htmlFor` en vez de envolver, cuando dentro hay además un botón. Envuelto, el nombre del botón se sumaba al del campo.
- **Los correos aceptan enlaces dentro del texto.** En HTML son `<a>` con el acento sobre papel (`#c4005c`); en texto plano, la dirección va entera en su línea. Además del botón, pueden llevar texto después de él y adjuntos.
- **Los correos de reunión leen la reunión guardada** (`datosReunion`), no el formulario, para que digan lo mismo que la pantalla. Esos datos se guardan con el correo, así que al reintentar sale igual, con la invitación de calendario.
- **La invitación `.ics` va solo en la confirmada.** Cambiar una reunión es proponer fechas nuevas, y hasta que ella elige no hay fecha que poner en un calendario.
- **A IWL le llega correo** cuando ella elige fecha (la misma confirmación, con la invitación) y cuando propone otras (`reunion_contrapropuesta`, evento nuevo). Lo recibe quien va de IWL en esa reunión y, si no consta nadie, quien la propuso.

## 2026-11-17 · La limpieza no toca nada de una candidatura o compañía que exista

- **Un fichero que cuelga de una candidatura o compañía que existe no se borra nunca en la limpieza, sea cual sea su estado.** «Cuelga» quiere decir que el primer tramo de la ruta es su id, que es como las construye `prepararSubida`. Antes se protegían solo las compañías archivadas. Ahora entran también las candidaturas descartadas, porque cuánto se guarda lo suyo está pendiente de protección de datos.
- **La limpieza es para subidas a medias, no para decidir qué se conserva.** Cuando haya plazo de conservación, irá en un proceso aparte y con su constancia.
- **Consecuencia:** en data room, logos y el expediente de candidaturas solo se limpia lo que cuelga de algo que ya no existe. Una subida abandonada de una compañía viva se queda. En CV y fotos la carpeta es la persona, así que ahí sigue valiendo «ninguna fila lo apunta».

## 2026-11-18 · Las subidas a medias sí se borran; lo descartado y lo archivado, no · SUSTITUYE a la del 17 nov

- **Se protege solo lo que cuelga de una candidatura descartada o de una compañía archivada.** Ahí no se borra nada hasta que haya plazo de conservación, y eso irá en un proceso aparte.
- **En las demás carpetas, un fichero sin fila que lo apunte y con más de 24 horas es una subida abandonada, y se borra.** Eso incluye las compañías activas y las candidaturas en curso. La regla del 17 nov protegía todo lo que existiera, y con ella la limpieza ya casi no limpiaba nada.
- **Es una migración nueva** (`20261118100000`) en vez de reescribir la del 17, por si esa ya estaba en la nube.

## 2026-11-18 · Hitos: ella entrega con evidencia, el mentor valida; equity y financiación por hito

- **El circuito vive en la base.** `entregar_hito`, `validar_hito`, `pedir_cambios_hito` y `comentar_hito` son funciones de la base, y el disparador de `milestones` decide qué paso vale. «Entregado» solo se alcanza por «Entregar», que es quien guarda la entrega en el historial y avisa. Una salida de «entregado» solo se da por validar o pedir cambios. Un hito con efecto económico solo se cumple por «Validar», que deja lo devengado en el registro. Las funciones marcan el paso con `app.circuito_hito` dentro de su transacción.
- **Sin evidencia no hay entrega.** Al menos una, de `<Evidencia>`: un archivo, un documento del data room o un enlace. Mientras el hito está entregado o cumplido, su evidencia no se toca, porque es lo que se revisó. Si el mentor pide cambios, el hito vuelve a «en curso» y ella puede tocarla otra vez.
- **El historial está en `milestone_reviews`:** entrega, validación, cambios y nota. Cada fila guarda la evidencia que había en ese momento y el nombre de quien escribe, copiado. No se edita ni se borra suelto.
- **Quién valida:**
  - quien coordina: IWL, como hasta ahora, o el mentor principal;
  - el mentor secundario o el revisor técnico, si quien coordina se lo encarga en ese hito (`reviewer_id`).
  Dirección valida porque es IWL; el equipo de IWL también, como ya confirmaba hitos.
- **«Requiere validación» va por hito**, y por defecto está a sí. Lo quita quien coordina. No se puede quitar si el hito tiene equity, financiación o «condiciona invertible»: lo impide una restricción de la tabla.
- **El equity y la financiación los pone solo dirección**, y solo con el último Anexo en borrador. Al proponerlo quedan fijos, y para cambiarlos hay que abrir una versión nueva. La suma de lo marcado no puede pasar del equity del Anexo ni de su financiación directa (`committed_cash`). Al proponer, se vuelve a comprobar contra esa versión. La copia de cada versión del Anexo lleva sus hitos con efecto económico.
- **Lo devengado no se reabre.** Al validar queda en el registro `equity_devengado` o `financiacion_liberada`, con la cifra, la fecha y quién validó. Aportación lo suma frente a lo pactado. Un hito marcado tampoco cambia de fecha ni se borra sin motivo (`app.motivo_hito`), y el motivo va al registro. Hoy no hay pantalla para ninguna de las dos cosas: cuando haga falta, se añade con su campo de motivo.
- **A los 7 días sin revisar**, el hito se pinta vencido para quien revisa, y el cron diario avisa a dirección una sola vez (`hito_sin_revisar`). Para ella sigue siendo «Atención», porque ya no puede hacer nada más.
- **Avisos:** «ha entregado el hito» llega al mentor principal y al encargado, si lo hay. Si no hay ninguno de los dos, llega a dirección. Va en el resumen diario, que ahora también se manda a los mentores. En pantalla no se repite: lo enseña «Hitos por revisar», arriba de la cartera. Se cierra solo al validar o al pedir cambios.
- **Quién validó** lo ve IWL. Ella ve el estado, la evidencia y lo que le dicen, sin el nombre de quien lo dijo. La base no lo esconde, porque no es un secreto: es la pantalla la que no lo enseña.
- **Los importes de financiación se leen con `importeEscrito`**, no con `numeroEscritoAMano`. Ese cambia la coma por punto y con eso «20.000» se convertía en veinte euros.

## 2026-11-18 · Avisos: una acción, un botón al sitio exacto, y se cierran solos

- **Un aviso es una acción pendiente de quien lo ve.** «Primer acceso» y «ha elegido fecha» dejan de serlo: no piden nada. El primero se ve en «Altas en curso» y el segundo en «Qué ha pasado». El inventario completo está en `docs/AVISOS.md`.
- **Todo aviso dice lo mismo en la cartera, en el correo diario y en la franja,** porque los tres salen de `presentarAviso`, en `lib/avisos.ts`. Dice qué pasó, con el dato y la fecha, qué te toca, y el verbo del botón.
- **El botón lleva `?aviso=<id>` y un ancla.** La página pinta arriba `<FranjaAviso>`, pegada al borde, para que se vea a la vez que el bloque resaltado.
  - Las acciones de un clic van enteras en la franja: confirmar la situación, contrafirmar el NDA, «Revisado».
  - Las que piden escribir o elegir son un botón que lleva al formulario del bloque y pone el cursor en él. Repetir cada formulario en la franja habría sido duplicarlos todos.
- **El bloque se resalta desde el cliente (`<Destino>`), no con `:target`.** Next navega sin recargar y `:target` no se entera del ancla. Si el bloque está dentro de un plegable cerrado, se abre.
- **Hecha la acción, la franja dice qué viene después y quién lo hace.** En la entrada de una compañía sale de `pasoEntrada`; en lo demás, del paso siguiente de su recorrido. Si le toca a quien mira, lleva su botón.
- **«Viene de · Después» sale de `lib/recorridos.ts`**, no de cada aviso. El recorrido de entrada se comprueba contra `pasoEntrada` en una prueba unitaria.
- **Cierres solos, en la base:**
  - todo lo de una candidatura al descartarla, y todo lo de una compañía al archivarla;
  - lo de una reunión cuando IWL responde, propone otras fechas, la anota o la cancela;
  - «otras fechas», cuando caducan, porque se vuelven «sin fecha».
- **«Anota la reunión»** lo crea el cron el día después de una reunión confirmada sin anotar. Va a quien la propuso y a quien fue de IWL; si no consta nadie, a dirección.
- **«Cambio de vía» se queda como aviso**, porque se pidió el 10 nov, con el botón «Revisado» para cerrarlo. Es el único que se cierra a mano, porque no hay ningún hecho que diga que se ha revisado.
- **Los abiertos que ya no tocaban se cerraron con la migración**, y queda constancia en el registro (`avisos_cerrados_por_revision`, con el recuento por tipo).

## 2026-11-19 · Los avisos que faltaban, y lo que le toca a ella

- **Cinco avisos nuevos se guardan y los abre y cierra la base**, con disparadores, igual que los de ayer: candidatura nueva, acta pendiente de tu firma, propuesta de Acuerdo aceptada, documento entregado y correos sin enviar. Así llegan al correo diario y la franja puede decir «Hecho. Lo hizo …» con quién y cuándo.
- **«Decidir la incorporación» se calcula, no se guarda.** Depende de `pasoEntrada`, que vive en `lib/entrada.ts`; repetir esa lógica en SQL sería tenerla dos veces. Absorbe el aviso del tope de Construcción: una compañía con el tope pasado y sin decisión sale una vez, con los días dichos. El enlace viejo `?aviso=tope` sigue valiendo.
- **«Para todo IWL» es una columna, `avisos.para_iwl`**, y no una fila por persona. Lo atiende quien llegue primero y se cierra para todos a la vez. Dirección lo ve en su lista y el equipo en «Avisos para ti». Los mentores no lo ven, porque `app.is_iwl()` no los incluye.
- **Documento entregado:** lo abre que un punto pase a «entregado» o a «en revisión». Subir el fichero lo deja en «en revisión», no en «entregado». Si quien lo mueve es de IWL, no se abre: ya lo está mirando. «Quien lo pidió» es quien creó el punto a mano. Los que vienen de la plantilla no los pidió nadie, y van a todo IWL.
- **Pedir cambios en un punto lo devuelve a «pendiente» con la nota**, que ella ve en su línea. No había otra forma de pedir cambios en el due diligence. Se escogió la que ya entendía la base para no inventar un estado nuevo.
- **Acta pendiente de firma:** un aviso por miembro. Al firmar se cierra el suyo y no el de los demás. Si el borrador se borra, sus avisos se cierran antes y se quedan sin acta (`on delete set null`): queda constancia de que hubo que firmarla.
- **Correos sin enviar:** un aviso solo. Lo mantiene un disparador por sentencia sobre `correos`, que lo abre con la fecha del más antiguo y lo cierra cuando no queda ninguno. El número no se guarda: se cuenta al leer el aviso, así que siempre dice los que quedan. Lleva a **Administración → Correos**, nueva, la única pantalla donde se ven los correos que no son de ninguna candidatura ni compañía.
- **La firma del Acuerdo lleva a Programa (`#anexo`)**, no a la ficha (`#acuerdo`), porque el botón está ahí.
- **El recorrido del embudo empieza en «Presentarse»**, para que la candidatura nueva tenga su «Viene de · Después». Los índices que se citan fuera van con nombre (`PASO_EMBUDO`), y una prueba comprueba que siguen apuntando al paso que dicen.
- **Lo pendiente al desplegar se abre con la migración**, con constancia en el registro (`avisos_abiertos_por_revision`).
- **«Lo que le toca a ella» es, por ahora, inventario** (`docs/AVISOS.md`). Su lado se hará con «Tu siguiente paso», cuando se retome lo visual.

## 2026-11-20 · Sesiones con acta, y horas que confirma ella · SUSTITUYE a «las horas no necesitan confirmación»

- **Toda hora de IWL cuelga de una sesión o de un trabajo fuera de sesión** (`work_sessions`), con su acta o su entregable. Se registran en la pestaña **Sesiones** de la compañía, la misma para IWL y para ella, y ya no hay registro rápido de horas sueltas. La base rechaza una hora sin sesión que llegue desde la aplicación.
- **Se llama `work_sessions` y no `sessions`** porque `contribution_hours.session_id` ya existía y apunta a las sesiones del due diligence técnico. La columna nueva es `work_session_id`.
- **El circuito vive en la base**, en funciones que guardan la historia y mueven el estado: `registrar_sesion`, `confirmar_sesion`, `sesion_no_cuadra`, `comentar_sesion`, `corregir_horas_sesion`, `mantener_horas_sesion`, `llevar_sesion_a_direccion`, `decidir_sesion`, `anular_sesion` y `confirmar_sesiones_por_plazo`, que llama el cron.
  - El estado de una sesión, sus horas y su historia no se tocan por fuera, ni con la clave de servicio. Las funciones encienden `app.circuito_sesion` en su transacción, y el guardián solo deja pasar con esa marca.
- **`registrar_sesion` corre con los permisos de quien registra** (`security invoker`): las políticas de cada tabla siguen mandando —un mentor que no coordina solo imputa sus horas— y o queda todo o no queda nada.
- **Quién hace qué:**
  - registra quien acompaña la compañía;
  - confirma o dice que no cuadra cualquier fundadora con cuenta;
  - corrige o mantiene quien la registró, o quien coordina;
  - la llevan a dirección ella o quien la registró;
  - decide dirección;
  - anula quien la registró o quien coordina mientras está abierta, y dirección cuando ya está confirmada o en dirección.
- **Corregir o mantener devuelve la sesión a «por confirmar»** y el plazo de 7 días vuelve a contar desde ahí: ella tiene que ver la cifra nueva. Cada corrección deja la cifra de antes y el motivo.
- **Lo que cuenta para el Anexo son las confirmadas**: por ella, por plazo, por dirección o de antes del 13 nov. `commitment_counter.delivered_hours` pasa a ser eso; lo por confirmar y lo discutido van aparte (`pending_hours`, `disputed_hours`).
  - Lo anulado no cuenta en ningún sitio. Las vistas que suman horas (`contribution_hours_valued`, `mentoria_dedicacion`, `admin_personas`, `admin_companias`) se recrearon desde su última definición para quitarlo.
  - Cada línea lleva copiado el estado de su sesión (`session_status`), para sumar sin cruzar tablas. Lo mantiene un disparador.
- **Lo de antes pasa a «Confirmada (antes del 13 nov)»**, sin acta, una sesión por línea. Las objeciones a horas pasan al hilo de su sesión; si estaban abiertas, la sesión queda en discusión.
  - Ya no se pueden abrir objeciones a horas: la restricción es `not valid`, para no romper las que había.
  - La caja y las introducciones siguen con objeciones.
- **La semilla y los scripts**, que corren sin nadie detrás, todavía insertan horas sueltas. Esas se envuelven solas en una sesión «Confirmada (antes del 13 nov)», que es lo que son.
- **Un trabajo fuera de sesión necesita un entregable**: un enlace, o una evidencia ya colgada de la sesión. Los ficheros se adjuntan después con `<Evidencia>`.
- **Borrar una cuenta deja sus sesiones sin autor** (`on delete set null`), y el guardián lo deja pasar: es lo único que cambia en una sesión cerrada sin pasar por el circuito.
- **`create or replace view` no conserva `security_invoker`.** Hay que volver a ponerlo después de cada recreación; sin él, una fundadora veía la dedicación de otras compañías. Lo destapó la prueba de mentoría.

## 2026-11-21 · El acta deja versión, y lo que le toca a ella sin guardarse

- **El acta solo se cambia con `editar_acta_sesion`**, también mientras está abierta. Antes el guardián dejaba editarla a mano por confirmar o en discusión, y eso no dejaba rastro. Ahora cada guardado anota en la historia (`version_acta`) los apartados que cambian, con el valor de antes y el de después. La materia y el pilar van por su nombre, para leer la historia sin cruzar tablas.
- **Confirmada, el acta queda fija**: corregirla pide motivo. Si cambian las horas, vuelve a «Por confirmar», el plazo de 7 días cuenta desde ahí y le llega el aviso. En dirección o anulada no se toca. Abierta, las horas van por «Corregir las horas», que ya tenía su motivo.
- **Correo a ella cada vez que la sesión vuelve a sus manos**: corregida, mantenida, o con el acta confirmada y las horas corregidas (`sesion_de_vuelta`). También cuando dirección la cierra (`sesion_decidida`). La cifra de antes y la nueva salen del último paso de la historia, no se recalculan.
- **«Proponerle el Acuerdo», «Avance del mes» y «Entregar un hito» se calculan**, como «Decidir la incorporación»: salen del estado y se van cuando se hacen, sin fila en `avisos` que cerrar.
  - El cálculo puro está en `lib/le-toca.ts`.
  - Por ahora no van en el correo diario, que solo lee avisos guardados.
- **El avance del mes tiene dos días**, los dos en Administración → Programa:
  - desde cuál se pide el de ese mes (`avance_mes_dia_aviso`, 25 por defecto);
  - cuál del mes siguiente vence (`update_mensual_dia_limite`, 10, que ya existía en la semilla y no lo usaba nadie).
  
  Antes del día de aviso se pide el del mes anterior, si falta. Los dos días van como mucho hasta el 28, que lo tienen todos los meses.
- **El hito vencido le llega al mentor principal**, no a dirección. Sin mentor principal, solo lo ve ella.

## 2026-11-21 · La guía de cada rol, en Markdown, y abierta sola la primera vez

- **El texto vive en `contenido/guia/<rol>.md`**, uno por rol: dirección, equipo, mentor, revisor, fundadora, lector y candidata. Se corrige sin tocar código. Cada uno tiene los mismos cuatro apartados (qué es la plataforma, tu papel, de qué dependes y quién depende de ti, cómo se hace), y una prueba lo comprueba, igual que comprueba que haya un fichero por rol y que los enlaces internos lleven a páginas que existen.
- **Se lee un Markdown corto, sin librería** (`lib/guia.ts`): títulos, párrafos, listas, negrita, código y enlaces. Es todo lo que la guía necesita, y se pinta con componentes nuestros, no con HTML a pelo.
- **En Vercel el fichero viaja por `outputFileTracingIncludes`**, como las fuentes del PDF: se lee del disco en ejecución y el rastreo no lo ve.
- **`/guia` es de primer nivel, como `/perfil`**, con la barra superior: sirve igual para todos los roles, la candidata incluida, sin duplicar la página en cada grupo de rutas.
- **Se abre sola al llegar a `/` sin haberla visto** (`profiles.guia_vista_at`). Quien entra por el enlace de un aviso va a lo suyo, y la guía le espera para la siguiente vez que entre sin destino. Verla la marca, con una función que solo toca esa columna de la propia persona.
- **Lo que ya tiene cuenta también la verá una vez**: la migración no marca a nadie como visto.
- **Las pruebas de interfaz la dan por vista al entrar** (`entrarComo`), porque no prueban eso; lo prueba `guia.spec.ts`, con una cuenta suya.

## 2026-11-21 · Lo calculado en el resumen diario, una vez; y la guía desde un aviso

- **El resumen diario cuenta lo calculado sin repetirlo** (REVISION, 21 nov). Lo guardado sigue saliendo cada mañana mientras esté abierto; lo calculado sale el día que aparece y el día que pasa a vencido. Así lo calculado no se convierte en ruido.
  - Lo que se contó queda en `digest_computed_notices`, con persona, clave y estado. Solo lo lee y lo escribe el cron, con la clave de servicio: RLS sin políticas.
  - Se anota solo si el correo salió. Si falla, al día siguiente se vuelve a intentar.
  - No se calcula «aparece hoy» con fechas. Se compara con lo ya contado, que no depende de que el cron corra todos los días ni de cuándo cambió cada cosa.
  - El primer día tras desplegar salen todos los calculados abiertos, una vez: para el resumen, aparecen ese día.
- **Las fundadoras reciben el resumen**, por el avance del mes y los hitos que vencen. Ella, los mentores y el equipo tienen la preferencia en Mi cuenta; antes los mentores lo recibían sin poder quitarlo.
- **Las lecturas de lo calculado admiten el cliente.** Con sesión desde la pantalla; con la clave de servicio desde el cron, que no tiene persona detrás. Es el mismo código, así que el correo y la pantalla dicen lo mismo.
- **La primera entrada por un aviso lleva una línea a la guía.** «¿Es tu primera vez? Tu guía te explica cómo funciona · Abrir la guía», arriba, mientras no la haya abierto. **Cerrarla cuenta como guía vista**: quien la cierra ya sabe dónde está, y llevarla a la guía en la entrada siguiente sería insistir.

## 2026-11-22 · Modo pruebas del correo

- **Mientras haya datos de prueba en producción, nadie de fuera de IWL recibe un correo** (REVISION, 21 nov). Con el modo pruebas activo, un correo a un dominio que no esté en la lista (por defecto `inceptionwlab.es` y `niage.es`) no llega al proveedor: queda **retenido**, con su contenido, y se lee en Administración → Correos con «Ver el correo».
- **Se decide al enviar, no al apuntar**: `entregar` lee el ajuste cada vez, así que cambia sin desplegar. Un retenido no se reintenta, ni al quitar el modo pruebas: era de una prueba. Ni siquiera se le prepara el enlace de acceso, que generaría uno de verdad.
- **Nace activo en la migración y la semilla local lo apaga.** La migración es lo que llega a producción. Las pruebas de interfaz leen sus correos en la bandeja local, a `@ejemplo.test`; `correo.spec.ts` lo enciende y lo deja como estaba. Sin fila, se lee como activo: mejor retener de más.
- **Quitarlo solo con `quitar_modo_pruebas`**, de dirección y con la frase `ACTIVAR CORREOS`. Deja quién y cuándo en el ajuste y en `activity_log`. Un disparador impide apagarlo con un `update` desde una sesión; sin sesión (semilla, clave de servicio) no aplica, porque es un guardián de autorización. Volver a ponerlo y cambiar los dominios sí se hacen a mano: no dañan a nadie.
- **«¿Has olvidado tu contraseña?» sale ahora por la plataforma.** Antes lo mandaba Supabase Auth desde el navegador, por fuera de `notificar`, y no había forma de que respetara la lista. Ahora el enlace se genera con la clave de servicio (como el del NDA) y el texto es el mismo de `supabase/templates/recovery.html`. Contesta igual exista la cuenta o no, y hay un correo por minuto y cuenta como mucho, que es lo que limitaba Supabase.
- **En modo pruebas, el resumen diario solo a quien lo eligió a mano** (`profiles.resumen_elegido_at`). El «Cada mañana» de serie no cuenta como haberlo elegido.
- **La franja de modo pruebas es solo de dirección**, en la consola de IWL. Al equipo no le cambia nada de lo que hace.
- **La lista de lo que se hace el día de la primera startup real** vive en `docs/SALIDA.md`. No existía; se crea con el paso de quitar el modo pruebas.

## 2026-11-22 · Estadios en lugar de vías · SUSTITUYE a «Construcción y Aceleración»

- **Cuatro estadios: idea, MVP sin piloto, MVP con piloto y facturando** (REVISION, 22 nov). Desaparecen las vías. Del estadio sale lo que decidían ellas, en un solo sitio, `lib/estadios.ts`:
  - el programa de la Fase 3: Incubación para idea y MVP sin piloto; Aceleración para MVP con piloto y facturando;
  - la revisión de entrada: diagnóstico solo en idea, due diligence en el resto.
- **Se reaprovecha `estado_entrada`**, que ya existía con cinco valores, y sus columnas: el estado declarado y el verificado de la candidatura, el de la compañía (`entry_state`) y el de las plantillas de hoja de ruta. Dos conceptos parecidos (el estado y la vía) eran el origen de la confusión; ahora hay uno. Como Postgres no deja quitar valores de un enum, la migración crea un tipo nuevo con el mismo nombre. Las funciones que lo tenían en la firma se recrean desde su definición vigente, con sus permisos exactos.
- **Lo que había, a la nueva escala**: la vía manda donde la hay (Construcción → MVP sin piloto, Aceleración → facturando, como pidió la revisión). Donde solo había estado: idea y prototipo → idea, MVP → MVP sin piloto, primeros clientes → MVP con piloto, facturación → facturando.
- **El acta confirma o cambia el estadio que declaró ella**: `estadio`, `estadio_propuesto` y `estadio_motivo`, con las mismas reglas que tenía la vía. Preseleccionar exige estadio, y cambiar el declarado exige motivo. Al cerrarse el acta, el estadio pasa a `estado_verificado` de la candidatura, y de ahí a la compañía.
- **«Pasar a Aceleración» pasa a «Cambiar el estadio»**: dirección, con motivo, y solo hacia arriba. Lo garantiza la base: un `update` directo sin motivo no pasa, y bajar tampoco. Al salir de idea, lo que estaba por construir pasa a por entregar, igual que antes al pasar a Aceleración. El aviso al mentor principal es `cambio_estadio`.
- **Lo que era «de Construcción» es ahora «de diagnóstico» (idea)**: el tope de días en entrada (`entrada_tope_diagnostico_dias`), que el checklist y el business plan nazcan por construir y que el Acuerdo se firme sin due diligence validado. Lo que era «de Aceleración» es de todos los demás estadios.
- **La horquilla de equity va por estadio**, cuatro y no dos. Estaba vacía, así que no había nada que traducir; los números los fija Luciana.
- **El contenido de un acta firmada cambió de forma** («Estadio:» en lugar de «Vía:»). El hash de un acta firmada antes de esto no coincidirá al regenerar su PDF. Son datos de prueba.

## 2026-11-22 · El NDA al principio, con una casilla; la candidatura y su filtro · SUSTITUYE al NDA tras la preselección

- **El NDA es el primer paso** (REVISION, 22 nov · bloque 2). En `/presentarse`, antes de contar nada:
  - ella da su nombre, apellidos, correo, el nombre de la startup y si acepta como persona física o en nombre de una sociedad, con los datos que pida la plantilla;
  - ve el NDA completado con ellos y lo acepta con una casilla.

  Nace la candidatura en **borrador** (`estado_candidatura` nuevo), con la aceptación en `nda_firmas` (`modo = 'casilla'`): quién, cuándo, IP, navegador, versión y hash del texto. Sin contrafirma.
- **Aceptar y enviar van con la clave de servicio**, como firmar el NDA. La IP la sabe el servidor; si la base dejara llamarlas desde el navegador, cada cual se escribiría la suya. La base vuelve a comprobar lo que puede: convocatoria abierta, plantilla vigente, ningún hueco en el texto y, al enviar, el testigo.
- **El PDF del NDA aceptado** lleva una sola aceptación en su registro y se guarda en el expediente. **Se adjunta al correo al enviarlo, no se guarda con él**: así un reintento adjunta lo mismo.
- **La candidatura se presenta desde el enlace privado.** Pide solo lo que usa el filtro:
  - sector (HealthTech, AgroTech, RetailTech, EdTech u «Otro», con cuál);
  - estadio;
  - socios con su parte del capital y si son mujeres, sumando el 100 %;
  - la prueba del estadio, un fichero, salvo en idea;
  - en idea, quién de IWL la recomienda.

  La prueba se sube con una dirección firmada que autoriza el testigo, no una sesión.
- **El filtro lo aplica la base, en `app.filtro_candidatura`.** Es una función pura que devuelve el resultado y el motivo en la voz de IWL. Orden de las reglas:
  1. Más del 50 % del capital en manos de mujeres; si no, no pasa.
  2. Sector de la tesis; si no, revisión manual.
  3. En idea, espera a que confirme quien la recomienda.

  La prueba del estadio es obligatoria para enviarla, así que no hace falta como regla.
- **Lo que no pasa no avanza.** Un guardián de integridad impide moverla de paso con el filtro sin pasar, también con la clave de servicio. El borrador solo se envía o se descarta.
- **Decidir a mano**, siempre con motivo, que queda en la candidatura, en su historia y en el registro:
  - la revisión manual la resuelve cualquiera de IWL;
  - sacar una del «no pasa» es de dirección.

  Si acaba en «no pasa», a ella le llega un correo con el motivo.
- **La recomendación la responde solo quien fue elegido**, desde su aviso. Pueden recomendar dirección y equipo, y el formulario público solo ve su nombre.
- **El aviso de candidatura nueva** sale cuando la candidatura pasa el filtro o va a revisión manual, ya no al insertarla.
- **Sin NDA después de la preselección.** Firmar el acta en «preseleccionada» crea ya la compañía en entrada, si tiene NDA. Una dada de alta a mano, sin NDA, se queda preseleccionada hasta registrar su NDA firmado fuera, que es lo que la crea, como antes.
  - Con la compañía creada, la cuenta se le da como fundadora desde la ficha de la candidatura, y entra directa a Mi compañía.
  - «Enviar el NDA» desaparece.
- **Fuera `presentar_candidatura`.** Con la clave pública, cualquiera podía seguir dándose de alta sin NDA y sin filtro.
- **El alta paso a paso tiene el orden nuevo** cuando el NDA se aceptó con la casilla: NDA, comité, cuenta, primer acceso, contraseña, due diligence y Acuerdo.
- **`<Formulario>` repone, tras un error, cada campo repetido con su valor.** Antes, varias filas con el mismo nombre (los socios) se quedaban todas con el último valor escrito.

## 2026-11-22 · El filtro mira el sector al final; el NDA sin firmas ni comentarios

- **«Otro» no se salta las demás reglas** (REVISION, 22 nov). El filtro mira primero el capital, después el estadio con su prueba o su recomendación, y solo al final el sector: con todo lo demás bien, un sector de fuera va a revisión manual. Antes salía en revisión manual nada más ver «Otro», y una idea sin recomendación o un MVP sin prueba quedaban en revisión cuando no tenían que pasar.
- **Una idea confirmada sigue el resto del filtro.** Si su sector es «Otro», va a revisión manual, no a «pasa».
- **Una plantilla del NDA sin bloques `::: firma` es válida**; nunca se exigieron. Con la casilla, el PDF lleva en el registro de la aceptación el nombre, el documento (y la sociedad, si acepta por una), la fecha y la hora, la versión y el hash. Una plantilla que sí los tenga, como la versión 6, se sigue pintando igual.
- **Fuera los comentarios del NDA.** Con la casilla, el NDA es estándar y no se negocia. Encima de la casilla, una línea con el correo para dudas (`CORREO_DUDAS_NDA`). Se van la tabla `nda_comentarios`, sus disparadores, el aviso `nda_comentario`, la respuesta y la «versión propia» de una candidatura, que nacía de responder a un comentario. Las versiones propias que haya se quedan, porque una firma apunta a la suya.

## 2026-11-22 · Diagnóstico y due diligence: un nombre para cada cosa

- **La revisión de entrada es el nombre de los dos**: el diagnóstico en idea y el due diligence en los demás estadios. Donde un texto valía para los dos, ahora dice «revisión de entrada» y no «due diligence»:
  - el botón «Darle cuenta», que decía «para el due diligence»;
  - la etapa de la candidatura, «tras la revisión de entrada»;
  - el Anexo sin firmar;
  - el correo de acceso.
- **El alta paso a paso nombra el paso por su caso**: «Diagnóstico» en idea, «Due diligence entregado» en el resto. El NDA de la casilla es «NDA aceptado», no «firmado».
- **La pestaña «Due diligence general» de una idea en entrada lo dice arriba**: su revisión es el diagnóstico, y ahí no se le pide nada para entrar. El checklist sigue existiendo, por construir dentro del programa.
- **«Due diligence técnico» (el de Niage) no cambia**: es otro módulo, posterior a la entrada, y no compite con el diagnóstico.

## 2026-11-22 · El acta de una sesión es del mentor

- **Solo el mentor de la compañía, principal o secundario, levanta, edita y corrige el acta de una sesión** (REVISION, 22 nov · bloque 7). Lo dice la base: `app.es_mentor_de` en la política de alta, y `app.lleva_el_acta` en editar el acta, corregir las horas y mantenerlas. El equipo y dirección ya no la levantan, ni dirección la edita: dirección decide lo que le llega, como antes.
- **Un trabajo fuera de sesión no es un acta.** Lo sigue apuntando quien acompaña a la compañía (Niage, por ejemplo), con su entregable, y solo lo corrige quien lo apuntó.
- **Que dos mentores lleven la misma acta es a propósito.** El secundario puede completar la del principal y al revés: «el mentor de la compañía» son los dos.
- **Anular, llevar a dirección y decidir no cambian.**
- Las fundadoras comentan y confirman como hasta ahora; siguen igual los 7 días para que se dé por confirmada, las versiones del acta y el escalado a dirección.

## 2026-11-22 · El equity de IWL, desde la firma

- **El equity de IWL es el porcentaje del Anexo y existe desde la firma del Acuerdo** (REVISION, 22 nov · bloque 6). Ningún hito de la compañía lo devenga: fuera la marca «Devenga equity» del hito, de la hoja de ruta y de la aportación. «Libera financiación» no cambia.
- **La columna `milestones.accrues_equity_pct` no se borra.** Se queda vacía y una restricción impide rellenarla, también con la clave de servicio. El modelo la reserva para el equity de los mentores no pagados, que se definirá más adelante y no se construye todavía. Las funciones que la leen siguen valiendo: con todo a nulo, no hay nada que devengar, y no hay que rehacerlas dos veces.
- **En la aportación**, el bloque «Equity y financiación» enseña el equity de IWL tal como lo pacta el Anexo, «desde la firma del Acuerdo; no depende de hitos», junto a la financiación liberada hito a hito.

## 2026-11-23 · La hoja de ruta en cuatro tramos · SUSTITUYE a las ocho etapas y los tres recorridos

- **Una sola hoja de ruta, «Hoja de ruta IWL», en cuatro tramos con sus hitos fundamentales** (REVISION, 22 y 23 nov · bloque 5): de idea a MVP (6 meses), de MVP a piloto (4), de piloto a facturación (3) y de facturación a invertible (5). La crea la migración, porque es el programa y no un dato de prueba. Los tres recorridos de antes quedan inactivos.
- **Las «tres plantillas» son la misma hoja de ruta empezando en otro tramo.** El tramo de entrada sale del estadio (`app.tramo_de_entrada`): idea → 1, MVP sin piloto → 2, MVP con piloto → 3, facturando → 4. Tener una sola fuente evita que las tres se desvíen.
- **El plazo máximo es la suma de los tramos que le quedan** (18, 12, 8 o 5 meses) y cuenta desde la firma del Acuerdo. Si vence, no se cierra nada solo: el cron avisa a dirección una vez (`plazo_vencido`) y decide dirección (bloque 8).
- **La lista de entrada (`entry_checks`)** es la de los hitos fundamentales anteriores a su entrada: en idea, los del tramo 1. Se llama «Diagnóstico» en idea y «Lo que ya tenéis» en el resto.
  - Ella contesta «Ya lo tenemos», con archivo obligatorio, o «Todavía no».
  - Quien coordina verifica cada «ya lo tenemos»: «Verificado», o «No basta» con comentario.
  - Si ella cambia una respuesta, vuelve a estar por verificar.
  - Con la hoja de ruta hecha, la lista queda fija.
- **Generar la hoja de ruta** (paso 2 del asistente) crea el tramo de entrada y los siguientes, con las fechas repartidas por la duración de cada tramo.
  - Lo verificado entra como cumplido y lo demás como pendiente.
  - Los hitos de tramos anteriores van dentro del tramo de entrada, marcados con el tramo de donde vienen (`from_tramo`). No se abre un tramo viejo.
  - Se genera en borrador con el Anexo y se rehace mientras no se haya propuesto.
  - Al firmar, el primer tramo pasa a en curso. Ya no se elige recorrido al firmar.
- **Un tramo se cierra solo al validarse su último hito** (`milestones_cerrar_tramo`), y se abre el siguiente. Avisa a ella (`tramo_cerrado_ella`) y a dirección (`tramo_cerrado`). Al cerrar el tramo 4, el aviso a dirección es `listo_para_invertible`. Antes de la firma no se cierra nada, porque es un borrador.
- **Un hito fundamental lo quita solo dirección, con motivo** (`quitar_hito`), que queda en el registro. Un hito propio lo quita quien coordina, sin más. Rehacer el borrador sí puede quitarlos, porque es la misma hoja de ruta otra vez.
- **La sección I del Anexo** enseña los tramos con sus hitos y el plazo máximo.
- **La semilla genera las hojas de ruta con la función interna** (`app.copiar_hoja_iwl`), sin sesión. La pública (`generar_hoja_de_ruta`) pide ser quien coordina.
- **Las capturas de una propuesta tienen su propia configuración** (`playwright.capturas.config.ts`), fuera de la suite. Dejan las imágenes en `docs/constancia/`.


## 2026-11-23 · Bloque 5: los diez arreglos de la primera revisión

- **Sin botón de Guardar en la lista de entrada.** «Todavía no» se guarda al elegirlo y «Ya lo tenemos» al terminar de subir el archivo; sin archivo no se guarda y dice «Falta el archivo». El acuse es un «Guardado» pequeño y la lista cambiada.
- **Los radios se dibujan en `globals.css`**, para toda la plataforma: el del navegador salía relleno de negro sin estar elegido. Sin elegir, un círculo vacío; elegido, un punto en el color de la marca. Es la acción, no un dato, así que el magenta vale.
- **El control de archivo es `<SelectorArchivo>`** (`components/ui/subida.tsx`), en castellano. El del navegador habla el idioma del sistema y no se traduce. Lo usan la lista y la evidencia de un hito.
- **«Verificar» y «No basta», los dos iguales.** «No basta» abre el comentario, obligatorio. Se guarda quién verificó y se enseña («Verificado por …») a quien verifica: dirección puede hacerlo en lugar del mentor y queda dicho.
- **El asistente enseña solo el paso en el que se está.** Los anteriores, en una línea con «Volver». El paso va en la dirección (`?paso=`): volver no borra nada y se puede enlazar.
- **Ajustar es aquí mismo:** la fecha de cada hito (`fecharHito`), un hito propio (`NuevoHito`, el de la pestaña Hoja de ruta) y quitar uno (un fundamental, solo dirección con motivo). Las fechas de los tramos no se ajustan desde el asistente: salen de la firma.
- **El paso 3 se bloquea con algo por verificar**, en pantalla y en la base (`annexes_guard_lista`). Proponer el Acuerdo también desaparece mientras tanto.
- **Las fechas salen de la firma.** Antes de firmar, de la fecha prevista de firma, que es lo que pide «Generar». Al firmar se corre todo a la fecha de verdad (`app.al_firmar_abrir_tramo`), **solo en la primera firma**: renovar el Anexo después no mueve una hoja de ruta en marcha.
- **Ningún hito más allá del plazo** (`milestones_guard_plazo`): «Fuera del plazo del programa», y solo dirección lo guarda. Es un guardián de autorización: sin sesión no se aplica, y tampoco cuando lo corre la propia firma.
- **El último día del plazo es la firma más sus meses menos uno**, y la misma cuenta está en `app.fin_del_plazo` y en `finDelPlazo` (`lib/tramos.ts`). El aviso de plazo vencido usa la de la base y recibe el día como parámetro, para probarlo sin tocar un Anexo firmado.
- **Lo cumplido al entrar va aparte** (`milestones.met_on_entry`): «6 cumplidos al entrar · 3 de 9 pendientes hechos». Ya estaba hecho; no es avance del programa.
- **El mentor principal se elige en el acta del comité** al preseleccionar, y entra con la compañía. En entrada ve la ficha, la lista y el asistente, y verifica. **El due diligence (puntos y documentos) es solo de IWL mientras la compañía está en entrada** (`app.ve_diligencia`). Lo que se hizo cuelga de la compañía, no de la persona: si se cambia el mentor, el nuevo lo hereda sin más.
- **La ficha de entrada (candidatura y decisión) sigue siendo de IWL.** El mentor no lee el embudo: ve la ficha de la compañía con la lista.

## 2026-11-23 · Bloque 5, segunda parte

- **Las fechas de los hitos se reparten a lo largo del tramo**, en el orden de la lista: primero lo pendiente de tramos anteriores, después lo del tramo. El último cae en el fin del tramo. Lo cumplido al entrar no lleva fecha: no hay nada que cumplir. Antes vencía todo el último día y no había ritmo.
- **Una fila de «Ajustar» es una línea:** título, fecha y «Quitar». Uno propio se quita al pulsar; uno fundamental abre el motivo debajo, y solo lo ve dirección.
- **«Etapa» pasa a «tramo» en todo lo que es hoja de ruta.** Se queda «etapa» donde significa otra cosa: la etapa de inversión de la compañía (pre-semilla, semilla, serie A), contra cuyo objetivo se mide el score técnico. Los nombres internos (`roadmap_stages`, `etapa`, `borrarEtapa`) no cambian.
- **Con archivo ya subido, la lista dice «Evidencia.pdf · Cambiar».** Subir otro tras un «No basta» lo devuelve a «Por verificar»; ya lo hacía la base y ahora hay prueba.
- **La cuenta de un tramo está en una sola función** (`cuentaTramo`, `lib/tramos.ts`), para el asistente y para el seguimiento.
- **Tras la firma, un hito fundamental lo cambia solo dirección, con motivo; uno propio, quien coordina** (`milestones_guard_tras_firma`). Cuenta como cambio el título, el criterio, la fecha o el tramo; el estado no, que es el día a día. Todo queda en el registro con el antes y el después: `hito_fundamental_cambiado`, `hito_propio_cambiado`, `hito_propio_anadido`. La fecha se cambia por `fechar_hito`, que lleva el motivo a los guardianes y corre con los permisos de quien llama. En pantalla va en la pestaña Hoja de ruta: «Fecha prevista» y «Quitar» en cada hito abierto, para quien le toca.
- **La sección I va en la copia del Anexo** (`app.contenido_anexo`): los tramos con sus hitos y el plazo. Al firmar, el disparador que corre las fechas va antes que el que copia, así que la copia firmada ya lleva las fechas de la firma.
- **El Anexo en PDF** (`/anexo/<id>`) se arma con esa copia si está propuesto o firmado, y con lo de hoy si es borrador. Lo firmado queda congelado también en el PDF. Se genera al pedirlo, con la sesión de quien lo pide: si no puede leer el Anexo, no hay PDF. No se guarda en Storage: no es un documento firmado por nadie, es una vista de uno.
- **Los textos de los hitos se cambian en Administración → Hoja de ruta.** Solo el título, el criterio y la evidencia esperada. Añadir o quitar hitos fundamentales del programa no se pidió. Cambiarlos no toca ninguna hoja de ruta ya generada: cada una lleva su copia. Los recorridos de antes, inactivos, ya no se enseñan.
- **El mentor ve una ficha de entrada recortada** (`ficha_entrada`): lo que presentó ella (sector, qué hacen, estadio declarado, socios, nombre de la prueba) y el resultado del comité con el estadio confirmado. Es una función y no una política porque la candidatura entera sigue siendo de IWL. Ve el nombre de la prueba, no el archivo: abrirlo pediría abrirle el almacén de candidaturas.
- **La decisión de incorporación enseña el mentor principal con un «Cambiar»** (`cambiar_mentor_principal`, solo dirección). Sustituye al principal que hubiera y lo deja en el registro. No es obligatorio para decidir.

## 2026-11-23 · Bloque 8 · El cierre: graduada o finalizada

- **Tres salidas, como columnas de `companies`:** `cierre` (graduada, salida, baja), `cerrada_on`, `cierre_motivo`, `cerrada_por` y `cerrada_at`. Una restricción las obliga a ir juntas, con motivo. La cierra `cerrar_compania`, solo dirección, con una fecha de hoy o antes.
- **No se cierra una compañía en entrada.** Si no sigue, es «no se incorpora», en su decisión, que ya existe.
- **Cerrar también la archiva.** Así sale de cada listado que ya filtraba las archivadas (cartera, en entrada, alta de personas…), sin repetir el filtro en cada uno. El embudo y la lista de compañías de Administración, que sí enseñaban archivadas, las quitan aparte.
- **La ve solo dirección**, porque `can_read_company` devuelve falso para todos los demás, equipo incluido. Como las demás políticas preguntan a esa función, desaparece en cadena: hitos, Anexo, horas… La ficha de una cerrada no se abre ni para dirección: la lleva al Histórico, porque la ficha tiene botones que la base ya no acepta.
- **Nadie la edita: es integridad, no autorización.** `coordina_company` y `can_write_company` son falsos con la compañía cerrada. Además, un guardián en sus tablas (hitos, tramos, Anexos, horas, aportación, documentos, due diligence, KPI, avances, miembros, lista de entrada, pilares) para también a la clave de servicio. Borrarla entera sí se puede: sus filas se van en cascada.
- **Sus avisos abiertos se cierran** al cerrarla.
- **La fundadora pierde el acceso y conserva sus documentos firmados.** `documentos_tras_cierre` le dice cuáles: el NDA aceptado y el Anexo firmado. El NDA se lee con su sesión: una política de Storage le deja ese fichero y nada más. El Anexo sale en PDF de su copia firmada (`anexo_firmado_tras_cierre`). Los ve en la pantalla de cuenta sin compañía, a la que ya llegaba al no poder leer la suya.
- **Graduada no comprueba que haya cerrado el tramo 4.** Si lo ha cerrado, el formulario la propone, y el aviso «listo para valorar si es invertible» lleva al cierre. La decisión sigue siendo de dirección.
- **No hay «reabrir».** No se pidió, y cerrar se presenta como sin vuelta atrás.

## 2026-11-23 · Reabrir, cerradas en la base, hitos fundamentales y la prueba del estadio · SUSTITUYE a «No hay reabrir» del bloque 8

- **Reabrir, solo dirección y con motivo** (`reabrir_compania`). Quita el cierre y vuelve como estaba: el cierre no tocaba ni la hoja de ruta, ni el equipo, ni el tramo, así que basta con borrar sus columnas. El archivo que puso el cierre se quita; si ya estaba archivada antes de cerrarla, sigue archivada. Se distingue porque el cierre archiva en el mismo instante en que cierra (`archived_at = cerrada_at`). Los avisos que se cerraron no se reabren. En el registro queda `compania_reabierta`, con el motivo y lo que fue el cierre, que en la fila ya no está.
- **El guardián de la fila cerrada deja pasar solo eso**, con una marca de sesión (`app.reabriendo`) que pone la función. Sigue siendo integridad: con la clave de servicio, quitar el cierre a mano sigue fallando.
- **Cerrada, solo dirección, en cualquier tabla: una política restrictiva** (`<tabla>_cerrada`) en cada tabla con `company_id`, otra (`<tabla>_cerrada_candidatura`) en cada una con `candidatura_id`, y a mano en `companies`, `candidaturas`, `comite_firmas` y el almacén de candidaturas. Una restrictiva se suma con «y además» a las que ya hay, así que no se ha reescrito ninguna política. La migración las pone recorriendo las columnas: **una tabla nueva con `company_id` necesita volver a correr ese bloque**, o una política igual a mano. En el almacén, el NDA de la fundadora sigue pasando, como se decidió en el cierre.
- **Retirar un hito fundamental no lo borra** (`retired_at`). Deja de salir en la lista de entrada y en las hojas de ruta que se generen; las que existen llevan su copia y no cambian. Un retirado se puede volver a usar.
- **Ordenar cambia el sitio con el de al lado**, en la base (`mover_hito_fundamental`), porque el orden es único por tramo y el cambio pasa por un hueco.
- **Un hito nuevo es fundamental y va al final de su tramo.** Detrás también de los retirados, que conservan su número.
- **La prueba del estadio se abre con la política de siempre del almacén**: el mentor es de la compañía y `puede_ver_expediente` ya le dejaba leer la carpeta de su candidatura. Lo que faltaba era el enlace: `ficha_entrada` da ahora la ruta, y la pantalla la firma con su sesión.

## 2026-11-23 · La guía va dentro del código · SUSTITUYE a «la guía se lee del disco en cada visita»

- **En producción la guía de dirección salió vacía**, con «Todavía no hay guía para tu papel», y todas las suites en verde. Se leía del disco en cada visita, un `catch` se tragaba el error y en local el disco siempre está.
- **Ahora `scripts/guia-generar.mjs` genera `lib/guia-textos.generado.ts`** en `prebuild` y en `predev`. Corregir el Markdown y desplegar sigue bastando, porque Vercel corre `prebuild`. El módulo se versiona para que tsc y las pruebas lo encuentren sin compilar. Una prueba unitaria falla si no coincide con los Markdown.
- **Se distinguen «tu papel no tiene guía» y «no hemos podido cargarla».** Lo segundo deja un `console.error`. Sin guía para un rol, ni la franja ni la entrada por `/` la ofrecen.
- **Lo único que sigue leyéndose del disco son las fuentes del PDF** (`lib/pdf.ts`). Viajan por `outputFileTracingIncludes` en todas las rutas, y si faltan el PDF falla con error, no en silencio.

## 2026-11-23 · Invertible: graduar exige los hitos marcados · SUSTITUYE a «Graduada no comprueba que haya cerrado el tramo 4»

- **Decisión de Rodrigo:** un proyecto es invertible cuando tiene validados los hitos de su hoja de ruta que condicionan invertible y la dirección lo confirma al graduarlo. Por defecto los llevan los cuatro fundamentales del tramo 4; ya venían así de la plantilla.
- **«Graduada» solo con todos los marcados en `cumplido`.** Un hito con la marca no puede quitarse la validación (`milestones_validacion_obligatoria`) y la fundadora no lo da por cumplido, así que cumplido es validado por quien coordina o revisa. Lo impone `app.guard_graduada` sobre `companies.cierre`: vale para `cerrar_compania` y también escribiendo la columna a mano con la clave de servicio. La pantalla desactiva la opción y dice cuántos faltan, con la misma cuenta (`hitos_para_graduar`, solo para dirección).
- **Sin ningún hito marcado tampoco se gradúa.** Que falten cero de cero no dice que sea invertible: dice que nadie lo ha medido. Si dirección quita la marca a todos en la plantilla, las hojas nuevas no se podrán graduar, y lo dice.
- **La marca la cambia dirección.** En la plantilla ya era así. En la hoja de una compañía, quien coordina puede crear un hito marcado (el formulario solo se lo ofrece a dirección), pero no quitarle la marca a uno que la tiene: sería graduar con un hito sin cumplir. `app.guard_marca_invertible`, de autorización: sin sesión no aplica.
- **Finalizada sigue libre**, con hitos pendientes o sin ellos.
- **El aviso del tramo 4 dice «Lista para graduar: confirma si es invertible».** Lleva al cierre, en la ficha.

## 2026-11-23 · El menú de arriba, en un botón por debajo de lg

- **Las pestañas iban en la fila de la marca con desbordamiento horizontal**, y en un móvil salían recortadas y montadas sobre la cabecera. Ahora, por debajo de `lg`, un botón «Menú» las despliega enteras debajo de la barra, en las filas que hagan falta, y se cierra al cambiar de página. El botón lleva la suma de los contadores de pendientes.
- **Las pantallas de IWL y de la fundadora solo enseñan la barra de arriba por debajo de `md`**, donde manda la lateral. A partir de `lg` las que la tienen siempre (guía, perfil, sin compañía) siguen con las pestañas en línea.

## 2026-11-23 · La hoja de ruta de la compañía: un resumen, borrador sin vencidos, cumplido solo validando

- **Un solo resumen arriba**: los cuatro tramos, una línea de avance, el plazo y las horas de IWL. El bloque «Hoja de ruta» con su recorrido, el «tramo que toca por calendario», los cuadritos y la barra se quitó: decía cosas distintas que el seguimiento. El tramo que se abre solo es el mismo que el resumen da por en curso, el primero sin cerrar. `components/linea-recorrido.tsx` se borró, porque ya no lo usaba nadie.
- **Antes de la firma, nada vence ni va con retraso.** Las fechas salen de la fecha prevista de firma y son orientativas. Si esa fecha ya pasó, se avisa para actualizarla, con enlace al asistente para IWL.
- **Lo cumplido al entrar va plegado al final de su tramo.** Lo que viene de tramos anteriores lleva la etiqueta «del tramo N».
- **Un hito se cumple validando su entrega, y lo impone la base.** El desplegable de estado se quitó, junto con `cambiarEstadoHito`. Con sesión, `cumplido` solo llega por el circuito: validar algo entregado, o entregar algo que no pide validación. Hay dos salvedades: lo cumplido al entrar (`met_on_entry`, verificado en la lista de entrada) y el hito societario cuando la compañía ya consta constituida, que lo cierra la propia base. Sin sesión no aplica, para la semilla y las pruebas. El hito societario también se cumple ahora entregando la escritura y validándola.
- **Los cuatro tramos son fijos**: ni «Añadir un tramo» (se quitaron `NuevaEtapa` y `crearEtapa`) ni «Borrar el tramo». Este último solo queda para una etapa antigua, sin número de tramo.
- **La etiqueta de etapa sale del estadio** (`etiquetaEtapa`): hasta firmar, la revisión de entrada (Diagnóstico o Due diligence); firmado, el programa (Incubación o Aceleración). Así en la cabecera, en la cartera y en Programa. La tabla de fases antigua sigue moviendo el bloque «Fase del programa» de la pestaña Programa.
- **Las casillas se dibujan como los radios**: vacías sin marcar y rellenas con la marca y un visto.

## 2026-11-24 · Reabrir un hito, «Borrador» antes de firmar y fuera las fases en Programa

- **Reabrir un hito cumplido** (`reabrir_hito`): el mentor principal de la compañía o dirección, con motivo de al menos diez caracteres. Vuelve a pendiente y conserva su evidencia. El motivo queda en su historial (un tipo nuevo, `reapertura`, que se lee «Reabierto») y en el registro (`hito_reabierto`).
  - A mano ya no se reabre: el guardián de `cumplido` pide la marca que pone la función.
  - Lo que devengó equity o liberó financiación sigue sin reabrirse.
  - Un hito que condiciona invertible de una compañía graduada no se reabre: antes hay que reabrir la compañía. Además, una cerrada no la edita nadie.
- **«El mentor de la compañía» es el principal.** Es quien coordina y valida; los secundarios acompañan. El equipo IWL sin ser dirección tampoco reabre.
- **Antes de la firma, cada tramo abierto dice «Borrador»**, en su tarjeta del resumen y en su cabecera.
- **En Programa se quitó la fila de fases antiguas.** Se queda el bloque del estadio, que es de donde salen el programa y los tramos. Esa fila no tenía fechas: solo los nombres de las fases y cuál estaba en curso.

## 2026-11-24 · Lo que sube Vercel se prueba · completa a «La guía va dentro del código»

- **La guía salió vacía en producción dos veces**, las dos con las suites en verde. La segunda, después de meterla en el código al compilar: `.vercelignore` excluía `*.md`, también `contenido/guia/`. Vercel compilaba sin ellos y el generador sobrescribía el módulo versionado con `{}`.
- **`.vercelignore` deja pasar `contenido/**/*.md`.**
- **El generador para la compilación** si falta la carpeta o alguno de los ficheros que nombra `FICHERO_GUIA`. Una compilación rota se ve; una guía vacía en producción, no.
- **`lib/vercelignore.test.ts` lee `.vercelignore`** con la semántica de `.gitignore` (la librería `ignore`, ya declarada como dependencia de desarrollo). Comprueba, fichero a fichero de los versionados, que no deja fuera nada de `contenido/`, `lib/fuentes/`, `app/`, `components/`, `lib/`, `public/` ni la configuración de la compilación. También comprueba que sigue dejando fuera las claves, la semilla local, la documentación y las pruebas.

## 2026-11-24 · Fuera las fases antiguas del programa

- **Las cuatro fases** (Acuerdo Marco, Due diligence conjunto, Incubación, Fin del programa) **no convivían con los cuatro tramos.** Ningún cálculo las usaba: ni los scores, ni los filtros de la cartera, ni la comparativa. Se elegían al dar de alta o al firmar y se enseñaban en la cabecera, la cartera, Programa, el Resumen y Administración → Compañías.
- **Se retiran la tabla `phases` y las columnas `companies.phase_id` y `milestones.phase_id`** (`20261129100000_fuera_fases`). Se recrean sin ellas, desde su definición actual en la base, el alta (`crear_compania`), las dos firmas del Acuerdo (`firmar_acuerdo` y `firmar_candidatura`, sin el argumento `p_phase_code`), el guardián de lo que fija IWL y la vista `admin_companias`.
- **«Por dónde va», en el Resumen, sale de los tramos** con `resumenDeTramos`, la misma función que el resumen de la pestaña Hoja de ruta: las cifras coinciden por construcción. Se borraron `lib/datos/avance.ts` y `components/avance-programa.tsx`.
- **La etiqueta de etapa** (Diagnóstico, Due diligence, Incubación, Aceleración) sale del estadio y de si hay Acuerdo firmado (`etiquetaEtapa`, 23 nov).

## 2026-11-24 · Un solo «invertible», y la guía dentro de su marco · SUSTITUYE al cálculo de invertible por umbrales

- **Invertible es la regla del 23 nov** (`estadoInvertible`, en `lib/scoring`): «Sí» solo graduada. Antes de eso, cuántos hitos marcados lleva validados («2 de 4 hitos»), o «Sin hitos marcados». Lo enseñan el Resumen, la fila de la Cartera (con «Lista para graduar» cuando están todos) y el informe técnico en PDF.
- **El contador «Invertibles» de la Cartera y la frase de la cohorte cuentan las graduadas de la cohorte.** Las graduadas están cerradas y solo las lee dirección, así que el número lo da `invertibles_de_cohorte`, solo a IWL.
- **Los umbrales de antes** (score técnico y de preparación, runway, hallazgos críticos, bloqueantes) **se quedan como señales**, en `evaluarInvertible`, sin decidir nada. Sus pasos llevan «Recomendado»; los de un hito marcado, «Para invertible» (`paraInvertible`). Al elegir Graduada, dirección ve «Antes de graduar, revisa:» con esas señales, sin que bloqueen. Las cifras van con coma decimal.
- **El reparto por bandas de preparación** se llamaba «Camino a invertible». Ahora es «Preparación de la cohorte», y dice que es una señal.
- **Las instantáneas** guardan `investable` con la regla nueva (graduada). Lo que guardaron antes se queda como estaba: es histórico.
- **`MarcoConMenu`**: el marco con la barra lateral, uno solo, que usan los grupos `(iwl)` y `(fundadora)`. Con `MarcoDeRol`, la guía y Mi cuenta se abren dentro del marco de quien mira. La candidata sigue con la barra de arriba. `/cambiar-contrasena` va sin marco a propósito: mientras no cambie la contraseña, el proxy no deja ir a otro sitio.

## 2026-12-25 · Los pasos del embudo los mueve la base, con la acción que los cumple · SUSTITUYE a «Pasar a»

Cada paso avanza por un disparador o una función, nunca por una pantalla: así vale lo mismo desde la ficha, un aviso o un script. Con sesión, cambiar `estado` a mano se rechaza, salvo descartar y reabrir donde se quedó.

- **El porqué viaja en una variable de la transacción** (`app.porque_paso`), que lee el disparador del histórico y se vacía al usarse. Quien provoca el paso va aparte (`app.actor_paso`), porque el acta la firma el servidor con la clave de servicio y sin eso el cambio saldría sin autor.
- **Abrir la ficha cuenta en el navegador**, al montarse, y no al pintarla en el servidor: Next precarga enlaces y la pasaría a «En revisión» sin que nadie la mirara. Solo la primera vez, para que corregirla a «Presentada» no se deshaga al volver a abrirla.
- **La que no ha pasado el filtro no se mueve**: abrirla es como se decide el filtro.
- **Corregir el paso** solo llega hasta «Comité de preselección». De ahí en adelante hay ficha, cuenta y firmas: saltarlo dejaría un paso sin lo que ese paso significa.

## 2026-12-25 · La cuenta de la preseleccionada y el mensaje de un descarte salen solos

Al cerrarse el acta, no con un botón después. Si la cuenta o el correo fallan, la firma no se deshace: queda en «Qué ha pasado» o en «Correos», con cómo repetirlo.

La contraseña temporal no se enseña en ninguna pantalla del embudo ni del Acuerdo. El enlace del correo basta, y si hace falta una, `npm run cuentas:nube -- --reponer`. Un mensaje de descarte con un hueco entre corchetes no se puede enviar: ya no lo relee nadie.

`dar_acceso_candidatura` rechaza un correo que ya sea de alguien de IWL: al crearse sola, la cuenta le habría cambiado el papel sin que nadie lo viera.

## 2026-12-25 · Fuera el proceso anterior del NDA; el enum y los datos, dentro

Desde el 22 de noviembre el NDA se acepta con una casilla al presentarse. Seguía viva la vía de antes: enviar el NDA, firmarlo con cuenta, contrafirmarlo, registrar uno firmado fuera, y firmar una candidatura desde su ficha sin pasar por los comités. En producción no quedaba ninguna, así que se quita (REVISION, 24 dic).

- **Los valores `nda` y `entrada` de los pasos se quedan**, y las columnas también. Quitar un valor de un enum obliga a recrear el tipo y todo lo que lo usa, y el historial de una candidatura antigua los nombra. Un guardián, `candidaturas_paso_retirado`, impide que nadie vuelva a entrar en ellos.
- **Ese guardián no se exime sin sesión.** Es de integridad: ninguna pantalla sabe qué hacer ya con una candidatura en esos pasos, la ponga quien la ponga.
- **La única puerta a la compañía es el acta de preselección.** Las pruebas que firmaban desde la ficha preparan ahora su compañía con un acta de verdad.

## 2026-12-25 · Personas y accesos: Internos por papel, Fundadoras por proyecto

- **La pestaña la decide el rol de la persona**, no sus proyectos: dirección, equipo, Niage y mentores en Internos; fundadoras, lectura externa y candidatas en Fundadoras. Quién cae en cada grupo está en `lib/personas.ts`, probado aparte.
- **«Sin proyecto» incluye a quien solo tiene uno descartado.** El descarte archiva la compañía pero conserva a su equipo, para que al reabrirla vuelva con él. Sin esa regla, su fundadora solo saldría al pulsar «Descartadas».
- **El panel cuelga de la lista y no de la fila.** Al cambiar el rol, la persona pasa de grupo o de pestaña y su fila se desmonta: el acuse se iría con ella.
- **Los paneles de alta y de contraseña solo se cierran con su botón** (`fijo` en `PanelLateral`). Enseñan una contraseña que no se vuelve a ver, y pulsar fuera o Escape se la llevaría.
- **El rol se cambia solo con «Cambiar el rol».** «Editar» también lo cambiaba, sin la comprobación que impide que dirección se lo quite a sí misma.
- **El último acceso es el más reciente entre la entrada y la última renovación de la sesión.** `last_sign_in_at` solo se mueve al entrar, y quien no cierra la sesión parecería llevar meses sin aparecer.

## 2026-12-25 · Versiones de la propuesta de Acuerdo

- **Propuesta y versión del Anexo son dos números.** La versión es el contrato: la 2 es una renovación. La propuesta es la vuelta de la negociación dentro de una versión: 1.ª, 2.ª… Se cuentan sobre las copias que la base hace al proponer (`lib/anexo-versiones.ts`).
- **Se acepta una propuesta concreta.** `aceptar_anexo` pide la copia que ella tenía delante. Con la página vieja abierta aceptaba cifras que no había leído.
- **Mientras IWL prepara otra, ella ve la última**, en solo lectura y con su PDF. El borrador sigue sin enseñársele. Antes, su pantalla decía que todavía no había propuesta.
- **La hoja de ruta queda fija con la propuesta enviada**, hasta firmar o volver a borrador (`guard_hoja_en_propuesta`). Es el apartado I del Anexo: si cambiaba después, se firmaba algo distinto de lo aceptado. Es de integridad, así que vale también sin sesión. Fijan el qué y el cuándo; el estado de un hito sigue moviéndose.
- **Con un Acuerdo ya firmado no se fija.** Proponer una renovación no puede parar el trabajo de una hoja de ruta viva: esa la gobierna `guard_hito_tras_firma`.
- **«Constituir la sociedad» entra y sale igual**: lo pone la situación societaria, no una persona editando la hoja.

## 2026-12-25 · Varios adjuntos al presentarse

- **Uno de cada tipo —prueba, deck, business plan— y hasta cinco más**, de 25 MB cada uno. La prueba sigue siendo una porque el filtro apunta a un documento concreto; lo que sobre va en «Otros».
- **Solo formatos que se pueden leer.** Es el único sitio donde sube archivos alguien sin cuenta, y quien los abre es el equipo. Antes valía cualquiera.
- **Los archivos elegidos viven en la pantalla, no en el `<input>`** (`ListaArchivos`). El navegador vacía ese control cuando el envío falla y no deja reponerlo.
- **Si el envío falla, lo subido se quita.** Si no, al reintentar saldría todo dos veces.
- **El tipo es lo que autoriza a la mentora.** Lo que genera la plataforma —NDA, actas— no lo lleva, y por eso no le sale.

## 2026-12-26 · Hoja de ruta para proponer, y demo como prueba

- **Sin hoja de ruta no se propone el Acuerdo.** Lo impide `guard_estado_anexo`, también sin sesión. Se mira al pasar de borrador a propuesto: lo que ya estaba enviado sigue su curso.
- **Cuenta cualquier hoja, no solo la de cuatro tramos.** A las compañías con etapas de antes el asistente no les genera otra; pedir tramos las dejaría sin poder renovar.
- **El vídeo entra como enlace, no como archivo.** Un documento o un enlace, con uno basta. `candidaturas.prueba_enlace_id` apunta al enlace igual que `prueba_documento_id` al documento. No se mira el tipo del enlace, porque ese campo lo escribe IWL a mano.
- **La demo se abre por su id y deja constancia**, como un adjunto. La mentora ve de qué web es, no la dirección. Los demás enlaces de la candidatura siguen siendo solo de IWL.
- **Solo `https://`**, y lo comprueba la base. No se comprueba que el enlace funcione.

## 2026-12-28 · El estado del acceso se lee del correo, y el enlace retenido lo saca dirección

Luciana creó una cuenta desde el bloque del Acuerdo y no vio nada: tener cuenta volvía falsa la condición que envolvía el formulario, y el mensaje se iba con él.

- **La línea sale del último `acceso_dado` en `correos`**, no de la respuesta del botón. Sigue ahí al recargar y la ve quien no pulsó. La frase está en `lib/acceso.ts`, y la usan la ficha, el Acuerdo y el alta paso a paso.
- **«Acceso enviado» solo se dice de uno que salió.** De un retenido o un fallo se dice «Acceso del … para …», con su estado al lado.
- **El enlace de un retenido se genera al pedirlo y no se guarda.** Quien lo tiene elige la contraseña de esa cuenta: por eso es solo de dirección, solo mientras ella no haya elegido la suya, y queda en «Qué ha pasado» antes de generarse.

## 2026-12-28 · El Acuerdo de mentor es la puerta, y la cierra la base

- **Sin las dos firmas, un mentor no ve ni toca ninguna compañía.** Lo dicen las funciones por las que ya pasaban las políticas (`can_read_company`, `coordina_company` y las demás), no una política nueva en cada tabla. Asignarle lo impide un disparador, también con la clave de servicio.
- **Contrafirma una sola persona, la elegida en Programa, desde su cuenta.** El texto nombra a quien tiene poderes; que lo pulsara otra persona de dirección dejaría una firma que no es de quien dice. Por eso las funciones de firma solo las llama el servidor, con la IP y el navegador de verdad.
- **El Acuerdo y su Anexo I son un texto, una huella y un PDF.** El Anexo I que lo sustituye es la misma sección de la plantilla de su propio Acuerdo, no la última: es parte de lo que firmó.
- **Mientras el Anexo I nuevo espera a IWL, vale el anterior.** Y si corrige antes de la contrafirma, el que había firmado se queda como retirado: no se borra nada.
- **La semana de los mentores que ya estaban empieza al guardar la primera plantilla que se puede firmar.** Contarla desde el despliegue les quitaba días en los que no había nada que firmar.
- **Un acta redactada antes de esta regla se cierra igual.** Si su mentor no ha firmado, la compañía nace sin él y queda en «Qué ha pasado». La decisión del comité no se para por eso.
- **Quien es de IWL o de Niage no lo firma**, aunque acompañe a una compañía: su relación con IWL es otra.

## 2026-12-30 · La propuesta de Acuerdo se lee y se firma en un solo sitio

La primera fundadora con una propuesta real no la encontró. Estaba en su pestaña, debajo de los hitos y con el título «Anexo de Programa».

- **Ella tiene su propia vista de la propuesta**, la primera de la página, y sale entera de la copia que se hizo al proponer. No de la hoja de ruta ni del Anexo de hoy: lee lo mismo que acepta y firma.
- **La plataforma no escribe el texto del Acuerdo.** Lo pone dirección en Programa, ya validado. Con huecos sin rellenar no se usa: la propuesta sale sin él, lo dice, y se firma fuera como hasta ahora.
- **El texto se congela al proponer**, dentro de la copia, con su huella. Cargar otra plantilla no toca lo enviado.
- **Aceptar y firmar son dos pasos.** La firma se ata a la copia: si IWL la cambia, hay que aceptar y firmar la nueva.
- **Cada firmante, desde su cuenta y una sola vez.** Dos personas no firman con la misma cuenta.
- **Contrafirma la misma persona que los Acuerdos de mentor**, después de todas las demás.
- **«Se ha firmado fuera de la plataforma» se queda**, para el notario o para alguien sin cuenta.

## 2026-12-30 · El enlace de la videollamada lo pone la base al confirmarse

- **En el disparador, no en la acción.** Una reunión se confirma por dos caminos: elige ella, o acepta IWL. En `app.guard_reunion` ninguno se lo salta, y ella no puede confirmar sin enlace.
- **La sala de quien propuso, y si no, Jitsi** con 128 bits al azar. La dirección no lleva el nombre de la compañía: la lee un tercero.
- **La sala fija vive en `salas_reuniones`, no en `profiles`.** El perfil lo leen las personas de una misma compañía, y con ese enlace se entra en cualquier reunión de su dueño.
- **Cambiar el enlace no es cambiar la reunión.** La fecha sigue igual y ella no vuelve a elegir. La invitación lleva el mismo identificador.
- **Cambiar la reunión sí borra el enlace**: al confirmarse la fecha nueva sale otro.
