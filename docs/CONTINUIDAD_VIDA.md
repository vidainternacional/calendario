# VIDA Internacional — Bitácora de continuidad

## Acabado de Planes y revisión previa a publicación · 16-12-2026

- Las tres secciones del editor reutilizan el estilo, iconos y desplegado de Publicados/Borradores/Crear. El listado de días comparte el estilo de borradores. Se retiró la papelera contextual de textos y subtítulos; la superior, el historial y el botón de página siguen disponibles.
- Se comparó el candidato y el despliegue público `9630d80`, no solamente la rama por defecto. El candidato acumulado trae cambios en Ministerios, Portal, Perfil, Buzón, turnos y avisos además de Planes. En particular, la pantalla Solicitudes del ministerio redirige a miembros no líderes y desaparece de sus herramientas, a diferencia del flujo actual; la aprobación sigue siendo una capacidad de gestión distinta.
- Supabase ccvida se consultó en solo lectura. Confirmados 11 ministerios en VIDA Santa Ana y 0 en VIDA Chalchuapa; no hubo escrituras ni migraciones. Producción obtuvo 782/790 en la regresión general y el candidato 817/830; los cinco fallos adicionales requieren clasificación antes de ampliar el despliegue.
- Los ajustes de interfaz se verificaron en Chromium táctil con datos simulados. Se deja únicamente un Preview. No se autoriza por inferencia publicar el candidato completo cuando la comparación de roles detecta un cambio; pendiente aislar Planes o normalizar y verificar los recorridos con los roles autorizados.

## Selección sin teclado y movimiento sin copia · 16-12-2026

- Un solo toque selecciona el texto o la imagen y deja el teclado cerrado. Dos toques sobre el texto abren la escritura; dos sobre un área libre permiten escribir ahí. Texto normal sigue siendo un acceso explícito a escribir y el teclado solo acompaña esa acción, no la manipulación.
- Al arrastrar texto se transforma el cuadro original con el texto y el recuadro juntos. No queda una copia atenuada ni un contorno inmóvil; el movimiento se confirma al soltar. El área del formato no cambia de altura entre seleccionar una imagen y seleccionar texto.
- Se retiraron las indicaciones dentro de los campos de título vacíos que parecían texto guardado. «Título del día» queda como etiqueta visible, fuera del campo. El título y los bloques reales se mantienen intactos. No se ha confirmado el origen de un título no vacío que desaparezca.
- Pruebas con Chromium táctil y datos simulados. Solo Preview de la rama de Planes; faltan los gestos con Safari físico. Sin cambios en datos ni producción.

## Menús del plan, propiedades de capa y arrastre directo · 16-12-2026

- Información del plan, Lectura principal y reflexión y Contenido de los días aparecen en tres botones horizontales. Inician cerrados y abren su información debajo de la fila.
- Cada día tiene su acción de edición a la derecha y, si está guardado y el plan es borrador, su acción Eliminar con confirmación. La hoja conserva Eliminar página por separado. Para evitar reapariciones de un día eliminado, se esperan los guardados de ese día antes de borrar y se ignoran los guardados obsoletos del editor anterior.
- En Capas, el lápiz permite cambiar nombre y color de cada objeto. Ambos datos aparecen en el listado y en la tarjeta que se arrastra; no alteran el texto o la imagen en la hoja.
- Un toque breve dentro del cuadro escribe; mantener pulsado y arrastrar mueve el cuadro sin cruz. Conserva el control de tamaño por separado.
- Solo Preview de la rama `agent/biblia-lectura-ficha-20261214`. Sin cambios de datos ni producción. Pendiente validar el gesto en Safari físico.

## Teclado, eliminación de página y arrastre visible · 16-12-2026

- Al abrir el teclado, el editor intenta llevar el cursor o la selección al centro del área visible, sin desplazar la barra fija. Texto normal conserva el ancho compacto y comienza centrado dentro de los márgenes.
- El pie del editor permite eliminar la página activa sin eliminar el día. Pide confirmación, conserva el fondo del día y las capas de las otras páginas, renumera las hojas y admite Deshacer/Rehacer. No permite borrar la única hoja ni eludir el bloqueo de capas.
- El tirador de texto toma el gesto antes y sigue la posición del dedo con mayor precisión. En Capas, una tarjeta flotante sigue el movimiento y el orden se confirma al soltar.
- Preview de la rama `agent/biblia-lectura-ficha-20261214`. Sin cambios en datos ni producción; pendiente la prueba con teclado real y gestos en Safari físico.

## Desplazamiento continuo y controles táctiles de Planes · 16-12-2026

- Las hojas de un mismo día se ven una debajo de otra tanto al editar como al leer. La barra del editor permanece fija; Añadir página agrega una hoja al final sin ocultar las anteriores. Se conservan la numeración, los datos y las capas de cada página.
- Texto normal comienza al 32 % del ancho útil junto al margen. El toque libre sigue empezando donde se toca y crece con lo escrito. Los controles de esquina tienen un área táctil mayor y registran los cambios de ambos ejes en el mismo gesto.
- En Capas, mantener pulsado el asa de seis puntos activa el arrastre vertical. La lista se desplaza al acercarse a sus bordes y el orden se guarda al soltar.
- Solo Preview de la rama `agent/biblia-lectura-ficha-20261214`. Sin cambios en datos ni producción. Pendiente confirmar el gesto en Safari físico.

## Composición libre, capas, páginas y compartir planes · 16-12-2026

- Texto normal usa los márgenes del libro. Tocar un área libre crea un cuadro ahí mismo que toma el ancho de lo escrito hasta el margen y luego crece hacia abajo. Los objetos se pueden arrastrar y superponer sin forzar una nueva fila. Texto conserva un control de esquina para mover y otro para redimensionar.
- Capas admite arrastre directo y fusión reversible sin rasterizar ni perder objetos. Los objetos fusionados se mueven juntos y se pueden separar para volver a editarlos por separado. Cada día admite más de una página; el lector mantiene objetos y orden de cada página.
- Las portadas de planes publicados en Planes de lectura ofrecen Compartir con el enlace directo al plan. Se conserva el acceso existente y los borradores quedan fuera.
- Solo Preview de VIDA, sin escrituras de datos ni cambios de producción. Pendiente gesto, compartido nativo y guardado en Safari físico.

## Fichas flotantes y transformación libre en Planes · 16-12-2026

- Fondos (degradados, galería, imágenes y temas) y Capas (objetos, imagen y márgenes) se abren en fichas retráctiles. La barra de texto sigue horizontal; sus estilos, colores y fuentes se seleccionan en fichas que se acomodan al espacio visible y se pueden cerrar. Las fichas no agrandan ni cortan la barra.
- Cuadros de texto con tiradores laterales, inferiores y de esquina para cambiar ancho, alto mínimo o ambos. El texto sigue creciendo si lo necesita; se conserva la posición dentro de los márgenes, funciona con historial y no cambia los tiradores ni el comportamiento de las imágenes.
- Sin cambios en producción ni base de datos. Pendiente comprobar teclado y gestos en Safari físico.

## Márgenes de libro, ancho y borrado directo en Planes · 16-12-2026

- La hoja usa el mismo ancho máximo y márgenes laterales del lector ya hecho, incluido el recuadro adicional de los fondos personalizados. Los tiradores permiten ajustar el ancho del cuadro de texto o la imagen por separado. El contorno de la imagen coincide con su tamaño y el arrastre de párrafos ya no dibuja una línea auxiliar.
- La papelera de la barra fija elimina el elemento seleccionado, incluido un subtítulo o una cita incrustada, y se puede deshacer. Se retira el botón bíblico fijo; el reconocimiento al escribir sigue abriendo el selector de citas.
- Sin cambios en los libros publicados, producción ni base de datos. Pendiente la validación en Safari físico.

## Texto libre en el lienzo de Planes · 16-12-2026

- Los párrafos se editan en cajas transparentes que crecen con el contenido. Solo la caja activa muestra una guía temporal; no aparece en la lectura. Enter al final del último párrafo añade otro cuadro; una selección o un cursor dentro del texto permite separar el párrafo, conservando formato y enlaces. Las listas y el salto suave conservan su comportamiento.
- El control Mover párrafo arrastra únicamente el texto y muestra el lugar de inserción. Permite ajustar la posición horizontal entre márgenes y ubicar el bloque entre párrafos sin tapar contenido. El movimiento conserva estilos y citas, y admite Deshacer/Rehacer.
- Sin escrituras de datos. Solo Preview de Planes; queda pendiente revisar el gesto y guardado en Safari físico.

## Fondos, citas y cuadros de texto en Planes · 16-12-2026

- Sobre bb77948, tocar una muestra de tema o fondo aplica o retira esa misma opción. En Imágenes se selecciona la ilustración y se confirma en la miniatura; se inserta como objeto, no como fondo. Capas identifica por separado fondo, texto, imágenes y cada cita incrustada.
- El icono bíblico ocupa el lugar del ojo rojo; Deshacer y Rehacer quedan a su lado, sin abrir Capas. Su selector y las acciones de los enlaces se muestran junto al texto dentro de la hoja. La barra horizontal comienza por tamaño y estilo. Los cuadros de texto nuevos respetan los márgenes sin conservar la posición del toque. El orden se modifica por bloques desde Capas. Se mantienen las medidas de los documentos ya guardados.
- Cambios solo para el Preview de Planes. Sin escrituras de datos ni cambios en Proyectos o producción. Falta prueba en Safari físico con un borrador y guardado autorizado.

## Edición táctil y exploración entre sedes · 16-12-2026

- Bajo el título del día se agrupan dos filas de iconos. Biblioteca con confirmación, ventanas con movimiento reducido según el dispositivo, posición y ancho de texto e imagen. La pulsación larga mueve imágenes entre bloques y el pellizco ajusta su ancho de 20 a 100 %.
- Inicio filtra las membresías por congregación y conserva las que aún no tienen sede. Explorar permite consultar otras sedes y solicitar ingreso aunque ya exista permiso de consulta. La solicitud sigue pendiente hasta que la resuelva el líder de ese equipo o un administrador.
- Sin cambios de datos ni de roles. Los 11 equipos sin vínculo se encuentran en Todas. Falta confirmar las sedes y los equipos de Chalchuapa antes de asociarlos.
- Chromium táctil simulado verificó inserción, arrastre horizontal, pellizco, formato, ancho y margen de texto en la vista previa. Prueba con equipos homónimos por sede y solicitudes simuladas. Regresión con 808 de 821 pruebas aprobadas, mismos 13 fallos previos. Pendiente validar en iOS físico y con equipos reales vinculados.

## Lienzo diario, planes anteriores y membresías por sede · 16-12-2026

- El lienzo inicial reserva 70 % de la altura para escribir. Dos filas de herramientas, búsqueda al escribir el libro, biblioteca emergente con 60 SVG e identidad y PDF plegables.
- Los 12 planes anteriores incorporan 116 ampliaciones en lectura y editor. Se conservan los textos de origen y tienen prioridad los bloques ya editados. Sin publicar ni sobrescribir días en la base.
- Inicio conserva las membresías aunque falte el vínculo de sede. Todas distingue equipos propios y disponibles. El filtro específico requiere vínculo real. Poder consultar un ministerio no acredita acceso al Centro Pastoral.
- Consulta de solo lectura en ccvida con 11 equipos activos, 40 inscripciones y ningún vínculo de sede. Pendiente confirmar la asociación de equipos. El indicador individual de acceso pastoral no acredita quién lo activó. Sin cambios de permisos.
- En Chromium móvil con datos simulados se verificaron cinco libros, Juan 3:16-18, selección de imagen para el día y para el plan y edición ampliada. Regresión con 807 de 820 aprobadas y los mismos 13 fallos anteriores. Pendientes la revisión editorial, la prueba con cuenta real y la PWA física.

## Edición de días, capacidad por turno y avisos del autor · 16-12-2026

Base de36fc4 con los cambios paralelos preservados. Lienzo blanco con Insertar, Formato y organización desplegables, sugerencias parciales y referencias completas, gestos para ubicar ilustraciones y ancho porcentual compatible con tamaños anteriores. Vista previa con versión, referencia y pregunta. Se mantienen historial y orden de bloques. Pruebas en Chromium con datos simulados para enlace Juan 3:16–18, arrastre de ilustración entre fragmentos en negrita, secciones y asignación de dos personas.

Una función por persona y turno nuevo fuera de Alabanza. Al editar se preservan asignaciones históricas existentes. Silenciar Me gusta y comentarios por separado desde Notificaciones de mis publicaciones. Los valores vida_video_push_like y vida_video_push_comment en metadatos de la propia cuenta prevalecen sobre la preferencia anterior vida_push_reacciones, por defecto se respeta el silencio previo. Los indicadores permanecen independientes y se revisan por video en cada dispositivo. Ningún cambio de permisos, tablas o datos de prueba. Pendientes push y persistencia reales. Sin cierre formal.

## Portadas ministeriales, congregación y pendientes de ayuda · 15-12-2026

Base READY ca2cf4b. Se ocultan Programación no musical y Solicitudes a miembros que no lideran, se protege el acceso directo a sus páginas, se preservan las responsabilidades especiales aprobadas de Alabanza y gestión administrativa. Portada de borde a borde sin esquinas, foto de perfil separada con reutilización del cargador existente, descripción debajo, avatar reutilizado en selectores, navegación del catálogo al perfil del ministerio. CSS aislado para permitir rebote nativo sin modificar layout general. Mostrar sede en ficha e identidad, filtrar equipos visibles del Inicio, Perfil, directorio y selector según congregación elegida (exploración explícita de todas permanece). No se retiran ni conceden membresías o liderazgo; la preferencia de sedes visibles para mensajes generales permanece independiente. Se conserva RPC vida_devocionales_visibles. Se elimina título duplicado de Centro de Estudios. Ayuda Solidaria unifica el indicador general con tareas enviadas/ofrecidas y conversaciones sin leer; guía por conversación concreta sin marcar leído al entrar al centro, incluye pendientes antiguos fuera de los 200 recientes. No se hace auditoría ni cambio transversal de otros módulos de badges. Pendiente de pruebas reales por rol, navegación iOS y confirmación de actualización de indicadores. GPS: existe vida_sedes.ubicacion y UI Administración > Sedes > Ubicación de los templos, ambas sedes sin coordenadas registradas en ese campo; no inventar ni cambiar GPS existente por evento. Se consultó ccvida solo en lectura. Reglas y Comunidad, separación de autorización para envío general a varias sedes y revisión de lectura privada quedan en docs/PROPUESTA_COMUNIDAD_REGLAS_SEDES_2026-12-15.md, sin aplicar migración, cambios de permisos de base o escrituras. Sin merge ni producción.

## Últimos ajustes de editor, turnos y reacciones · 15-12-2026

Base READY 263106c; main bc71ea7 al comprobar, rama 80 commits por delante y 0 por detrás antes de este bloque. Vista previa superior y secciones Información del plan / Contenido de los días plegables sin desmontar el editor, lienzo blanco amplio, sugerencia de referencias escritas con selector de rangos aprobado, arrastre de bloques con alternativa por posición y alineación/tamaño de imágenes, historial de bloques y formato. Programación de equipos no musicales con filas de personas y capacidades, validación de nuevas asignaciones, preservación de asignaciones históricas y Alabanza intacta. En mensajes, preferencia individual de push de reacciones en user_metadata. El autor puede cambiar solo su propia preferencia; no se utiliza para permisos. El envío comprueba esa preferencia; los indicadores consultan reacciones reales de publicaciones propias con JWT/RLS existente, se agrupan por video y se marcan al abrirlo, con lectura local por cuenta y dispositivo como los badges de videos. No se realizaron escrituras de datos, migraciones ni cambios de RLS. Sin push, el indicador se actualiza al abrir/reanudar la app y durante su consulta periódica, no se garantiza actualización en segundo plano en iOS. Pendiente probar con dos cuentas autorizadas y dispositivo instalado. Conservar PDF sin publicar hasta permiso. No merge ni producción antes de validar este Preview y revisar pruebas previas. Maestro intacto.

## Lienzo de días y perfiles ministeriales · 15-12-2026

Desde 861f57c. Edición ampliable con título, barra contextual superior, inserción en el cursor y lectura principal/reflexión plegables. Catálogo de 30 ilustraciones SVG, índices 0 a 11 conservados y 12 a 29 nuevos. Se probó en Chromium la inserción de la imagen 29 entre dos palabras con negrita, conservando ambas partes en la vista previa. Menú de herramientas con filas e iconos según Centro de Estudios. Sugerencias editables por ministerio y categoría musical solo en Alabanza al crear. Ninguna función se precarga en base de datos. PDF original de Samuel Cisterna sin publicar, pendiente de permiso de distribución y vinculación en almacenamiento privado. Sin cambios a datos ni a la publicación de planes.

## Galería, turnos y editor de planes · 15-12-2026

Desde f84ff73 en la misma rama. Conteos y compartir en miniaturas, aviso push al autor con suscripción activa, sin autoavisos. El propietario autorizó activar los turnos. Se aplicó en ccvida la migración 20261215152000_vida_turnos_ministerio con RLS y sin acceso anónimo (24 kB al crearla). La propuesta anterior se trasladó a migraciones. Sin asignaciones de prueba. Cada líder configura sus funciones antes de asignar personas. Alabanza conserva su programación.

Planes con acceso al libro solo si tienen PDF vinculado. Se encontró el original de 154 páginas, pendiente de autorización de distribución y vinculación privada. Ajuste del fondo al desplazar. Publicados, Borradores y Crear con vista previa, notas con formato, citas y doce ilustraciones SVG reutilizables. Sin cambios a la publicación definitiva ni al contenido aprobado. Chromium con datos simulados para galería, turnos, formato y citas. Regresión 802/813, mismos once fallos que en la referencia. Falta comprobar dispositivo instalado, push y persistencia con cuentas autorizadas. Sin cierre formal.

## Lectura, videos, buzón y turnos · 15-12-2026

Rama agent/biblia-lectura-ficha-20261214 desde 51000c7, revisión agrupada sin merge ni producción de la aplicación. Nuevas láminas SVG, tonos de lectura alineados al menú y carátulas elevadas sin mover el progreso. Centro de Estudios compacto. Preferencia local del lector en Planes, Hoy y citas de videos. Descripciones con detección de citas, miniaturas, compartir enlace y participación en vida_devocionales. Buzón con seguimiento tras primera respuesta. Autorizada y aplicada en ccvida la migración vida_interacciones, dos tablas nuevas con RLS (56 kB al crearlas, base de 241 MB antes del cambio). Se verificaron privilegios y lectura sin identidad. No se publicó contenido de prueba. Turnos privados de ministerios distintos de Alabanza preparados, sin escritura hasta autorización de la tercera tabla propuesta en docs/turnos-ministerio-propuesta.sql. No usar los calendarios públicos para estos turnos.

Build y TypeScript locales correctos. Pruebas 802/813, mismos 11 fallos que antes. Chromium móvil con datos simulados para temas, citas, conversación, comentario y selección de equipo. Faltan pruebas reales por audiencia, buzón anónimo, iOS instalado, borradores y voz. Confirmar SHA en el alias y aprobación visual. Maestro, producción de la app y PR #324 intactos.

## Centro de lectura · ajustes en revisión · 14-12-2026

Rama agent/biblia-lectura-ficha-20261214 desde 432f13e. Tema temporal en html/body y menú, paleta de constancia, campana contraída al guardar, selección elevada y desplegables de pasajes del editor con la fuente bíblica existente. Compilación local y 13 pruebas de Planes correctas. Chromium móvil con datos simulados comprobó temas, salida, campana y carrusel. Las 36 enseñanzas pasan conversión y recuperación en memoria. Con node --test --test-isolation=none hubo 799 de 813 correctas y los mismos 14 fallos que en la base. Sin aprobación final, merge, publicación en producción ni escrituras en bases. Confirmar SHA del Preview, iOS/PWA instalada, audio y borrador con datos de prueba autorizados. Se mantiene voz nativa y bloqueo de publicación interactiva en Preview. PDF y derechos pendientes. Sin cambios en maestro ni PR #324.

## Planes · centro de lectura y creación interactiva · 14-12-2026

Solicitud combinada: 36 días con citas dentro del texto y comparación horizontal independiente por pasaje; se conservan los textos de los planes 2/3 y los 14 episodios del primero. Ilustraciones centradas antes del subtítulo, ampliadas desde el PDF original (8 anteriores y 4 adicionales), con integración al fondo mediante mezcla de color, no son SVG vectoriales. Ajustes persistentes por cuenta de claro/sepia/oscuro y tamaño, accesibles desde catálogo y día, sin modificar el tema global; reproducción de enseñanza y pasaje con pausa/continuación, preferencias compartidas con Biblia y selección automática de la mejor voz española disponible en dispositivo. Cabecera centrada del versículo diario con reflexión específica de los 12 versículos existentes antes de los accesos Biblia/Estudiar; recordatorio y estudio integrado conservados. Editor pastoral por bloques (subtítulo, texto, imagen, cita), inserción en cursor, reordenar, vista previa y carga explícita de la enseñanza de las series actuales para editar en borrador. Compatible con texto previo; usa el campo devocional existente con un prefijo versionado, máximo 200000 caracteres por día y validación de imágenes; no hay escritura de datos realizada por el asistente. Se bloquea la publicación de bloques desde Preview porque producción comparte la base y su lector previo no los reconoce. No se modifica RLS ni permisos. Pendiente probar guardado con un borrador, voz en dispositivos, contraste y comparación móvil; PDF original y derechos de distribución siguen pendientes. Maestro, producción y cotejo Codex intactos.

## Planes · recorrido ilustrado del misterio · 14-12-2026

Se amplía exclusivamente el primer plan conforme al capítulo 1 del libro suministrado (pp. 15–78), 14 episodios con introducción al misterio a partir de Colosenses, Efesios y 1 Corintios, pasajes desplegables en la exposición, términos originales existentes, ocho ilustraciones extraídas y atribuidas, aplicación y enlace narrativo al día siguiente. Conserva los otros 22 días de los planes 2/3, el progreso y las rutas. Nueva guía versionada, no sincronizada con el editor; aclarar el avance previo al cambio antes de producción. PDF completo y derechos de distribución pendientes. Sin cambios DB, RLS, maestro, merge ni producción. Ver docs/planes/misterio-recorrido-ilustrado.md.

## Planes · texto directo y estudio de términos · 14-12-2026

Por corrección explícita del usuario se sustituye la presentación de las 14 lecciones del primer plan por la secuencia y palabras de su guía entregada: cuatro módulos, títulos, pasajes, exposición, aplicación y desafío. Se retiran marcas numéricas de citas sin bibliografía y formato Markdown, sin sustituir el texto doctrinal. Los planes 2/3 conservan 12/10 días: nueve lecciones usan los temas textuales correspondientes, las otras trece son desarrollo complementario directo basado en el material ya preparado. El lector y catálogo usan theological-guide.ts; se conservan los registros originales en Supabase y los IDs de progreso. Advertencia: las marcas de días anteriores no certifican haber estudiado el nuevo temario; revisar antes de producción. No se cambió el editor pastoral ni sincronizó la nueva guía con sus campos almacenados; pendiente decidir persistencia editable antes de merge. Pasajes adicionales se abren con la misma versión bíblica y las mismas rutas de Biblia/Estudio. Palabras explícitas tselem, demut, hamartia, baptizo, kairos, cronos y abba consultan el lema exacto en el pasaje de origen y reutilizan BibleVerseWords, sin modificar el comportamiento normal. Visor PDF con flechas, gesto en franja inferior y transición; depende del visor nativo. PDF de 154 páginas y 8.27 MB localizado en chat, copyright reservado, no alojado ni enlazado; falta vincular archivo autorizado en Centro Pastoral. Sin nuevos permisos, escrituras en Supabase, merge ni producción.

## Planes · guía teológica de las prédicas · 14-12-2026

Se integra la guía maestra de 14 temas entregada por el propietario como complemento de los 36 días existentes (14/12/10), con exposición teológica y exegética, aplicación al discipulado y desafío por día. Se preserva la estructura del libro, devocionales editables, referencias principales, calendario, navegación y progreso. Nuevos énfasis: dos árboles, naturaleza del pecado, sustitución, Cristo en nosotros, bautismo y autoridad, kairos/cronos, tres P, amor/temor, semáforo, perdón y esperanza. La fuente complementaria se identifica separadamente y los índices numéricos sin bibliografía no se presentan como citas verificadas. No se alteran datos, permisos, PDF original, maestro ni producción. Mapa de integración: docs/planes/guia-teologica-integracion.md.

## Planes · lector editorial, arte y flujo de libros · 14-12-2026

Tres planes existentes: titular centrado y pasaje primero, enseñanza visible sin alternar modos dentro del día, ampliaciones originales para 36 días basadas en páginas del PDF. Conserva devocional guardado, reflexión, versión elegible y progreso. El catálogo conserva prioridad, agrega mini ilustración y botón Lectura completa del libro debajo de Comenzar; ficha carbón #30343a. Editor pastoral: imágenes comprimidas de carátula e ilustración en creación/edición y vínculo PDF desde edición, con confirmación de autorización. Supabase ccvida: tres columnas opcionales (portada_imagen, ilustracion_imagen, libro_pdf_path) y límites, verificadas; sin cambios a RLS, claves ni datos previos. Archivo del libro no existe en storage ni biblioteca y declara derechos reservados; no se alojó. Se usa bucket privado existente, ruta exacta por plan y firma temporal solo para cuenta activa y plan publicado; falta prueba con PDF autorizado. La página de lectura ofrece guía completa de 36 días como alternativa claramente identificada, no el libro. NVI preferida en serie si disponible y no hay elección local; fallback real RV1909. Flujo futuro documentado en docs/planes/flujo-libros-pdf.md. Maestro intacto; no merge ni producción de código.

## Planes · contraste mate y conexión del catálogo · 14-12-2026

Usuario aprueba título y descripción; solicita únicamente espacio antes del temario y columnas más centradas, ficha negra mate con llama naranja, racha amarilla, porcentaje y barra de avance del dorado al verde según porcentaje real. Se mantienen los indicadores, temas y portadas existentes. Diagnóstico: la rama aislada carecía de configuración pública específica ccvida, a diferencia de la rama anterior; se añadieron solo NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY de ccvida con target preview y gitBranch agent/biblia-lectura-ficha-20261214, IDs Vo6WrTQCKybnx6tW y jsDNuQrHG6zWGsRI. Reversión: retirar esas dos variables específicas y recompilar la rama. No se cambiaron variables generales, otras ramas, claves de servidor, RLS ni producción. Los tres planes publicados siguen primero por prioridad servidor/cliente; la visualización autenticada en el dispositivo aún requiere validación. Preview anterior 2d3878b READY.

## Planes · presentación editorial y serie VIDA · 14-12-2026

El usuario autoriza los ajustes visuales del catálogo en el Preview fijo. Tablero con degradado amarillo hasta barra de progreso contrastada, inferior negro mate; titular editorial serif centrado, cuerpo sans, duración y porcentaje discretos; temario compacto en dos columnas, títulos largos ocupan todo el ancho y más de seis se despliegan. Las doce descripciones semilla se amplían según el temario real, sin sustituir futuras ediciones del creador. Tres portadas vectoriales propias con sello VIDA y motivos de cruz, agua/Espíritu y regreso al hogar; prioridad idéntica en servidor y cliente, selección inicial de la primera y acceso separado para retomar. Consulta SQL con rol authenticated confirma 15 planes y 36 días nuevos; alias anterior ab2399d READY. No se reprodujo el fallo visual del dispositivo; se fuerza frescura del catálogo y actualización al entrar, sin cambiar RLS, credenciales ni contenido. Referencias tipográficas: Google Design / Choosing Web Fonts y Material Design / Typography. La revisión global de titulares se deja para una fase posterior. No se toca maestro, producción de código ni cotejo de Codex.

## Planes · publicación, tablero y lectura completa · 14-12-2026

