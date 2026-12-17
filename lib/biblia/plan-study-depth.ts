// Original study notes based on the supplied book and the user's 14-day theological guide.
// The three existing plans keep their original duration, day IDs and pastoral devotional.
// Distinguish the teaching's interpretation and analogies from literal biblical/lexical statements.
export type GuidedStudyPart={title:string;text:string;references:string}
const chapters:Record<string,GuidedStudyPart[][]>={
  "vida-misterio-1": [
    [
      {
        "title": "Leer la Biblia como una historia que tiene un centro",
        "text": "La introducción del libro plantea una dificultad: conocer mucho acerca de las Escrituras no equivale necesariamente a entender el mensaje que une todas sus partes. El prólogo y la experiencia de servicio relatada en las páginas 11–13 invitan a examinar la distancia entre la actividad religiosa y el discipulado que se observa en Hechos. La preocupación no es abandonar el estudio bíblico ni el servicio, sino recuperar el propósito de ambos: conocer a Cristo y comunicar su evangelio con claridad. El pasaje de 2 Corintios 4:4 introduce la ceguera espiritual; Romanos 11:25 aparece en la reflexión sobre el misterio y el llamado. Examina sus contextos y no conviertas esas referencias en una manera de juzgar quién ha sido llamado por Dios.",
        "references": "2 Corintios 4:4 · Romanos 11:25 · pp. 11–14"
      },
      {
        "title": "El misterio tiene origen, contenido y propósito",
        "text": "Colosenses 2:2–3 sitúa en Cristo el conocimiento del misterio. La enseñanza propone distinguir esta verdad de una lectura que se limite a reunir promesas para conseguir resultados o imponer reglas. Colosenses 4:3–4 y Efesios 6:19 muestran otra dimensión: Pablo desea que el mensaje se anuncie con claridad incluso en medio de dificultades. En 1 Corintios 2:7 y Efesios 3:9–10 aparece la relación entre la sabiduría de Dios, su propósito anterior a la creación y su manifestación en la historia. Observa las preguntas que cada pasaje responde. ¿Quién es el centro del plan? ¿Desde cuándo existe? ¿Para qué se revela? No son cuatro planes diferentes, sino distintas perspectivas de la misma enseñanza.",
        "references": "Colosenses 2:2–3; 4:3–4 · Efesios 6:19; 3:9–10 · 1 Corintios 2:7 · pp. 16–19"
      },
      {
        "title": "Preparar el siguiente paso",
        "text": "El recorrido no se queda en las cartas de Pablo. La invitación final de este tramo es volver a los primeros doce capítulos de Génesis para encontrar el inicio de la historia y comprender lo que sucede después. Lee con atención, compara los textos y permite que la oración acompañe el estudio. En tu cuaderno, anota una pregunta sobre la creación, otra sobre la ruptura de la comunión y otra sobre Cristo. Estas preguntas serán el puente hacia las siguientes lecturas.",
        "references": "Génesis 1–12 · pp. 19–20"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "El misterio no se reduce a una doctrina reservada a especialistas. Su centro es Cristo y el propósito de Dios que ahora se da a conocer. La clave del recorrido es leer cada acontecimiento a la luz de la obra del Hijo, desde Génesis hasta Apocalipsis. En el enfoque de la guía, el evangelio no es un instrumento para alcanzar nuestros propios proyectos: revela una vida nueva y una relación restaurada con el Padre.",
        "references": "Colosenses 1:26–27; 2:2–3 · Efesios 3:9–10"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Formamos discípulos para que conozcan el propósito de Dios y no solamente acumulen información religiosa. La enseñanza, la oración y el servicio encuentran su unidad en Cristo.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Escribe qué entiendes por el misterio revelado y cómo cambia tu manera de leer la Biblia si Cristo es el centro.",
        "references": "Colosenses 1:26–27; 2:2–3 · Efesios 3:9–10"
      }
    ],
    [
      {
        "title": "Imagen, responsabilidad y comunión",
        "text": "La lectura presenta el Edén como un lugar de relación, no solo de abundancia. Distingue las capacidades humanas vinculadas con la imagen de Dios de la responsabilidad de cuidar la creación. Considera los límites establecidos para el ser humano y la expulsión del huerto: el libro interpreta el acceso impedido al árbol de la vida como parte de una historia de redención que todavía no ha terminado. Anota qué elementos son narrados por Génesis y cuáles son la interpretación que propone esta enseñanza.",
        "references": "Génesis 1:26–31; 2:15–17; 3:22–24 · pp. 21–25"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "Los términos hebreos tselem (imagen) y demut (semejanza) expresan que el ser humano fue creado a imagen de Dios. La enseñanza vincula esta condición con una vocación de comunión familiar y gobierno responsable de la creación. Su afirmación acerca de compartir naturaleza espiritual pertenece a su interpretación teológica; el texto de Génesis no identifica al ser humano con la esencia divina. El árbol de la vida representa, dentro de este enfoque, la vida recibida de Dios; el otro árbol abre la cuestión de una moral definida al margen de esa relación.",
        "references": "Génesis 1:27; 2:9,15–17 · Colosenses 1:15"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "El discipulado comienza por comprender la relación para la que fuimos creados, antes de exigir una lista de conductas. La obediencia surge de la comunión con Dios, no de convertirnos en fuente autónoma del bien.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Identifica una responsabilidad que puedes ejercer como expresión de comunión con Dios, sin buscar demostrar tu valor mediante ella.",
        "references": "Génesis 1:27; 2:9,15–17 · Colosenses 1:15"
      }
    ],
    [
      {
        "title": "La ruptura y la decisión",
        "text": "Los pasajes sobre separación, muerte y desobediencia ayudan a distinguir el acto de pecar de la condición que el libro describe mediante la imagen de una infección espiritual. En Génesis 3, observa cómo la duda acerca de la bondad de Dios precede a la desobediencia. El argumento apunta a una elección entre autonomía y vida en Dios; no reduce el evangelio a una lista de conductas correctas. Relaciona esa afirmación con la vida eterna recibida en Cristo.",
        "references": "Isaías 59:2 · Romanos 6:23 · 1 Juan 3:4 · Génesis 3:1–6 · pp. 26–30"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "El diagnóstico edénico de la guía distingue la elección de un acto malo de la pretensión de establecer el bien y el mal independientemente del Creador. La tentación ofrece autonomía, cuestionando la bondad y la palabra de Dios. La desnudez, la culpa y el intento de cubrirse muestran las consecuencias de esa ruptura. La enseñanza utiliza ambos árboles para examinar el origen desde el que una persona actúa, incluso cuando su acción externa parece correcta. Esto no vuelve irrelevantes las buenas obras: cuestiona la autosuficiencia como fundamento de salvación.",
        "references": "Génesis 2:9,16–17; 3:1–7; 3:8–13"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "No reducimos a una persona a sus obras externas. Buscamos que comprenda la necesidad de recibir vida de Cristo, sin dejar de asumir responsabilidad por sus actos.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Reconoce un ámbito en el que confundes hacer lo correcto con no necesitar a Dios. ¿Cómo cambiaría tu decisión desde la confianza?",
        "references": "Génesis 2:9,16–17; 3:1–7; 3:8–13"
      }
    ],
    [
      {
        "title": "Lo que revela el fruto",
        "text": "El contraste entre las obras de la carne y el fruto del Espíritu permite reconocer dos orientaciones de vida. Vuelve a la reacción de Adán ante su responsabilidad y examina por qué las justificaciones no resuelven el problema descrito. La lectura utiliza los límites humanos, incluso en personas consideradas justas, para preparar el anuncio de la nueva naturaleza. La transformación que propone el evangelio no elimina el valor de reconocer errores ni de actuar responsablemente.",
        "references": "Gálatas 5:19–23 · Génesis 3:8–13 · pp. 31–34"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía desarrolla el diagnóstico del pecado utilizando la palabra griega hamartia, asociada con errar o fallar y empleada en el Nuevo Testamento para designar el pecado. La imagen de un virus o una genética corrompida expresa figuradamente la condición heredada de Adán; no es una afirmación biológica. El contraste entre la justicia humana y la necesidad de redención se ilustra con Noé, David y Salomón: ninguna cualidad humana resuelve por sí sola el problema espiritual. Romanos 6:23 contrapone las consecuencias del pecado con la vida eterna como don de Dios en Cristo.",
        "references": "Salmos 51:5 · Romanos 3:23; 6:23 · Gálatas 5:19–23"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Enseñamos que una reforma de hábitos no sustituye la obra salvadora de Cristo. La evangelización no promete éxito material como prueba de salvación.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Medita en Romanos 6:23 y escribe la diferencia entre intentar justificarse por méritos y recibir la gracia.",
        "references": "Salmos 51:5 · Romanos 3:23; 6:23 · Gálatas 5:19–23"
      }
    ],
    [
      {
        "title": "Rescate y transformación",
        "text": "El diluvio ilustra dos aspectos de la narración: Dios juzga la corrupción y preserva la vida de Noé y su familia. La historia posterior de Noé muestra que las circunstancias nuevas no garantizan una condición interior nueva. Observa cómo se desarrolla esa diferencia entre protección externa y libertad espiritual, que el libro retoma en su explicación de Cristo.",
        "references": "Génesis 6:5–22; 9:20–23 · pp. 35–36"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "El diluvio presenta una humanidad afectada por la corrupción y a Noé como receptor de gracia. El argumento del libro distingue una intervención que cambia las condiciones externas de una transformación de la condición humana. Después del rescate, el relato sigue mostrando límites humanos. La comparación con el diagnóstico del pecado no pretende negar la justicia de Noé, sino explicar por qué la redención requiere algo más que un nuevo entorno.",
        "references": "Génesis 6:5–22; 9:20–23 · Romanos 3:23"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "El acompañamiento no se limita a cambiar circunstancias externas. También conduce a reconocer la dependencia de Cristo y a asumir decisiones responsables.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Distingue un cambio de circunstancias de una transformación interior. ¿Qué no puedes resolver únicamente modificando tu entorno?",
        "references": "Génesis 6:5–22; 9:20–23 · Romanos 3:23"
      }
    ],
    [
      {
        "title": "Una promesa que sobrevive a los límites humanos",
        "text": "El recorrido de Abraham a los profetas permite relacionar la promesa de bendición con la historia de Israel. Considera los ejemplos de líderes que recibieron una responsabilidad sin poder resolver por sí mismos el problema humano. La ley y los esfuerzos de obediencia se sitúan en el recorrido hacia el Salvador, no como un sustituto de su obra. Mira el nacimiento de Jesús como el siguiente punto de la historia.",
        "references": "Génesis 12:1–9 · Gálatas 3:19–25 · pp. 37–38"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La promesa hecha a Abraham forma parte de una historia que precede a la capacidad de sus destinatarios para cumplirla. La guía sitúa la ley, la historia de Israel y los límites de sus líderes dentro del camino hacia Cristo. La justicia de Dios no depende de que aparezca un ser humano suficientemente sabio, fuerte o moral. La enseñanza del propósito eterno permite entender la salvación como parte del diseño de Dios y no como una improvisación.",
        "references": "Génesis 12:1–9 · Gálatas 3:19–25 · 2 Timoteo 1:9"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Estudiamos personajes y promesas sin convertir a los héroes bíblicos en sustitutos del Salvador. La fe responde a la iniciativa divina.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Explica cómo la promesa de bendición y los límites de la fuerza humana preparan la llegada de Cristo.",
        "references": "Génesis 12:1–9 · Gálatas 3:19–25 · 2 Timoteo 1:9"
      }
    ],
    [
      {
        "title": "El Salvador y la expectativa del pueblo",
        "text": "José y María reciben un llamado que altera sus planes. La enseñanza conecta el nacimiento de Jesús con la esperanza de vencer el dominio del pecado. Contrasta la liberación que se esperaba de un gobernante político con la misión que expresa Mateo 1:21. Este contraste prepara la pregunta por el sentido de las señales de Jesús y de su sacrificio.",
        "references": "Mateo 1:18–25 · Lucas 1:26–38 · pp. 39–41"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La llegada de Jesús responde al problema espiritual que la guía viene desarrollando. Mateo 1:21 identifica su misión con salvar a su pueblo de sus pecados. Juan lo presenta como Cordero de Dios. La expectativa de liberación debe leerse junto a la misión redentora, sin reducir a Jesús a un instrumento de prosperidad o triunfo político. El significado de su nombre y su misión preparan la enseñanza sobre la cruz y la autoridad de Cristo.",
        "references": "Mateo 1:18–25 · Juan 1:29 · Romanos 6:23"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Compartimos el evangelio como anuncio de un Salvador, no como garantía de que desaparecerán todas las dificultades de la vida.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Resume en tus propias palabras la misión que Mateo atribuye a Jesús.",
        "references": "Mateo 1:18–25 · Juan 1:29 · Romanos 6:23"
      }
    ],
    [
      {
        "title": "El significado de las señales y el sacrificio",
        "text": "La lectura sigue la identidad de Jesús desde su infancia hasta el comienzo del ministerio y los episodios en que pide silencio. El libro interpreta esa reserva en relación con el camino hacia la cruz. Juan presenta a Jesús como Cordero; Hebreos 10:10 subraya el carácter decisivo de su entrega. La relación entre las espinas de Génesis y la corona de la pasión es una lectura simbólica de la obra de redención: distingue la figura interpretativa del significado explícito de los textos.",
        "references": "Lucas 2:41–50 · Juan 1:29 · Marcos 1:24,44 · Hebreos 10:10 · Génesis 3:17–18 · pp. 42–48"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía relaciona la maldición de la tierra, que produce espinas y cardos, con la corona de espinas colocada sobre Jesús. Esta es una analogía tipológica de la redención: la señal de la consecuencia de la caída aparece sobre el Rey que entrega su vida. Los Evangelios describen el acto de burla y sufrimiento; el sentido de absorción legal de la maldición corresponde a la lectura teológica de la enseñanza. La victoria del Reino se comprende desde la entrega de Cristo, no solamente desde las señales de poder.",
        "references": "Génesis 3:17–18 · Marcos 15:16–20 · Juan 1:29"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Enseñamos a seguir a Jesús por su identidad y su obra, no a buscar señales como un fin independiente de su señorío.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Compara Génesis 3:17–18 con la pasión. Separa lo que narran los textos de la conexión simbólica que propone la guía.",
        "references": "Génesis 3:17–18 · Marcos 15:16–20 · Juan 1:29"
      }
    ],
    [
      {
        "title": "El intercambio y la relación restaurada",
        "text": "Isaías describe al siervo sufriente y Mateo presenta el clamor de Jesús en la cruz. La explicación insiste en que el inocente asume el lugar de quienes necesitan redención. Juan 3:16–17 sitúa la entrega del Hijo dentro del amor y la voluntad salvadora de Dios; Isaías 53 relaciona su sufrimiento con los muchos que reciben sus beneficios. Medita en la diferencia entre agregar méritos a la obra de Cristo y responder a una obra consumada. No conviertas las imágenes del sufrimiento en una competencia emocional.",
        "references": "Isaías 52:14; 53:10–11 · Mateo 26:39; 27:46 · Juan 3:16–17 · pp. 49–53"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La cruz ocupa el centro del intercambio redentor. Isaías presenta al siervo sufriente; Pablo expresa la relación entre Cristo, el pecado y la justicia de Dios. La guía interpreta la desfiguración del siervo mediante la figura de cargar con el virus del pecado, una metáfora espiritual y no una explicación física de las heridas. El clamor de Jesús en la cruz se relaciona con la separación que la enseñanza atribuye al pecado, mientras Romanos 8:15 abre la perspectiva de la adopción y el clamor al Padre. El sacrificio del inocente por los culpables no se completa mediante los méritos del discípulo.",
        "references": "Isaías 52:14; 53:10–11 · 2 Corintios 5:21 · Mateo 27:46 · Romanos 8:15"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Contemplamos la cruz desde su significado redentor: Cristo toma nuestro lugar y hace posible la reconciliación. No medimos la fe por la intensidad emocional con que se describe su sufrimiento.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Escribe una declaración de fe que reconozca la obra de Cristo y la gracia recibida, sin atribuirte méritos para completarla.",
        "references": "Isaías 52:14; 53:10–11 · 2 Corintios 5:21 · Mateo 27:46 · Romanos 8:15"
      }
    ],
    [
      {
        "title": "La victoria no termina en la tumba",
        "text": "La resurrección permite conectar la muerte de Cristo con una vida que ya no está dominada por ella. La enseñanza discute qué ocurre con quienes vivieron antes de Jesús mediante una interpretación de 1 Pedro 3:18–20; compárala con el anuncio fundamental de 1 Corintios 15, sin hacer depender la resurrección de una única explicación de aquel pasaje difícil. El libro conduce esta victoria hacia la presencia de Cristo por el Espíritu.",
        "references": "1 Pedro 3:18–20 · 1 Corintios 15:1–8 · pp. 54–56"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La resurrección confirma que el evangelio no termina en la condenación asumida por Cristo. La nueva vida anunciada por Pablo sostiene la esperanza del discípulo y prepara la comprensión del bautismo como unión con Cristo. Las explicaciones sobre el anuncio a los espíritus encarcelados pertenecen al desarrollo interpretativo del libro; el fundamento explícito del anuncio apostólico es la muerte y resurrección de Jesús.",
        "references": "1 Corintios 15:1–8 · Romanos 6:4 · 1 Pedro 3:18–20"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "No reducimos la fe a recordar una tragedia pasada: aprendemos a vivir desde la esperanza de la resurrección.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Relaciona Romanos 6:4 con el anuncio de 1 Corintios 15. ¿Qué significa una vida nueva?",
        "references": "1 Corintios 15:1–8 · Romanos 6:4 · 1 Pedro 3:18–20"
      }
    ],
    [
      {
        "title": "De Cristo junto a nosotros a Cristo en nosotros",
        "text": "El argumento utiliza la promesa del Defensor en Juan 16:7 y la vida de Pedro antes y después de Pentecostés para estudiar la diferencia entre acompañar a Jesús y participar de su vida por el Espíritu. Colosenses 1:26–27 relaciona el misterio revelado con Cristo en los creyentes. La enseñanza conecta Hechos 2:38, Tito 3:5 y Romanos 6:4 con el nuevo nacimiento y la unión con la muerte y resurrección de Cristo; el siguiente plan desarrolla este enfoque con más detalle.",
        "references": "Juan 16:7 · Colosenses 1:26–27 · Hechos 2:38 · Tito 3:5 · Romanos 6:4 · pp. 57–62"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "El misterio revelado consiste, según la formulación central de la guía, en Cristo en los creyentes. Los discípulos habían caminado con Jesús; Hechos presenta la nueva etapa de su testimonio tras la resurrección y Pentecostés. La enseñanza contrasta una imitación exterior basada en el propio esfuerzo con una vida orientada por el Espíritu. La libertad del dominio del pecado es el fundamento de una vida transformada, no una afirmación de que el creyente nunca pueda equivocarse. La comunión con Cristo implica someter las decisiones personales a su señorío con discernimiento y responsabilidad.",
        "references": "Juan 8:36 · Romanos 8:9–11 · Colosenses 1:26–27 · Gálatas 2:20"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Rechazamos un cristianismo reducido a utilizar a Dios para nuestros intereses. Formamos discípulos que aprenden a vivir su fe en decisiones concretas.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Lee Gálatas 2:20 y examina una decisión personal que puedas orientar hacia el servicio y la voluntad de Cristo.",
        "references": "Juan 8:36 · Romanos 8:9–11 · Colosenses 1:26–27 · Gálatas 2:20"
      }
    ],
    [
      {
        "title": "La esperanza y la imagen de las bodas",
        "text": "La lectura del regreso de Cristo une la promesa de estar con el Señor con la figura de la Iglesia como esposa. Estudia primero lo que 1 Tesalonicenses 4:16–17 afirma acerca del encuentro con Jesús. Después compara las imágenes de Apocalipsis y 2 Corintios 11:1–2. La secuencia de arrebatamiento, siete años y bodas que presenta el libro es una interpretación escatológica específica; no conviertas el calendario interpretativo en una fecha cierta ni en una medida para juzgar la fe de otros.",
        "references": "1 Tesalonicenses 4:16–17 · 1 Corintios 15:52 · 2 Corintios 11:1–2 · Juan 14:2–3 · pp. 63–70"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La esperanza de encontrarnos con el Señor se relaciona en la guía con las bodas del Cordero y la Iglesia como esposa. El libro vincula el bautismo y la perseverancia de la fe con esa imagen de compromiso. La secuencia específica del arrebatamiento es una interpretación escatológica; el contenido explícito de la promesa paulina es el encuentro con el Señor y la esperanza de permanecer con Él. La preparación no consiste en calcular fechas, sino en vivir con fidelidad.",
        "references": "1 Tesalonicenses 4:16–17 · Apocalipsis 19:7–9 · Mateo 24:36"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Formamos discípulos con perspectiva de eternidad, sin convertir una cronología interpretativa en una condición para pertenecer a Cristo.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Reflexiona sobre cómo la esperanza del regreso de Cristo orienta tus decisiones presentes.",
        "references": "1 Tesalonicenses 4:16–17 · Apocalipsis 19:7–9 · Mateo 24:36"
      }
    ],
    [
      {
        "title": "La justicia y la restauración final",
        "text": "El libro sigue su esquema escatológico desde el regreso del Rey hasta el juicio y la renovación. Apocalipsis 20 presenta el juicio; 2 Pedro 3:13 expresa la esperanza de una creación donde habita la justicia. En Apocalipsis 22:3–5 reaparece el tema decisivo de la comunión y el servicio a Dios. Distingue esa esperanza bíblica de las inferencias sobre el orden de todos los acontecimientos.",
        "references": "Apocalipsis 20:11–15; 22:3–5 · 2 Pedro 3:13 · pp. 71–74"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía sitúa el juicio y la restauración final dentro de una historia que comienza con la ruptura del Edén. La justicia divina y la esperanza de una creación renovada permiten distinguir la responsabilidad presente de las especulaciones acerca de la cronología futura. El cierre del plan no está en el esfuerzo de la humanidad por construir su propio rescate, sino en la consumación del propósito de Dios.",
        "references": "Apocalipsis 20:11–15; 21:1–5 · 2 Pedro 3:13"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "La perspectiva de eternidad nos conduce a la responsabilidad y a compartir la esperanza, no a manipular mediante el miedo.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Explica cómo la justicia y la restauración de la creación se relacionan dentro del recorrido estudiado.",
        "references": "Apocalipsis 20:11–15; 21:1–5 · 2 Pedro 3:13"
      }
    ],
    [
      {
        "title": "El final responde a la pregunta del comienzo",
        "text": "Vuelve a la imagen del árbol de la vida en Génesis y compárala con Apocalipsis 22. La lectura vincula el acceso final con su comprensión del nuevo nacimiento y la gracia de Cristo. Haz una síntesis personal del camino: comunión original, ruptura, obra del Salvador y restauración. El libro termina esta parte invitando a una decisión consciente y anticipa la enseñanza sobre agua y Espíritu.",
        "references": "Génesis 2:9; 3:22–24 · Apocalipsis 22:14,20 · pp. 75–78"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "El árbol de la vida cierra el arco narrativo iniciado en Génesis. La guía contempla el propósito de Dios como restauración definitiva de la comunión, con las imágenes de la boda del Cordero, la ciudad celestial y el servicio eterno al Señor. En el enfoque del libro, el nuevo nacimiento y la perseverancia preparan al discípulo para esa esperanza. La lectura culmina aquí, pero el aprendizaje continúa en las dos partes siguientes: agua y Espíritu, y la vida de hijos.",
        "references": "Apocalipsis 19:7–9; 22:1–5,14 · Génesis 2:9"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Compartimos el misterio de Dios para formar discípulos que comprendan su propósito y vivan con esperanza, no únicamente para transmitir conceptos.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Explica el recorrido desde Edén hasta la nueva creación en tus propias palabras e invita libremente a alguien a estudiar la serie.",
        "references": "Apocalipsis 19:7–9; 22:1–5,14 · Génesis 2:9"
      }
    ]
  ],
  "vida-misterio-2": [
    [
      {
        "title": "La pregunta de Nicodemo",
        "text": "Jesús conversa con un maestro religioso y presenta la necesidad de una vida recibida, no simplemente aprendida. Examina el diálogo de Juan 3, en especial la diferencia entre ver y entrar en el Reino, y el contraste entre carne y Espíritu. El libro propone leer esta conversación junto a los acontecimientos posteriores a la resurrección, donde desarrolla su comprensión del agua y el Espíritu.",
        "references": "Juan 3:1–8 · pp. 79–81"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La conversación distingue ver y entrar en el Reino. Nicodemo poseía formación religiosa, pero Jesús presenta la necesidad de nacer de nuevo. La guía interpreta el nacimiento de agua y Espíritu en relación con la respuesta al evangelio descrita después de la resurrección. El cambio que propone no es solamente intelectual ni moral, sino una nueva condición espiritual, recibida por la obra de Cristo. La relación precisa entre agua, bautismo y Espíritu es una interpretación que conviene estudiar en su contexto.",
        "references": "Juan 3:1–7 · Hechos 2:37–38 · 2 Corintios 5:17"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "No confundimos conocer una doctrina con vivir el discipulado. Acompañamos a comprender el nuevo nacimiento y responder libre y conscientemente al evangelio.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Lee Juan 3:1–7 y explica la diferencia entre información religiosa y una vida nueva en Cristo.",
        "references": "Juan 3:1–7 · Hechos 2:37–38 · 2 Corintios 5:17"
      }
    ],
    [
      {
        "title": "El antes y el después de la obra de Cristo",
        "text": "La enseñanza plantea la pregunta por el ladrón en la cruz y por otros episodios de gracia en el ministerio de Jesús. El argumento distingue el momento de esos relatos del anuncio que los discípulos realizan después de la cruz y la resurrección. Al comparar Lucas y Hechos, considera qué declara cada texto y qué conclusión doctrinal se extrae de esa secuencia.",
        "references": "Lucas 23:39–43; 7:50; 17:19 · Hechos 2:38 · pp. 82–83"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La enseñanza distingue el momento de la promesa al crucificado junto a Jesús del anuncio apostólico posterior a la resurrección. No niega la gracia mostrada en ese episodio; explica por qué toma Hechos como referencia para el discipulado posterior. La comparación debe conservar el contexto de ambos relatos y reconocer que existen distintas interpretaciones cristianas sobre el lugar del bautismo en la salvación.",
        "references": "Lucas 23:39–43 · Hechos 2:37–38 · 2 Corintios 5:17"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Enseñamos el evangelio desde la totalidad del recorrido bíblico, sin utilizar episodios aislados para borrar el contexto de otros.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Anota lo que declara Jesús en Lucas 23 y lo que anuncia Pedro en Hechos 2.",
        "references": "Lucas 23:39–43 · Hechos 2:37–38 · 2 Corintios 5:17"
      }
    ],
    [
      {
        "title": "Creer, responder y recibir",
        "text": "Lee Hechos 2:37–42 y considera cómo la proclamación conduce a una respuesta. El libro relaciona arrepentimiento y bautismo con la promesa del Espíritu, y reconoce que en otros relatos la secuencia de los acontecimientos varía. Juan 3:5, Juan 1:12 y la historia del carcelero en Hechos 16 ayudan a comparar la fe y sus respuestas concretas. Mantén la obra salvadora de Cristo en el centro.",
        "references": "Juan 3:5,16; 1:12 · Hechos 2:38; 10:44–48; 16:32–33 · pp. 84–87"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía ordena la respuesta a la proclamación en escuchar y creer, arrepentirse y recibir el nuevo nacimiento. Hechos 2 presenta arrepentimiento, bautismo en el nombre de Jesucristo y promesa del Espíritu. Hechos 10 muestra otra secuencia, con el Espíritu recibido antes del bautismo en agua. La enseñanza insiste en que el rito aislado y el asentimiento intelectual no sustituyen la respuesta de fe; tampoco la salvación depende de una técnica humana.",
        "references": "Hechos 2:37–38; 10:44–48 · Juan 3:5 · Romanos 6:4"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Acompañamos decisiones conscientes en lugar de provocar emociones momentáneas o presionar para cumplir un ritual.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Compara las respuestas de Hechos 2 y 10 y explica lo que tienen en común.",
        "references": "Hechos 2:37–38; 10:44–48 · Juan 3:5 · Romanos 6:4"
      }
    ],
    [
      {
        "title": "La Pascua como figura de rescate",
        "text": "El pueblo esclavizado recibe protección mediante la señal de la Pascua. El libro relaciona la sangre del cordero con la redención en Cristo y distingue entre ser rescatado de la muerte y dejar atrás la esclavitud. Estudia cómo la narración avanza hacia las aguas, sin confundir todos los detalles históricos con una equivalencia literal.",
        "references": "Éxodo 12:8–11; 14 · 1 Pedro 1:18–19 · pp. 88–89"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La sangre del cordero pascual protege al pueblo en Egipto, pero su historia de liberación continúa hasta la salida y el cruce del mar. La guía utiliza esa secuencia como analogía del rescate por Cristo y de la ruptura con la antigua esclavitud. No identifica literalmente cada objeto de la narración con una ordenanza cristiana; muestra cómo la imagen prepara la enseñanza sobre la unión con Cristo.",
        "references": "Éxodo 12:1–14 · 1 Pedro 1:18–19 · Éxodo 14:21–31"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Presentamos la gracia como iniciativa divina: el pueblo no compra su propio rescate.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Explica la relación que la guía establece entre el Cordero y la libertad recibida.",
        "references": "Éxodo 12:1–14 · 1 Pedro 1:18–19 · Éxodo 14:21–31"
      }
    ],
    [
      {
        "title": "La libertad tiene una dirección",
        "text": "El cruce del mar es interpretado como una figura de separación de la antigua esclavitud. Romanos 6:6 conecta la crucifixión del antiguo ser con la pérdida del dominio del pecado. Después del cruce, Números muestra a un pueblo guiado por Dios; Romanos 8:14 se incorpora a la explicación del seguimiento por el Espíritu. Observa la diferencia entre iniciar el camino y aprender a vivirlo.",
        "references": "Romanos 6:6; 8:14 · Números 9:15–17 · Juan 3:5 · pp. 90–92"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "El cruce del Mar Rojo permite ilustrar la separación de la antigua esclavitud. La palabra baptizo se asocia con sumergir o lavar; la guía sostiene el bautismo por inmersión consciente como expresión y realización espiritual de la unión con la muerte y resurrección de Cristo. Romanos 6 describe la sepultura con Cristo y una vida nueva. La lectura de 1 Pedro 3:21 vincula el bautismo con la relación del creyente con Dios por la resurrección de Jesús, no con el poder autónomo del agua. La idea de que las ataduras pierden legalidad es una explicación teológica de la libertad en Cristo.",
        "references": "Éxodo 14:21–31 · Romanos 6:3–6 · Tito 3:5 · 1 Pedro 3:21"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Enseñamos a comprender qué expresa el bautismo, en lugar de reducirlo a un requisito de membresía o a una ceremonia sin significado.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Si estás bautizado, reflexiona sobre cómo la nueva vida orienta tu respuesta a los hábitos del pasado; si no, formula tus preguntas para un acompañamiento libre e informado.",
        "references": "Éxodo 14:21–31 · Romanos 6:3–6 · Tito 3:5 · 1 Pedro 3:21"
      }
    ],
    [
      {
        "title": "Una vida orientada por el Padre",
        "text": "La pregunta de este tramo es por qué Jesús se bautiza si no necesita perdón. El libro responde mirando su obediencia como modelo para los discípulos. Juan 4:34 y 8:28 relacionan su misión con la voluntad del Padre. Piensa en una responsabilidad concreta en la que puedas vivir de manera coherente con esa entrega, sin interpretar la obediencia como descuido de las personas a tu cargo.",
        "references": "Mateo 3:13–17 · 2 Corintios 5:21 · Juan 4:34; 8:28 · pp. 93–96"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía mira a Jesús como modelo de una vida guiada por el Espíritu. Los evangelios narran su bautismo y el inicio de su ministerio; Lucas indica que tenía aproximadamente treinta años. La afirmación de que no volvió a la carpintería es una inferencia de la enseñanza, no un dato explícito que obligue a otros a abandonar su profesión. Juan 5:19 centra la obediencia del Hijo en la relación con el Padre. El discipulado se expresa al orientar las decisiones cotidianas hacia la voluntad de Dios.",
        "references": "Mateo 3:13–17; 4:1 · Juan 5:19 · Romanos 8:14"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Acompañamos a los creyentes a discernir, orar y actuar responsablemente, no a imponerles abandonar sus responsabilidades familiares o laborales.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Presenta en oración un proyecto de esta semana y reflexiona sobre qué cambios serían coherentes con el seguimiento de Jesús.",
        "references": "Mateo 3:13–17; 4:1 · Juan 5:19 · Romanos 8:14"
      }
    ],
    [
      {
        "title": "Una respuesta que cambia el rumbo",
        "text": "La lectura organiza la respuesta al mensaje en escuchar y creer, arrepentirse y bautizarse, con la vida de Cristo como resultado de su obra. El arrepentimiento no se presenta solamente como tristeza sino como revisión del pensamiento y cambio de dirección. Examina qué significa esa renovación en el discipulado de cada día.",
        "references": "Hechos 2:38; 3:19 · Romanos 12:2 · pp. 97–98"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "El arrepentimiento implica una respuesta que reorienta la manera de pensar y vivir, no solamente sentir pesar. La guía entiende esa respuesta como rendición de la vieja forma de gobernar la propia vida. La renovación de la mente continúa durante el discipulado; reconocer una falta y buscar ayuda no contradice haber recibido una nueva identidad.",
        "references": "Hechos 3:19 · Romanos 12:2 · 2 Corintios 5:17"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "No medimos el arrepentimiento por emociones visibles. Buscamos una comprensión que pueda expresarse en acciones concretas y responsables.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Identifica un patrón de pensamiento que quieras renovar y una acción realista para hacerlo.",
        "references": "Hechos 3:19 · Romanos 12:2 · 2 Corintios 5:17"
      }
    ],
    [
      {
        "title": "El nombre y la autoridad de Cristo",
        "text": "Compara Mateo 28:19 con los relatos de Hechos 2:38, 10:48 y 19:5. El libro explica la práctica del bautismo en el nombre de Jesús a partir de la autoridad del Hijo y del vínculo con el Padre; también afirma que no está rechazando la Trinidad. Juan 17:11, Filipenses 2:9–11, Hechos 4:12 y Colosenses 3:17 son referencias utilizadas en ese argumento. Anota el contenido explícito de cada pasaje y la conexión doctrinal propuesta; otras comunidades cristianas los articulan de otras maneras.",
        "references": "Mateo 28:19 · Hechos 2:38; 10:48; 19:5 · Juan 17:11 · Filipenses 2:9–11 · Colosenses 3:17 · pp. 99–105"
      },
      {
        "title": "La obra que el bautismo expresa",
        "text": "La lectura conecta la nueva identidad con Gálatas 2:20, el lenguaje de limpieza de Efesios 5:25–26 y la apelación a Dios en 1 Pedro 3:21. Su énfasis es la obra de Cristo y una respuesta consciente, no la idea de que el agua posea por sí sola un poder independiente. Considera cómo estas referencias sostienen la interpretación del libro.",
        "references": "Gálatas 2:20 · Efesios 5:25–26 · 1 Pedro 3:21 · pp. 102–105"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía observa que Mateo 28:19 usa nombre en singular y compara ese mandato con los relatos de Hechos que hablan del bautismo en el nombre de Jesús. Juan 17:11 se incorpora a la explicación de la relación del Hijo con el Padre. Hechos 4:12, Filipenses 2:9–11 y Colosenses 3:17 muestran el énfasis apostólico en la autoridad y señorío de Cristo. La conclusión doctrinal de que esa fórmula bautismal expresa el nombre y la autoridad divina pertenece al enfoque de la serie, que afirma la Trinidad. Otras tradiciones cristianas interpretan de modo distinto la relación entre Mateo y Hechos. La autoridad de Cristo no es una fórmula verbal que garantice resultados automáticos.",
        "references": "Mateo 28:19 · Hechos 2:38; 8:16; 10:48; 19:5 · Juan 17:11 · Hechos 4:12 · Filipenses 2:9–11 · Colosenses 3:17"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Enseñamos a actuar y orar bajo el señorío de Jesucristo, evitando convertir el nombre en una técnica de control espiritual.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Estudia Filipenses 2:9–11 y expresa en oración lo que significa reconocer el señorío de Jesús en tu vida.",
        "references": "Mateo 28:19 · Hechos 2:38; 8:16; 10:48; 19:5 · Juan 17:11 · Hechos 4:12 · Filipenses 2:9–11 · Colosenses 3:17"
      }
    ],
    [
      {
        "title": "El fruto y la libertad",
        "text": "La enseñanza se detiene en 1 Juan 3:5–9 para explicar por qué Cristo vino a quitar el pecado y no solo a modificar la apariencia de una persona. Relaciónalo con Romanos 6:4 y Tito 3:5. Los testimonios que aparecen en estas páginas ilustran experiencias narradas por el libro, no garantías de sanidad ni criterios automáticos para medir la condición espiritual de otra persona. Lee también 1 Juan 1:8–2:2 para mantener el llamado a la verdad y al arrepentimiento.",
        "references": "1 Juan 3:5–9; 1:8–2:2 · Romanos 6:4 · Tito 3:5 · pp. 106–109"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La enseñanza conecta la libertad del dominio del pecado con la vida del Espíritu. El contraste entre las obras de la carne y el fruto del Espíritu ayuda a entender la dirección de esa nueva vida. No implica que el creyente ya no necesite arrepentimiento, acompañamiento o atención a sus problemas. 1 Juan también invita a reconocer las faltas con verdad. La metáfora de la naturaleza nueva describe la libertad recibida en Cristo y no una garantía de ausencia de toda dificultad.",
        "references": "Juan 8:36 · Romanos 8:9–11 · Gálatas 5:19–23 · 1 Juan 3:5–9"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Formamos discípulos que reconocen la gracia y cultivan el fruto del Espíritu, sin evaluar su dignidad por una apariencia de perfección.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Elige un fruto del Espíritu y una manera concreta de cultivarlo durante la semana.",
        "references": "Juan 8:36 · Romanos 8:9–11 · Gálatas 5:19–23 · 1 Juan 3:5–9"
      }
    ],
    [
      {
        "title": "Unidad y comprensión",
        "text": "Efesios 4:2–6 sitúa la unidad de los creyentes dentro de un mismo Señor, una fe y un bautismo. El libro compara esta formulación con Hechos 19:1–5 para argumentar sobre personas que recibieron una instrucción incompleta. Considera la diferencia entre multiplicar ceremonias y responder con una convicción informada. Una decisión personal requiere libertad y acompañamiento responsable.",
        "references": "Efesios 4:2–6 · Hechos 19:1–5 · pp. 110–112"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "Pablo exhorta a conservar la unidad en un mismo Señor, una fe y un bautismo. El libro compara este pasaje con el caso de personas instruidas de manera incompleta en Hechos 19. Su enfoque distingue entre repetir un acto sin comprenderlo y responder con una convicción informada. Esta interpretación no debe convertirse en presión para bautizar a alguien repetidamente ni en un juicio sobre su conciencia.",
        "references": "Efesios 4:1–6 · Hechos 19:1–5"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "La enseñanza pastoral requiere claridad, respeto a la libertad y acompañamiento, en lugar de reducirse al número de ceremonias realizadas.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Escribe qué preguntas deben aclararse antes de una decisión de bautismo.",
        "references": "Efesios 4:1–6 · Hechos 19:1–5"
      }
    ],
    [
      {
        "title": "Quién acompaña el nacimiento de un discípulo",
        "text": "El libro recurre a Juan 4:1–2, Ananías y Felipe para examinar quién participa en el bautismo de nuevos creyentes. Mateo 28:19 se lee como una comisión a hacer discípulos. El argumento prioriza una vida coherente con Jesús antes que el título institucional; no elimina la responsabilidad de enseñar con claridad, respetar la libertad de las personas y acompañar después de una decisión.",
        "references": "Juan 4:1–2 · Hechos 8:36–38; 9:10–18 · Mateo 28:19 · pp. 113–117"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "Felipe y Ananías ilustran el papel de los discípulos en la misión de Jesús. La guía relaciona estas historias con la comisión de hacer discípulos y resalta la coherencia de vida de quien acompaña a otros. El servicio no depende solamente de un cargo, pero sí requiere responsabilidad, enseñanza fiel y respeto a las personas. El proceso no concluye con una decisión inicial: continúa en el aprendizaje de la vida de Cristo.",
        "references": "Hechos 8:26–39; 9:10–19 · Mateo 28:18–20"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Fomentamos grupos y mentoría donde el nuevo creyente pueda preguntar, aprender y recibir apoyo, sin coerción.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Identifica una manera de acompañar a alguien en su aprendizaje respetando sus decisiones y su libertad.",
        "references": "Hechos 8:26–39; 9:10–19 · Mateo 28:18–20"
      }
    ],
    [
      {
        "title": "Una identidad que comienza a expresarse",
        "text": "El final del capítulo retoma las señales de una vida transformada, el fruto del Espíritu y el modelo de Jesús. Lucas 3:21–22 y Romanos 6:4 permiten comparar el bautismo de Jesús y la unión del creyente con su muerte y resurrección. Reúne lo aprendido antes de avanzar a la paternidad: la gracia, la respuesta consciente y la vida de Cristo, evitando usar señales externas como un juicio definitivo sobre los demás.",
        "references": "Gálatas 5:19–23 · Mateo 3:14–15 · Colosenses 1:15 · Lucas 3:21–22 · Romanos 6:4 · pp. 118–122"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "El bautismo de Jesús presenta al Hijo, la voz del Padre y la manifestación del Espíritu. La guía lo utiliza como imagen de la vida orientada por Dios y de la identidad que el discipulado desarrolla. Reúne las enseñanzas anteriores: la respuesta al evangelio, el bautismo, la libertad y la guía del Espíritu. La siguiente parte estudia la adopción y el aprendizaje de vivir desde la paternidad, evitando reducir la nueva vida a una fórmula aislada.",
        "references": "Lucas 3:21–22 · Romanos 6:4 · Romanos 8:14–17"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Formamos discípulos que aprenden a vivir como hijos, no únicamente a repetir las palabras de una ceremonia.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Resume el recorrido del nuevo nacimiento y anota una pregunta que quieras estudiar sobre la relación con el Padre.",
        "references": "Lucas 3:21–22 · Romanos 6:4 · Romanos 8:14–17"
      }
    ]
  ],
  "vida-misterio-3": [
    [
      {
        "title": "De la distancia a la pertenencia",
        "text": "El capítulo comienza con la experiencia de orfandad como una imagen de necesidad de relación. Juan 20:17 enlaza la resurrección con la posibilidad de llamar Padre a Dios; Mateo 9:36 y Juan 14:18 muestran el cuidado y la promesa de no dejar solos a los discípulos. El libro utiliza la paternidad como clave para comprender la redención. No identifica automáticamente la ausencia de una figura paterna humana con un destino espiritual o emocional.",
        "references": "Juan 20:17; 14:18 · Mateo 9:36 · pp. 123–126"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía desarrolla la paternidad como dimensión relacional de la redención. La resurrección y la adopción se conectan con una pertenencia recibida en Cristo. La orfandad espiritual funciona como imagen de desconexión y búsqueda de seguridad por cuenta propia; no es un diagnóstico automático de quienes crecieron sin sus padres. El amor del Padre transforma la relación desde la que se vive.",
        "references": "Juan 20:17 · Romanos 8:15–17 · 1 Juan 4:18"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Acompañamos a reconocer la identidad recibida en Cristo, sin exigir que la persona idealice su historia familiar.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Explica cómo cambia la oración al comprender la relación de hijo.",
        "references": "Juan 20:17 · Romanos 8:15–17 · 1 Juan 4:18"
      }
    ],
    [
      {
        "title": "La duda acerca de la bondad del Padre",
        "text": "La explicación vincula el conflicto espiritual con la ruptura de la confianza: el engaño sugiere que el Creador retiene algo bueno. El propio libro reconoce que las Escrituras ofrecen pocos detalles de los acontecimientos celestiales anteriores a la creación. Lee Efesios 3:10 y 1:4 para distinguir lo que Pablo afirma sobre la Iglesia y la elección en Cristo de la reconstrucción teológica del conflicto propuesta por la enseñanza.",
        "references": "Génesis 3:1–6 · Efesios 3:10; 1:4 · pp. 127–129"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La enseñanza sitúa el conflicto espiritual en la ruptura de la confianza en la bondad del Creador. Génesis muestra la duda introducida por la tentación y el miedo que aparece después de la desobediencia. El libro propone una reconstrucción de la rebelión celestial en relación con ese conflicto, pero sus detalles no están desarrollados de forma explícita en todos los textos empleados. El énfasis práctico está en reconocer la diferencia entre vivir desde el amor y vivir desde la desconfianza.",
        "references": "Génesis 3:1–10 · Apocalipsis 12:7–12 · Efesios 3:10"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Ayudamos a examinar las motivaciones del corazón sin atribuir automáticamente cada temor o dificultad a una potestad espiritual.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Distingue la narración de Génesis de las inferencias doctrinales de la guía.",
        "references": "Génesis 3:1–10 · Apocalipsis 12:7–12 · Efesios 3:10"
      }
    ],
    [
      {
        "title": "Un propósito que reúne todas las cosas",
        "text": "Efesios 1:10 ofrece la perspectiva amplia de todas las cosas bajo la autoridad de Cristo. El libro sitúa el conflicto y la redención dentro de esa finalidad, utilizando una comparación de limpieza y restauración para explicar la relación entre el tiempo y lo eterno. Trata esa comparación como una herramienta pedagógica, no como una descripción literal del funcionamiento del universo.",
        "references": "Efesios 1:4–10 · pp. 130"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía utiliza los términos kairos y chronos para distinguir pedagógicamente el propósito eterno de Dios del tiempo humano. En griego, kairos suele expresar un momento oportuno o señalado y chronos un lapso o duración; la identificación de ambos con planos metafísicos es la analogía de la enseñanza, no su definición léxica. Efesios presenta la elección en Cristo y la adopción antes de la fundación del mundo, y la manifestación de la sabiduría de Dios mediante la Iglesia. El propósito redentor no aparece como una reacción improvisada.",
        "references": "Efesios 1:4–5; 3:10 · 2 Timoteo 1:9"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Enseñamos una identidad fundada en la gracia y la pertenencia a Dios, no en el éxito, la comparación ni las circunstancias del nacimiento.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Medita en Efesios 1:4–5 y describe con tus palabras cómo se relacionan elección, adopción y propósito.",
        "references": "Efesios 1:4–5; 3:10 · 2 Timoteo 1:9"
      }
    ],
    [
      {
        "title": "Recibir, cuidar y vivir con dirección",
        "text": "El capítulo describe la relación original con Dios mediante provisión, protección y propósito. Adán recibe tareas dentro de una relación de confianza; la caída es interpretada como el comienzo de una búsqueda independiente de seguridad. Mateo 11:28–29 introduce el descanso ofrecido por Jesús. Reflexiona sobre la diferencia entre vivir dominado por la preocupación y asumir responsabilidades desde la confianza; el cuidado práctico y la búsqueda de apoyo siguen siendo valiosos.",
        "references": "Génesis 2:15–25; 3:8–10 · Mateo 11:28–29 · pp. 131–135"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "Las tres P de la paternidad —provisión, protección y propósito— organizan la enseñanza sobre la relación original con Dios. La guía interpreta el trabajo del Edén como administración dentro de la confianza, y la caída como distorsión de esa relación mediante la ansiedad, el miedo y la pérdida de orientación. Jesús llama a buscar primero el Reino y reconoce las necesidades de sus discípulos. La confianza en el Padre no es garantía de ausencia de enfermedad, carencia o peligro, ni reemplaza las medidas de protección y cuidado necesarias.",
        "references": "Génesis 2:15–25 · Mateo 6:25–33 · Lucas 12:22–32 · Romanos 8:15"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Reorientamos la oración hacia el Reino y enseñamos a vivir las responsabilidades cotidianas sin reducir toda la relación con Dios a pedir provisión.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Revisa las tres P. ¿En cuál necesitas crecer en confianza y qué responsabilidad concreta puedes asumir?",
        "references": "Génesis 2:15–25 · Mateo 6:25–33 · Lucas 12:22–32 · Romanos 8:15"
      }
    ],
    [
      {
        "title": "La persona entera en el plan de redención",
        "text": "La enseñanza distingue espíritu, alma y cuerpo para explicar diferentes dimensiones de la restauración. Habla de vida espiritual recibida en Cristo, de una transformación futura del cuerpo y de una renovación del alma que continúa en el presente. 1 Pedro 1:9 y Romanos 8:15 se relacionan con esta comprensión. Anota qué afirma cada texto y qué función cumplen estas categorías en el enfoque del libro.",
        "references": "1 Tesalonicenses 5:23–24 · 1 Pedro 1:9 · Romanos 8:15 · pp. 136–139"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía distingue espíritu, alma y cuerpo para explicar diferentes dimensiones de la restauración: la vida espiritual recibida, el aprendizaje progresivo de la mente, las emociones y la voluntad, y la esperanza futura del cuerpo. Esta organización es una propuesta teológica para comprender el discipulado, no una explicación clínica de las emociones. Los salmos expresan la necesidad de consuelo y renovación, mientras la esperanza futura no elimina las necesidades del presente.",
        "references": "1 Tesalonicenses 5:23–24 · Salmos 23:3; 42:5 · Romanos 8:23"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Ofrecemos acompañamiento continuo y formación bíblica; el crecimiento espiritual no exige ocultar emociones ni abandonar la ayuda profesional necesaria.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Identifica qué diferencia hay entre identidad espiritual recibida y aprendizaje cotidiano del alma.",
        "references": "1 Tesalonicenses 5:23–24 · Salmos 23:3; 42:5 · Romanos 8:23"
      }
    ],
    [
      {
        "title": "Identidad recibida y aprendizaje cotidiano",
        "text": "La transición de las páginas 139–140 une la adopción espiritual con la necesidad de una renovación que no ocurre de forma automática en todos los hábitos. Vuelve a Romanos 8:14–17 y compara la relación de hijo con el intento de conquistar aceptación mediante el desempeño. La siguiente lectura desarrolla cómo el libro entiende el discipulado del alma.",
        "references": "Romanos 8:14–17 · Efesios 1:4–5 · pp. 139–140"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "Las dos plataformas de la guía son imágenes de dos orientaciones: amor y paternidad frente a miedo y orfandad. Adán se esconde tras la caída; Romanos presenta el Espíritu de adopción y 1 Juan relaciona el amor perfecto con la superación del temor al juicio. La enseñanza invita a examinar decisiones impulsadas por el miedo al rechazo, la escasez o la soledad. Sentir temor no prueba falta de fe ni impide recibir amor y apoyo.",
        "references": "Génesis 3:8–10 · Romanos 8:15 · 1 Juan 4:18"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Ayudamos a reconocer motivaciones ocultas, con paciencia y respeto, para que el discípulo actúe desde la confianza y no desde la necesidad permanente de aprobación.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Reconoce un temor que influye en tus decisiones. ¿Qué respuesta de confianza y cuidado puedes practicar?",
        "references": "Génesis 3:8–10 · Romanos 8:15 · 1 Juan 4:18"
      }
    ],
    [
      {
        "title": "Aprender a vivir desde otra seguridad",
        "text": "El libro relata una experiencia pastoral y la interpreta como contraste entre la pertenencia recibida y hábitos de preocupación. Juan 14:27 y Lucas 12:29–31 orientan la reflexión hacia la paz y las prioridades del Reino. Las decisiones laborales, familiares y de descanso de una persona no permiten por sí mismas diagnosticar su vida espiritual. Usa la enseñanza para examinar tus propias prioridades y reconocer apoyos concretos.",
        "references": "Juan 14:27 · Lucas 12:29–31 · Romanos 12:2 · pp. 141–142"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La metáfora del semáforo representa a un hijo adoptado que conserva hábitos de supervivencia aunque ya pertenece a un hogar. La guía la utiliza para explicar por qué el alma necesita aprendizaje después del nuevo nacimiento. La transformación de patrones emocionales no siempre ocurre al mismo tiempo que una convicción espiritual. Los salmos y la angustia expresada por Jesús muestran que las emociones pueden reconocerse con sinceridad. Hebreos se incorpora a la reflexión sobre acompañamiento espiritual, sin convertir la mentoría en control de la conciencia.",
        "references": "Salmos 23:3; 42:5 · Romanos 12:2 · Mateo 26:38 · Hebreos 13:17"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Sostenemos grupos de estudio, edificación y mentoría voluntaria para aprender a vivir desde la identidad recibida. La rendición de cuentas no elimina la autonomía ni la posibilidad de buscar apoyo externo.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "¿En qué ámbito sigues haciendo 'malabares' para conseguir validación? Elige una práctica de renovación que no dependa de demostrar tu valor.",
        "references": "Salmos 23:3; 42:5 · Romanos 12:2 · Mateo 26:38 · Hebreos 13:17"
      }
    ],
    [
      {
        "title": "Una oración con otra prioridad",
        "text": "El énfasis de esta lectura es el cambio de una oración dominada por la necesidad hacia una conversación con el Padre orientada al Reino. Mateo 6:33 permite examinar el lugar que ocupan las necesidades dentro de la búsqueda de la justicia de Dios. La confianza no exige negar temores ni dejar de pedir ayuda. Formula una oración que reconozca necesidades reales y también pregunte cómo servir.",
        "references": "Mateo 6:25–34 · Lucas 12:29–31 · pp. 143–144"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía conecta las tres P de la paternidad con una oración que deja de estar dominada por la búsqueda angustiosa de provisión. Buscar primero el Reino significa ordenar las prioridades, no dejar de expresar necesidades o pedir ayuda. Jesús enseña una relación de confianza; la oración se convierte en conversación con el Padre y participación en su propósito.",
        "references": "Mateo 6:25–33 · Lucas 12:22–32 · Romanos 8:15"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Acompañamos una oración centrada en la relación con Dios y en el servicio, sin avergonzar a quien necesita pedir por su salud, su sustento o su familia.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Escribe una oración que incluya gratitud, una necesidad real y una decisión para servir.",
        "references": "Mateo 6:25–33 · Lucas 12:22–32 · Romanos 8:15"
      }
    ],
    [
      {
        "title": "El hogar y la aceptación",
        "text": "La ilustración imaginaria de una adopción muestra cómo los hábitos de supervivencia pueden permanecer después de recibir una identidad nueva. Relaciona esa imagen con el llamado a abandonar la búsqueda constante de aprobación y con 1 Juan 4:18. La imagen es una comparación pedagógica, no una descripción de todos los procesos reales de adopción ni una explicación única de la ansiedad.",
        "references": "1 Juan 4:18 · Lucas 15:11–32 · pp. 145–148"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La guía de las prédicas amplía el tema de la paternidad con el perdón que desactiva la trampa de la ofensa. La parábola del padre y los dos hijos muestra distintas maneras de vivir la pertenencia; Mateo 18 utiliza la cancelación de una deuda para enseñar sobre el perdón. Efesios y Colosenses llaman a dejar la amargura y perdonar. En la enseñanza, perdonar es una decisión de renunciar a sostener la ofensa, no esperar a sentir una emoción determinada. No equivale a justificar el daño, borrar responsabilidades ni exigir reconciliación con una persona que sigue siendo peligrosa. La formación busca libertad del resentimiento, con tiempo y límites seguros.",
        "references": "Lucas 15:11–32 · Mateo 18:21–35 · Efesios 4:31–32 · Colosenses 3:13"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Acompañamos el perdón sin presión ni exigencias de reconciliación inmediata. La gracia, la verdad, la responsabilidad y la seguridad pueden coexistir.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Reflexiona en privado sobre una ofensa que aún te pesa. Si es seguro y lo deseas, considera un paso hacia el perdón; conserva límites y busca apoyo si lo necesitas.",
        "references": "Lucas 15:11–32 · Mateo 18:21–35 · Efesios 4:31–32 · Colosenses 3:13"
      }
    ],
    [
      {
        "title": "Volver al propósito de toda la serie",
        "text": "El cierre del libro vuelve al nuevo nacimiento, la identidad y la renovación del alma. Mateo 26:38 recuerda que Jesús conoció la angustia; la enseñanza conecta su entrega con la esperanza de restauración. Revisa los tres recorridos: el misterio centrado en Cristo, la respuesta al evangelio y la vida de hijos. Identifica preguntas pendientes, una práctica de servicio y una persona de confianza con quien conversar. Los testimonios y las expectativas del libro no reemplazan la atención profesional cuando sea necesaria.",
        "references": "Mateo 26:38 · Gálatas 2:19–21 · Romanos 8:15 · pp. 149–152"
      },
      {
        "title": "Exposición teológica y exegética",
        "text": "La enseñanza reúne el diagnóstico del pecado, la cruz, el misterio de Cristo en los creyentes, el nuevo nacimiento y la adopción. La paternidad expresa el propósito relacional del recorrido; la esperanza eterna orienta las decisiones presentes. La formación de discípulos no se limita a adquirir conocimiento, sino a aprender una vida de confianza, perdón, servicio y esperanza. La imagen final del árbol de la vida devuelve al comienzo de la serie y permite comprenderla como una unidad.",
        "references": "Gálatas 2:20 · Romanos 8:14–17 · 1 Tesalonicenses 4:16–17 · Apocalipsis 22:1–5"
      },
      {
        "title": "¿Por qué hacemos lo que hacemos en el discipulado?",
        "text": "Formamos discípulos que pueden comunicar el evangelio y acompañar a otros con humildad, sin convertir la obediencia en coerción o el conocimiento en una competencia.",
        "references": "Guía teológica de las prédicas · aplicación"
      },
      {
        "title": "Desafío discipular",
        "text": "Resume las tres partes de la serie, escribe una práctica concreta para vivir lo aprendido e invita libremente a otra persona a estudiar.",
        "references": "Gálatas 2:20 · Romanos 8:14–17 · 1 Tesalonicenses 4:16–17 · Apocalipsis 22:1–5"
      }
    ]
  ]
}
export function guidedStudySections(planId:string,day:number):GuidedStudyPart[]{return chapters[planId]?.[day-1]??[]}