El propietario autoriza publicar los tres planes del Misterioso plan de Dios. Supabase ccvida confirma publicado=true para los tres y 36 días exactos; no se cambian otros registros. Preview anterior 12ad10c READY y alias verificado. El Centro Pastoral mantiene filtro de autor para pastor y catálogo completo para administrador, sin cambios de permisos. Catálogo elimina carátula repetida, usa temario horizontal numerado y despliegue opcional, descripción completa y tablero terracota de métricas reales. Se incorpora modalidad guiada o lectura del ejemplar propio, con calendario continuo de las 154 páginas del PDF de Samuel Cisterna (copyright reservado), sin distribuir ni almacenar el PDF; el lector puede abrir su archivo local o usar su ejemplar físico, y conserva el mismo progreso. Pendiente compilación y validación visual, incluido visor nativo móvil. Sin cambios al maestro ni merge/producción de código.

## Planes · incorporación autorizada · 14-12-2026

Supabase ccvida: añadida version_biblica (RV1909 predeterminada), 3 borradores de sistema, 36 lecturas verificadas, 12 planes anteriores continúan publicados. Sin cambios RLS ni progreso. Editor pastoral y lector conectados al campo nuevo; catálogos y permisos existentes preservados. Se corrige colisión entre icono Map y constructor Map de Estudio. Pendiente compilación y validación de Preview fijo; producción intacta. Publicación editorial aún no autorizada.

## Biblia y Planes · continuidad y serie editorial · 14-12-2026

Lectura guarda el versículo visible aparte del seleccionado; navegación explícita consume la referencia de URL. Se conservan pestaña, desplazamientos, comparador, selección de nota, historial de hasta 30 búsquedas y resultados de Estudio en memoria al navegar dentro de la app, por usuario; no promete sincronización entre dispositivos, restauración de cursor/undo ni resultados tras recarga total. Planes: versión del lector por plan y dispositivo desde el catálogo disponible, con rango exacto y devocional intacto; portada seleccionada mayor, descripción completa, temario y progreso real. Tres planes y 36 días originales preparados en JSON, aún no publicados. Versión recomendada por autor e importación requieren autorización explícita de DB; propuesta documentada. API de libros e imágenes externas no configuradas. Preview fijo, validación pendiente. Sin cambios de datos, RLS, maestro ni producción.

## Hoy / Planes de lectura · reapertura visual autorizada · 14-12-2026

El propietario autoriza expresamente reabrir Bloque 1 para los ajustes solicitados. Se conserva el maestro sin cambios hasta aprobación documental. Hoy muestra el versículo del día, acceso Biblia, Estudio integrado desplegable y catálogo real con portadas gráficas originales (iconos y motivos vectoriales), carrusel, filtros, búsqueda, racha y continuación del plan. El catálogo completo y Hoy reutilizan las mismas consultas de lectura ya aprobadas, sin alterar tablas, permisos, progreso, devocionales ni rutas de días. El recordatorio conserva la hora entera existente y permite presentación AM/PM o 24 h, con verde y campana amarilla activos. Estudio reutiliza el componente y motor de Biblia, comparte referencias recientes por usuario en sessionStorage de la misma pestaña del navegador, sin guardar resultados ni notas nuevas ni sincronizar entre dispositivos; al entrar en Biblia se recupera la última búsqueda explícita. Referencias UX: YouVersion Discover Plans y Apple Books (catálogo/continuidad). Mismo alias fijo de Preview; pendiente compilación y validación visual. No se toca producción ni cotejo de Codex.

## Biblia · jerarquía de notas explicativas · 14-12-2026

El propietario acepta el resto de la interfaz por el momento y solicita reducir las explicaciones de la ficha. Se añade tamaño relativo de 75 % para notas contextuales, explicaciones de cotejo, aclaraciones de concordancia y contenido secundario de Otros sentidos y detalles, sin modificar títulos de acciones, textos bíblicos, palabra original ni significado principal. Mismo alias de Preview. El propietario también solicita una reestructuración de Hoy/Planes de lectura; se identifica como Bloque 1 COMPLETADO Y APROBADO (maestro, 2026-11-16). Se mantiene sin cambios hasta autorización explícita de reapertura visual, preservando catálogo, progreso, devocionales, permisos y recordatorios. No se modifica el documento maestro.

## Biblia · continuidad de pestañas y evidencia de concordancia · 14-12-2026

Se mantienen montadas las cuatro vistas tras su primer acceso y se ocultan sin destruir su estado. Estudio solo inicia consulta nueva mediante búsqueda o acción explícita de versículo; conserva selección de apartado, resultados y búsquedas recientes (carrusel horizontal, máximo 30 en sesión). Comparar conserva sus resultados al alternar y Notas conserva el mismo editor y guardado. Solo al regresar a una pestaña ya visitada se restaura su posición anterior, no se fuerza desplazamiento en la primera entrada ni al pedir un estudio nuevo. Se desactivan eventos del marcador fuera de Leer; la ficha queda oculta al alternar. Estudio elimina caja del contenido, centra botones y aumenta legibilidad. Concordancias: consulta de mismo identificador, muestra ocurrencia original verificada; resalta español únicamente mediante dictamen RV1909 validado por huella de texto y grupos alineados; sin alineación explícita avisa y no inventa resaltado. Otros sentidos al final, después de concordancias y consulta de original. Sin cambios de bases, permisos, datos, cotejo o centro principal. Mismo alias fijo; pendiente compilación y validación visual.

## Biblia · Estudio compacto, Comparar y Notas integradas · 14-12-2026

El propietario solicita botones compactos con iconos bajo los versículos estudiados, un panel inferior desplegable, contraste de nombres de versiones en modo oscuro y Notas sin abandonar Biblia. Se sustituyen acordeones de StudyResult por cuadrícula compartida de tres columnas bajo todos los versículos seleccionados con un único apartado activo y títulos completos al abrirlo; se conservan resultados, consultas y fuentes. Los nombres de versiones usan texto claro violeta/índigo en oscuro y mayor tamaño/peso en los tres temas; se compactan controles del comparador sin alterar consultas. Causa de Notas: la pestaña enviaba la selección a sendNoteGroup y router.push; ahora solo cambia vista y monta BibleNotesWorkspace embedded con el usuario actual, compartiendo guardado y sincronización originales. Las acciones explícitas de crear/enviar nota conservan su flujo anterior. Ancho del lector estable en las cuatro pestañas. Se añaden pruebas de interfaz y alcance. Mismo alias de Preview; no se toca producción, datos, conexiones ni cotejo de Codex. Pendiente compilación y validación visual.

## Biblia · alineación de Estudio y pestañas sin desplazamiento · 14-12-2026

El propietario confirma que Estudio ya abre dentro de Biblia en el Preview d3bae517 READY. Solicita eliminar Volver a leer, centrar la interfaz y no reubicar la pantalla al cambiar de pestaña. Se elimina exclusivamente el desplazamiento programado de Estudio (entrada y restauración de scroll), se usa Leer para regresar y se centra el panel con el mismo espaciado que Comparar. Se preserva navegación explícita a concordancias, buscador y alcance local. Se actualizan regresiones de navegación. Mismo alias fijo; sin cambios en producción, permisos, datos o cotejo. Pendiente compilación y validación visual.

## Biblia · eliminar navegación antigua de Estudio · 14-12-2026

El Preview f753bd02 estaba READY, pero el propietario confirmó que Estudio enviaba al centro externo. Causa verificada en la ruta real app/(app)/biblia/page.tsx: BibliaDeepStudyEnhancer interceptaba en captura los clics del grupo Leer/Estudio/Comparar/Notas y ejecutaba router.push hacia /estudios/profundo, antes de React. Se retira su montaje e importación en Biblia; ambos accesos quedan controlados por BibliaClient y Estudio integrado. La pestaña manual reinicia su buscador incluso cuando ya está abierta, sin consultar el motor. Estudiar desde versículos mantiene el alcance local. Se añade regresión de la ruta real y un recorrido de navegador con servicios ficticios (pendiente ejecución). Dirección fija de trabajo: https://calendario-git-agent-biblia-lectura-f-b07351-vida-internacional.vercel.app/biblia (alias de rama, no URL inmutable de deployment). Se preservan PR 324, producción, bases, conexiones y centro principal. El CI global anterior fallaba en pruebas de middleware/Inicio/Avisos ajenas a este cambio; no se intervienen. Pendiente verificar compilación y destino del alias, y validación visual del propietario.

## Biblia · buscador y alcance de Estudio · 14-12-2026

La pestaña Estudio abre el buscador en reposo; el submenú Estudiar abre automáticamente solo los versículos seleccionados del capítulo visible. Se puede elegir versículo activo, selección exacta o capítulo completo con referencias explícitas; las listas y rangos se consultan por referencia, sin sustituirlos por el primer versículo. El buscador utiliza el mismo motor interno, con consultas secuenciales, progreso, cancelación al salir y secciones inicialmente plegadas. No se alteran las selecciones globales, favoritos, notas, comparador ni Centro de Estudio principal. Autorización expresa del propietario: se reasociaron por metadatos (sin obtener valores) NEON_BIBLE_LEXICON_DATABASE_URL, NEON_BIBLE_TEXTS_DATABASE_URL y VIDA_BIBLE_READ_BACKEND, exclusivamente Preview, desde la rama cerrada y fusionada agent/biblia-favoritos-palabras-20261203 (PR 323) hacia agent/biblia-lectura-ficha-20261214. Las tres asignaciones fueron verificadas. Reversión: devolver gitBranch al origen. No se tocaron conexiones del PR 324, producción, permisos ni datos. API_BIBLE_KEY sigue solo en producción, fuera de esta autorización. Pendiente validar build y consulta autenticada de léxico y estudio en nuevo Preview.

## Biblia · Estudio integrado y fondo de ficha · 14-12-2026

En la rama aislada agent/biblia-lectura-ficha-20261214 se sustituye el enlace Estudiar del versículo por apertura de la pestaña Estudio dentro de Biblia. Se reutiliza analizarPasaje, la evidencia y los paneles existentes; el Centro de Estudio principal permanece intacto. El lector conserva versión, selección y posición al volver a Leer. Los apartados empiezan cerrados y los tres temas conservan contraste. La ficha oscurece ligeramente su fondo en claro, oscuro y sepia y permite reintentar errores de consulta. Diagnóstico de configuración sin leer secretos: el Preview anterior 19b67383 compiló READY, pero esta rama no dispone de las tres variables de lectura editorial de Neon asignadas específicamente a la rama del PR #324; API_BIBLE_KEY figura solo en producción. No mover variables ni alterar conexiones sin autorización. La disponibilidad real del léxico en este Preview continúa sin certificar; no es un fallo editorial demostrado. Sin cambios en cotejo, bases, permisos, maestro ni producción. Pendientes build y validación visual del nuevo bloque.

## Biblia · correcciones de lectura aisladas · 14-12-2026

Rama separada del commit publicado 9630d80c. El cotejo y el PR #324 permanecen a cargo de Codex. Se prepara la consulta del catálogo, capítulos, comparador y concordancias por la ruta existente de VIDA (incluidas ediciones API.Bible); la comparación con numeración no cotejada ofrece texto de contexto identificado de la edición, sin usarlo como equivalencia, marcador ni dictamen. La ficha conserva el tema y el anclaje, refuerza el contorno, recalcula la altura disponible y mantiene visible el encabezado al desplazar contenido. Si falta glosa española, se distingue la glosa fuente de una traducción aprobada. No se incorporan nuevos dictámenes ni datos, ni se toca main o producción. Pendiente comprobar build, pruebas y Preview del head de esta rama; no se declara validación visual.

## Cuaderno y RV1909 · segunda tanda verificada · 14-12-2026

La barra inferior del Cuaderno ya usa la paleta de Biblia en Notas y en su ruta sin conexión. El defecto se reprodujo en Chromium con el código publicado: Biblia se veía oscura y Notas mostraba blanco. Con la corrección pasaron 18 recorridos de contraste a 390 y 1024 px en claro, oscuro y sepia, además del control de Calendario con sus colores habituales. Pasaron 18 regresiones de Cuaderno y navegación.

Quedaron completos **Sofonías, Jonás, Joel, Malaquías y Miqueas** con **333 versículos visibles y 8.407 posiciones nuevas con dictamen**. Se registraron 5.446 vínculos individuales, 2.019 posiciones en expresiones, 868 sin equivalente individual y 74 ambiguas. El paquete RV1909 acumula **28 de 66 libros completos, 3.661 versículos y 75.514 posiciones**. Conserva íntegros los dictámenes anteriores.

Se contrastaron las **7.045 partes hebreas de 334 referencias de corpus** con TAHOT y Neon. Malaquías 1:13 conserva por separado «qué» y «trabajo» dentro de la expresión hebrea. En Jonás, el proveedor de RV1909 deja vacío 1:17, comienza 2:1 con el pez y reúne dos segmentos hebreos en 2:10. El lector aplica ese mapa en RV1909 cuando falta un mapa aprobado. La ficha comprueba la versión, el texto y la secuencia de morfemas. [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Texto de Jonás 2](https://bible.helloao.org/api/spa_r09/JON/2.json)

Pasaron la compilación local, la regeneración exacta del paquete y 26 consultas de fichas en Chromium con tamaños de teléfono y tableta. Pasaron 137 de 138 regresiones de Biblia, Cuaderno, navegación, Calendario y sedes. Persiste la prueba histórica que espera la caché `v2.4` con el servicio en `v2.5`. Los recorridos autenticados de producción, Safari/iOS y la PWA instalada siguen pendientes.

Los dictámenes, comprobantes y fuentes por capítulo están en `/workspace/cotejo_rv1909_integral/revision/`. `revision/tanda-02` conserva las instantáneas españolas y las verificaciones. El propietario autorizó una sola publicación al concluir la tanda. El bloque reúne la barra inferior, ambas tandas y la corrección ya publicada de Calendario. [PR #324](https://github.com/vidainternacional/calendario/pull/324)

## Calendario · corrección de carga en producción · 14-12-2026

A petición del propietario se publicó la corrección pendiente de carga de calendarios y eventos. El dominio habitual sirve el despliegue **READY** `dpl_2nvcu7sUQtFhsFt4W2hEi29ab3rM` del commit `0e229f7ec1c8216e71b332d1a905d84a4e7fc666`. La proyección identifica la relación directa del evento con su ministerio, que era ambigua para PostgREST. Conserva las mejoras publicadas de Biblia y Cuaderno y sus 18 libros RV1909. El despliegue anterior `dpl_BpRqbsGfXKBKEWico4YpByGQtASg` queda como punto de reversión. [Calendario](https://calendario-vida-internacional.vercel.app/calendario) · [Vercel](https://vercel.com/vida-internacional/calendario/deployments/dpl_2nvcu7sUQtFhsFt4W2hEi29ab3rM)

Pasaron VIDA Guardrails, la compilación de Vercel, 26 regresiones de Calendario y sedes, y el recorrido aislado en Chromium móvil de eventos principales, compartidos y apertura por enlace con su ministerio. Portada, acceso, manifiesto y servicio PWA respondieron HTTP 200, y las rutas privadas redirigieron al acceso. La consulta inicial de errores del despliegue no devolvió registros. El recorrido autenticado en producción continúa pendiente.

La corrección también se incorpora a la rama local que contiene la tanda bíblica completa, de modo que se conserve en la siguiente publicación. El PR #324 permanece abierto en borrador.

## RV1909 · primera tanda de cinco libros · 14-12-2026

Quedaron completos **Lucas, Abdías, Hageo, Nahúm y Habacuc** con **427 versículos y 8.724 posiciones nuevas con dictamen**. En Lucas se añadieron los capítulos 20–24, con 265 versículos y 4.781 posiciones. Abdías aportó 562 posiciones, Hageo 1.015, Nahúm 1.069 y Habacuc 1.297. La cobertura local de RV1909 es de **23 de 66 libros completos, 3.328 versículos y 67.107 posiciones**. El lector distingue correspondencias revisadas, expresiones, diferencias textuales y casos ambiguos o sin equivalente individual.

Se contrastaron 3.173 ocurrencias hebreas con TAHOT de STEPBible y Neon. Las 302 diferencias en indicadores de unión de Habacuc producen las mismas formas visibles al aplicar la lógica de unión del lector y normalizar Unicode. La ficha admite el morfema concreto de la ocurrencia hebrea. Por ejemplo, en Habacuc 2:4, «en», «su» y «fe» señalan tres partes de una misma palabra. Las dos apariciones de «poseerán» en Abdías 1:20 tienen dictámenes distintos. Se conserva cada registro del paquete publicado. [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Pasaron la compilación de producción local, TypeScript y 65 regresiones de Biblia y Cuaderno. En Chromium aislado pasaron 25 fichas de Lucas y 38 recorridos de hebreo a 360 y 820 px. La suite ampliada pasó 92 de 95 pruebas y repitió los tres fallos de liderazgo y Avisos de la referencia, que pasó 91 de 94. Siguen pendientes Safari/iOS y la PWA instalada.

Los dictámenes, originales, comprobantes y huellas por capítulo están en `/workspace/cotejo_rv1909_integral/revision/`. En `revision/tanda-01` se conservaron las instantáneas españolas y las pruebas de este avance. La tanda queda en la rama local del PR #324. La siguiente tanda editorial se retoma en **Sofonías 1:1** y continúa con Jonás, Joel, Malaquías y Miqueas. [PR #324](https://github.com/vidainternacional/calendario/pull/324)

## Biblia y Cuaderno · publicación en producción · 14-12-2026

El propietario autorizó publicar el bloque pendiente. El dominio habitual sirve el despliegue de producción **READY** `dpl_BpRqbsGfXKBKEWico4YpByGQtASg` del commit `28892b0ab4fb1c88400e30abd75e97a52c1eea06`. Incluye la corrección de contraste del Cuaderno, 2 Pedro, 1 Juan, Marcos y Lucas 1–19. El paquete RV1909 publicado reúne **18 libros completos, 2.901 versículos y 58.383 posiciones con dictamen**. El PR #324 sigue abierto en borrador. El despliegue anterior es `dpl_GLVyebVCGQF9FUeNgpH4dg4P74kU`. [Producción](https://calendario-vida-internacional.vercel.app/biblia) · [Vercel](https://vercel.com/vida-internacional/calendario/deployments/dpl_BpRqbsGfXKBKEWico4YpByGQtASg) · [PR #324](https://github.com/vidainternacional/calendario/pull/324)

Portada, acceso, manifiesto y servicio de PWA respondieron HTTP 200. Biblia, Cuaderno y Calendario redirigieron al acceso sin sesión. La consulta inicial de errores del despliegue no devolvió registros. Pasaron Vercel y VIDA Guardrails. CI temporal repitió los tres fallos históricos de autenticación, actualización de Avisos en Inicio y retorno a Avisos en la PWA. Siguen pendientes los recorridos autenticados de producción, Safari/iOS y la PWA instalada. [Guardrails](https://github.com/vidainternacional/calendario/actions/runs/49198770724) · [CI temporal](https://github.com/vidainternacional/calendario/actions/runs/49198770739)

El propietario pidió consolidar el siguiente cotejo en tandas de cinco libros completos. La primera empieza con **Lucas 20:1** para cerrar Lucas y sigue con Abdías, Hageo, Nahúm y Habacuc. Los dictámenes y huellas por capítulo permiten reanudar el trabajo entre sesiones. Se mantienen en local los avances parciales de la tanda.

## RV1909 · Lucas 15–19 cotejados · 14-12-2026

Se incorporaron **191 versículos y 3.614 posiciones** de Lucas 15–19, con 2.228 vínculos individuales, 1.108 posiciones en expresiones, 173 sin equivalente individual y 105 asociadas a variantes textuales. El lector local acumula **18 de 66 libros completos, 2.901 versículos y 58.383 posiciones con dictamen**. Se mantuvieron todos los dictámenes anteriores. La revisión explica, entre otros ejemplos, «parabién» en 15:6, «tilde» en 16:17, «pésame» en 17:4, «longánime» en 18:7 y «cuatro tanto» en 19:8.

Se regeneró el paquete y coincidió byte por byte. Se comprobaron todas las posiciones y huellas de los 886 versículos de Lucas 1–19 y el rechazo de otras versiones o secuencias originales alteradas. Pasaron la compilación local de producción y 33 consultas de las nuevas fichas en Chromium aislado. La suite de Biblia y Cuaderno pasó 105 de 106 pruebas. Se confirmó que el servicio de la PWA y la prueba histórica de caché `v2.4` conservan exactamente los archivos del punto de partida, donde el servicio ya usaba `v2.5`. Queda pendiente el recorrido en Safari/iOS y la PWA instalada.

Los archivos `LUK-{15..19}-verificado.{json,tsv}`, `LUK-*-continuacion.revision` y las fuentes cotejadas están en `/workspace/cotejo_rv1909_integral/revision/`. El siguiente punto es **Lucas 20:1**, con las fuentes de los capítulos 20–24 ya contrastadas con TAGNT. GitHub confirmó el PR abierto en borrador con `191aa9cf`, y el bloque queda en la rama local. [PR #324](https://github.com/vidainternacional/calendario/pull/324) · [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

## RV1909 · Lucas 14 cotejado · 13-12-2026

Se incorporaron **35 versículos y 722 posiciones** de Lucas 14. Los dictámenes registran 435 vínculos individuales, 229 posiciones en expresiones, 44 sin equivalente individual, 10 variantes, una diferencia de corpus y tres posiciones ambiguas. El lector local alcanza **18 de 66 libros completos, 2.710 versículos y 54.769 posiciones con dictamen**. Desde el punto de partida en Marcos 12 se revisaron 915 versículos y 18.697 posiciones, 3,50 veces el avance de Marcos 6–11.

El paquete se regeneró con coincidencia byte por byte y conservó todos los dictámenes previos. Se verificaron las huellas y posiciones de los 695 versículos de Lucas 1–14. Pasaron la compilación local de producción y ocho consultas nuevas en Chromium aislado, incluidas «hidrópico», «asno», «cielos», «adobará» y «muladar». La suite de Biblia y Cuaderno conserva el resultado de 105 pruebas aprobadas de 106, con la expectativa histórica de caché `v2.4` frente a la versión `v2.5` del servicio. Safari/iOS y la PWA instalada siguen pendientes.

La evidencia de Lucas 14 queda en `/workspace/cotejo_rv1909_integral/revision/LUK-14-*`. El siguiente capítulo es **Lucas 15**, con las fuentes originales disponibles y contrastadas. La corrección del Cuaderno y el cotejo quedan en la rama local del PR. [PR #324](https://github.com/vidainternacional/calendario/pull/324) · [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

## RV1909 · Lucas 13 cotejado · 13-12-2026

Se incorporaron **35 versículos y 746 posiciones** de Lucas 13. Los dictámenes registran 464 vínculos individuales, 223 posiciones en expresiones, 40 sin equivalente individual y 19 con variantes textuales. El lector local alcanza **18 de 66 libros completos, 2.675 versículos y 54.047 posiciones con dictamen**. Se preservaron todos los registros previos y se comprobaron las huellas, las posiciones y el rechazo de otros textos para los 660 versículos de Lucas 1–13. Pasaron siete consultas de Lucas 13 en Chromium aislado, entre ellas «estercole», «porfiad» y «mediodía», y las variantes de «hipócrita» y «día».

Las fuentes, dictámenes y huellas se guardaron en `/workspace/cotejo_rv1909_integral/revision/LUK-13-*`. La revisión editorial se retoma en **Lucas 14:1**, con los originales de Lucas 14–24 ya contrastados con TAGNT. Este avance se conserva localmente en la rama del PR. [PR #324](https://github.com/vidainternacional/calendario/pull/324) · [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

## RV1909 · Marcos completo y Lucas 1–12 · 13-12-2026

El bloque reúne **845 versículos y 17.229 posiciones con dictamen nuevo**, 3,22 veces las 5.347 del bloque anterior de Marcos 6–11. Abarca Marcos 12–16 y Lucas 1–12. Se registraron 10.988 vínculos individuales, 4.919 posiciones dentro de expresiones, 771 sin equivalente individual, 444 con variantes textuales, 63 con diferencias de corpus y 44 ambiguas. El lector local acumula **18 de 66 libros completos, 2.640 versículos y 53.301 posiciones con dictamen**.

Se verificaron las huellas y todas las posiciones de Marcos y Lucas 1–12. El paquete conservó cada dictamen anterior y su regeneración coincidió byte por byte. Se comprobó que el lector descarta los dictámenes si cambia la versión o la secuencia de formas originales. Pasaron la compilación local de producción, 54 consultas de fichas y los 18 recorridos de contraste del Cuaderno en Chromium aislado. La suite de Biblia y Cuaderno pasó 105 de 106 pruebas. Sigue fallando el caso histórico que espera la caché `v2.4` con el servicio en `v2.5`. Safari/iOS y la PWA instalada siguen pendientes.

Los dictámenes, estados del texto y huellas están en `/workspace/cotejo_rv1909_integral/revision` en los archivos `MRK-{12..16}-verificado.{json,tsv}` y `LUK-{1..12}-verificado.{json,tsv}`, con sus fuentes correspondientes. Para reanudar en **Lucas 13:1**, ya están contrastadas 9.863 ocurrencias de Lucas 13–24 con TAGNT, de las que 8.747 forman la secuencia base de VIDA. Esa comprobación de las fuentes precede a la revisión editorial de las correspondencias en español. El bloque y la corrección del Cuaderno quedan en la rama local del PR. Producción sigue sirviendo `191aa9cf`. [PR #324](https://github.com/vidainternacional/calendario/pull/324) · [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

## RV1909 · Lucas 1–7 cotejados · 13-12-2026

Se incorporaron **352 versículos y 7.070 posiciones de Lucas**. Los dictámenes distinguen 4.533 vínculos individuales, 2.040 posiciones en expresiones, 296 sin equivalente individual, 153 con variantes, 36 con diferencias de corpus y 12 ambiguas. El lector local acumula **18 libros completos, 2.367 versículos y 47.435 posiciones**. Esto suma 11.363 de las 16.041 posiciones nuevas que constituyen el mínimo para el bloque de publicación junto con la corrección del Cuaderno.

Se comprobó el rechazo de otras versiones y de secuencias originales alteradas, y se conservó cada dictamen de Marcos y los demás libros. Pasaron 24 consultas de Lucas en Chromium aislado. Se verificaron, entre otras, la paz y la buena voluntad en 2:14, los nombres que cambian de versículo en la genealogía, «Galilea» y «Judea» en 4:44 y «justificaron» en 7:29. La compilación pasó con Lucas 1–6. El intento con WebKit de escritorio se detuvo por bibliotecas del sistema ausentes. Safari/iOS y la PWA instalada quedan pendientes.

Las fuentes de Lucas 1–12 están cotejadas por forma, orden, Strong base y morfología en `/workspace/cotejo_rv1909_integral/revision/LUK-{1..12}-{neon,estados-neon}.json`. Los dictámenes y comprobantes de Lucas 1–7 están en ese directorio. El siguiente capítulo es **Lucas 8**. Los cambios permanecen locales en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324). [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

## RV1909 · Marcos completo y cotejo de Lucas 1–2 · 13-12-2026

Se incorporaron **220 versículos y 4.293 posiciones revisadas** de Marcos 12–16. Los dictámenes distinguen 2.648 vínculos individuales, 1.222 posiciones en expresiones, 265 sin equivalente individual, 140 con variantes, 16 ambiguas y 2 con diferencias de corpus. El lector local reúne **18 de 66 libros completos**, con 2.015 versículos y 40.365 posiciones. Marcos aporta 678 versículos y 13.321 posiciones.

Se comprobaron las huellas y todas las posiciones de Marcos, se conservó íntegro el paquete anterior y se verificó que los dictámenes se descarten si cambia la versión o la secuencia de palabras original. Pasaron la compilación local y 13 consultas del lector en Chromium aislado, incluidas «blancas», «Abba», «sabachthani» y las variantes del final de Marcos. La suite de Biblia y Cuaderno pasó 105 de 106 pruebas. Persiste la expectativa de la caché `v2.4` cuando el servicio utiliza `v2.5`. Pasaron nuevamente los 18 recorridos de contraste de Cuaderno. Siguen pendientes Safari/iOS y la PWA instalada.

Lucas 1–2 tiene **132 versículos y 2.373 posiciones revisadas y certificadas**, guardadas para el siguiente tramo de integración. Se contrastaron los seis primeros capítulos de Lucas con la secuencia de TAGNT y se separaron las ocurrencias que el lector conserva como variantes. La evidencia está en `/workspace/cotejo_rv1909_integral/revision`, con los archivos `MRK-{12,13,14,15,16}-verificado.{json,tsv}` y `LUK-{1,2}-verificado.{json,tsv}` y sus fuentes correspondientes. [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

El bloque autorizado para la siguiente publicación suma **6.666 de las 16.041 posiciones nuevas** tomadas como mínimo. Se retoma en **Lucas 3:1**. El avance y la corrección de contraste permanecen en la rama local del [PR #324](https://github.com/vidainternacional/calendario/pull/324).

## Cuaderno · contraste de notas y editor · 13-12-2026

Al abrir una nota, una regla antigua forzaba la paleta clara y el esquema nativo de controles, incluso cuando Biblia estaba en oscuro o sepia. Se retiraron esos estilos de color y el Cuaderno usa la paleta activa para el título, el cuerpo, el buscador, los campos y la placa de Nueva nota. Las etiquetas e iconos de Detalles, Datos de predicación y Edición conservan sus colores con contraste para cada tema.

Pasaron la compilación local y 18 recorridos de Chromium con el editor real y servicios aislados. Incluyen entrada desde la pestaña de Biblia, ruta propia y montaje en la URL offline, en dos tamaños y tres temas. Se probó crear y editar una nota ficticia. La suite de regresión pasó 102 de 103 pruebas. La expectativa histórica de la versión de caché `v2.4` sigue fallando porque el servicio usa `v2.5`. Quedan pendientes Safari/iOS y la PWA instalada.

El propietario autorizó publicar el Cuaderno corregido junto con el siguiente avance de RV1909 cuando esté verificado. El objetivo de ese bloque parte de las 5.347 apariciones del bloque de Marcos 6–11 y busca alcanzar entre 16.041 y 21.388 apariciones nuevas. Se mantiene el trabajo local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324) mientras continúa el cotejo.

## RV1909 · Marcos 6–11 cotejados · 13-12-2026

Se incorporaron **266 versículos y 5.347 posiciones** en un solo bloque. Los dictámenes distinguen 3.276 vínculos individuales, 1.496 posiciones en expresiones, 313 sin equivalente individual, 221 con variantes, 39 con diferencias de corpus y 2 ambiguas. Marcos cuenta con **458 de 678 versículos** incorporados. El lector local acumula **17 de 66 libros completos, 1.795 versículos y 36.072 posiciones con dictamen**.

Se contrastaron 4.799 ocurrencias griegas con las filas numeradas de TAGNT. De ellas, 242 figuran como variantes en VIDA. Entre los casos revisados están la ejecución de Juan, situada en 6:28 de RV1909 y al final de 6:27 de VIDA, los hurtos y adulterios que cambian de versículo en 7:21–22, el término arameo «Ephphatha» de 7:34 y la mención del ayuno en 9:29. Las fuentes, dictámenes y huellas están en `/workspace/cotejo_rv1909_integral/revision/MRK-{6,7,8,9,10,11}-verificado.{json,tsv}` con sus archivos de origen. [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Pasaron la compilación local, 60 regresiones de Biblia y Cuaderno y 25 consultas de fichas en Chromium aislado. El lector verificó las huellas y posiciones de los 458 versículos de Marcos incorporados, rechazó el uso de los dictámenes con otra versión o con un corpus alterado y conservó los dictámenes anteriores. Queda pendiente la prueba en Safari/iOS.

Se contrastó la secuencia de las 3.775 ocurrencias de Marcos 12–16 con el corpus de VIDA, con 166 variantes separadas. El punto de reanudación editorial es **Marcos 12:1**. Los archivos `MRK-{12,13,14,15,16}-neon.json` y `MRK-{12,13,14,15,16}-estados-neon.json` contienen esas fuentes. El avance queda local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324).

## RV1909 · Marcos 1–5 cotejados · 13-12-2026

El lector local incorpora **192 versículos y 3.681 posiciones con dictamen** de Marcos 1–5. Se verificaron 2.252 vínculos individuales, 1.098 posiciones en expresiones, 208 sin equivalente individual, 90 asociadas a variantes y 33 con diferencias de corpus. El paquete acumulado reúne **17 de 66 libros completos, 1.529 versículos y 30.725 posiciones**. La cuenta incluye los cinco capítulos revisados de Marcos.

Se contrastaron **3.295 ocurrencias griegas** con las filas numeradas de TAGNT por forma, orden, Strong base y morfología. VIDA conserva 140 de esas ocurrencias como variantes. Los dictámenes documentan la llegada a casa en RV1909 3:19 y VIDA 3:20, la diferencia de «barquitos» en 4:36, «gadarenos» en 5:1 y la expresión aramea de 5:41. Las fuentes, revisiones y huellas quedan en `/workspace/cotejo_rv1909_integral/revision/MRK-{1,2,3,4,5}-verificado.{json,tsv}` y sus archivos de origen. [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Pasaron la compilación local, 60 regresiones de Biblia y Cuaderno y 21 consultas en Chromium aislado. Se verificaron las huellas y posiciones de los 192 versículos, el rechazo de otras versiones y de un corpus alterado, y la conservación de todos los dictámenes previos. Queda pendiente Safari/iOS.

El siguiente punto editorial es **Marcos 6:1**. Ya se cotejaron las fuentes de sus 56 versículos y 1.035 ocurrencias originales, con 58 variantes separadas. Se guardaron en `MRK-6-neon.json` y `MRK-6-estados-neon.json` en el mismo directorio. Este avance queda local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324).

## RV1909 · 1 Juan completo · 11-12-2026

Se incorporaron los cinco capítulos de **1 Juan**, con **105 versículos y 2.383 posiciones con dictamen**: 1.579 vínculos individuales, 637 posiciones en expresiones, 86 sin equivalente individual, 17 diferencias de corpus y 64 variantes. Con 2 Pedro, el lector local reúne **17 de 66 libros completos, 1.337 versículos y 27.044 posiciones**. Las huellas del texto y del corpus impiden aplicar los dictámenes a otra versión o a otra secuencia original.

Se contrastaron con TAGNT las 2.198 ocurrencias ordenadas de 1 Juan, incluidas 60 que VIDA conserva como variantes. El cotejo documenta «vuestro gozo» en 1:4, el desplazamiento de «hijitos» de RV1909 2:13 al 2:14 de VIDA y la ampliación de los testigos en 5:7–8 del Textus Receptus. El saludo desplazado queda con explicación en la ficha de RV1909 y su ocurrencia conserva la referencia 2:14 de VIDA. La evidencia y sus huellas están en `/workspace/cotejo_rv1909_integral/revision/1JN-{1,2,3,4,5}-verificado.{json,tsv}` con las fuentes y los dictámenes de cada capítulo. [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Pasaron la compilación local, 60 regresiones de Biblia y Cuaderno y once consultas de 1 Juan en Chromium aislado. El paquete de los 17 libros se regeneró desde sus recibos y coincidió byte por byte con el archivo del lector. El siguiente punto editorial es **Marcos 1:1**. Las 740 ocurrencias de Marcos 1 ya se contrastaron con TAGNT por forma, orden, Strong base y morfología, y 35 están separadas como variantes. Las fuentes para reanudar se guardaron en `MRK-1-neon.json` y `MRK-1-estados-neon.json` dentro del mismo directorio. 2 Pedro y 1 Juan quedan en local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324). Producción sirve la corrección de la ficha registrada más abajo.

## RV1909 · 2 Pedro completo y primer capítulo de 1 Juan cotejado · 11-12-2026

Se incorporaron al lector local los tres capítulos de **2 Pedro RV1909**, con **61 versículos y 1.494 posiciones con dictamen**. Se distinguen 757 vínculos individuales, 522 posiciones en expresiones, 173 sin equivalente individual, 28 con diferencias de corpus y 14 con variantes. El paquete local reúne **16 de 66 libros completos, 1.232 versículos y 24.661 posiciones**. Se verificó la huella de cada versículo y se conservó cada dictamen previo.

Se contrastaron 1.112 ocurrencias de 2 Pedro con las filas numeradas de TAGNT por forma, orden, Strong base y morfología. Entre los casos cotejados figuran «no dejaré» en 1:12, «nubes» y «verdaderamente» en 2:17–18, «nosotros» en 3:9 y «serán quemadas» en 3:10. El lector da a cada testimonio su tratamiento propio. En 2:5, «otras siete personas» corresponde al ordinal que cuenta a Noé como el octavo. Evidencia en `/workspace/cotejo_rv1909_integral/revision/2PE-{1,2,3}-{continuacion.revision,verificado.json,verificado.tsv,neon.json,estados-neon.json}`. Pasaron la compilación local, 60 regresiones de Biblia y Cuaderno y diez consultas del lector en Chromium aislado. [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Se cotejó además **1 Juan 1** con 10 versículos y 219 posiciones, incluidas las lecturas «os escribimos» y «vuestro gozo» de 1:4. El capítulo queda en `/workspace/cotejo_rv1909_integral/revision/1JN-1-verificado.{json,tsv}` con las fuentes y el dictamen por aparición, fuera del paquete hasta completar el libro. Las 2.198 ocurrencias almacenadas de sus cinco capítulos ya están contrastadas con TAGNT. El siguiente punto editorial es **1 Juan 2:1**. Trabajo local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324), pendiente Safari/iOS.

## Biblia · ficha móvil y explicaciones publicadas · 11-12-2026

El propietario autorizó publicar `191aa9cfbcef32a7e89302fac1cb381e32442929`. Vercel confirma el despliegue **READY** `dpl_GLVyebVCGQF9FUeNgpH4dg4P74kU` en el dominio habitual. Incluye la adaptación de la ficha al área visible, la explicación de posesivos y artículos, la expresión de «atienda» en 1 Reyes 1:2 y el original interactivo. El PR #324 sigue abierto en borrador. El cotejo vigente en producción corresponde a **15 libros completos**. [Producción](https://calendario-vida-internacional.vercel.app/biblia) · [Vercel](https://vercel.com/vida-internacional/calendario/deployments/dpl_GLVyebVCGQF9FUeNgpH4dg4P74kU)

Portada, página de acceso, manifiesto y servicio de PWA respondieron HTTP 200. Biblia redirigió al acceso sin sesión. La consulta inicial de logs no devolvió errores ni fallos fatales. Pasaron VIDA Guardrails y la compilación de Vercel. CI temporal repitió los tres fallos registrados de autenticación, Avisos en Inicio y retorno a Avisos en la PWA. El flujo histórico de compatibilidad de Favoritos volvió a fallar. Pendientes la revisión autenticada en producción y Safari/iOS. Para una eventual reversión, el despliegue anterior es `dpl_4jhURXLosaqnSoad7XApVyZ5TfqR`. [Guardrails](https://github.com/vidainternacional/calendario/actions/runs/48870611442) · [CI temporal](https://github.com/vidainternacional/calendario/actions/runs/48870611459)

## Biblia · expresiones, posesivos y ficha dentro de la pantalla · 11-12-2026

La ficha del lector se ajusta al área visible real del navegador al abrirse, al desplazarse y cuando cambia el tamaño de esa área. Se conserva el anclaje cuando hay espacio. Si queda poco espacio junto a la palabra, la ficha usa el espacio disponible de la pantalla y el contenido largo se desplaza por dentro.

Se comprobó «atienda» en 1 Reyes 1:2 en NTV, NVI, NBLA y LBLA. La ficha comprueba el fragmento español tocado y las tres formas hebreas de las posiciones 9–11 cotejadas con STEPBible TAHOT y el corpus aprobado de Neon. Presenta la expresión hebrea, su transliteración y el sentido «estar al servicio del rey», con la explicación literal «estar delante del rey». Para `H8159` se añadió «atender / prestar atención» como sentido de estudio atribuido a TAHOT, en cuya lectura de Éxodo 5:9 se usa de esa manera. [1 Reyes 1:2 en las traducciones consultadas](https://www.biblegateway.com/passage/?search=1%20Reyes%201%3A2&version=NTV%3BNVI%3BNBLA%3BLBLA) · [STEPBible Data y licencia](https://github.com/STEPBible/STEPBible-Data)

La ficha distingue «el» de «él» y muestra qué palabra completa lleva un componente como «su/sus», con su forma, transliteración y significado disponibles. Se confirmó en lectura de Neon que un mismo identificador puede existir en hebreo y arameo. La consulta del lector ahora selecciona la glosa del idioma y lema de la ocurrencia. En el original interactivo se conserva el texto completo cuando sus formas se pueden situar en la secuencia de la fuente. Las formas con posición inequívoca siguen siendo consultables. Se conserva el acceso al original cuando falta un enlace en la traducción.

Pasaron la compilación local de producción, 60 regresiones de Biblia y Cuaderno, y los recorridos en Chromium aislado en tres tamaños y tres temas. El recorrido adicional comprueba una apertura cerca del borde superior, los cambios de área visible y los ejemplos de 1 Reyes. Este bloque es local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324). Sigue pendiente la revisión en Safari/iOS. El cotejo editorial completo de RV1909 permanece en **15 de 66 libros**. Se retoma en **2 Pedro 1:1**.

## Biblia · selección, marcas y original en producción · 11-12-2026

El propietario autorizó publicar el commit `5e925effb5eb50cae507f39166064c1185fec640`. El dominio habitual de VIDA sirve ese commit desde el despliegue de producción **READY** `dpl_4jhURXLosaqnSoad7XApVyZ5TfqR`. Incluye el resaltado persistente al cerrar Seleccionar, la limpieza de marcas del capítulo, el texto original interactivo y las nueve correspondencias puntuales de 1 Reyes 1. También incorpora 1 Pedro RV1909, para un total de 15 libros completos y 23.167 posiciones con dictamen dentro de esos libros. Siguiente punto editorial **2 Pedro 1:1**. El [PR #324](https://github.com/vidainternacional/calendario/pull/324) sigue abierto en borrador. [Producción](https://calendario-vida-internacional.vercel.app/biblia) · [Vercel](https://vercel.com/vida-internacional/calendario/deployments/dpl_4jhURXLosaqnSoad7XApVyZ5TfqR)

Pasaron la compilación de Vercel, VIDA Guardrails, 57 regresiones locales de Biblia y Cuaderno y los recorridos en Chromium aislado en tres tamaños y tres temas. Portada, acceso, manifiesto y servicio de PWA respondieron HTTP 200. El lector redirigió al acceso sin sesión. La consulta inicial de logs del despliegue no devolvió errores ni fallos fatales. Quedan pendientes la revisión autenticada y Safari/iOS. CI temporal repitió los tres fallos documentados de autenticación, Avisos en Inicio y reanudación de Avisos en la PWA. El flujo histórico de compatibilidad de Favoritos volvió a fallar antes de ejecutar trabajos. El despliegue anterior para una eventual reversión es `dpl_8aXccVtZdgdaema86szL2yz97JED`. [Guardrails](https://github.com/vidainternacional/calendario/actions/runs/48865586625) · [CI temporal](https://github.com/vidainternacional/calendario/actions/runs/48865586617)

## Biblia · selección, marcas y consulta del original · 11-12-2026

Al desactivar **Seleccionar versículos**, se cierran las acciones y la comparación puntual. Los versículos conservan el resaltado, la selección acumulada y el acceso desde **Mis marcas → Seleccionados**. En ambas pestañas se pueden incluir o excluir todos los elementos de las acciones de la lista. **Seleccionados** conserva **Marcar todos**. En **Marcados**, **Quitar todas las marcas** pide confirmación para el capítulo abierto. También se puede quitar cada marca por separado. Se conserva la nota y se guardan los cambios con la sincronización habitual.

La palabra consultada se destaca en el texto de lectura mientras su ficha está abierta. La ficha muestra el sentido disponible, la forma original y la transliteración, con Strong en segundo plano y las fuentes en los detalles plegados. Se retiraron el versículo español repetido y los avisos genéricos de falta de información. La sección del original contiene un solo texto interactivo con el detalle de la palabra tocada debajo. Se ve directamente cuando falta una correspondencia para la palabra española y queda plegada cuando la ficha ya ofrece un término. Las concordancias sitúan el encabezado a la vista y se retiran si la consulta devuelve cero referencias.

Se incorporaron nueve correspondencias puntuales de RV1909 en 1 Reyes 1:1, 13–15, 23, 28, 32 y 42. «Entrado en días» en 1:1 remite al sentido de edad avanzada. Las formas de «entrar» por movimiento remiten al sentido de venir o entrar. Los vínculos verifican el texto español, su posición y la forma y morfema de la ocurrencia hebrea. Se añadió por separado «entrar» como sentido de estudio atribuido a STEPBible para `H0935G`. La coincidencia con ese sentido en otra traducción sigue siendo una propuesta léxica. Se amplió el reconocimiento de flexiones regulares únicamente para propuestas. El total de libros completos sigue en **15 de 66** y el siguiente punto editorial es **2 Pedro 1:1**. [STEPBible Data y licencia](https://github.com/STEPBible/STEPBible-Data)

Bloque implementado en local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324), sin Preview ni publicación. Las comprobaciones incluyeron compilación de producción local, 57 regresiones de Biblia y Cuaderno y recorridos Chromium con datos aislados a 320, 390 y 820 px en claro, oscuro y sepia. Pendientes Safari/iOS y el recorrido autenticado en producción.

## RV1909 · 1 Pedro completo · 11-12-2026

Se cotejaron los cinco capítulos de **1 Pedro RV1909**, con **105 versículos y 2.328 posiciones con dictamen**. El lector local reúne **15 de 66 libros completos, 1.171 versículos y 23.167 posiciones revisadas**. En 1 Pedro se registraron 1.173 vínculos individuales, 892 posiciones dentro de expresiones, 167 sin equivalente individual, 95 variantes y una ambigüedad. Las concordancias de enlaces directos usan la ocurrencia base correspondiente.

La lectura aprobada de Neon contiene 1.677 ocurrencias base y 57 variantes. Se cotejaron las 1.734 filas numeradas con TAGNT por forma, orden, número Strong base y morfología. Solo las ocurrencias base construyen la huella y los índices del lector. Se registra por separado la evidencia entre versículos, por ejemplo «elegidos» en 1:2 y «mansedumbre» en 3:15. En «afligidos» y «tentaciones» de 1:6 se comprobó que la variante no desplaza el enlace a la palabra equivocada. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus](https://ebible.org/Scriptures/grctr.htm)

Evidencia, estados y huellas por capítulo en `/workspace/cotejo_rv1909_integral/revision/1PE-{1,2,3,4,5}-verificado.{json,tsv}`, `1PE-*-continuacion.revision` y `1PE-*-{neon,estados-neon}.json`. Las pruebas comprobaron las huellas de los 105 versículos, el rechazo de versiones y corpus distintos, la integridad de los dictámenes publicados y diez fichas del lector en Chromium con datos aislados. Pasaron la compilación local, TypeScript y 56 regresiones de Biblia y Cuaderno. El nuevo libro queda en local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324). Siguiente punto editorial **2 Pedro 1:1**, con las 1.112 ocurrencias de sus tres capítulos ya contrastadas en orden, forma, morfología y número Strong base entre Neon y TAGNT.

## Biblia · actualización publicada en producción · 11-12-2026

Vercel sirve el commit autorizado `1c10654876ac70f247f595bd7a5d71176be59264` desde el despliegue **READY** `dpl_8aXccVtZdgdaema86szL2yz97JED` en el dominio habitual. Incluye el cierre del menú y del comparador al desactivar **Seleccionar versículos**, el acceso plegado a las fuentes y Santiago RV1909 completo. La versión publicada reúne **14 libros, 1.066 versículos y 20.839 posiciones con dictamen**. [Producción](https://calendario-vida-internacional.vercel.app/biblia) · [Vercel](https://vercel.com/vida-internacional/calendario/deployments/dpl_8aXccVtZdgdaema86szL2yz97JED)

El commit publicado pasó VIDA Guardrails, compilación local y de Vercel, 55 regresiones de Biblia y Cuaderno y los recorridos aislados en Chromium. La portada, el acceso y el manifiesto devolvieron HTTP 200 y el lector solicitó inicio de sesión sin una cuenta autenticada. La lectura inicial de logs del despliegue no registró errores ni fallos fatales. Quedan pendientes la comprobación autenticada y Safari/iOS. Para revertir si hiciera falta, el despliegue anterior fue `dpl_GaiQ8zKWEzHXLzHJcVoZ1WZCNWU3`. El PR sigue en borrador y la corrección independiente de Calendario sigue pendiente de publicación. [PR #324](https://github.com/vidainternacional/calendario/pull/324)

CI temporal se detuvo en las mismas tres regresiones críticas de la publicación anterior: autenticación y estado de cuenta, actualización de Avisos en Inicio al reconectar y reanudación de Avisos en la PWA. [CI del commit publicado](https://github.com/vidainternacional/calendario/actions/runs/48708471519) · [CI anterior](https://github.com/vidainternacional/calendario/actions/runs/48704925788)

## Biblia · cierre del menú al desactivar Seleccionar · 11-12-2026

Al volver a lectura desde **Seleccionar versículos**, se ocultan el menú de acciones, el contador y el resaltado temporal. Si el comparador puntual está abierto, se cierra y se ve de nuevo el texto de la versión principal. Los versículos siguen en **Mis marcas → Seleccionados** y reaparecen resaltados al activar la selección. El número del versículo conserva su acceso directo y tocar una palabra sigue abriendo su ficha.

Se reprodujo en Chromium que la versión anterior dejaba el menú abierto. La corrección pasó las pruebas de selección y marcador en tres tamaños y temas, incluidas la reapertura con el grupo conservado, la ficha de palabras y Favoritos, el audio y las notas agrupadas. Pasaron la compilación local, TypeScript y 55 regresiones de Biblia y Cuaderno.

Corrección local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324), aún en borrador. Pendientes la publicación acordada para después de esta corrección y la comprobación en Safari/iOS. El cotejo editorial se retoma en **1 Pedro 1:1**.

## Biblia · Santiago y fuentes de la ficha · 11-12-2026

Se incorporaron los cinco capítulos de **Santiago RV1909**, con **108 versículos y 2.169 posiciones revisadas**. El lector local acumula **14 de 66 libros completos, 1.066 versículos y 20.839 posiciones con dictamen**. El cotejo de Santiago distingue 1.258 vínculos, 703 posiciones dentro de expresiones, 155 sin equivalente individual, 50 variantes, dos ambigüedades y un desfase del corpus. Se documentan, entre otros casos, «muerta» en 2:20, «mora» en 4:5 y «lluvia» en 5:7.

Los dictámenes, las secuencias de origen y las huellas se conservan en `/workspace/cotejo_rv1909_integral/revision/JAS-{1,2,3,4,5}-verificado.{json,tsv}` y sus archivos de revisión y origen. Se comprobó que los 108 versículos pasan la validación del lector con el corpus aprobado en Neon, que el conjunto previo conserva los mismos dictámenes y que las huellas impiden aplicar los enlaces a otra versión o a un corpus alterado. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

La atribución de STEPBible y de las glosas de estudio se consulta en **Otros sentidos y detalles**. Dentro del original del versículo se consulta en **Fuente del texto original**. Ambos controles empiezan plegados y las concordancias se abren de forma independiente. Pasaron 55 regresiones de Biblia y Cuaderno, TypeScript y los recorridos aislados en Chromium de Santiago, concordancias, fuentes y Favoritos. Los dos últimos recorridos cubrieron tres tamaños y tres temas. El WebKit local carece de bibliotecas del sistema. Quedan pendientes Safari/iOS y la comprobación autenticada.

Guardado en local en la rama del [PR #324](https://github.com/vidainternacional/calendario/pull/324), que sigue en borrador. El siguiente punto editorial es **1 Pedro 1:1**. Producción conserva la publicación registrada a continuación.

## Biblia · publicación autorizada en producción · 11-12-2026

El propietario autorizó actualizar Biblia en producción antes de continuar el cotejo. Vercel sirve el commit `5a931fe4262ffda20a1f1d84387f4760c7cdc985` en el despliegue `dpl_GaiQ8zKWEzHXLzHJcVoZ1WZCNWU3`, en estado READY, por el dominio habitual. El despliegue previo era `dpl_8vKsVqusT8ZG9kymrEwdMgqBPd6r`. Se conserva el PR #324 en borrador. [Producción](https://calendario-vida-internacional.vercel.app/biblia) · [Vercel](https://vercel.com/vida-internacional/calendario/deployments/dpl_GaiQ8zKWEzHXLzHJcVoZ1WZCNWU3) · [PR #324](https://github.com/vidainternacional/calendario/pull/324)

La publicación incluye **13 libros completos y 18.670 posiciones con dictamen de RV1909**, la ficha ajustable con tamaños de hebreo y arameo, y la aclaración de coincidencias del léxico plegada en **Otros sentidos y detalles**. Pasaron compilación local y de Vercel, VIDA Guardrails, 55 regresiones de Biblia y Cuaderno y las pruebas de ficha y Favoritos en Chromium aislado. La suite local completa registró 770 aciertos de 781, con los mismos 11 fallos de la referencia anterior. CI temporal se detuvo en regresiones críticas. [CI temporal](https://github.com/vidainternacional/calendario/actions/runs/48704925788)

La portada y el inicio de sesión respondieron HTTP 200 y el lector redirigió a inicio de sesión sin autenticación. La consulta inicial de logs del despliegue no mostró errores. Quedan pendientes la verificación autenticada y Safari/iOS. El siguiente punto editorial es **Santiago 1:1**. La corrección independiente del Calendario queda en `fcbad7e0`, pendiente de publicación.

## Biblia · nota de coincidencias del léxico · 11-12-2026

El propietario reportó la nota «Posible correspondencia por glosa» en la ficha de «Dios» en Génesis 1:3. La nota ahora está dentro de **Otros sentidos y detalles**, cerrado al abrir la ficha. Se cambia «Candidato del pasaje» a «Término del léxico» en las coincidencias pendientes de cotejo. El significado, la forma hebrea y Strong siguen visibles y los vínculos revisados conservan su identificación.

Se comprobó el recorrido de Génesis 1:3 en modo oscuro con datos aislados. También pasaron las nueve combinaciones de tamaño y tema en Chromium, 55 regresiones de Biblia y Cuaderno y TypeScript. Corrección guardada en local, pendiente de publicación. El cotejo editorial se retoma en **Santiago 1:1**. [PR #324](https://github.com/vidainternacional/calendario/pull/324)

## RV1909 · Gálatas completo · 11-12-2026

Se incorporaron los seis capítulos de **Gálatas**, con **149 versículos y 2.897 posiciones**. El lector local acumula **13 libros completos, 958 versículos y 18.670 posiciones con dictamen**. Punto de reanudación **Santiago 1:1**.

El cotejo documenta el cambio de numeración de «con Cristo estoy juntamente crucificado» entre 2:19 y 2:20, la ampliación «para con Cristo» de 3:17 y la distinción de «vuestros» y «nuestros» en 4:6. Los dictámenes distinguen el testigo griego de VIDA y las lecturas de TR con los recibos `/workspace/cotejo_rv1909_integral/revision/GAL-{1,2,3,4,5,6}-verificado.json`. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Pasaron las verificaciones de texto, versión y corpus en los 149 versículos, la comparación del paquete anterior, las 55 regresiones de Biblia y Cuaderno y nueve consultas en Chromium aislado. El cotejo integral y Safari/iOS siguen pendientes. El avance permanece local en la rama del PR #324, con Previews y publicaciones en pausa. [PR #324](https://github.com/vidainternacional/calendario/pull/324)

## RV1909 · Efesios completo · 11-12-2026

Se incorporaron **Efesios 2–6**, con **132 versículos y 2.443 posiciones** nuevas. El libro suma 2.909 posiciones. El lector local abarca **12 libros completos, 809 versículos y 15.773 posiciones con dictamen**. Punto de reanudación **Gálatas 1:1**.

Se verificaron los cambios de versificación en 2:14–15 y 5:13–14. La ficha distingue «dispensación» frente a «comunión» en 3:9, «Espíritu» frente a «luz» en 5:9, y la formulación explícita de 5:22 según el Textus Receptus. Las huellas y los dictámenes de RV1909, TAGNT, Neon Textos y TR quedaron en `/workspace/cotejo_rv1909_integral/revision/EPH-{2,3,4,5,6}-verificado.json`. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Pasaron las comprobaciones de huellas y de versión para los 132 versículos, la comparación con los dictámenes anteriores, 55 regresiones de Biblia y Cuaderno y nueve consultas en Chromium aislado. El PR #324 sigue en borrador y este avance permanece local. La prueba en Safari/iOS y el resto del cotejo siguen pendientes. [PR #324](https://github.com/vidainternacional/calendario/pull/324)

## RV1909 · Efesios 1 · 11-12-2026

Se incorporó **Efesios 1** con 23 versículos y 466 posiciones cotejadas. El lector local suma **11 libros completos, 677 versículos y 13.330 posiciones con dictamen**. En 1:11, «en él» abre la frase en RV1909 y TR y cierra 1:10 en el testigo base. «Esperasteis» en 1:13 retoma la acción del versículo anterior y queda sin equivalente individual. «Entendimiento» en 1:18 corresponde a la lectura del TR frente a «corazón» en la base. Se conserva el recibo de las huellas en `/workspace/cotejo_rv1909_integral/revision/EPH-1-verificado.json`. Punto de reanudación **Efesios 2:1**. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Pasaron la verificación de las huellas de los 23 versículos, 55 regresiones de Biblia y Cuaderno y cuatro consultas de muestra en Chromium aislado. Se conservó íntegro el paquete anterior. Continúan pendientes el resto del canon y la verificación en Safari/iOS. Previews y publicaciones en pausa.

## RV1909 · Colosenses completo · 11-12-2026

Se cotejaron e integraron los cuatro capítulos de **Colosenses**, con 95 versículos y 1.930 posiciones nuevas. El lector local suma **11 libros completos, 654 versículos y 12.864 posiciones con dictamen**. El siguiente punto es **Efesios 1:1**.

Se comprobó que Neon conserva como variantes lecturas como «por su sangre» en 1:14. La validación reprodujo la separación entre texto base y variantes que aplica el servidor y cotejó la secuencia base con STEPBible TAGNT. También se documentaron la negación de 2:18 según TR, el cambio de numeración entre 1:21 y 1:22 y la diferencia de «Señor» en RV1909 frente a θεός en ambos testigos en 4:3. Los registros y huellas reproducibles quedan en `/workspace/cotejo_rv1909_integral/revision/COL-{1,2,3,4}-verificado.json`. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Pasaron las pruebas de huellas para los 95 versículos, la comparación con el paquete previo, 55 regresiones de Biblia y Cuaderno y siete consultas en Chromium aislado. Sigue pendiente la revisión del resto del canon y la validación en Safari/iOS. Avance local con Previews y publicaciones en pausa.

## RV1909 · Filipenses completo · 11-12-2026

Se completaron **Filipenses 2–4** con 74 versículos y 1.443 posiciones incorporadas al lector local, incluidas las 205 ya cotejadas de 2:1–11. Filipenses suma **2.023 posiciones** en sus cuatro capítulos. El paquete local abarca **10 libros completos, 559 versículos y 10.934 posiciones con dictamen**. El siguiente punto es **Colosenses 1:1**.

La ficha identifica la diferencia de numeración en 2:7–8. En 3:16 explica la lectura larga del Textus Receptus. En 4:13 y 4:23 distingue el nombre de Cristo y la suscripción que incluye Roma según el testigo que los contiene. Se cotejaron las formas del lector con el texto griego de Neon Textos, el TAGNT de STEPBible y el Textus Receptus de eBible. Los dictámenes y las huellas quedan en `/workspace/cotejo_rv1909_integral/revision/PHP-{2,3,4}-verificado.json`. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Se comprobó la integridad del paquete anterior y las huellas de los 74 versículos incorporados. Pasaron las 55 regresiones de Biblia y Cuaderno y seis consultas en Chromium aislado que cubren vínculo, expresión, variante y diferencia de numeración. El cotejo del resto del canon y la verificación en Safari/iOS siguen pendientes. Avance local con Previews y publicaciones en pausa.

## Biblia · ficha más legible y cotejo de Filipenses · 11-12-2026

Se conservó **Biblia → Ajustes → Ficha de palabras originales** con sus tres tamaños y la preferencia guardada por dispositivo. Con el tamaño estándar del navegador, el cuerpo ahora usa 18, 20 o 22 px y la palabra en hebreo o arameo usa 36, 40 o 44 px. Título, subtítulos y cuerpo se distinguen por tamaño, peso y espaciado. La vista previa conserva los temas y permite desplegar un ejemplo de texto largo usando el estilo de la ficha real.

Se retomó **Filipenses 1:9** y se terminó el capítulo. Se incorporaron sus 580 posiciones al lector local, incluidas las 142 que ya estaban cotejadas en el registro. Se marcaron los versículos 16 y 17 como diferencia de numeración porque el contenido aparece en orden inverso en el testigo base de VIDA. El paquete suma **9.491 posiciones con dictamen**. También se cotejó **Filipenses 2:1–11**, con 205 posiciones guardadas en el registro editorial para integrarlas al completar el capítulo. Se retoma en **Filipenses 2:12**. Los recibos `PHP-1-verificado.json` y `PHP-2-parcial-verificado.json` están en `/workspace/cotejo_rv1909_integral/revision`. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

La compilación y las 55 regresiones de Biblia y Cuaderno pasaron. En Chromium aislado se comprobaron los tres tamaños, la vista previa, las definiciones largas y la persistencia en pantallas de 320, 390 y 820 px con los tres temas. También se verificaron las fichas de Filipenses 1 con vínculo, expresión, variante y diferencia de numeración. Falta verificar en Safari/iOS. Se conserva el avance en local, sin Previews, publicación, escrituras en bases ni cambios al maestro.

## RV1909 · 1 Timoteo completo y comienzo de Filipenses · 10-12-2026

Completados **1 Timoteo 2–6**, con 93 versículos y 1.758 posiciones nuevas. El libro suma 2.182 posiciones con dictamen. El paquete local incluye **8.911 posiciones y nueve libros completos**. Se inició **Filipenses 1:1–8**, con 142 posiciones cotejadas y registradas fuera de la aplicación. El siguiente punto es **Filipenses 1:9**.

Entre las diferencias comprobadas están «Dios» frente al relativo «quien» en 1 Timoteo 3:16 y «eterna» frente a «realmente» en 6:19. En 6:1, la ficha explica que RV1909 muestra «Señor» donde ambos testigos griegos contienen θεοῦ, «de Dios». Se presenta como correspondencia ambigua en lugar de asignar al texto una forma griega ausente. Los dictámenes y las huellas por capítulo se guardan en `/workspace/cotejo_rv1909_integral/revision`. El punto de Filipenses se conserva en `PHP-1-parcial-verificado.json`. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Se verificaron las huellas del español y del corpus griego para los 93 versículos nuevos, además de la integridad del paquete anterior. Pasaron 55 regresiones de Biblia y Cuaderno y se comprobó en Chromium aislado la presentación de vínculos, expresiones, variantes y ambigüedad. Avance local con Previews y publicaciones en pausa. Sin escrituras en bases ni cambios al maestro o permisos.

## RV1909 · 2 Timoteo completo y 1 Timoteo 1 · 10-12-2026

Se completaron los capítulos 2–4 de **2 Timoteo** (65 versículos y 1.170 posiciones nuevas). Los cuatro capítulos del libro suman 1.561 posiciones. También se cotejó **1 Timoteo 1** (20 versículos y 424 posiciones). La entrega local suma **7.153 posiciones** con dictamen y ocho libros completos. Punto de reanudación **1 Timoteo 2:1**.

Se conservaron como variantes «Señor» y «Cristo» en 2 Timoteo 2:14 y 2:19, y el colofón del testigo TR en 4:22. En 1 Timoteo 1:4, «edificación» refleja la lectura de TR y se distingue de «administración o encargo» del testigo base. Los recibos y las huellas por capítulo se guardan en `/workspace/cotejo_rv1909_integral/revision`. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Se verificaron la integridad del paquete anterior y las huellas del español visible y del corpus griego en los 85 versículos nuevos. Pasaron 55 regresiones de Biblia y Cuaderno y las fichas de ejemplo en Chromium aislado. Avance local con Previews y publicaciones en pausa. Sin escrituras en bases ni cambios de maestro o permisos.

## RV1909 · 1 Tesalonicenses completo y 2 Timoteo 1 · 10-12-2026

Se completaron los capítulos 3–5 de **1 Tesalonicenses** (59 versículos y 1.053 posiciones nuevas), con 1.762 posiciones en los cinco capítulos del libro. También se cotejó **2 Timoteo 1** (18 versículos y 391 posiciones). Los 1.444 dictámenes nuevos elevan el paquete local a **5.559 posiciones**. Hay siete libros completos dentro de este paquete y el resto del canon sigue en revisión. Punto de reanudación **2 Timoteo 2:1**.

Se registraron las diferencias entre el doble título de Timoteo de 1 Tesalonicenses 3:2, las formas que RV1909 traduce «nos dió» en 4:8 y la suscripción de 5:28. La expresión «de los gentiles» en 2 Timoteo 1:11 queda como variante documentada de Textus Receptus. Los recibos de los capítulos, con huellas de los textos y dictámenes, se conservan en `/workspace/cotejo_rv1909_integral/revision`. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Se verificaron las huellas española y griega y la cobertura de las posiciones nuevas en los 77 versículos. Los controles de versión y alteración del corpus siguen descartando el dictamen fuera de su testigo. Pasaron 55 regresiones de Biblia y Cuaderno y se probaron en Chromium aislado vínculos, expresiones y variantes en pasajes de 1 Tesalonicenses 4 y 2 Timoteo 1. Se preserva el paquete anterior. Trabajo local con Previews y publicaciones en pausa. Sin cambios en bases, permisos ni maestro.

## RV1909 · Tito, 2 Tesalonicenses y avance de 1 Tesalonicenses · 10-12-2026

Completados e integrados localmente los tres capítulos de **Tito** (46 versículos y 889 posiciones), los tres de **2 Tesalonicenses** (47 versículos y 955 posiciones) y **1 Tesalonicenses 1–2** (30 versículos y 709 posiciones). El paquete del lector suma 4.115 posiciones con dictamen por aparición. Siguen seis libros completos y un séptimo en curso. El nuevo punto de reanudación es **1 Tesalonicenses 3:1**. Quedan los recibos por capítulo en `/workspace/cotejo_rv1909_integral/revision`.

Entre las diferencias revisadas están la «misericordia» de Tito 1:4 y el colofón de Tito 3:15, presentes en TR y ausentes del testigo base. En 2 Tesalonicenses 2:13, «desde el principio» refleja la forma de TR frente a «primicias» de la base. En 1 Tesalonicenses, «sin cesar» y dos tramos de 2:6–7 y 2:11–12 se sitúan en versículos contiguos distintos según el testigo. Se registraron esas diferencias sin mover ocurrencias ni asociarlas a posiciones de otro versículo en el lector. [STEPBible](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Se verificaron las huellas originales y del español visible en los 123 versículos incorporados, incluidos controles de cambios de fuente y de versión. Pasaron 55 regresiones de Biblia y Cuaderno. Chromium aislado comprobó fichas directas, expresiones, variantes y el aviso de desfase en ejemplos de Tito 1, 2 Tesalonicenses 2 y 1 Tesalonicenses 1. La rama local conserva la publicación previa y el trabajo nuevo. No se generaron Previews ni se publicó este tramo. El dominio habitual continúa en `1b4a3695`.

## RV1909 · cotejo completo de Judas · 10-12-2026

Se completaron las 586 posiciones de Judas en sus 25 versículos. Hay 303 vínculos individuales, 195 posiciones en expresiones, 68 casos sin equivalente individual, 18 posiciones con variantes y dos posiciones afectadas por un desfase del corpus. El lector conserva la distinción entre el testigo base de VIDA y la lectura de RV1909. En Judas 1:5, Textus Receptus dice «el Señor», NA28 imprime «Jesús» y la base habilitada de Neon carece de ese sujeto expreso. La ficha muestra el desfase y conserva disponibles las demás formas del pasaje. En 1:22–23, las variantes cambian quién discierne y a qué acción se vincula el temor. [NA28 · Judas](https://www.die-bibel.de/en/bible/NA28/JUD.1)

Validación con la secuencia española visible, 456 ocurrencias de Neon Textos y el testigo STEPBible TAGNT. Las 25 huellas de corpus pasaron en el servidor, los 25 controles de alteración se rechazaron y se comprobó la restricción a RV1909. Pasaron 55 regresiones de Biblia y Cuaderno. Chromium aislado comprobó las cinco clases de consulta desde el lector. El recibo detallado guarda las huellas en `/workspace/cotejo_rv1909_integral/revision/JUD-1-verificado.json`. El paquete suma 1.562 posiciones en cuatro libros completos y conserva íntegro el paquete anterior. Continúa el cotejo del resto del canon. Sin cambios de bases, maestro, roles o permisos.

El commit de Judas `ec972c05` quedó en la rama del PR #324. A petición posterior del propietario se canceló el Preview `dpl_2SSZzFq862LjGLEdgJfGQVu5GENT` mientras compilaba. Se difieren nuevos Previews y publicaciones durante la revisión. El dominio habitual continúa en `1b4a3695`.

Se inició Tito, con 71 posiciones cotejadas en Tito 1:1–3. El punto de reanudación está en `/workspace/cotejo_rv1909_integral/revision/TIT-1-parcial-verificado.json`. En Tito 1:4, TR contiene menciones explícitas de misericordia y Señor que requieren dictamen frente al testigo habilitado. El avance de Tito se conserva localmente.

## Biblia · publicación incremental autorizada · 10-12-2026

El propietario autorizó publicar los avances verificados mientras continúa el cotejo. Vercel publicó el commit `1b4a369510d0498d74d5c101ae868b867cbc1c6c` en el deployment `dpl_8vKsVqusT8ZG9kymrEwdMgqBPd6r`. Se verificó el dominio habitual en estado READY y con el SHA exacto. Se publicó desde la rama del PR #324. El PR sigue en borrador, sin merge ni cambios en main. El deployment anterior era `dpl_AvPk2fMqCREAQYbCdCoP96SVyGkG`. El Preview del mismo SHA quedó READY en `dpl_7u9MM3VEDtMpojpEFA5i1RNYTvzS`. [Producción](https://calendario-vida-internacional.vercel.app) · [PR #324](https://github.com/vidainternacional/calendario/pull/324)

La portada y el inicio de sesión respondieron HTTP 200. En sesión anónima, el lector y su API redirigieron al inicio de sesión. El flujo autenticado de producción y los registros de ejecución quedan pendientes de verificación. La consulta de logs de Vercel respondió 403. VIDA Guardrails pasó. CI temporal se detuvo en los mismos contratos históricos de autenticación y reanudación de Avisos observados en el checkpoint anterior. La compilación del mismo SHA pasó tanto localmente como en Vercel. [CI temporal](https://github.com/vidainternacional/calendario/actions/runs/48450763397)

Continuación editorial con Judas. Se cotejaron 103 posiciones de Judas 1:1–4, con 49 vínculos individuales, 41 posiciones en expresiones, 11 sin equivalente individual y dos variantes. El recibo local `/workspace/cotejo_rv1909_integral/revision/JUD-1-parcial-verificado.json` conserva las huellas. Queda por resolver Judas 1:5 en adelante. En 1:5 la edición NA28 de la editorial contiene 21 formas y la base habilitada de Neon 19. TR también difiere de la base. Este avance de Judas sigue fuera de la aplicación hasta su revisión e integración, y se mantiene abierto el cotejo de los 66 libros.

## Biblia · legibilidad de la ficha y cotejo de Filemón · 10-12-2026

En **Ajustes de la Biblia → Ficha de palabras originales** hay tres tamaños con una vista previa inmediata en el tema activo. El valor se guarda en el navegador. El tamaño inicial de la ficha es 16 px para el cuerpo y 28 px para la forma original con la configuración estándar del navegador. La palabra consultada, la referencia y las secciones conservan jerarquías distintas. Se conservan el anclaje, el desplazamiento interno, las concordancias y los temas claro, oscuro y sepia.

Se verificó la integridad del checkpoint de 2 y 3 Juan y se incorporó Filemón completo. Son **406 posiciones españolas** en 25 versículos, con 227 vínculos individuales, 124 posiciones en expresiones, 34 casos sin equivalente individual y 21 posiciones con variantes. Se cotejaron la RV1909 visible, las 335 ocurrencias griegas base de Neon Textos y su testigo STEPBible TAGNT. Se contrastaron las lecturas divergentes con el Textus Receptus de eBible, incluida la posición del verbo «volver a enviar» entre Filemón 1:11–12 y el colofón al final del 25. Se conservan los dictámenes y huellas reproducibles en `/workspace/cotejo_rv1909_integral/revision/PHM-1-verificado.json`. El lector aplica las mismas comprobaciones de versión y secuencia que usa para 2 y 3 Juan. Los tres libros suman 976 posiciones con dictamen por aparición. El cotejo integral del canon y la verificación en Safari/iOS quedan pendientes. [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) · [Textus Receptus de eBible](https://ebible.org/Scriptures/grctr.htm)

Validación local en la rama del PR #324 con compilación, TypeScript, 55 regresiones de Biblia y Cuaderno y Chromium aislado a 320, 390 y 820 px en los tres temas. Se comprobó el cambio de tamaño, la persistencia, el desplazamiento, el retorno de foco y las dos apariciones de «Señor» en Filemón 1:20. La suite general registró 773 de 781 pruebas correctas y los mismos ocho fallos históricos. La rama remota seguía en `3146ca4d` al contrastarla con GitHub. El trabajo queda local, sin cambios de datos ni publicación. El propietario mantiene producción reservada hasta completar el cotejo integral.

## RV1909 · dictámenes por tramo en la ficha · 06-12-2026

Se conectaron localmente los dictámenes de las 570 posiciones españolas de 2 y 3 Juan a las fichas del lector. El paquete añade 312 vínculos directos, 189 posiciones en expresiones, 45 casos sin equivalente individual, 22 variantes y dos desfases del corpus documentados. Los 84 vínculos anteriores se conservan. El servidor entrega solo el dictamen del versículo consultado y verifica la huella de su secuencia original. La ficha verifica por separado la huella del español visible. Un cambio de texto, de versión o de corpus mantiene disponible la consulta léxica existente y evita certificar una posición anterior. El paquete guarda huellas, índices y dictámenes, sin copiar el texto de las ediciones.

En 3 Juan, el saludo del versículo 14 de RV1909 conserva la correspondencia con el final del 14 y el 15 en el original de VIDA. En 2 Juan 1:5 y 1:12, la ficha explica el desfase por desplazamientos de TAGNT sin ordenar de nuevo el texto original de Neon. El diagnóstico independiente identifica 24 referencias con secuencia propuesta confirmada por el editor de NA28 y cuatro referencias cuyo inventario textual exige una revisión adicional. Pasaron compilación, 38 regresiones específicas y la validación de las 570 posiciones contra el texto visible y Neon. La suite general registra 773 de 781 pruebas correctas, con los mismos ocho fallos previos. Producción y bases quedan intactas mientras sigue abierto el cotejo del resto del canon. [Editor de NA28](https://www.die-bibel.de/en/bible/NA28/2JN.1)

## RV1909 · ocurrencias revisadas en la ficha · 06-12-2026

Los 67 dictámenes con vínculo sustentado se contrastaron con las ocurrencias habilitadas de Neon en 65 pasajes y se integraron a la ficha. Ahora hay **84 correspondencias revisadas** en RV1909. Cada vínculo nuevo exige la secuencia española cotejada, la posición tocada y la coincidencia del idioma, el índice original, la forma y los identificadores léxicos de sus morfemas. La ficha da prioridad al componente pertinente cuando la palabra original reúne varios. Se conservaron los 17 vínculos anteriores.

El contraste corrigió dos desplazamientos de la fuente auxiliar, en Salmo 125:1 y Salmo 144:1. En el segundo, «á» junto a «la batalla» apunta al prefijo de la forma que contiene «batalla». La revisión de los 105 avisos comprende también 32 casos de gramática o expresión completa y seis descartados, sin enlaces individuales añadidos para ellos. Base de alineación: Bible Aquifer / Clear Bible / Mission Mutual, RV1909 v2026-09-18, CC BY-SA 4.0. [Fuente y licencia](https://github.com/BibleAquifer/ReinaValera1909/releases/tag/v2026-09-18)

Se comprobaron las 67 fichas con el texto visible del proveedor y las ocurrencias vigentes de Neon en lectura. El bloque permanece en la rama local y sigue pendiente el cotejo general palabra por palabra. No se cambiaron bases ni se publicó código.

## Biblia · lenguas originales y revisión de contradicciones · 06-12-2026

El lector ofrece ahora «Nuevo Testamento en griego · Textus Receptus» (`grc_gtr`), edición de dominio público con 27 libros, 260 capítulos y 7.957 versículos. Completa las opciones de lectura del original junto al Tanaj WLC, que conserva los pasajes arameos. Se comprobó el cambio de hebreo a arameo en Daniel 2:4 y el texto arameo en 2:5. La voz de dispositivo para el griego puede usar pronunciación moderna. [Fuente TR](https://ebible.org/Scriptures/details.php?id=grctr) · [Fuente WLC](https://ebible.org/Scriptures/details.php?id=hboWLC)

Se contrastó el conjunto de números de versículo de los 260 capítulos con RV1909. Hechos 19 y 2 Corintios 13 agrupan de modo diferente sus últimos versículos. La comparación TR–RV1909 admite los demás capítulos y muestra un aviso en esos dos. La ficha léxica del texto griego necesita enlazar las ocurrencias de esa edición con el corpus de VIDA. Pasaron compilación, 22 regresiones específicas y el recorrido de selección, lectura y comparación en los tres temas de Chromium.

El registro local `cotejo_rv1909_integral/conflictos_fuente.tsv` contiene dictamen lingüístico para las 105 apariciones que Aquifer marcó simultáneamente con vínculo y sin equivalente. Incluye 67 vínculos sustentados, 32 decisiones de gramática o expresión completa y seis propuestas descartadas. Es una revisión de traducción y contexto. Todavía falta vincular los dictámenes al identificador exacto del corpus de VIDA y completar el resto del cotejo palabra por palabra. Sin publicación ni cambios de datos.

## Biblia hebrea · Tanaj WLC · 06-12-2026 · cambios locales

La opción «Biblia hebrea · Tanaj» usa Westminster Leningrad Codex (`hbo_wlc`) del proveedor público existente, con 39 libros, 929 capítulos y 23.213 versículos verificados en el catálogo completo. Conserva la numeración masorética y presenta el texto de derecha a izquierda. La lectura en voz alta usa una voz hebrea cuando existe en el dispositivo. Los contrastes del proveedor en Salmo 22, Joel 2 y Malaquías 4 confirmaron que la numeración puede diferir de RV1909. La comparación por número y el estudio de referencia de esta edición requieren un mapa cotejado antes de recuperar un texto de otra edición. [Fuente WLC](https://ebible.org/Scriptures/details.php?id=hboWLC)

Se revisaron los 105 avisos simultáneos de vínculo y falta de equivalente en la fuente Aquifer. Quince aparecen como elementos secundarios de un tramo. El contraste lingüístico dejó 11 dictámenes documentados en el inventario local, incluidos siete vínculos sustentados y cuatro decisiones sobre tramos, gramática o una propuesta rechazada. Siguen 94 casos por resolver dentro de ese grupo. No se incorporaron estos dictámenes a la ficha ni se cerró el cotejo editorial general. Sigue vigente la condición de producción del propietario. Cambios de app agrupados en la rama local, sin despliegue ni cambios de datos. Pasaron 22 regresiones, compilación, TypeScript, Guardrails y la navegación en Chromium en los tres temas, incluida la protección contra recuperar un versículo solo por número al comparar con RV1909. La voz hebrea depende del dispositivo y falta comprobarla en un dispositivo con esa voz.

## Biblia · inventario integral RV1909 y verificación de fuentes · 06-12-2026

Se cotejó la secuencia española de todo el lector con eBible y Bible Aquifer. El proveedor entregaba «hoyantes» (Deuteronomio 31:21), «humillarándelante» (Salmo 22:27) y «quitaránnuestro» (Juan 11:48). La corrección se limita a esos espacios y referencias en el proxy de RV1909 que usan lectura, comparación y concordancias. Las marcas históricas desplazan su rango solo si la cita guardada coincide con el texto anterior. El borrador sigue operando sobre ellas. Con los espacios corregidos, las **704.303 apariciones de palabras**, en **31.084 versículos, 1.189 capítulos y 66 libros**, coinciden con ambas fuentes en secuencia de palabras.

El [paquete RV1909 de Bible Aquifer](https://github.com/BibleAquifer/ReinaValera1909/releases/tag/v2026-09-18) aporta 669.718 palabras con un vínculo propuesto. De ellas, 533.433 tienen al menos un tramo cuyos índices originales corresponden a un versículo con secuencia textual exacta en STEPBible. El cotejo de orden amplía a 659.304 las que tienen al menos un tramo que se puede ubicar completo sin escoger entre emparejamientos posibles de formas originales iguales. Son mediciones de fuentes y posiciones. La alineación usa WLCM/SBLGNT, contiene salidas generadas por modelos y se publica como CC BY-SA 4.0, aparte del texto CC0. Los 17 controles editoriales vigentes encontraron su posición, 16 exactas y uno dentro de un tramo que incluye el artículo griego. El número de vínculos editoriales del lector sigue en 17. El inventario por palabra conserva las referencias para revisar vínculos simples, tramos compuestos, variantes y conflictos. No se incorporó la alineación al lector ni se duplicaron corpus.

La ficha aplica primero el mapa aprobado de la versión visible. Se confirmó en Neon Textos el perfil `r09-traditional-nt` con entradas para 2 Corintios, 3 Juan y Apocalipsis. La consulta anterior podía retornar el texto del mismo número antes de aplicar el mapa. El caché ahora incluye versión y referencia. La resolución de 3 Juan 1:14 prueba ambos segmentos originales y una respuesta incompleta del mapa no se muestra como consulta confirmada. La corrección se aplica al lector, con las demás entradas de estudio preservadas.

Validación local con build, TypeScript, 52 regresiones específicas de Biblia/Cuaderno y recorridos Chromium con servicios controlados. La suite general pasa 770 de 778 pruebas y reproduce los mismos ocho fallos preexistentes. El proxy de producción exige sesión; falta confirmar allí la carga de ediciones licenciadas, además de un recorrido autenticado en Safari/iOS. El PR #324 conserva su Preview anterior. Cambios consolidados localmente junto con la corrección de versiones y de Nueva nota. Quedan por cotejar el vínculo y el sentido contextual de las ocurrencias que no tienen revisión editorial, incluida la decisión cuando una expresión carece de equivalente directo. Publicación condicionada a ese cierre por ratificación del propietario.

## Biblia: contexto y texto original por palabra — 06-12-2026 · cambio consolidado local

Toda palabra seleccionable abre la ficha existente. Si falta un vínculo editorial, se muestra la palabra en su texto de lectura y se puede desplegar el original de la referencia. El lector consulta por separado el vocabulario del original, transliteración, Strong, glosas disponibles y concordancias sin salir de la ficha. El panel identifica el origen del corpus y distingue candidatos de coincidencias revisadas. Las 17 correspondencias revisadas conservan su ficha directa. En la comparación, los textos de concordancias usan la versión desde la que se abrió la ficha.

El diagnóstico de los 66 libros contrastó las 117.450 propuestas con glosas explícitas versionadas para hebreo y glosas españolas TAGNT en el testigo seleccionado. Encontró 23.406 propuestas con una segunda evidencia para priorizar el cotejo. Esta coincidencia no se publica como enlace aprobado. El artefacto de auditoría guarda referencias e índices, sin copiar los textos. Los 1.189 capítulos de lectura RV1909 y sus 31.084 referencias con original habilitado ya están comprobados de forma independiente.

Validación: compilación, TypeScript, pruebas de Biblia, Cuaderno y recorridos Chromium de ficha sin vínculo, griego, hebreo, arameo, Favoritos, selección, concordancias, versiones y temas. Los cambios de versiones y placa del Cuaderno están en el mismo commit local. El propietario ratificó mantener producción reservada hasta completar el cotejo palabra por palabra. Pendientes explícitos: cotejo editorial de las asociaciones, prueba autenticada de ediciones licenciadas y Safari/iPad. Sin merge, Preview adicional, escrituras ni cambios de permisos.

## Biblia: versiones, consulta canónica y placa de Nueva nota — 06-12-2026 · preparado localmente

Producción comprobada en 7cb28c85 y Preview anterior en 3146ca4d. El halo oscuro publicado cubría la ruta independiente del Cuaderno, pero el Cuaderno integrado en Biblia no activaba esa marca de ruta. La placa, el degradado y la sombra heredan ahora el tema del propio componente, tanto integrado como independiente. Chromium comprobó claro, sepia y oscuro sin la marca de ruta.

Se reprodujo la solicitud de un capítulo de la versión nueva usando el catálogo anterior al cambiar, además de la falta de recuperación ante catálogos tardíos o respuestas vacías. El lector solo pide capítulos que el catálogo de la versión actual admite, descarta respuestas abortadas y permite reintentar sin recargar. Conserva la posición si existe en la versión nueva y usa el primer capítulo disponible si la posición ya no existe. El catálogo conserva los números reales de los capítulos disponibles, incluso si hay huecos. El servidor conserva el ID RV1909 cotejado, comparte el catálogo autorizado brevemente y rechaza respuestas vacías como errores recuperables. El estado de los proveedores licenciados en producción requiere una sesión de prueba autorizada.

La consulta de palabras usa el código canónico del libro en lectura y comparación, independiente del nombre de presentación de cada proveedor. Incluso una palabra sin vínculo muestra su estado al tocarla. Se mantienen las 17 correspondencias revisadas y la cola de 117.450 candidatos fuera de la aplicación. Lectura RV1909 confirmada en su proveedor público para 66 libros, los 1.189 capítulos y 31.084 versículos con texto. En Neon todas las referencias aprobadas de RV1909 tienen texto original habilitado en la misma referencia canónica. También se probaron tres capítulos de cada una de las nueve versiones españolas del proveedor público. La cobertura de lectura y el cotejo editorial se registran por separado.

Verificación: compilación local, TypeScript, 48 regresiones de Biblia/Cuaderno y recorridos Chromium de versiones, placa, Favoritos, concordancias y selección acumulada. La suite general conserva ocho fallos anteriores. Se actualizó la expectativa de la prueba de Cuaderno que exigía sombra blanca; ahora comprueba el enlace con el color del tema. Cambios agrupados localmente hasta completar la entrega solicitada. Sin publicación, esquema, credenciales, permisos ni planes. Pendientes de cierre: validación autenticada Safari/iPad, verificación de las versiones licenciadas y cotejo contextual que permita ampliar las correspondencias sin afirmar equivalencias por etiquetas Strong.

## Biblia: primeras correspondencias griegas por posición — 06-12-2026 · PR324

En Juan 1:1 se verificaron seis apariciones de RV1909: «principio», los tres «Verbo» y los dos «Dios». El cotejo tomó el texto de eBible y del proveedor que usa el lector, las formas griegas de TAGNT y las seis ocurrencias habilitadas en Neon Textos. Las formas repetidas muestran el contexto del tramo que se tocó. El enlace requiere RV1909, la secuencia de palabras revisada y la ocurrencia griega; si cambia el texto se mantienen únicamente candidatos.

Se conservan las once correspondencias anteriores. El nuevo mecanismo distingue posiciones sin modificar la ficha aprobada ni escribir en las bases. Las 117.450 propuestas del diagnóstico de los 66 libros quedan en la cola editorial, separadas de los enlaces revisados. Compilación, TypeScript, lint relacionado y 40 regresiones bíblicas correctas. Falta validación autenticada en Safari/iPad. PR324 continúa Draft y la revisión usa un único Preview para este bloque.

## Biblia: consulta explícita y cotejo del término español — 05-12-2026 · PR324

Implementado sobre 8e075d3b. Al tocar una palabra, la consulta comparte la precarga en curso y adquiere prioridad si estaba en espera. Una precarga especulativa puede cancelarse cuando no queda un lector visible; una solicitud explícita se conserva aunque la palabra salga de vista. Se mantiene el límite de dos lecturas simultáneas y las entradas antiguas no eliminan solicitudes nuevas del caché al terminar.

Los enlaces editoriales actuales identifican una forma española única dentro del versículo. La ficha exige esa unicidad en el texto visible antes de mostrar «Correspondencia revisada» y su contexto. Si se repite la forma, presenta únicamente candidatos cuando existan. Se comprobaron las once formas contra el [USFM público RV1909 de eBible](https://ebible.org/Scriptures/spaRV1909_usfm.zip): cada una aparece una vez en su versículo.

Verificación: 39 regresiones bíblicas, lint relacionado, build y TypeScript. El navegador controlado comprueba la ficha, Favoritos y concordancias, incluidos los enlaces revisados en Éxodo y Daniel. PR324 continúa Draft, con un Preview del bloque. Falta prueba autenticada en Safari/iPad y ampliar los enlaces revisados por versión. Este bloque usa el corpus existente y no requiere escrituras editoriales.

## Biblia: evidencia visible en la ficha léxica — 05-12-2026 · PR324

Implementado sobre el checkpoint bc265905: una coincidencia española por glosa se identifica como candidata aunque sea única. Si hay varias, la ficha invita a elegir cuál consultar. Una forma consultada directamente en escritura original conserva su identificación. El cotejo editorial y su explicación breve solo aparecen con la versión y ocurrencia revisadas. Se conservan la ficha anclada, sus detalles, concordancias y Favoritos. No se añadieron equivalencias ni glosas.

Verificación: build y TypeScript completos, lint de los dos módulos editados y regresiones bíblicas pertinentes. Chromium con servicios controlados comprobó Favoritos y ficha en nueve combinaciones de ancho/tema, las asociaciones cotejadas de Éxodo y Daniel, selección acumulada y concordancias. Falta recorrido autenticado en Preview y Safari/iPad. Producción publicada en 7cb28c85, según Vercel al iniciar este bloque.

Capacidad comprobada en lectura: tamaños lógicos de ramas principales de Neon Léxico 750.895.104 B y Neon Textos 452.444.160 B, con límite lógico informado de 1.073.741.824 B por proyecto. ccvida 252.360.371 B por pg_database_size. La cuota de facturación y otras dimensiones se verifican por separado. Siguiente paso editorial: piloto local versionado de alineación RV1909 con revisión de tramos y métricas separadas; presentar cualquier escritura para autorización. El PR permanece Draft y la entrega usa un único Preview de rama. El maestro y el cierre de Bloque 4 siguen sujetos a aprobación del propietario.

## Arameo: primer lote de glosas de estudio — 04-12-2026 · Preview

Mientras se verificaba la transición visual, Ever pidió avanzar la cobertura. Doce entradas de alta frecuencia de arameo reciben traducciones de estudio al español contrastadas con [TBESH de STEPBible/Tyndale House, CC BY 4.0](https://github.com/STEPBible/STEPBible-Data/blob/master/Lexicons/TBESH%20-%20Translators%20Brief%20lexicon%20of%20Extended%20Strongs%20for%20Hebrew%20-%20STEPBible.org%20CC%20BY.txt). Se identifican y atribuyen en la ficha como «Glosa de estudio». Solo actúan si no hay glosa existente y la consulta editorial fue válida; no reemplazan las aprobadas ni modifican Neon. Consulta de frecuencia: 1.311 ocurrencias tipo palabra en el corpus arameo para esos identificadores, no equivalente a 1.311 nuevos enlaces verificados. Primeros vínculos cotejados por versión y ocurrencia: «rey» en Daniel 2:5, «Dios» y «reino» en Daniel 2:37 (RV1909).

La auditoría editorial de 750 entradas sin glosa aprobada no se reduce artificialmente: estas doce son glosas de estudio separadas, no aprobaciones registradas en la base. No se modifica Favoritos, animación, producción, maestro, permisos, planes ni datos.


## Ficha léxica: transición al cambiar tamaño o lado — 04-12-2026 · Preview

Ever aprobó la ficha y sus detalles en iPad y pidió suavizar el salto cuando cambia de tamaño o lado. La caja ahora parte de su geometría visual anterior, se expande y desliza hacia la posición disponible junto a la palabra, con una transición de 280 ms y sin animar el seguimiento normal al hacer scroll. Si el sistema pide reducir el movimiento, reacomoda sin animación. No se cambian textos, glosas, controles, Favoritos, datos, planes ni producción.


## Ficha de palabra: contexto breve y detalles plegados — 04-12-2026 · Preview

Ever confirmó en su sesión que «hombres» y concordancias ya funcionan. Pidió explicar de manera breve por qué un sentido encaja en el versículo, sin convertirlo en una afirmación sobre lo que pensó el traductor. Se añade «En este pasaje» para las ocho correspondencias verificadas en RV1909 (Génesis 6, Éxodo 12, Levítico 19, Esdras 1, Ezequiel 47), solo al coincidir versión, palabra, versículo e identificador de ocurrencia original. Los otros sentidos no se ocultan definitivamente: aparecen en un desplegable cerrado al inicio, sin repetir la glosa principal. Lema, transliteración, Strong, concordancias y atribución se conservan. Fuente contextual: [Reina-Valera 1909 de eBible](https://ebible.org/find/details.php?id=spaRV1909) y ocurrencias y glosas existentes de Neon, sin traductor automático.

El propietario no necesita validar idiomas originales. Los casos no cotejados no muestran explicaciones por adivinanza. Favoritos, producción, maestro, bases, claves y planes intactos. La cobertura restante del inventario y las glosas arameas siguen pendientes de cotejo editorial.


## Cobertura palabra por palabra: cotejo inicial RV1909 — 04-12-2026 · Preview

Ever aprobó Favoritos y confirmó que palabras como «rey» ya abren la ficha auténtica. Pidió ampliar cobertura sin salir de los planes gratuitos. Se auditó el [texto USFM público RV1909 de eBible](https://ebible.org/find/details.php?id=spaRV1909): 66 libros, 31.102 versículos, aproximadamente 704.418 palabras según tokenización, 910 apariciones de «hombres» y cinco de «peregrinare». Un diagnóstico de las etiquetas disponibles encontró tramos que no identifican cada token y etiquetas que no corresponden al verbo «peregrinare». No se importaron. El [módulo CrossWire](https://ftp.crosswire.org/sword/modules/ModInfo.jsp?modName=SpaRV1909) concede permiso a CrossWire, no a VIDA; no reutilizar sus etiquetas.

Se cotejaron directamente las cinco ocurrencias de «peregrinare» con el lema hebreo גּוּר, glosa editorial «residir temporalmente» (Éxodo 12:48–49; Levítico 19:34; Esdras 1:4; Ezequiel 47:23), y «hombres» con אָדָם en Génesis 6:1, 6:4 y Éxodo 12:12. Corrige ocho enlaces revisados por versión, versículo e índice original; sin agregar filas a Neon o Supabase ni extender enlaces a otras versiones. Glosa ausente y enlace ausente son distintos. El corpus tiene 10.737 entradas hebreas y 5.459 griegas con glosa aprobada y 750 arameas sin glosa aprobada, sin sumar el catálogo duplicado entre bases.

Corte de capacidad (tamaño PostgreSQL, no facturación): Neon Léxico 727.433.216 bytes, Neon Textos 428.982.272 bytes, ccvida 252.335.795 bytes. Límite por proyecto informado por Neon: 1.073.741.824 bytes. No duplicar texto ni corpus; si se amplía, guardar/enlazar solo referencias compactas y contrastar tamaño/uso antes de cualquier importación. El bloque mantiene Favoritos, producción y datos intactos. La alineación exhaustiva por versión y el enriquecimiento editorial arameo siguen abiertos; [STEPBible Data](https://github.com/STEPBible/STEPBible-Data) es fuente CC BY 4.0 de originales y léxico, no un mapa revisado de cada palabra de la RV1909.


## Estrellas por versículo sin latencia visual — 04-12-2026 · ajuste para Preview

El propietario confirmó que demoraban las estrellas individuales, no el destello. La vista aplica cada toque como intención optimista por cuenta, traducción, libro, capítulo y versículo. La red conserva el guardado serial y los estados explícitos sin invertir favoritos por accidente; al fallar, la vista restablece solo lo no confirmado. Dos toques seguidos mantienen visible la última intención mientras ambos se procesan. No cambia la selección, el destello, la ficha de palabras, las acciones de servidor ni las bases.

Entregar en el mismo Preview, desde la rama agent/biblia-seleccion-acumulada-20261204 (PR 324 Draft), únicamente después de verificar la compilación y el recorrido con respuestas bloqueadas artificialmente. Sin merge, producción, maestro ni cambios de permisos.


## Favoritos inmediatos y ficha junto a la palabra — 04-12-2026 · ajuste para Preview

Tras probar el Preview 2d94974, el propietario pidió que Favoritos dé respuesta visual sin esperar la red y que el estudio se abra sobre la palabra, no en el botón Original del verso. El destello corto se inicia al tocar; el estado de guardado conserva la confirmación y reversión por fallo, y la selección acumulada no se altera. Se retira el acceso general Original. En lectura, la ficha se ancla a la palabra, elige una posición según el espacio, y muestra forma, lema, sentidos españoles aprobados y concordancias existentes. La ficha no inventa vínculos si falta correspondencia; las glosas arameas pendientes siguen editoriales.

Alcance: rama agent/biblia-seleccion-acumulada-20261204, PR 324 Draft, mismo alias de Preview tras validar el despliegue. Sin cambios en producción, bases, permisos, maestro ni otros módulos. El Preview anterior de esta rama compiló y los nueve fallos de regresión global ya existían en 604f824. La validación del teléfono y cuenta reales corresponde al propietario.


## Decisión final: favoritos con un toque y acceso al original — 04-12-2026 · preparado para revisión

El propietario sustituyó expresamente el gesto largo de favoritos por un solo toque: actúa sobre toda la selección acumulada (o uno si solo hay uno); grupo mixto completa pendientes, grupo completo se quita, sin deseleccionar textos. Se elimina el temporizador de favoritos, se conserva destello dorado al agregar y bloqueo del menú nativo. Cola serializada, consulta previa de estados, caché privada por cuenta y dos lecturas simultáneas como máximo para referencias fuera del capítulo; se descartan consultas anteriores a una mutación. Estado deseado explícito en la acción autenticada existente evita invertir accidentalmente un favorito que cambie concurrentemente. Marcador/borrador conserva su gesto largo independiente.

Revisión editorial de solo lectura en ambos Neon: catálogos de 10.737 entradas hebreas y 5.459 griegas con glosa española aprobada disponible; 750 arameas sin esa glosa. No sumar catálogos duplicados entre Neon. El AT conserva 461.750 ocurrencias hebreas y 7.552 arameas; NT 142.096 griegas. Esto acredita contenido léxico, no alineación certificada entre traducciones. Ejemplos comprobados: Génesis 1 contiene glosas crear/decir; el reconocedor anterior no asociaba creó/dijo. Tierra tiene en la entrada consultada país/planeta, por lo que no se inventa una equivalencia.

Se amplía reconocimiento de flexiones españolas con reglas conservadoras y formas originales con vocales/cantilación; no se usan sinónimos temáticos ni posiciones supuestas. Las palabras españolas sin correspondencia siguen sin falso desplegable. Nuevo botón Original del submenú ofrece el vocabulario del versículo aun sin coincidencia española, con forma original, lema, transliteración, glosa del léxico y concordancias cuando existen; informa cuando la glosa española no está aprobada. Las glosas arameas siguen como carencia editorial real, sin llenar datos mediante IA ni modificar bases.

Verificación: 24 pruebas relacionadas y nueve recorridos Chromium controlados de toque único (mixtos, quitar todo, error/reintento, solo uno, cambio de libro) y originales (flexión, español sin equivalencia, arameo sin glosa); regresión de marcador/audio y concordancias. Build/TypeScript/lint relacionado se verifican antes de entrega; los hallazgos históricos ajenos permanecen documentados. Mismo Preview de PR324 Draft; producción y maestro sin cambios. Pendiente validación visual/autenticada del propietario y revisión editorial de glosas ausentes.


## Guardados y ajustes compactos; indicadores de favoritos completos — 04-12-2026 · preparado para revisión

El propietario reportó brillo débil, favoritos del grupo sin indicador, icono de copia sin respuesta clara y ajustes extensos. Se añade estrella React por cada versículo confirmado/optimista (antes el decorador solo insertaba una junto al submenú). La pulsación larga conserva el modo soloAgregar de la acción autenticada y bloquea el clic tardío incluso tras pointercancel; destello dorado intenso único, respetando movimiento reducido. Pruebas controladas confirman guardado de tres referencias de dos libros, sin borrado posterior y estrellas al volver al capítulo. No equivale a comprobar la cuenta real del propietario.

Guardados: Marcar todos junto a Limpiar selección completa, reutilizando marcadores idempotentes individuales. Se retira el icono Copiar flotante; la copia sigue como texto dentro del panel con confirmación/error inline. Las casillas siguen eligiendo los incluidos para copiar/audio/nota; Marcar todos actúa explícitamente sobre toda la selección.

Ajustes: tres acordeones inicialmente cerrados (Voz y lectura, Selección de versículos, Marcador permanente), con subapartados de velocidad/volumen, estilo/color y grosor/opacidad. El modo de selección tiene estado visible y explicación: Acumular varios o Uno por capítulo. Elegir uno conserva de inmediato el versículo activo del capítulo y los demás capítulos; la acumulación vuelve a permitir añadir/quitar.

Verificación: 28 pruebas relacionadas; nueve recorridos táctiles de ajustes/modos, marcado global, copia y favoritos con cancelación/clic tardío; nueve de estilos/cambio masivo y nueve de selección acumulada. TypeScript, lint relacionado y build se verifican antes de entregar; se conservan hallazgos históricos ajenos. Mismo Preview y PR324 Draft, sin publicación de producción ni cambios de maestro, datos/RLS, planes o claves. Falta validación visual/táctil autenticada del propietario.


## Plumón personalizable, estilos por grupo y favoritos prolongados — 04-12-2026 · preparado para revisión

Ampliaciones explícitas durante Marcar desde Seleccionados: selector nativo de color completo (incluye tonos pastel), estilo resaltado/subrayado y cambio de marcas existentes. Elegir color/estilo solo configura trazos futuros. El acordeón cerrado Cambiar marcas existentes permite filtrar por color anterior mediante muestras/selector o elegir expresamente todas las marcas propias; muestra coincidencias y requiere Aplicar. Antes de guardar consulta notas privadas con el mecanismo existente, cancela ante errores/cambios concurrentes y preserva texto, referencias, IDs y otros colores. No hay SQL, nuevas tablas ni RLS.

Mantener 550 ms el botón de favoritos agrega toda la selección acumulada, incluso de otros libros, con destello único y respuesta táctil compatible; selectstart/contextmenu/callout bloqueados solo en el control. Conserva el gesto corto anterior. La cola existente serializa acciones, consulta por capítulo/versión y evita repetir registros; la acción autenticada admite modo soloAgregar para que un favorito que aparezca concurrentemente nunca se elimine. Se conservan sesión/RLS y rollback del estado optimista ante errores; no hay mensajes de éxito redundantes. Se cancela trabajo pendiente al cambiar de cuenta/salir.

Verificación: 14 pruebas unitarias relacionadas; nueve recorridos Chromium controlados de color libre/subrayado, filtros/global, persistencia y favoritos prolongados idempotentes con errores, además de nueve recorridos previos del botón Marcar (incluye borrador activo) y regresión de marcador/audio. TypeScript/lint de módulos relacionados y compilación se comprueban antes de entrega. Persisten los hallazgos históricos de BibliaClient/CI, no se declaran resueltos. Todo se entrega en el mismo Preview de PR324 Draft; producción y maestro intactos. Pendiente validación visual/táctil real del propietario.


## Seleccionados: aplicar marcador desde Guardados — 04-12-2026 · preparado para revisión

Ampliación del propietario sobre la selección acumulada aprobada visualmente: añadir Marcar junto a Ir al pasaje/Quitar. Aplica la tinta permanente al texto completo de esa referencia, con el plumón actual (color/grosor/opacidad), sin retirar el pasaje de la selección. Usa libro/capítulo/versión y cita almacenados, incluso desde otro capítulo. Indica Marcado y aria-pressed; repetir reutiliza la misma marca y permite aplicar estilo actual. No ejecuta borrado aunque esté elegida la herramienta borrador.

Se reutilizan los almacenes privados de anotaciones y sincronización existentes, sin SQL, tablas, permisos ni cambios de favoritos. La tinta aparece al visitar la referencia y se conserva al recargar. Verificación: recorridos controlados en nueve combinaciones de pantalla/tema, con marcador remoto, idempotencia, persistencia y borrador activo; TypeScript/lint relacionado y compilación antes de entregar. Entrega en el mismo Preview de PR324 Draft; producción y maestro intactos. Falta validación visual del propietario.


## Biblia: selección de trabajo entre capítulos y libros — 04-12-2026 · implementación para revisión

Solicitud aprobada: reunir pasajes sin perder la selección al navegar, separada de favoritos/marcador. Rama agent/biblia-seleccion-acumulada-20261204, creada desde main posterior a la publicación. Persistencia local por cuenta hasta limpiar, sin tablas/Supabase/SQL ni sincronización entre dispositivos. Un mismo pasaje se identifica por libro/capítulo/versículo y conserva la versión/texto capturados, sin duplicarse al cambiar de traducción.

Guardados muestra el total acumulado y las referencias/versiones. Permite incluir/excluir textos para las acciones, quitar del grupo, limpiar todo, copiar, escuchar, enviar a una sola nota y volver al pasaje. La selección visual/comparación sigue limitada al capítulo visible; la colección conserva el resto. Audio respeta el texto comparado visible cuando corresponde. Notas mixtas no reciben falsamente la referencia del capítulo actual. Errores de almacenamiento se informan y no se presentan como persistencia exitosa; se aísla la colección al cambiar cuenta.

Verificación: nueve recorridos controlados (320/390/820 y tres temas) de acumulación, copia/audio/nota, navegación, recarga, limpieza y aislamiento; regresión de marcador/audio/comparación en tres temas de teléfono; 16 pruebas unitarias relacionadas, build/TypeScript y lint de módulos nuevos/modificados relacionados correctos. BibliaClient conserva los mismos ocho errores y dos warnings de lint anteriores, cotejados con main, sin errores nuevos. No sustituye prueba autenticada ni dispositivo real. Entrega en el mismo alias Preview; no está autorizada su publicación en producción ni modificar el maestro. Reversión retirando este bloque; selección solo local y notas privadas conservadas.


## Biblia publicada en producción — 04-12-2026 · evidencia final

Autorización expresa del propietario y ajuste adicional del halo completados. PR323 MERGED (2e722559); producción READY con 7cb28c85f565b3bd34ba45f2e19a9b149c759afb, deployment dpl_AvPk2fMqCREAQYbCdCoP96SVyGkG. Dominio habitual calendario-vida-internacional.vercel.app cotejado contra ese deployment. Inicio, login y /biblia responden HTTP 200 (recorrido sin sesión, no equivale a nueva prueba autenticada). Consulta inicial de logs error/fatal del deployment sin resultados al 04-12-2026 15:05 UTC.

Incluye todos los cambios aprobados de PR323 y el halo de Nueva nota coherente en claro/sepia/oscuro, comprobado en Chromium. Persisten los fallos históricos documentados; no se certifica CI completo ni vibración física/Safari. Las aprobaciones visuales del propietario corresponden al Preview; queda observación real en producción. Este registro posterior es solo documental y no cambia el código desplegado. Maestro, claves, datos, permisos y planes intactos. Siguiente paso: recibir incidencias concretas sin repetir validaciones generales ni desplegar otra rama automáticamente.


## Nueva nota: halo acorde al tema — 04-12-2026 · main, publicación autorizada

PR323 integrado mediante 2e722559 por autorización expresa. Durante la publicación el propietario pidió corregir directamente en main solo el halo blanco alrededor de Nueva nota en oscuro/sepia. La placa y el degradado ya usaban la paleta; se corrigieron las dos sombras blancas para heredar negro o sepia, conservando blanco por defecto, geometría y botón morado. Sin nuevas funciones ni cambios de datos. La comprobación de estilos en navegador y build de producción deben confirmar esta entrega antes de anunciarla. Maestro intacto.


## Publicación bíblica autorizada — 04-12-2026 · preparación de producción

El propietario aprobó el Preview a2136568 y solicitó expresamente publicarlo. Se publica únicamente PR323; PR322 y otras ramas permanecen separados. No cambia funciones, diseño, base de datos, permisos ni claves. La revisión acumulada del PR detectó cinco declaraciones !important de los temas del Cuaderno ya aprobadas; se registra esa excepción limitada en el alcance, sin modificar CSS ni relajar el script de controles. Guardrails de push pasaba; debe pasar también el acumulado antes de integrar.

Persisten los ocho fallos históricos de regresión y el lint anterior documentado; no se declaran solucionados. Siguiente paso: integrar exactamente esta rama, comprobar build de producción y dominio oficial, y registrar la evidencia final. El maestro permanece intacto.


## Biblia: concordancias sin abandonar la lectura — 04-12-2026 · preparado para revisión

Ampliación explícita mientras se cerraba borrador/feedback: revisar referencias sin perder el pasaje de origen, todo en el mismo enlace de revisión. Al desplegar concordancias se amplía moderadamente el popover. Cada referencia abre su texto allí mismo, con anterior/siguiente, posición en la lista, versión identificada, regreso a referencias y Volver a mi lectura. No cambia el libro/capítulo, URL, selección, comparación ni marcas de la lectura principal. Reutiliza la fuente y extracción exacta del lector, sin IA, tablas, permisos ni escrituras nuevas.

La consulta solo carga el capítulo solicitado, reutiliza capítulos consultados durante esa sesión del panel, cancela respuestas abandonadas y ofrece reintento/error o ausencia explícita sin sustituir el versículo. Se conserva el contenido léxico aprobado. Nueve recorridos Chromium controlados comprueban navegación interna, caché, reintento y regreso conservando lectura/selección en tres tamaños y temas. TypeScript y lint del popover correctos. BibliaClient conserva los mismos ocho errores y dos warnings de lint anteriores, cotejados contra HEAD; no se declaran resueltos.

Entrega conjunta con borrador sin recuadro y respuesta táctil en el alias habitual de PR323 Draft. El Preview intermedio de feedback no se asignó al alias; la entrega final incluye ambos bloques. Producción y maestro sin cambios. Falta validación visual autenticada y de Safari/iPad del propietario.


## Biblia: borrado directo y respuesta táctil — 04-12-2026 · preparado para revisión

El propietario aprobó el trazo y pidió retirar el recuadro del borrador, impedir el menú nativo al mantener presionado el botón y añadir respuesta táctil discreta. El borrador actualiza la tinta durante el recorrido sin overlay/recuadro; al cancelar restaura el estado previo y al soltar guarda por el mecanismo privado existente. No cambia notas ni permisos.

La barra flotante impide selección/callout/contextmenu de sus controles incluso fuera del modo marcador; el botón conserva la pulsación prolongada para alternar herramienta. Se agrega un delegado global ligero para vibración en navegación/acciones (8 ms), selección/desplegables (12 ms) y cambio de herramienta (doble pulso breve), sin animar la interfaz ni añadir sonidos. Evita controles deshabilitados, escritura, eventos programáticos y duplicados; respeta movimiento reducido y la preferencia local desactivada. Sin API de vibración se omite silenciosamente, especialmente Safari iPhone/iPad; no se afirma vibración universal.

Verificación: compilación, TypeScript/lint relacionados, nueve pruebas unitarias, recorridos Chromium controlados en nueve combinaciones de tamaño/tema y prueba adicional táctil de feedback. Incluye tinta retirada durante el gesto sin recuadro, bloqueo de selección/contextmenu, categorías, ausencia de vibración al escribir, preferencias y API ausente. Falta validar callout en iPad/Safari y vibración física en Android. Mismo Preview de PR323 Draft; producción, maestro, datos/RLS y planes sin cambios. Reversión retirando el commit.


## Biblia: borrador en el mismo marcador — 04-12-2026 · implementación para revisión

El propietario aprobó visualmente el bloque anterior y pidió borrar tinta sin añadir otro botón. Mantener presionado el marcador 550 ms alterna marcador/borrador, con icono y color diferenciados; toque corto activa/desactiva la herramienta elegida. Recorrer palabras borra solamente ese rango, conserva los fragmentos restantes y respeta versión/cita. Tocar el número permite borrar el verso completo. Sin selección nativa, nuevas tablas, borrado de notas ni cambios de permisos. Se conservan anotaciones anteriores, incluso las del formato legado.

Verificación del bloque: TypeScript, lint relacionado, nueve pruebas unitarias y recorridos Chromium controlados en los tres temas/tamaños; compilación y Preview se comprueban antes de entrega. Incluye cambio de herramienta por pulsación, borrado parcial sin perder el resto, persistencia y regresión de audio/notas/selección. Falta validación táctil real del propietario. Mismo alias Preview y PR323 Draft; producción y maestro sin cambios. Reversión retirando el commit sin borrar notas.


## Biblia: tinta en vivo, audio flotante y notas agrupadas — 03-12-2026 · preparado para revisión

Alcance aprobado: pintar palabras siguiendo el dedo sin selección nativa ni menú de copia; conservar solo los controles flotantes de selección, marcador, guardados y audio. Arriba quedan ajustes, tamaño de texto y tema. Se retiran confirmaciones de éxito redundantes; los errores permanecen visibles.

Audio: lee únicamente los versículos seleccionados, incluso uno; sin selección comienza desde el primer versículo visible. Respeta el texto de la versión comparada. Ajustes reúne voz, estilo, velocidad y volumen; después resaltado temporal y plumón independiente con color, grosor y opacidad. Los temas permanecen en su control de brillo, sin duplicarse en ajustes.

Notas: el submenú, Notas y el círculo de Cuaderno en Guardados envían los textos incluidos a una sola nota privada. Los trazos se agrupan en almacenamiento privado de anotaciones por capítulo/versión mediante el mecanismo existente, sin tablas nuevas. Las anotaciones automáticas se ocultan de la lista de notas, sin borrarse; se conservan registros y modificaciones manuales. La tinta solo se aplica a la versión y cita exactas.

Verificación: compilación, TypeScript y lint relacionado correctos; 27 pruebas relacionadas correctas. Suite general: 759 pruebas, 751 correctas y los mismos ocho fallos históricos ajenos. Nueve recorridos Chromium controlados (320/390/820, claro/sepia/oscuro) comprueban tinta durante el gesto, ausencia de selección nativa, audio exacto/visible, preferencias, agrupación, persistencia y aislamiento de cuentas. No sustituyen prueba autenticada ni sincronización real entre dispositivos.

Entrega mediante el mismo alias Preview de PR323 Draft. Producción y documento maestro sin cambios. Reversión retirando el commit, conservando notas y anotaciones privadas. Falta validación visual del propietario y autorización independiente para producción.


## Biblia: consulta directa, palabras sin datos y marcador independiente — 03-12-2026 · implementado para revisión

Ampliación explícita del propietario: evitar confundir tocar una palabra con seleccionar versículos, implementar el círculo de marcador antes de seleccionar texto y conservar la información léxica aprobada. Corrección posterior vinculante: si solo existe traducción directa se muestra esa; palabras sin datos no deben ofrecer desplegable ni mensaje vacío. No se solicitó eliminar la información útil existente.

Lectura: tocar una palabra con datos abre directamente el popover, sin activar selección. El número del versículo sigue siendo acceso directo a marcar/desmarcar para acciones, y un modo de selección permite tocar versos completos. Selección y marcador tienen círculos visibles arriba y accesos compactos durante la lectura, sin tener que volver arriba. El menú permanece debajo del mayor versículo seleccionado; favoritos, comparación, audio, Cuaderno y temas aprobados se conservan.

Disponibilidad léxica: se comprueban solo versos visibles, con dos lecturas simultáneas como máximo, caché editorial breve y cancelación de lecturas en espera fuera de vista. Las palabras sin coincidencias informadas quedan como texto normal, sin affordance ni popup genérico. Se conservan traducción, lema, sentidos registrados y concordancias cuando existen. Se prioriza el original hebreo/arameo frente a traducciones griegas del AT y se deduplican repeticiones del mismo lema. No se afirma alineación certificada de la traducción ni raíz etimológica inventada. La consulta de palabras breves requiere glosa exacta.

Marcador: círculo Highlighter independiente de selección; tocar una palabra o arrastrar dedo/ratón guarda un rango de texto, y tocar el número en modo marcador permite el verso completo. Guarda versión, libro/capítulo/versículo, offsets, cita exacta y estilo elegido. Solo se dibuja si coinciden versión y cita; no traslada marcas a otra traducción. Mis marcas permite aplicar el estilo actual o quitar la marca. Quitar desactiva solo los metadatos de resaltado y conserva la nota.

Persistencia: reutiliza notas privadas del Cuaderno y su cola/sincronización existente, con owner explícito proveniente de la página autenticada. Se añade metadata a notas nuevas mediante acciones normales del usuario; no hay nuevas tablas, SQL, cambios de RLS ni permisos. No usa almacenamiento legado sin dueño. La vista descarta de inmediato marcas de otra cuenta al cambiar owner; remoto solo se mezcla a través del mecanismo privado existente. Un guardado local fallido no se presenta como éxito. La sincronización real entre dispositivos sigue pendiente de prueba del propietario.

Verificación: build/TypeScript y lint relacionado correctos; 23 regresiones relacionadas correctas. Suite general: 755 pruebas, 747 correctas y los mismos ocho fallos históricos ajenos (auth, dos Avisos, service worker, dos liderazgo, Para ti y acceso de paleta). Recorridos Chromium con servicios ficticios en 320/390/820 y los tres temas comprueban lectura sin selección previa, ausencia de botones para palabras sin datos, marcador con ratón y gesto táctil, persistencia, edición/quitar sin perder nota, aislamiento de cuenta, estilos, comparación y continuidad. No equivale a validación autenticada de producción.

Se conserva PR323 Draft y el alias habitual /biblia con un único Preview del bloque. Producción, maestro, claves, planes y corpus editorial sin cambios. Reversión retirando el commit; las notas y sus citas permanecen y no se borran. El propietario revisa antes de autorizar producción.

## Biblia: glosas editoriales, sentidos del lema y selección configurable — 03-12-2026 · implementación para revisión

El propietario aprobó visualmente el bloque anterior (popover, arrastre, menú y favoritos) y pidió que el estudio de palabra aportara lema/sentidos/concordancias, además de intensidad y más estilos de selección. Se comprobó mediante lectura editorial en Neon que entradas como vara/expansión tenían la glosa española en biblical_hebrew_spanish_glosses mientras el campo consumido por el popover estaba vacío. Se incorporan esas glosas y variantes únicamente con estados manual_approved/verified_derived, conservando filtros de entradas enabled/approved y autorización de sesión existente. No hay escrituras ni migración de datos.

El popover consulta también otros sentidos aprobados del mismo lema (hasta el límite de la consulta), ofrece la definición de fuente cuando existe y mantiene concordancias por identificador léxico. El reconocimiento compara glosas/variantes y flexiones españolas conservadoras, no sinónimos inventados ni similitud temática. Presenta lema como forma de diccionario, no como raíz etimológica certificada. Cuando no hay un candidato español, ofrece el vocabulario del versículo en lugar de presentar una falsa ausencia de contenido. No se añade IA ni gasto.

Ajustes: sección Opciones de selección, muestra previa, intensidad, fondo/contorno/subrayado/inverso oscuro con texto blanco. Las preferencias se conservan localmente y se aplican igual en lector y comparador; se adapta el contraste al fondo de lectura. El modo inverso mantiene un mínimo de intensidad para conservar contraste.

Marcador permanente: el usuario pidió recomendación; se propone icono de marcador arriba, selección con asas del teléfono, Guardar resaltado privado vinculado a versión y referencia, y posibilidad de editar/quitar. Se distingue de selección temporal y favoritos. NO está implementado ni se añadieron tablas, persistencia de rangos o cambios de notas. Es el siguiente flujo a concretar si el propietario decide implementarlo.

Verificación: compilación/TypeScript, lint relacionado y 19 regresiones relacionadas correctas (incluyen glosas editoriales, variantes, otros sentidos del lema, flexión conservadora y estilos/intensidad). Recorrido de navegador controlado en tres anchos y tres temas conserva los casos previos y comprueba lema en popover, vista previa, inverso y subrayado. Falta validación autenticada real. Los ocho fallos históricos ajenos del CI no se declaran corregidos.

Continúa PR323 Draft con un Preview actualizado del bloque en el mismo alias /biblia. Producción, maestro, permisos, RLS, planes y variables sin cambios. No fusionar sin autorización nueva; reversión retirando el commit del bloque, sin SQL.

## Biblia: arrastre continuo, menú al final y léxico junto a la palabra — 03-12-2026 · preparado para revisión

Solicitud explícita del propietario: la barra de comparación debe seguir el dedo y mantener su posición mientras se arrastra, el menú debe estar debajo del mayor número seleccionado, favoritos deben responder sin esperar al servidor y el léxico debe abrirse junto a la palabra sin paneles inferiores. Se implementa seguimiento continuo de los carruseles desde la barra, encaje animado al soltar y flechas/selector con transición. La selección conserva sus colores y no se elimina al arrastrar.

Menú: se separa versículo activo de posición visual; el único menú y su barra quedan bajo el último versículo en orden bíblico, aunque se toque después uno de arriba. Favoritos: se elimina el segundo controlador optimista con temporizador para los botones React; las intenciones se muestran inmediatamente y los guardados se serializan, admitiendo invertir la selección mientras se guarda. Solo la intención vigente puede corregir el estado visual; un error restaura el estado confirmado.

Léxico: se sustituye el panel inferior por un popover anclado a la palabra, máximo 320 px de ancho y 300 px de alto, ajustado al viewport, con scroll interno, cierre explícito/Escape/exterior y paleta claro/sepia/oscuro. Incluye glosas disponibles, fuente y concordancias por lema, sin inventar alineación con el español. Las palabras originales se ofrecen en un desplegable dentro del mismo popover cuando sea necesario cotejar.

Verificación: build/TypeScript, lint relacionado, guardrails y 16 regresiones relacionadas. Recorridos Chromium controlados en tres anchos y tres temas comprueban posición del menú al seleccionar hacia atrás, posición intermedia del arrastre antes de soltar, gesto táctil, popover compacto y favorito reversible con servidor demorado. Los servicios son ficticios; falta validación visual autenticada del propietario. No se declara CI completo en verde ni se corrigen aquí los ocho fallos históricos ajenos.

Continúa PR323 Draft y su misma rama, con un único Preview actualizado en el alias habitual /biblia. Producción, maestro, RLS, variables, datos y planes sin cambios. Publicación requiere autorización nueva. Reversión retirando este commit; no hay SQL.

## Biblia: corrección de selección al cambiar versión y acceso léxico — 03-12-2026 · implementado, pendiente revisión real

El propietario reportó pérdida de la selección conjunta y del color al comparar. Se comprobó que cambiar traducción borraba la selección y reiniciaba el capítulo en 1; ahora conserva el capítulo y los números marcados. El comparador reutiliza el mismo resaltado que el lector, con ocho colores. Distingue el arrastre de un toque para no desmarcar al deslizar. El menú permanece bajo el último versículo activo y las acciones explícitas permiten quitar solo ese versículo o limpiar el grupo. Cambiar preferencia individual/múltiple no elimina silenciosamente lo que ya estaba marcado.

Accesos de estudio: palabras subrayadas del versículo marcado abren el léxico del pasaje dentro de la lectura; el engrane permite ocultarlos. No se añadió alineación inventada entre español y originales. Una glosa exacta se presenta como coincidencia orientativa; si no existe, se dice expresamente y se ofrecen las palabras originales para cotejar. Se conservan las fuentes, significados disponibles y concordancias por identificador léxico, no por parecido de términos. Las consultas se realizan al abrir el estudio, no para todo el capítulo.

Verificación: compilación/TypeScript y lint de los componentes relacionados correctos; 16 pruebas de regresión relacionadas correctas. Recorridos Chromium controlados de grupo/comparación incluyen cambio de versión principal fuera del capítulo 1, conservación de color, selección/deselección, consulta de palabra sin alterar el grupo y gesto táctil real mediante CDP, además del recorrido previo de audio, favoritos, Cuaderno y retorno. Se prueban 320/390/820 px y los tres temas con servicios ficticios; no constituye validación autenticada real. Permanecen los ocho fallos históricos ajenos del bloque anterior; no se ha certificado CI completo.

Continúa PR323 Draft y la misma rama. Entrega en un solo Preview actualizado del bloque, mismo alias /biblia. Producción, maestro, datos, RLS, variables y planes sin cambios. Siguiente paso: propietario revisa el Preview; producción requiere nueva autorización. Reversión retirando este commit, sin SQL.

## Biblia: selección múltiple, comparación conjunta y continuidad — 03-12-2026 · implementado para revisión

Ampliación explícita del usuario sobre PR323 y su misma rama: seleccionar/deseleccionar varios versículos, alternar Comparar y cambiar todas las selecciones juntas desde el texto o la barra inferior. Un único menú acompaña al último versículo activo, señalado visualmente. El selector compacto permite elegir versión, flechas y arrastre; se consulta una vez el capítulo de la versión visible para todo el grupo. Al cerrar Comparar se restaura el texto principal. Compartir, favoritos y Cuaderno operan sobre la selección conjunta conservando el texto de origen; los errores parciales de favoritos restauran los elementos afectados.

El engrane superior reúne temas, tamaño, voz y selección individual/múltiple, color y fondo/borde. Preferencias y última posición/selección se conservan localmente; al volver de Cuaderno u otra sección se recupera el último versículo. El submenú alterna Escuchar/Detener y sus iconos muestran colores semánticos. Las concordancias se abren/cierran y reutilizan consultas, sin duplicarse.

Cuaderno hereda claro/sepia/oscuro, también durante la carga inicial. Se corrigieron dos causas comprobadas: el cleanup del bridge eliminaba el tema después de sincronizar la ruta y una regla global de main tapaba el fondo. Los ajustes de paleta quedan limitados al marcador del Cuaderno; no cambian su contenido, privacidad, guardado ni geometría aprobada.

Verificación: TypeScript y compilación correctos; nueve recorridos de navegador con servicios ficticios en 320/390/820 px y tres temas comprueban selección, comparación conjunta con una consulta, arrastre de barra, detener audio, favoritos, compartir, concordancia sin lecturas repetidas, preferencias, restauración y Cuaderno con colores calculados reales. Suite de regresión: 747 pruebas, 739 correctas y ocho fallos previos ajenos al bloque; el contrato del bridge de tema ahora pasa. No equivale a prueba autenticada con usuarios reales.

Entrega prevista en un único Preview del bloque y el alias habitual, ruta /biblia, conservando PR323 Draft. No hay SQL, cambios de variables, permisos, maestro ni publicación de producción. Pendiente validación visual del propietario; después se requiere autorización nueva para producción. Reversión mediante retirar el commit de este bloque, sin migración de datos.

## Biblia: comparación compacta y favorito inmediato — 03-12-2026 · preparado para revisión

Solicitud explícita: estrella sin esperar al guardado, icono de comparación reconocible y una fila secundaria compacta con versión centrada/flechas; el propio texto seleccionado debe cambiar y permitir deslizar versiones. Se conserva PR323 y su retorno del Cuaderno, palabras, fuentes, voz y favoritos. Sin cambios en maestro, producción, datos, permisos, modelos o variables.

Favorito: React cambia el estado visual antes de esperar al servidor, bloquea dobles envíos y confirma el resultado real; ante error o excepción restaura el estado previo y avisa. No presenta error como guardado. Las respuestas tardías se limitan al capítulo cargado correspondiente.

Comparación: icono de libro con flechas. El carrusel se muestra mediante portal en el lugar del versículo original; conserva número, tamaño de lectura y las atribuciones disponibles. Bajo el menú principal queda solo la fila con flecha anterior, versión seleccionable al centro y flecha siguiente. Se eliminan título/texto duplicados, contador y panel expandido anterior. Se cierra con el mismo botón Comparar o Escape. No cambia la versión principal ni otros versículos. Solo carga la versión visible y conserva lecturas mientras permanece abierto. El Cuaderno sigue recibiendo el texto bíblico original de las acciones, nunca un rótulo de comparación.

Verificación: build/TypeScript y lint del comparador correctos; suite743:734pasan/9fallos anteriores. Once pruebas relacionadas correctas. Nueve recorridos Chromium del favorito/palabras, con servidor demorado800ms: el estado cambia antes de completarse y revierte al fallar. Nueve recorridos del comparador en320/390/820 y claro/sepia/oscuro verifican portal en el lugar original, selector/deslizado, texto vecino/versión principal intactos, errores, audio, Cuaderno y retorno. Inspección de captura390px confirma distribución compacta con datos ficticios. No equivale a validación autenticada real ni garantiza disponibilidad de todas las versiones externas.

Siguiente paso: un solo Preview actualizado para este bloque, en el alias habitual y /biblia; comprobar HEAD/READY y dejar recibo en PR323 sin otro deployment documental. El propietario valida con su cuenta antes de considerar producción. Reversión: retirar el commit de este bloque; no hay SQL ni cambios de configuración que revertir.

## Biblia: visor por versículo y retorno del Cuaderno — 03-12-2026 · preparado para revisión

El usuario amplía PR323: comparar el versículo seleccionado con selector y deslizamiento horizontal, sin cambiar versión/capítulo completo; otros botones deben reflejar selección. También exige NotebookPen igual al Cuaderno y volver al origen Biblia/Estudio Profundo para continuar agregando pasajes. Se conserva el bloque anterior de favoritos/palabras de la misma rama, sin integrar PR322 automáticamente ni modificar maestro/producción.

Comparar versículo abre un visor en su propio lugar. El selector y carrusel se sincronizan, con versión identificada, anterior/siguiente y cierre que restaura el texto original. La consulta se realiza únicamente para la página visible y conserva el texto leído mientras el visor permanece abierto. No precarga todas las versiones ni cambia el selector principal. Solo usa versiones ya disponibles en la aplicación y el puente de lectura existente. Ausencia de versículo/numeración y fallo de versión se distinguen; no se inventan traducciones ni se añade IA, licencia, plan o gasto. Los botones existentes de guardar/compartir/cuaderno conservan la versión principal; el visor es de consulta.

Submenú: comparar queda señalado mientras está abierto; audio mientras se reproduce; compartir/estudiar/crear nota reciben pulsación visible y el guardado de nota mantiene su señal hasta terminar. Favorito conserva amarillo confirmado y no se reutiliza su forma de estrella para audio. El icono de nota usa la misma geometría NotebookPen del encabezado del Cuaderno.

Cuaderno acepta retorno únicamente a rutas internas conocidas. En navegación normal se conserva un identificador temporal por visita en sessionStorage y se vuelve por historial; funciona también al repetir el recorrido con entradas hacia adelante. Si no existe ese contexto, el enlace explícito conserva libro/capítulo/versículo o consulta del estudio. No guarda respuestas nuevas en este almacenamiento, ni modifica notas/privacidad/RLS. El guardado del versículo toma el texto original disponible aunque el visor muestre un rótulo de comparación, evitando guardar ese rótulo como contenido.

Verificación: build/TypeScript y lint nuevo correctos. Conjunto general743:734pasan/9fallos anteriores. Se actualizaron únicamente dos expectativas antiguas de enlace fijo a Estudios/cuaderno para reflejar el retorno por origen solicitado; no se modificaron las nueve pruebas históricas fallidas. Cinco regresiones nuevas prueban extracción exacta de versículo, ausencia sin sustitución, contenido irregular, destino interno y consulta intacta. Chromium con React real y servicios ficticios: nueve casos del bloque anterior conservan favorito/palabras; nueve casos nuevos en320/390/820 y claro/sepia/oscuro verifican selector/deslizamiento, resto de capítulo/versión intactos, carga diferida y reutilización, errores, audio, pulsación, icono y retorno de ambos orígenes. Guardado con comparación abierta conserva el texto bíblico. No equivale a sesión autenticada real ni certificación de todas las versiones externas.

Siguiente paso: un único Preview del bloque en el alias habitual y ruta /biblia; verificar SHA/READY y registrar recibo en PR323 sin provocar otro deployment documental. Falta revisión autenticada del propietario. Sin merge ni producción. Reversión: retirar el commit de este bloque; no hay migración ni cambios de variables.

## Biblia: favorito amarillo y palabras en el lector — 03-12-2026 · preparado para revisión

Solicitud explícita: recuperar la estrella amarilla al guardar y consultar palabras/significado/concordancias sin salir de la Biblia. Rama aislada de main: agent/biblia-favoritos-palabras-20261203. El historial/IA de PR322 sigue separado, sin fusión automática ni pérdida de sus commits. Maestro, producción, roles, corpus y datos personales no se modifican.

Causa visual: el menú utiliza una estrella dibujada con máscara CSS; hereda el color del botón y los temas pueden recolorearla. React ahora expone aria-label y aria-pressed del favorito confirmado, con bloqueo de doble envío; la máscara activa es amarilla y rellena independientemente del color del botón. Guardado existente intacto.

Al seleccionar un versículo aparece Palabras y concordancias, cerrado. Solo al abrir consulta el análisis textual aprobado ya existente para los66libros; permite tocar palabras originales, consultar glosa española disponible, transliteración, lema/Strong y morfología. Distingue original de traducción española, sin inventar alineaciones o glosas faltantes. Concordancias bajo demanda por el mismo identificador léxico, deduplicadas por versículo y acotadas a una muestra; no equivalencia por parecido ni temas contrarios. Las referencias navegan internamente a libro/capítulo/versículo una vez cargado, conservando versión/tema. Nota: no promete glosa española en todas las palabras ni una concordancia exhaustiva.

Lecturas autenticadas del corpus por el cliente editorial existente. No IA, tablas nuevas, escrituras editoriales ni gasto contratado. Neon confirmó17ocurrencias aprobadas tanto en Juan1:1 como Mateo3:13. Fallos de servicio se indican sin certificar falsamente ausencia de contenido. Notas, voz, compartir, comparador y panel pastoral existentes preservados.

Verificación:17regresiones relacionadas correctas, seis de servidor nuevas; Chromium con componentes React reales y servicios ficticios en320/390/820 y claro/sepia/oscuro: amarillo confirmado, persistencia al reseleccionar, carga diferida, significado, concordancia, navegación al destino y sin desbordes. Script durable tests/browser/biblia-palabras-favoritos.cjs requiere build, Playwright y Chromium. TypeScript/build y lint de archivos nuevos correctos. Conjunto general738:729pasan/9fallos coincidentes con la deuda documentada anterior; no declarar CI íntegro verde. No es una validación autenticada real en producción.

Se reasocian únicamente por metadatos las cinco conexiones de lectura Preview de la rama histórica integrada de migración al nuevo bloque; no se leen/cambian valores y PR322 conserva su configuración. Reversión: devolver gitBranch al anterior, agent/migracion-supabase-ccvida-20261116. Los despliegues previos conservan sus snapshots.

Siguiente paso: un único push/despliegue para este bloque, verificar HEAD/READY y mantener el alias habitual en /biblia. Registrar recibo final en PR para evitar otro deployment documental. Falta revisión del propietario con sesión real. No merge ni producción hasta autorización nueva. Reversión funcional: retirar este commit; no hay SQL de reversión.

## Publicación solicitada —25-11-2026 · en verificación

El usuario autoriza expresamente pasar a producción sin afectar lo que funciona y solicita un texto sencillo para un líder. Esta aprobación incluye integrar PR321/publicar main, pero no asignar sedes/pastores automáticamente ni modificar el maestro. No afirmar que solo faltan pruebas: también falta clasificación administrativa real.

Bloqueo comprobado antes de liberar:0 ministerios/responsables clasificados dejaban al líder/pastor sin opciones nuevas y el campo requerido impedía publicar. Corrección limitada a la transición del selector: si el servidor devuelve cero sedes gestionables y el material no tiene audiencia explícita, conserva formulario/destinatarios históricos. Las audiencias privadas existentes nunca se degradan a históricas; si no cargan los permisos, se mantiene la validación requerida y falla sin publicar. La base conserva sus validaciones y exigir_sedes_legacy=false. No SQL/RLS nuevo ni roles cambiados. No activar el corte definitivo mientras existan responsables sin configurar.

Verificación local de la corrección: compilación de producción correcta;76 regresiones previas afectadas correctas más un caso nuevo de transición/autoría en mensajes dirigidos;15 recorridos Chromium con componentes reales y servidor simulado a320/390/820(admin/pastor/líder, sin clasificar y privado con alcance retirado). Sin pruebas con cuentas reales ni push. Lint de selector/editor correcto; el modal conserva su advertencia histórica set-state-in-effect. CI remoto anterior conserva exactamente los3fallos históricos documentados; no se declara todo el CI verde.

Publicar solo un Preview de este ajuste en el alias habitual, confirmar READY/SHA, integrar el HEAD comprobado sin forzar protecciones y verificar producción con variables productivas. Recibo final accesible en PR321. Incluir este checkpoint y el recibo local anterior que no se había subido, sin rehacer migraciones/fotos.

## Recibo final del Preview —25-11-2026

Implementación funcional publicada en rama/PR321 con commit a3f40699306ca2603e351e1f485f68cac9970cb0. Deployment dpl_HujCiNsQQMBDVVivWfd4X4HstGKs READY, mismo SHA. Alias fijo confirmado: https://calendario-git-agent-avisos-devociona-15ceac-vida-internacional.vercel.app/inicio . No crear otro Preview para entregar este recibo documental.

Comprobación por conector Vercel: /signup HTTP200 con ambas sedes reales del catálogo, /sedes/administrar sin sesión lleva a login y no expone Administración; consulta inicial de logs error/fatal del deployment sin resultados. No hubo prueba autenticada/recepción push ni sesión suplantada. Producción confirmada sin cambio en dpl_78e612TyrSRrc4PNrs4keQkVB9EG, main bd7aa236143eb829c0fcbe263099431c19033cfd.

Configuración de negocio pendiente: Administración debe clasificar ministerios reales y asociar pastores; cero asignaciones automáticas. El usuario revisará con personas reales públicos/privados, grupos, reenvíos, invitados y GPS si se usa. Cambio aplicado y compilado; falta validación visual tuya. No declarar toda la app multisede certificada ni producción publicada. exigir_sedes_legacy=false hasta aprobación separada de publicación final.

Recibo remoto completo y accesible en https://github.com/vidainternacional/calendario/pull/321 . Estas actualizaciones finales de bitácora/documento se conservan en un commit local documental posterior, todavía sin push para evitar un segundo Preview por bloque; incluirlas en el siguiente cambio autorizado. No volver a aplicar la migración ni generar despliegues para sincronizar solo documentación. Maestro y fases intactos.

Último corte: 25 de noviembre de 2026. Leer primero al retomar este repositorio.






## Sedes base autorizadas y aplicadas —24-11-2026

- Usuario aprobó expresamente el paquete de cinco tablas con «Ok hazlo». Aplicada SOLO en ccvida lnkrojvyiwnlcoponxud la migración remota20261124221418 sedes_base_perfil_20261124; SQL versionado con ese número. Catálogo Santa Ana central y Chalchuapa activas. RLS en5tablas,3funciones invoker, anon sin ejecución;230políticas anteriores con misma huella cc79aafabe8b9a43c5dd60fc37b97aa7. Cero preferencias/asociaciones/responsables al aplicar; no se asignó ni cambió ninguna cuenta/equipo.
- Perfil/ficha y círculo de Inicio ahora consultan/guardan en servidor mediante sesión real y dueño esperado. Store por UUID comparte ambos accesos, descarta lecturas viejas, bloquea doble guardado y conserva valor confirmado al fallar, incluido radio seleccionado; permite reintentar la misma opción. Compilación de corrección final correcta; build intermedio cancelado y recibo final en PR. No importa localStorage de revisión. Catálogo administrativo real permite crear futuras sedes sin asignaciones; propuesta de mensajería sigue plegada y marcada como ejemplos.
- TypeScript/lint/build y10regresiones del servidor/store/selector correctos; SQL local11pruebas. Chromium aislado320/390/820px con backend simulado verifica error sin éxito falso, sincronización, recarga, cambio de cuenta y edición personal intacta. No se afirma prueba autenticada remota del guardado con un usuario real.
- Actualizar mismo PR321/alias al nuevo HEAD; recibo exacto en PR. No merge/producción, R2, cobros ni políticas históricas cambiadas. Revisión de asesores:sin hallazgos de las5tablas/3funciones nuevas; avisos heredados se conservan fuera de alcance.
- NO están completas ambas sedes: todavía sin separación real de publicaciones/eventos/ministerios, audiencias por sede/grupos ni músicos invitados. El círculo guarda visibilidad pero lo indica expresamente: publicaciones aún sin filtrar. No confundir con pertenencia ni permisos. No habilitar privados de Chalchuapa todavía.
- Próximo bloque: preparar diff y SQL/reversión exactos para las fronteras históricas antes de pedir su aprobación específica. Elegir congregación no mueve equipos ni concede liderazgo. Plan:docs/SEDES_IMPLEMENTACION_2026-11-24.md. Maestro/Bloque4/FASEI intactos.

## Icono y color del círculo de Inicio —24-11-2026

- Usuario pide identidad visual en el círculo junto al avatar. Icono Church, fondo rosa/rojo suave, aro y distintivo pequeñoSA/CH/2; nombre completo debajo conservado. No cambia tamaño/selección/portal de servicios ni perfil.
- TypeScript/lint/build y regresiones pertinentes de selector antes de entrega. Mismo Preview/PR321, sin producción/datos/permisos. Estado de revisión y límites de filtrado siguen vigentes.

## Botón de congregación reducido —24-11-2026

- Usuario considera grande y con demasiado texto el acceso superior. Sustituido por botón de una línea, icono ubicación, nombre corto y flecha; mismo alto táctil44px y aspecto de Editar mi información. Sin título explicativo ni Cambiar extra en ese botón. Ficha conserva resumen completo.
- Selección automática/cierre/sincronización local intactos. Sin servidor, permisos, RLS ni producción. Compilación/TypeScript/lint y revisión móvil/tableta antes de entregar; recibo final del mismo Preview en PR321.

## Congregación compacta y acceso superior —24-11-2026

- Usuario pide dato integrado, sin opciones abiertas tras seleccionar y junto a Editar mi información. Resumen compacto en ficha + acceso superior; selector cerrado inicialmente en ventana accesible; al tocar una opción guarda selección local y cierra automáticamente. Si falla almacenamiento mantiene ventana y reintento. Ambos leen la misma preferencia por UUID/dispositivo, sin mezclarla con domicilio/sedes visibles.
- EditarPerfilForm acepta slot de congregación junto al botón; formulario habitual conserva action/campos y ancho al abrir. En móvil estrecho los accesos se acomodan verticalmente. No cambia porcentaje de ficha ni permisos.
- TypeScript/lint/build local y navegador aislado de320/390/820px antes de entrega. Afiliación real/RLS sigue pendiente; no declarar guardado en servidor. Mismo PR321/alias, sin producción. Recibo exacto en PR.

## Mi congregación en Perfil — revisión24-11-2026

- Pedido «Ok hazlo quiero verlo»: campo visible dentro de la ficha ampliada en Perfil, antes de Completar/Actualizar ficha y visible también al editar. Santa Ana, Chalchuapa, ambas o ninguna; independiente de domicilio y sedes visibles de Inicio.
- Preferencia de prueba por UUID/dispositivo, explícitamente sin afiliación en servidor ni permisos. No usa guardarMiFichaVida ni altera formulario existente. No declarar inscripción ministerial o traslado aplicado. Esquema/RLS real sigue pendiente de propuesta/aprobación.
- TypeScript/lint/build y revisión aislada antes de entrega. Mismo PR321/alias, sin producción. Recibo exacto en PR.

## Selector de sedes junto al perfil — 24-11-2026 · PR321

- Usuario pide círculo en Inicio real, junto al perfil a la derecha del saludo. Añadido para cualquier cuenta, sin condición de rol. SA/CH/2 y nombre completo, diálogo con dos casillas, al menos una activa. Preferencia local por UUID/dispositivo, no pertenencia ni permiso.
- Header agrupa selector/avatar como último hijo, manteniendo el punto de inserción del acceso Mis servicios. Saludo admite líneas y tamaño móvil ajustado para conservar espacio. Sin CSS global.
- Selector explícitamente EN REVISIÓN: no filtra mensajes reales, no asigna ministerios ni sede de pertenencia. No presentar la elección local como afiliación de iglesia. Registro futuro deberá pedir sede o todavía no pertenezco; cuentas actuales elegirán en perfil y se guardará en servidor tras aprobar esquema/permisos. Servicio ministerial requiere asignación/solicitud aprobada.
- Tres pruebas pertinentes y TypeScript/lint/build local correctos; navegador aislado sobre header real y servicios simulados antes de entregar: móvil/tableta, elección, persistencia, Escape y cambio de cuenta. Preview exacto/alias se registran en PR321. No producción, RLS ni datos de usuario cambiados.

## Ajuste de Inicio/editor solicitado — 24-11-2026 · PR321

- Usuario valida idea general pero rechaza lista única: separar selección pública de sedes del formulario. Revisión conserva mismo PR/alias, sin producción ni RLS.
- Dos vistas de ejemplo: Inicio (Santa Ana, Chalchuapa o ambas activas a la vez, publicaciones públicas etiquetadas) y Nuevo mensaje (Asunto/Mensaje primero, adjunto, destinos resumidos y desplegables cerrados). Responsabilidad simulada queda en herramienta de comprobación plegada, no como primer campo del editor.
- Ministerios con IDs distintos por sede; selección múltiple Santa Ana/Chalchuapa, unión con roles/personas sin duplicar, alcance autorizado siempre aplicado. Grupos/adjuntos conservados. Ver otra sede no concede membresía ni acceso privado.
- Patrón de destinatarios destinado a reutilizarse en Avisos, mensajes ministeriales y paquetes; esas superficies reales NO se modificaron ni se implementó backend multisede todavía. No confundir propuesta con funcionalidad publicada.
- Seis pruebas pertinentes, TypeScript/lint/build local; navegador aislado de revisión móvil/tableta antes de entregar. Recibo SHA/READY/alias se registra en PR321. Personas de ejemplo, no envíos ni sedes reales. No volver a tocar recuperación de fotos ya certificada.

## Recibo posterior de recuperación real — 24-11-2026

Se comprobó directamente ccvida: siete objetos avatars,2028295 bytes; seis recuperadas suman1581601 bytes, descargadas de destino y cotejadas SHA256 íntegramente contra sus huellas certificadas. Cinco perfiles apuntan a recuperadas; cero perfiles con referencia al Supabase anterior. La foto nueva previa de446694 bytes permanece. Origen: cero objetos avatars. Por tanto la recuperación/retirada autorizada YA ocurrió; no solicitar repetirla ni seguir marcándola pendiente por falta de sesión en esta ejecución técnica. No se atribuye la acción a una sesión suplantada: se certifica estado final observado. Archivo pastoral excluido; no copiado. La validación visual del avatar en cuenta real sigue siendo del usuario.

## Revisión integrada solicitada — 24-11-2026 · PR321

- Usuario no encontraba fotos en Analytics y retorno sin historial no funcionaba. Acceso propio /admin/fotos, enlaces fijos a Administración/Inicio y accesos directos en /admin y Analytics; recuperación real ahora antes de estadísticas.
- Mismo PR321/rama y alias fijo. Se incorporan solo recursos de PR320, no sus otros cambios ni se fusiona PR319. Maestro intacto.
- /admin/sedes permite revisar Santa Ana/Chalchuapa, futura sede, audiencias, alcance por responsabilidad, grupos de prueba y PDF dentro de la página. PERSONAS DE EJEMPLO; no hay envío, sedes reales ni grupos persistentes. Cambios de tablas/RLS siguen sin aplicar y requieren alcance exacto aprobado. No decir sistema multisede productivo.
- Biblia: consultas editoriales iguales reutilizables300s con autorización antes de consultar. No guarda datos personales en esa caché. Respaldo automático de textos origen NO implementado, análisis léxico continúa en Neon. No duplicar corpus completo en Free.
-22 pruebas pertinentes, TypeScript/lint/build local y Chromium aislado320/390/820px correctos, sin sesión real. Recibo de Preview exacto en PR321. Fotos todavía requieren ejecución real y cotejo de Storage; no declarar copiadas/eliminadas por compilar. No activar R2 ni producción.
- Detalle y checklist: docs/REVISION_INTEGRADA_2026-11-24.md. La revisión contiene simulación explícita, sin alterar permisos/datos de sedes. Recursos con credenciales pendientes muestra Sin datos, no cero.

## Recuperación de seis fotos — 24-11-2026

- Usuario autoriza copiar las seis fotos a ccvida y eliminar únicamente originales ya verificados; excluye expresamente el archivo pastoral de prueba «La fe». No borrar usuarios ni otros datos todavía.
- Rama `agent/recuperar-fotos-20261124` basada en main `bd7aa236`; action con sesión real y administrador activo, fuente antigua fija, destino ccvida fijo y secretos existentes SOLO en servidor. Recuperación desde Analytics para evitar extraer secretos mediante herramientas (estas devolvieron valores vacíos). No cambiar claves ni RLS.
- Inventario avatars acotado, seis huellas SHA256 autorizadas, ruta nueva determinista sin sobrescribir fotos nuevas, encuadre conservado, cambio de URL condicional por concurrencia. Tras verificar todas las copias/referencias, vuelve a cotejar contenido antes de retirar cada original; reanudable. Nunca toca pastoral-library.
- Cinco regresiones pertinentes, TypeScript y lint específico; compilación y Preview se registran en recibo de entrega. No se ejecutó con sesión falsa ni se afirma fotos subidas/eliminadas antes del recibo real. Producción intacta.
- Sedes: Santa Ana central y Chalchuapa sede, más futuras sedes; grupos guardados, públicos compartidos y permisos por responsabilidad siguen en propuesta documental separada, sin SQL aplicado. Analytics PR320 y badges PR319 continúan separados; no fusionarlos para esta recuperación.
- Biblia origen: textos124504 cotejados con NeonB por huella59509f9ff3a909960256da649ba5a213; cero ocurrencias de análisis. No activar sustitución integral de Neon, ni volver a cargar611398 ocurrencias en Free. Caché, medición y respaldo textual se evalúan sin superar cuotas.

## Publicación musical autorizada — 2026-11-18 · PR #316

- Usuario validó la presentación («Perfecto me parece») y autorizó «pasa a la producción». Publicar únicamente PR #316; no integrar otros Draft ni modificar maestro.
- Código aprobado `b82a51df868172f943fe6554660e7315745ac324`, Preview READY `dpl_9C6GUqMRqt72YmugxCEyamy9E1yf`, alias único cotejado. Cabecera editable única, Letra/Cifrado, transporte compacto, ficha grande, lectura y orden del servicio aprobados.
- 37 pruebas pertinentes, TypeScript/lint específico/build y Guardrails correctos; Chromium aislado móvil/iPad/escritorio. CI general conserva exactamente tres fallos históricos de middleware/Inicio/Avisos. Validación visual del usuario recibida; no afirmar pruebas autenticadas de terceros.
- Datos previamente cotejados: 73 canciones activas, 50 nuevas/23 previas intactas; letras y referencias pendientes, catálogo no terminado. No reimportar ni modificar datos para publicar. RPC de orden ya autorizada/aplicada; no repetir migración ni probar con servicios reales.
- Este commit registra aprobación, sin cambios funcionales. Recibo final de merge SHA/deployment READY/dominio y revisión inicial de errores se registra en cuerpo del PR #316 para evitar otro despliegue documental. Confirmar dicho recibo antes de afirmar publicación.

## Cabecera editable sin duplicación — 2026-11-18 · PR #316

- Usuario aprueba aspecto contraído y cifrado; solicita editar nombre/artista/tono en esa misma cabecera, eliminando repetición de Información general. La fila cerrada permanece; abierta se sustituye por cabecera editable dentro del formulario, seguida de Letra/Cifrado. Formulario de canción nueva conserva etiquetas completas.
- Transporte compacto − tono +, nombres accesibles indican medio tono; biblioteca, programación y pantalla grande mantienen comportamiento de persistencia anterior. Controles personales del lector con objetivos táctiles de 44px, sin nuevas escrituras ni permisos; navegación Anterior/Siguiente y vista grande conservadas.
- Misma rama/PR y único Preview, sin producción, SQL, RLS ni maestro. 37 regresiones pertinentes; controles de navegador aislados con datos simulados y compilación antes de push. Pendiente validación visual autenticada; recibo SHA/READY/alias final en PR #316.

## Ajuste solicitado de márgenes y cifrado — 2026-11-18 · PR #316

- Usuario reportó ficha desalineada en Repertorio/Biblioteca y falta de aire incluso en icono/encabezado de Biblioteca. Márgenes internos explícitos en el panel completo y en Repertorio, sin modificar CSS global. Letra/Cifrado son desplegables inicialmente cerrados en ficha; selección evidente también en lector.
- Cifrado de Programación parte del tono oficial y muestra el tono del servicio. Controles ±½ y campo de tono actualizan la lectura; Guardar conserva tono/indicaciones del servicio mediante action existente con sesión/rol/evento. `solo_servicio` evita escribir en biblioteca; músicos conservan transporte personal sin guardado oficial.
- Sin SQL nuevo, RLS, roles, datos reales, maestro ni producción. 37 pruebas pertinentes; validaciones Chromium con datos/acciones simulados y compilación del bloque antes de push. Falta validación visual autenticada del usuario. Recibo final de SHA/READY/alias en PR #316; conservar único enlace de prueba.

## Ficha musical centrada y uso en vivo — 2026-11-18 · PR #316

- **Datos confirmados:** 50 nuevas guardadas mediante sesión real; 73 activas en ccvida/producción. Cotejo 50/50 completo, 23 previas intactas. El antiguo corte de 23 de abajo es histórico. Letras pendientes, catálogo no terminado.
- Usuario pidió información general arriba, hoja de acordes/letra amplia y centrada, transposición junto a acordes, vista grande y control del orden. Implementado en la misma rama musical, sin modificar CSS global ni roles.
- Pantalla grande editable en ficha y de lectura/navegación en Setlist; transposición personal sin escritura, guardado oficial restringido. Flechas Subir/Bajar de Programación/Setlist usan permiso existente de administración/liderazgo.
- **SQL autorizado y aplicado:** respuesta «Autorizar guardado del orden». Función `vida_reordenar_repertorio`, migración `orden_repertorio_atomico_20261118`, ejecución solo service_role desde action con comprobación de sesión/rol/evento. RLS intacta; tres filas de repertorio con la misma huella antes/después. No reordenar servicios reales como prueba.
- 34 pruebas pertinentes, TypeScript/lint específico/build local y pruebas Chromium aisladas de ficha/lector/orden con datos simulados. Falta validación autenticada/visual del usuario. No se declara CI global verde ni publicación de código.
- **Fuente de continuidad del bloque:** `docs/FICHA_MUSICAL_EN_VIVO_2026-11-18.md`. Maestro intacto. Entrada única de pruebas conservada; asignar al nuevo deployment al verificar READY. Recibo final de SHA/alias y cotejo en PR #316, sin otro despliegue documental.
- Falta aprobación nueva de merge/producción del código musical; los datos ya son compartidos con producción. Conservar pendientes de identificación y letras sin copiar material protegido.

## Retomar catálogo musical — 2026-11-18 · PR #316

- Usuario solicita continuar hasta completar canciones. Recuento directo actual ccvida: 23 activas, 22 con acordes, 22 YouTube, 20 Spotify, ninguna letra. No confundir candidatas/controles del build con filas importadas.
- Rama musical actualizada mediante merge de main `a7bcf097` (#317 y #318 publicados), conservando cambios musicales pendientes. No reabrir ni perder avisos, gestión pastoral o ministerio reciente. No se integró música a main.
- Catálogo: 235 entradas/variantes; 87 candidatas identificadas, 146 pendientes de identidad/datos, 2 referencias existentes. De las 87, 21 coinciden con fichas actuales por UUID o título normalizado: 66 posibles nuevas antes de comprobación de enlaces (no equivale a 66 importables).
- Corregida referencia de Pon aceite en mi vida a Jaime Murrell/Juan Salinas; retirado Spotify de Ricardo Rodríguez, que correspondía a otro canto. Añadidos videos oficiales para De los montes y Los muros caerán. Quiero entender/Renuévame ya son compatibles con el transportador vigente y vuelven a candidatas. No se cambia ningún registro guardado ni se copia letra protegida.
- Renovar certificado de enlaces en el único build Preview del bloque. Ejecutar importación idempotente exclusivamente con sesión real autorizada de la aplicación, conservando fichas existentes. No escribir SQL de carga, suplantar sesiones ni leer claves para evitar la autenticación.
- Entrada única conservada `https://calendario-git-agent-avisos-devociona-15ceac-vida-internacional.vercel.app/inicio`; al quedar READY, asignarla al Preview musical y cotejar. El usuario abre Alabanza → Biblioteca con cuenta administradora; la carga autorizada se ejecuta automáticamente sin seleccionar canciones.
- Falta contabilizar carga efectiva y resolver referencias ambiguas; todas las letras siguen pendientes salvo aportación/licencia autorizada. Sin autorización nueva de merge/producción ni maestro. Recibo exacto y pendientes de datos en PR #316, sin despliegue documental adicional.

## Publicación autorizada — último ministerio · 2026-11-18 · PR #318

- Usuario aprobó el resultado del Preview y autorizó «Perfecto pásalo a producción». Publicar únicamente #318, sin mezclar otras ramas ni modificar el maestro.
- Código aprobado `31092c6a60b4fdbd8447e3d84d4cd07643bf0130`, Preview READY `dpl_FExVtnkrgL3MDaiUsJYemMZk8X6R`. Cinco pruebas pertinentes y build correctos; Guardrails pasa. Tres fallos históricos de CI general siguen pendientes.
- Este registro solo incorpora aprobación/continuidad. Recibo final de merge, deployment READY y alias oficial en PR #318 para evitar otra publicación documental. No afirmar publicado sin cotejar ese recibo.

## Inicio — último ministerio visitado y ficha del líder · 2026-11-18

- Solicitud nueva: el último ministerio abierto debe encabezar Inicio al regresar. Rama `agent/ministerio-reciente-20261118`, basada en main publicado `a117e24b` (#317). No mezclar #313/#316.
- Implementado: preferencia por usuario/dispositivo al montar un ministerio autorizado con membresía; ordena Inicio/selector, conserva demás equipos y badges; ignora ministerios ajenos o retirados. Sin cambios de DB, RLS, membresías o permisos.
- Cinco pruebas pertinentes, TypeScript/build local correctos. Falta validación autenticada y autorización de producción. Recibo de PR/Preview/SHA final en el PR de esta rama.
- Presentación ya existe: líder asignado → su ministerio → lápiz superior Personalizar ministerio → Personalizar dashboard → descripción/portada/avatar/colores → Guardar cambios. No se construye otra ficha ni se otorgan permisos globales.
- Entrada de prueba única conservada: `https://calendario-git-agent-avisos-devociona-15ceac-vida-internacional.vercel.app/inicio`. No enviar enlaces de deployments distintos. Detalle/límites/reversión: `docs/MINISTERIO_RECIENTE_2026-11-18.md`.
- Producción del bloque anterior ya confirmada en PR #317: merge `a117e24b`, deployment `dpl_CQntRW1Z4tVszbDtyn272dXX9zyx` READY y dominio habitual correcto. Maestro intacto.

## Publicación autorizada — 2026-11-18 · PR #317

- Usuario validó el resultado y autorizó expresamente: «Perfecto pásalo a producción». Integra únicamente el bloque de avisos, galería y administración de mensajes del PR #317; no integra #313/#316 completos ni modifica el maestro.
- Código validado: `2513bd3ace5ee7d2091cb0858c778d4b6e257cc8`, Preview READY `dpl_Dhz2BV37YNc9WrhCWY3Czf5UzmgJ`. Este registro solo incorpora aprobación/continuidad; no cambia funciones.
- 45 pruebas pertinentes, TypeScript/lint específico y build correctos. Guardrails GitHub pasó. Cotejados logs de CI temporal: persisten exactamente los tres fallos históricos de middleware/Inicio/Avisos; no declararlos corregidos ni CI general verde.
- Migración de administración activa ya aplicada y cotejada; no volver a ejecutarla ni borrar contenido. Ningún aviso real enviado desde esta sesión.
- Proceder a integrar/publicar en `https://calendario-vida-internacional.vercel.app`. Recibo final de merge SHA, deployment READY y dominio se registra en el cuerpo del PR #317 para evitar otra publicación solo documental. Antes de afirmar publicación, verificar ese recibo y estado real.

## Gestión general de mensajes — 2026-11-18 · PR #317

- Autorización expresa recibida: «Si solo administradores activos podrán hacerlo». Solo Administrador activo puede gestionar publicaciones dirigidas de otros autores, incluidos borradores. Pastor conserva gestión propia; no se cambian roles.
- RLS **aplicada** en ccvida: `vida_devocionales_gestion_administrador_20261118`, tres políticas SELECT/UPDATE/DELETE exclusivas de administrador activo. Trigger impide cambiar UUID/autoría. Una publicación y misma huella antes/después; ningún contenido ni envío real modificado.
- Código de galería/actions amplía consulta y gestión al administrador con JWT/RLS, mantiene autor original y revisión concurrente. Eliminar solo administrador. Borradores aclaran acceso del autor y administración. Estudios sigue como biblioteca publicada.
- Propuesta anterior `20261118000100_vida_devocionales_eliminacion_autor.sql` nunca aplicada y retirada: NO restaurar ni conceder DELETE a pastores. Antecedentes de bloqueo inferiores superados por este registro, no por una aprobación de producción.
- 45 pruebas pertinentes, TypeScript/lint específico/build locales correctos; browser aislado a 390 px con acciones simuladas. Falta validación autenticada del usuario. Sin merge ni despliegue de producción; maestro intacto.
- Mantener entrada única `https://calendario-git-agent-avisos-devociona-15ceac-vida-internacional.vercel.app/inicio`, misma rama `agent/avisos-devocionales-20261117`. Recibo de Preview final/SHA en PR #317. No usar alias de #313 para probar este bloque.
- Alcance, evidencia y reversión: `docs/GALERIA_MENSAJES_PASTORALES_2026-11-17.md`. Gestión general aplica a `vida_devocionales`; no ampliar permisos de paquetes históricos.

## Centro Pastoral — Galería y edición · 2026-11-17 · PR #317

- Usuario indicó «lo demás está bien» y pidió galería de mensajes anteriores, edición de título/video y eliminación desde Centro Pastoral. Preparado en la misma rama/alias del PR #317, aún sin producción.
- Galería propia con miniaturas, búsqueda, filtros Publicados/Borradores, edición existente y confirmación de eliminación. Se conservan autoría/audiencia, reenvío pendiente y publicar/despublicar.
- 40 pruebas pertinentes, TypeScript/lint del editor/actions y build local correctos; browser aislado a 390 px con acciones simuladas. Falta validación visual autenticada; no se alteraron publicaciones reales ni se enviaron avisos.
- **Bloqueo:** ccvida no tiene política DELETE en `vida_devocionales`; no afirmar que los devocionales ya se pueden borrar. Preparada migración `20261118000100_vida_devocionales_eliminacion_autor.sql`, NO APLICADA, limitada a autor pastor/admin activo. Requiere aprobación específica de RLS; no aplicarla automáticamente.
- Alcance, impacto, reversión y límites de carga: `docs/GALERIA_MENSAJES_PASTORALES_2026-11-17.md`. Recibo del nuevo HEAD/Preview READY en PR #317. Maestro intacto; merge/producción requieren autorización nueva.

## Ampliación de avisos — 2026-11-17 · PR #317

- Pedido actual: reenvío para destinatarios pendientes aun publicado; aviso de video nuevo en Inicio/Avisos y badge hasta abrirlo; recordatorio de activar push.
- Implementado en `agent/avisos-devocionales-20261117`, no en producción. Consulta con JWT/RLS del lector, marcadores locales por usuario/dispositivo (sin sincronización entre teléfonos), enlaces directos y renovación al reconectar/volver. Solo apertura del detalle retira ese video.
- Reutiliza únicamente recordatorio push de #313; no integra su Estudio/Cuaderno. No mezclar #316 musical. Maestro, permisos, tablas, publicaciones y registros de envío intactos.
- 35 comprobaciones pertinentes; compilación y TypeScript correctos; pruebas móviles aisladas con datos/acciones simuladas. Falta validación autenticada del usuario y aprobación nueva para merge/producción. No se enviaron notificaciones reales.
- Detalles/limitaciones/reversión: `docs/AVISOS_DEVOCIONALES_2026-11-17.md`. Preview y SHA final en PR #317; verificar recibo antes de retomar.

## Incidencia prioritaria — avisos de Devocionales · 2026-11-17

- Usuario reportó que el pastor Romy publicó para cinco ministerios y nadie recibió aviso. Verificados: publicación dirigida publicada, 17 destinatarios activos por pertenencia, 10 con push registrado (16 dispositivos), cero registros de envío para esa referencia. Sin trigger de envío en la tabla.
- Causa comprobada: acciones de mensajes dirigidos guardan/publican y revalidan pantallas sin invocar Web Push. Producción/main siguen en `76f28ff8da4a1f4ee19bbc2c682e281fd71ef309`, deployment READY `dpl_BcmYyxoCZihqM9z5Zjxa5TS5GJMK`.
- Preparada rama separada `agent/avisos-devocionales-20261117`: aviso deduplicado al publicar, audiencia conforme a RLS y preferencias, protección de autor/publicación/revisión y botón explícito **Enviar aviso pendiente** para el autor. Borradores/ediciones de contenido no reavisan; no se ampliaron destinatarios ni permisos.
- 24 pruebas pertinentes, TypeScript/lint/build locales correctos. No se enviaron avisos reales, no se modificó la publicación afectada ni se probaron teléfonos. Falta autorización de producción y recuperación real por el autor; el botón del Preview enviaría un aviso real, no pulsarlo como prueba.
- [Checkpoint de la incidencia](AVISOS_DEVOCIONALES_2026-11-17.md). Recibo de PR/Preview exacto se añade al PR sin otro build documental. Maestro, RLS, roles, cron y planes intactos.
- No mezclar: PR musical #316 sigue Draft en `agent/catalogo-canciones-vida-20261117`, SHA `039283b278801ce1af4113d46dd758fab13903de`; último conteo verificado aquí: 23 canciones activas. Las candidatas comprobadas del build no equivalen a filas importadas. PR #313 también permanece separado.



## Transposición persistente y ficha integrada · preparado 2026-11-17

- Solicitud nueva del usuario: transportar dentro de la ficha y guardar el último tono/acordes; practicidad desde setlist; campos integrados al fondo, sin cajas; ampliar canciones y completar referencias. La carga anterior de 20 nuevas/22 totales fue confirmada por el usuario.
- Ficha: controles ±½ tono transportan tono base y cifrado juntos. En canciones existentes guardan automáticamente solo esos dos campos mediante la action oficial ya autorizada para administración/líderes. Cola serial/coalescida evita que un guardado antiguo sustituya al último; Guardar completo queda bloqueado durante ese guardado para no pisar cambios. En canción nueva, la transposición se incluye al guardar la ficha. Letras/notas/enlaces no se transportan ni se sobrescriben por esa operación.
- Setlist conserva transposición personal sin alterar la versión oficial; los gestores tienen «Guardar este tono en biblioteca». Comparte el transportador con la ficha: inversiones, extensiones y bemoles/sostenidos; preserva letras y espacios. No cambia tonos ya asignados a eventos ni historial de servicios.
- Editor sin superficie blanca ni recuadros: fondo transparente y separadores inferiores. Se conserva el formulario completo y el guardado de los paneles ocultos. Sin CSS global, roles ni RLS modificados.
- Ampliación: 82 candidatas, ahora 77 con video y 29 con ambos enlaces por la investigación disponible. La carga admite video confirmado aunque falte Spotify; si Spotify está presente también debe comprobarse. Ausencias se conservan como null y pendientes, nunca se inventan pistas. Se mantiene identidad/intérprete y estado OK del video, certificado de catálogo reciente e idempotencia. Los recuentos guardados posteriores se confirman en ccvida, no por cantidad de candidatos.
- Letras: el usuario pidió buscarlas en sitios de letras/acordes. No se copiaron letras completas protegidas ni se eludió el bloqueo anterior. Permanecen editables y pendientes; no declarar las 82 fichas completas. Los cifrados de esta carga proceden de los apuntes aportados.
- Verificado localmente: 28 regresiones pertinentes, TypeScript, lint de archivos nuevos y build. Chromium móvil con CSS compilado comprueba transposición +2, cola de guardado, conservación de campos/FormData y ausencia de desbordamiento con datos simulados. Falta validar la interacción autenticada de transposición y contabilizar la ampliación real.
- Un Preview nuevo para este bloque; recibo SHA/deployment y cotejo real se registran en PR #316 sin otro despliegue documental. No hacer merge, producción, actualizar maestro ni asignar personas adicionales sin autorización. Los cortes siguientes son históricos.

## Carga real comprobada — 2026-11-17

- **20 canciones nuevas guardadas, 22 totales en ccvida.** Cotejo de 20/20 por UUID, título, artista, tono, acordes, notas y enlaces frente al catálogo y comprobación positiva; activas y letras pendientes. Datos reales compartidos con la aplicación habitual, incorporados mediante server action y sesión autorizada; sin SQL de escritura ni suplantación.
- Preview READY `dpl_44U9twcumi5FxvPLb8wxxbH7JhX7`, SHA `456b7a6357469dec5c72c719d6df03d4244b9982`. Enlace estable: https://calendario-git-agent-catalogo-cancion-2d423b-vida-internacional.vercel.app/ministerios/335daa03-4b5a-4ff5-8958-851de6b641ed/biblioteca-alabanza . Ficha nueva solo en Preview, pendiente aprobación visual/producción; datos ya visibles en app habitual.
- Quedan 213 entradas fuera de esta carga: 151 dudas/cifrado incompleto, 57 candidatas sin ambos enlaces y 5 que no pasaron todos los controles. No declarar catálogo completo ni letras cargadas. Dos fichas originales conservadas; sin roles/RLS, eventos o maestro modificados.
- Recibo remoto completo en PR #316. Este registro documental posterior se guarda localmente sin push para no crear otro Preview; incorporarlo con el siguiente cambio autorizado. No confundir el commit documental local posterior con el HEAD de código desplegado.

## Ficha musical y corrección de carga cero · 2026-11-17

- Usuario confirmó «0 canciones incorporadas» y pidió ver canciones guardadas como creadas con +, además de ordenar su ficha de letra/acordes/tono/enlaces. Rama y PR #316 continúan sin merge.
- Corrección: certificado completo generado por el build, ligado por SHA-256 al catálogo y vigente 24 horas; la action conserva sesión/rol e idempotencia, sin repetir solicitudes a proveedores durante cada inserción. La ejecución anterior descartaba fichas al fallar esa segunda comprobación. No atribuir aquellos fallos a una causa de red específica sin evidencia.
- Nueva ficha compartida de creación/edición: nombre, artista/versión, tono base, Letra, Acordes y estructura, Notas y enlaces cerrados; campos ocultos permanecen montados para no perder datos al guardar. Permisos finales se conservan: administración/líderes y futuras personas expresamente autorizadas; nadie adicional asignado.
- 20 pruebas pertinentes, build/TypeScript y lint local verificados. Flujo aislado Chromium móvil con CSS compilado verifica edición de campos y pestañas sin pérdida de datos ni desbordamiento. Recibo del único Preview del nuevo bloque, certificado real e importación observada se registran en PR #316; no declarar carga realizada sin cotejo de ccvida.
- Pendiente concreto: verificar cuántas referencias admite el build nuevo, comprobar filas efectivamente incorporadas con sesión autorizada y validar la ficha real. Sin producción, cambios de RLS/roles ni cierre de fase. Los cortes siguientes son históricos.

## Catálogo musical — corrección de disponibilidad y carga solicitada · 2026-11-17

- El usuario rechazó importar manualmente y reportó videos «Not Available». PR #316 sigue Draft en `agent/catalogo-canciones-vida-20261117`; no está en main ni producción.
- Se reemplazó la selección manual por carga automática preparada al abrir Biblioteca con sesión real de administración. Lotes de dos; título/intérprete/estado `OK` de YouTube y pista Spotify deben comprobarse antes de incorporar. Existentes y archivadas permanecen intactas. Las 82 referencias anteriores eran candidatas; solo 25 tienen ambos enlaces para intentar esta comprobación. No declarar 82 canciones verificadas.
- El acceso a YouTube desde el entorno está bloqueado (proxy 403); falla también el acceso web directo. El Preview comprueba metadatos desde Vercel durante su build y genera un informe exclusivamente editorial en sus logs de build, sin usuarios/claves. El estado real de ese informe, importación y deployment queda en el recibo del PR. No afirmar filas importadas sin consulta posterior de ccvida.
- **Aclaración final del propietario:** solo líderes de Alabanza y personas que él autorice pueden editar. Corrige su respuesta anterior «todos los integrantes». No se abrió el acceso a todos ni se otorgó rol/liderazgo a nadie; faltan identidades concretas para cualquier autorización adicional.
- **Agregado con un toque ya existente:** componente activo `RepertorioServicioEditor.tsx`, con círculos, agregado directo e indicador de duplicado. Se conserva; el picker antiguo no es la superficie activa.
- Verificado localmente: 17 pruebas, TypeScript, build, lint de archivos nuevos y flujo Chromium automático con datos simulados. Falta validación autenticada/medios reales; sin publicación ni cierre de fase. El historial siguiente del importador manual está sustituido por este corte.

## Catálogo de canciones VIDA · preparado 2026-11-17

- **Tarea actual:** organizar e incorporar el listado musical del usuario. Rama `agent/catalogo-canciones-vida-20261117`, base main `76f28ff8da4a1f4ee19bbc2c682e281fd71ef309`. [Checkpoint del catálogo](CATALOGO_CANCIONES_VIDA_2026-11-17.md).
- **Preparado:** 235 entradas/variantes; 82 referencias candidatas con tono y cifrado aportados, 151 pendientes, 2 fichas existentes conservadas. Solo 25 candidatas tienen ambos enlaces. Todas las letras siguen pendientes; hubo bloqueo automático de la copia masiva de letras, sin reintentos para eludirlo. No afirmar catálogo completo ni coincidencia musical certificada.
- **Implementado:** revisión e importación seleccionable en la biblioteca existente de Alabanza, por server action con sesión y permisos de administración/líder. Lotes de hasta 20; no sobrescribe ni reactiva fichas, admite reintentos. Las pendientes se pueden completar en el editor existente.
- **Probado:** TypeScript, build completo, diez pruebas pertinentes y lint de archivos nuevos. Guardrails y recibo del único Preview se verifican al publicar la rama y se registran en el PR. No se certifican fallos históricos de CI ni pruebas visuales autenticadas.
- **Datos/publicación:** no se escribió en Supabase ni se cambió RLS, roles, esquema, maestro o producción. El Preview comparte ccvida real: importar allí guarda contenido editorial visible para la biblioteca habitual. No enviar importaciones ficticias. Sin merge autorizado.
- **Conservar trabajo anterior:** PR #313 Draft permanece separado en `agent/devocionales-centro-pastoral-20261116`, SHA `155c7614fe74b0f9c75046331f37820969a467fe`; Preview `https://calendario-git-agent-devocionales-cen-bd65af-vida-internacional.vercel.app`, READY `dpl_ButgTu9NgUSVFGLPhXAaiB1NXZnR`. Incluye continuidad Estudio/Cuaderno, paginación de videos y recordatorio de notificaciones; pendiente aprobación visual, no integrar automáticamente con el catálogo.
- **Siguiente paso:** revisar el catálogo en el Preview de esta rama con la cuenta propia y confirmar las referencias elegidas; importar contenido real y resolver dudas. Falta aprobación nueva para integrar/publicar código. Maestro y Bloque 4 permanecen sin cambios. El registro que sigue conserva contexto histórico; el estado de este corte prevalece para esta tarea.

## Discipulado — Biblioteca de cursos y edición integral · preparado 2026-11-16

- **Solicitud aprobada:** el usuario pidió sustituir la ficha visible permanentemente por una biblioteca de carpetas; abrir cada curso y editar Información, Lecciones y Examen final; permitir cursos temáticos propios, editor de respuestas tipo formulario, y eliminar cursos de forma protegida.
- **Rama y Preview fijo:** trabajar en `agent/devocionales-centro-pastoral-20261116` para conservar `https://calendario-git-agent-devocionales-cen-bd65af-vida-internacional.vercel.app`. Crear exactamente un Preview del bloque al finalizar los cambios.
- **Cambios preparados en el código:** biblioteca separando Discipulado principal y cursos temáticos; cada curso abre sus 3 secciones; preguntas con añadir/quitar hasta seis respuestas, elección de la correcta y vista previa; gestor puede eliminar cursos sin alumnos, o archivar cursos con historial; los alumnos pueden comenzar cursos temáticos sin sustituir el Discipulado principal.
- **Autorización de datos:** el usuario aprobó expresamente separar tipos de curso y la asignación automática, así como el borrado seguro sin historial y archivado preservando registros. Migración localizada `20261116220700_discipulado_biblioteca_tematica.sql`, sin cambiar RLS y sin eliminar datos existentes.
- **Seguridad:** las aprobaciones temáticas no deben otorgar el distintivo del Discipulado principal. La inscripción automática sigue reservada al principal. Las políticas y ministerios de otras áreas no se modifican.
- **Reversión:** volver a la versión anterior de UI y RPC de inscripción/prioridad en una migración de reversión, manteniendo `tipo` y datos creados; no borrar temáticos o progreso durante una reversión. La función segura de retiro preserva historiales.
- **Aprobación y merge:** el usuario validó visualmente el Preview fijo el 2026-11-16 y autorizó integrar a producción y actualizar el maestro. PR #312 fusionado a `main` en SHA `0e2aa35c149d9b5cb3d4585dd502ffc04edd78ae`; Preview READY del SHA `cc7d73761f72e9055e47feff00ead973cf4e7eb7`. El cambio de código compiló; pruebas generales de CI heredadas siguen fallando fuera del alcance. Verificar el último deployment READY de Vercel correspondiente a `main` antes del cierre de publicación.
- **Fuera del alcance:** PR #297 sigue Draft; no integrar su función de borrado irreversible. Issue #309 privacidad interministerial sigue pendiente.

## Discipulado — Producción confirmada y cierre del ajuste móvil · 2026-11-16

- **Aprobación:** el usuario confirmó que el ajuste «Nota mínima» se ve bien en Preview y posteriormente validó el comportamiento en producción. Autorizó expresamente la integración del PR #311 y luego el registro oficial de ese estado en el maestro.
- **Publicado:** PR #311 integrado a `main` (merge SHA `59017b57852b4f9b7d270f07d171de8300732292`), Vercel producción READY en `dpl_DBzdoTamh5aiUJ8zmra3gaGLdhbs`. No se alteraron funciones ni datos al realizar esta actualización documental.
- **Preview fijo:** `https://calendario-git-agent-devocionales-cen-bd65af-vida-internacional.vercel.app` permanece como URL única de pruebas.
- **Pendiente:** validación de privacidad entre ministerios, [issue #309](https://github.com/vidainternacional/calendario/issues/309), esperando retroalimentación del usuario. No afirmar aprobada ni cerrar.
- **Prioridad oficial:** Bloque 4 — Discipulado; FASE I diferida. PR #297 permanece separado y sin autorización para eliminación de cursos.
- **Nota de proceso:** el registro de esta aprobación actualiza únicamente documentación maestra, bitácora y alcance; no incorpora ninguna nueva funcionalidad.

## Validación visual Discipulado recibida y actualización del maestro — 2026-11-16

- El usuario confirmó en el Preview fijo que el modal de nota mínima en Discipulado **ya está bien**; ajuste visual aprobado.
- Al recibir esa aprobación, el usuario autorizó registrar en `__VIDA_INTERNACIONAL.md` el ajuste de Discipulado y el estado REAL del PR #308: integrado a `main` y producción READY.
- Desarrollo del ajuste: PR [#311](https://github.com/vidainternacional/calendario/pull/311) trabajó en la rama `agent/devocionales-centro-pastoral-20261116`, se validó con el Preview fijo y se integró a `main` tras autorización expresa. PR #310 duplicado cerrado sin merge.
- La retroalimentación de privacidad entre ministerios continúa pendiente en [Issue #309](https://github.com/vidainternacional/calendario/issues/309). No se modificaron permisos ni se realizaron publicaciones de prueba.

## Continuación 16-11-2026 · Privacidad pendiente y Discipulado

- La persona que colabora en la prueba de visibilidad de publicaciones entre distintos ministerios responderá **esta noche del 16-11-2026**. El usuario dará entonces su retroalimentación; **no cerrar ni afirmar privacidad validada antes**. Seguimiento persistente: [GitHub Issue #309](https://github.com/vidainternacional/calendario/issues/309).
- La rama de Devocionales ya fue **integrada** mediante PR #308, merge SHA `e20c8504c84dc041571ccdc2f37cf698789247b3` y Vercel producción READY deployment `dpl_89khTdozTZohhMicbWYnXkGnueZA` en `calendario-vida-internacional.vercel.app`. No conservar como estado vigente la nota anterior de PR #308 Draft: esa nota fue escrita antes del merge.
- Siguiente área oficial según maestro: **Bloque 4 — Discipulado**. Se examinó PR #297 (OPEN/Draft): combina un ajuste de modal cortado en móvil con la **eliminación irreversible de cursos y datos relacionados**. No aprobar ni integrar la eliminación sin autorización específica de impacto y reversión.
- Para avanzar sin esperar la prueba ni tocar datos, se prepara una rama nueva **solo visual**, `agent/discipulado-criterio-movil-20261116`, que permite desplazar verticalmente el modal de nota mínima y mantiene accesible «Guardar criterio» en móvil. No modifica servidor, tablas, RLS, permisos, valores, guardado ni lógica de Discipulado. PR #297 permanece intacto.
- Pendiente de validar en el teléfono: abrir Nota mínima, comprobar desplazamiento en pantalla pequeña y teclado, guardar un valor válido, cerrar y volver a abrir; conservar aspecto en escritorio. No fusionar ni publicar hasta aprobación.

## Producción de Devocionales y mensajes — aprobación 2026-11-16

- **Implementado y aprobado visualmente:** Editor de Centro Pastoral, publicación o borrador privado, combinación de destinatarios entre congregación/roles/líderes/ministerios reales, nueve categorías, series con episodios, biblioteca de Estudios con filtros/lista/cuadrícula y retorno contextual. El usuario comprobó y aprobó el Preview.
- **Autorización de producción:** el usuario solicitó expresamente integrar este bloque a producción el 16 de noviembre de 2026. Incluye la base del PR #306 y la extensión del PR #308; la integración definitiva será vía #308 con base `main`, sin incorporar otros PR Draft.
- **Datos:** dos migraciones aditivas específicas de `vida_devocionales` aplicadas a ccvida; RLS activo; borradores solo propios; no se migraron paquetes pastorales históricos ni se alteraron roles o políticas de otras tablas. No se crearon publicaciones ficticias.
- **Verificación previa:** Vercel Preview en rama `agent/devocionales-centro-pastoral-20261116` READY (SHA `70185fc81fed69c9b5cfcbaf0b7ab971c01c4346`); usuario validó la UI en su celular. La verificación autenticada cruzada de destinatarios de ministerios distintos sigue pendiente.
- **Integración:** este registro fue preparado antes de la fusión. Confirmar en el PR #308 el SHA finalmente integrado a `main` y en Vercel la publicación **production READY** del mismo SHA antes de afirmar que quedó publicado. La bitácora no sustituye esa comprobación.
- **Conservación:** mantener todos los cambios de continuidad del PR #307 (`AGENTS.md` y esta bitácora), sin sobrescribirlos al combinar ramas antiguas. Mantener las funciones pastorales existentes, menús, navegación, guardado, Biblia y Discipulado sin cambios.
- **Reversión:** regresar a último deployment READY anterior en Vercel y revertir la integración Git si hubiera un error grave; no borrar tablas ni publicaciones al revertir la interfaz. No eliminar datos de usuarios para solucionar incidencias.
- **Siguiente prueba:** tras publicar, comprobar menú inferior, biblioteca, categorías, series, carga, login y permisos con dos cuentas reales, sin enviar mensajes de prueba a la congregación.

## Cómo usar este registro

Esta es la entrada operativa para continuar sin reconstruir conversaciones. `AGENTS.md` exige leerla al iniciar y actualizarla al cerrar un bloque con cambios relevantes. Funciona en conversaciones que tengan acceso a este repositorio; no sincroniza el contenido completo de otros chats.

El maestro `__VIDA_INTERNACIONAL.md` conserva las decisiones y diseños aprobados. Su última actualización es del 7 de septiembre y su bloque formal de Discipulado no refleja todas las integraciones posteriores. No modificarlo sin presentar la actualización y recibir aprobación expresa. Esta bitácora no autoriza cambios nuevos ni certifica pruebas pendientes.

Al retomar: revisar estado Git, referencias remotas, esta bitácora en main y el checkpoint de la rama pendiente. Comprobar las evidencias pertinentes antes de actuar. No reiniciar migraciones ni reabrir módulos aprobados por la antigüedad de otro documento. `docs/MEMORIA_TECNICA_Y_VISUAL.md` y los checkpoints de fases anteriores conservan contexto histórico, no el estado operativo actual.

## Siguiente paso concreto

**Terminar la recuperación de contraseña.** El usuario informó que el enlace del correo vuelve al login en lugar de mostrar el formulario de contraseña nueva.

- Ya existe `/restablecer`, con dos campos para crear una contraseña nueva; no se puede revelar la anterior.
- Ya existe `/auth/confirm`, que verifica el token y dirige la recuperación a `/restablecer`.
- La solicitud actual de recuperación no especifica `redirectTo`. No se cambió código ni contraseñas para este diagnóstico.
- Se propuso ajustar la plantilla **Reset Password** de ccvida en <https://supabase.com/dashboard/project/lnkrojvyiwnlcoponxud/auth/templates> para usar el callback existente.
- **Pendiente:** confirmar que se guardó la plantilla y probar un correo nuevo. No afirmar que está resuelto ni pedir al usuario su contraseña o el enlace con token.

Enlace propuesto dentro de la plantilla HTML (variables literales de Supabase):

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=recovery&amp;next=/restablecer">Crear nueva contraseña</a>
```

Después de guardar, solicitar un correo nuevo; los correos anteriores no cambian. Verificar que abre el formulario y permite iniciar sesión con la contraseña nueva. No enviar correos reales ni restablecer contraseñas ajenas como prueba automática.

## Producción y datos

- Repositorio: `vidainternacional/calendario`.
- Aplicación habitual: <https://calendario-vida-internacional.vercel.app>.
- Alias conservado: <https://calendario-six-orpin.vercel.app>.
- El usuario confirmó acceso en producción después de migrar a ccvida. No requiere reinstalar la aplicación. Esto no certifica todos los recorridos autenticados.
- Base de producción: **ccvida**, Supabase `lnkrojvyiwnlcoponxud`. Conserva autenticación, perfiles, permisos, notas, progreso y datos de la aplicación.
- Origen anterior: **calendariovida**, `atjtjpchslxbseayzflz`; sigue con bloqueo de API por cuota según la última comprobación. Ticket de soporte `SU-554053`. No confundirlo con la base activa.
- Neon A `rough-glitter-04635242`: 469,302 ocurrencias del Antiguo Testamento.
- Neon B `curly-scene-97670657`: 142,096 ocurrencias del Nuevo Testamento y 124,504 textos bíblicos. Conserva además 9,133 ocurrencias AT redundantes, excluidas del recuento y de la selección por testamento.
- Las 611,398 ocurrencias fueron cotejadas por libro, cantidad y huella; también los textos y 21 tablas editoriales auxiliares. No volver a copiar el corpus a Supabase.
- La limpieza editorial anterior fue autorizada y ejecutada; no implica autorización para nuevas eliminaciones.
- Certificado de migración ccvida: 105 tablas, 192,405 filas y 25 usuarios en el corte de copia, con verificaciones de contenido y estructuras/permisos. Es una fotografía histórica: la actividad posterior cambia los conteos. No sobrescribir datos nuevos para igualar el origen.
- Solo ccvida mantiene activos los dos cron de recordatorios/resumen; los equivalentes del origen quedaron inactivos. No activar ambos ni enviar avisos de prueba a la congregación.
- Producción antes de este bloque documental: `d15049df4bb63af394d9c522bff7bddaa35fda27`, despliegue `dpl_FLYLGth6NSv4ohE5T1AN6Yq1xj86`, READY. No tratar ese SHA como el main más reciente después de nuevas integraciones.

Referencias: [Neon PR #304](https://github.com/vidainternacional/calendario/pull/304), [ccvida PR #305](https://github.com/vidainternacional/calendario/pull/305), [checkpoint bíblico](NEON_BIBLIA_CHECKPOINT_2026-11-14.md).

## Pendientes que deben conservarse

1. **Storage anterior:** siete archivos sin recuperar (seis fotos y un archivo pastoral). Buckets copiados, objetos no recuperados por el bloqueo del origen. No cambiar URLs a archivos inexistentes ni declarar migración de archivos completa. Se pueden volver a subir fotos propias desde la aplicación.
2. **Mensajes semanales por YouTube:** [PR #306](https://github.com/vidainternacional/calendario/pull/306), OPEN y Draft comprobado en este corte. Rama `agent/mensajes-semanales-20261116`, commit `d9a3279d5d0e0dc156601ba24d89aac434ad19f9`. No está en producción.
   - Preview: <https://calendario-gjj6hoogh-vida-internacional.vercel.app>.
   - Checkpoint y checklist están **en esa rama**, no necesariamente en main: [mensajes](https://github.com/vidainternacional/calendario/blob/d9a3279d5d0e0dc156601ba24d89aac434ad19f9/docs/MENSAJES_SEMANALES_2026-11-16.md), [verificación](https://github.com/vidainternacional/calendario/blob/d9a3279d5d0e0dc156601ba24d89aac434ad19f9/docs/VERIFICACION_VIDA_2026-11-16.md).
   - Usa enlaces YouTube y permisos pastorales existentes, sin almacenar videos ni cambiar esquema/RLS. Se comprobó que Romy tiene rol pastoral activo; no se modificó su rol.
   - 37 pruebas pertinentes, TypeScript y build pasaron en ese bloque. Falta validación visual y autenticada como pastor y miembro, y autorización expresa para integrar esta función nueva.
   - El Preview utiliza ccvida real: publicar contenido allí puede hacerlo visible en las superficies pastorales existentes de producción. No crear ni publicar mensajes ficticios como prueba.
3. **Discipulado:** [PR #295](https://github.com/vidainternacional/calendario/pull/295) integrado el 8 de septiembre. [PR #297](https://github.com/vidainternacional/calendario/pull/297) permanece OPEN/Draft según comprobación del 16 de noviembre. No confundirlo con lo ya aprobado ni integrarlo automáticamente.
4. **Pruebas tras la migración:** faltan recorridos reales específicos de perfiles/permisos, notas, progreso, Biblia y calendario. Aprovechar las confirmaciones recibidas; no exigir repetir toda la aplicación por cada corrección pequeña.
5. Persisten fallos heredados de regresión/CI. No declarar todo el CI en verde por un build correcto. No arreglarlos fuera del alcance solicitado.
6. Prueba manual Android del Centro de Hebreo pendiente, sin invalidar su cierre anterior.
7. Siete funciones históricas de importación bíblica permanecen en el origen. Su traslado o retiro requiere decisión separada; no ejecutarlas automáticamente.

## Vigilancia del espacio

Ya se creó y habilitó la tarea **Espacio Supabase VIDA**; no duplicarla sin comprobar su existencia. Revisión diaria de ccvida en modo lectura, con alertas al usuario en ChatGPT si aparece riesgo nuevo o no se puede comprobar el proyecto.

Referencia del 16 de noviembre: **250,148,531 bytes de base de datos y 0 bytes de Storage**. Umbrales de base: 350 MB aviso, 425 MB urgente, 475 MB crítico, usando 500 MB como referencia conservadora del plan gratuito. Storage: aviso preventivo separado desde 700 MB; verificar su límite vigente en el panel. Revisar crecimiento hacia 350 MB si se proyecta en menos de 14 días.

No certifica cuotas de tráfico, Auth ni WAL, ni garantiza impedir incrementos bruscos entre revisiones. No borra datos, cambia planes ni genera gastos automáticamente.

## Funciones y decisiones protegidas

Conservar los cierres históricos de Inicio/Calendario, Ministerios/Programación, Biblia/Estudio Profundo, Cuaderno personal, Centro de Hebreo, Centro Pastoral, avisos/push, Ayuda Solidaria, planes de lectura, experiencia musical y Discipulado. Las aprobaciones históricas no equivalen a una nueva certificación integral después de la migración.

Preservar el diseño minimalista móvil, rojo VIDA como acento, sin tarjetas anidadas ni cambios visuales globales. Mantener Fondos/Texto/Capas, edición y presentación pastoral, orientación horizontal/vertical, guardado/autoguardado y contenido editable. Conservar barra inferior estable en iPhone con teclado, desplegables nuevos cerrados, badges hacia pendientes reales, Deshacer/Rehacer de contenido y metadatos y privacidad por usuario.

La Fase I de ayuda por rol sigue diferida hasta el cierre funcional. Alertas pastorales urgentes siguen pausadas por privacidad/permisos. La cabecera dinámica de clima/hora fue descartada. Herramientas externas sugeridas no son implementaciones aprobadas.

## Autorizaciones y límites

- El usuario pide explicaciones fáciles, prácticas y concisas, preservar lo validado y evitar pedir instrucciones básicas repetidamente.
- Autorizó resolver, probar y publicar correcciones pequeñas y reversibles para probarlas en la aplicación habitual. Esta autorización no se extiende a funciones nuevas importantes, roles, RLS, datos sensibles, eliminaciones ni gastos.
- Las autorizaciones anteriores de migración/publicación/limpieza fueron concretas y ya se ejecutaron; no reutilizarlas como permiso general.
- Para nuevas funciones importantes: alcance acotado, diferencias revisadas, pruebas y máximo un Preview por bloque; no integrar ni publicar sin aprobación expresa.
- No modificar el maestro sin aprobación expresa. No cambiar planes ni generar gastos. No publicar claves, tokens, contraseñas o datos privados en GitHub/chat.
- No borrar almacenamiento local para solucionar acceso sin considerar notas sin sincronizar. No restaurar una copia antigua sobre actividad nueva.

## Registro reciente y mantenimiento

- 15 de noviembre: lector bíblico Neon integrado; limpieza editorial autorizada realizada. Persistió restricción externa del Supabase anterior.
- 16 de noviembre: ccvida integrado; usuario confirmó acceso habitual. Archivos antiguos siguen pendientes.
- 16 de noviembre: mensajes YouTube preparados en PR #306 Draft; vigilancia de espacio habilitada. Recuperación de contraseña pendiente de configuración/prueba.
- 16 de noviembre, este bloque: creada esta entrada operativa e instrucciones de lectura/mantenimiento en `AGENTS.md`. El usuario aprobó expresamente integrar el [PR #307](https://github.com/vidainternacional/calendario/pull/307) a main y exigió mantener la bitácora al terminar y aprobar cada proceso. Sin cambios de aplicación, maestro o bases de datos. El estado efectivo de integración se comprueba en ese PR.

La actualización es obligatoria al terminar cada proceso y al recibir la aprobación del usuario; también antes de una pausa prolongada o de cerrar un bloque con cambios relevantes. Es parte del trabajo del agente, no un recordatorio que deba dar el usuario. No depende de un temporizador: registrar por separado lo implementado, probado, aprobado y publicado.

En cada actualización, registrar en esta misma bitácora: fecha; resultado y evidencia; rama/PR y estado de publicación; pruebas realizadas y límites; pendiente concreto; próximo paso; autorización necesaria si existe. No acumular checkpoints contradictorios ni marcar como realizado lo que solo se propuso. Publicar según las autorizaciones vigentes; si queda solo local o en una rama, indicarlo explícitamente al usuario.
