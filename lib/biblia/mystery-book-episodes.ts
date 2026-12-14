// Study of chapter 1 (pp. 15–78), based on the owner's supplied PDF. Original educational prose, not a transcription.
export type MysterySection={heading:string;paragraphs:string[];figure?:number}
export type MysteryEpisode={title:string;module:string;pages:[number,number];sections:MysterySection[];discipleship:string;challenge:string;next:string}
export type MysteryPassage={reference:string;bookCode:string;chapter:number;start:number;end:number}
export const mysteryFigures=[{page:17,alt:'Biblia y lupa: descubrir el misterio'},{page:22,alt:'Los dos árboles del huerto'},{page:35,alt:'El arca en medio del diluvio'},{page:38,alt:'El nacimiento del Salvador'},{page:48,alt:'La corona de espinas'},{page:57,alt:'Pedro antes y después de la cruz'},{page:67,alt:'La figura de las bodas'},{page:75,alt:'El árbol de la vida'},{page:79,alt:'Agua y Espíritu: la entrada al Reino'},{page:123,alt:'La protección del Padre'},{page:127,alt:'El conflicto espiritual'},{page:145,alt:'La metáfora del semáforo'}] as const
const episodes:MysteryEpisode[]=[
  {
    "title": "El Diagnóstico Edénico — La Creación y los Dos Árboles",
    "module": "Módulo 1 · El Gran Diagnóstico y la Revelación del Misterio",
    "pages": [
      15,
      25
    ],
    "sections": [
      {
        "heading": "¿Por qué hablamos de un plan misterioso?",
        "figure": 0,
        "paragraphs": [
          "¿Alguna vez te has preguntado qué une todas las historias de la Biblia? ¿Por qué comienza con un huerto y termina con una ciudad donde Dios habita con los seres humanos? Hay un propósito que atraviesa toda la historia, y la propia Escritura nos invita a descubrirlo. No estamos buscando una fórmula para obtener éxito, ni una lista de reglas para acercarnos a Dios. Estamos buscando comprender aquello que Él se propuso realizar.",
          "Lee [[Colosenses 2:2-3|COL|2|2|3]]. Pablo desea que los creyentes comprendan el misterio de Dios, cuyo centro es Cristo. En Él se encuentra la sabiduría que da sentido a todo lo demás. En [[Colosenses 4:3-4|COL|4|3|4]], Pablo está preso, pero pide oración para tener oportunidades de anunciar ese misterio con claridad. ¡Observa lo que considera prioritario! En [[Efesios 6:19|EPH|6|19|19]] vuelve a pedir que pueda anunciarlo con valentía.",
          "¿Cuándo comenzó ese propósito? [[1 Corintios 2:7-8|1CO|2|7|8]] sitúa la sabiduría de Dios antes de los siglos. Y [[Efesios 3:9-10|EPH|3|9|10]] habla de aquello que estaba oculto y ahora se manifiesta a través de la Iglesia. La salvación no aparece como una solución improvisada cuando el hombre cae. Para comprender este plan concebido desde la eternidad, debemos retroceder hasta el principio."
        ]
      },
      {
        "heading": "El origen de todo",
        "paragraphs": [
          "La humanidad fue creada a imagen y semejanza de Dios. En [[Génesis 1:26-27|GEN|1|26|27]] encontramos las palabras tselem y demut, imagen y semejanza. Dios concede al ser humano una vocación singular: reflejar Su carácter, amar, decidir, crear, administrar la creación y vivir en comunión con Él. El propósito original tiene una dimensión familiar. Ser imagen de Dios no significa que seamos el Creador; significa que nuestra existencia tiene una relación y una finalidad que proceden de Él.",
          "El huerto no era simplemente un lugar hermoso. [[Génesis 2:15-17|GEN|2|15|17]] presenta una responsabilidad, una provisión y un límite. Adán tenía una tarea, pero todavía no se describe la angustia por conseguir alimento que aparecerá después de la caída. La libertad de elegir forma parte de esa relación. La obediencia no consiste en actuar como una máquina, sino en responder con confianza a la palabra del Creador."
        ]
      },
      {
        "heading": "Dos árboles, una decisión",
        "figure": 1,
        "paragraphs": [
          "En [[Génesis 2:9|GEN|2|9|9]] aparecen el Árbol de la Vida y el Árbol del Conocimiento del Bien y del Mal. El primero nos permite mirar hacia la vida que Dios quiere compartir; el segundo plantea la posibilidad de vivir independientemente de Él. La trampa de la tentación no consistió únicamente en incitar a una acción inmoral, sino en ofrecer independencia moral.",
          "Lee [[Génesis 3:1-7|GEN|3|1|7]]. La serpiente comienza cuestionando la palabra de Dios. Ofrece al ser humano una semejanza que, de otra manera, ya estaba presente en su vocación original. El engaño siembra desconfianza en la bondad del Padre. Al comer, Adán y Eva conocen la vergüenza y buscan cubrir su desnudez. Algo cambia en la relación con Dios y entre ellos."
        ]
      },
      {
        "heading": "El comienzo de la redención",
        "paragraphs": [
          "[[Génesis 3:8-15|GEN|3|8|15]] muestra al hombre escondiéndose y a Dios llamándolo. La sentencia contra la serpiente introduce una esperanza: su descendencia será enfrentada por la descendencia de la mujer. La historia no acaba con la caída; comienza a manifestarse la promesa redentora.",
          "En [[Génesis 3:17-21|GEN|3|17|21]] vemos la tierra afectada por la maldición y a Dios proveyendo vestiduras. La cobertura de piel puede leerse como una figura anticipada de la redención, aunque Génesis no identifica el animal. Finalmente, [[Génesis 3:22-24|GEN|3|22|24]] describe la salida del huerto y el acceso cerrado al Árbol de la Vida. Guarda esta imagen. Volveremos a ella al final de nuestro recorrido. ¿Cómo restaurará Dios la comunión sin dejar al hombre eternamente bajo la condición caída?"
        ]
      }
    ],
    "discipleship": "Enseñamos a leer las Escrituras reconociendo el propósito de Dios y a orientar la vida hacia Cristo, en lugar de limitar el discipulado a una reforma de hábitos.",
    "challenge": "Anota los cinco pasajes que anuncian el misterio. Después, identifica una decisión en la que necesitas volver a confiar en Dios.",
    "next": "Mañana descubriremos por qué la decisión del huerto afectó algo más profundo que la conducta: la naturaleza humana."
  },
  {
    "title": "La Naturaleza del Pecado como Virus Corrompido",
    "module": "Módulo 1 · El Gran Diagnóstico y la Revelación del Misterio",
    "pages": [
      26,
      30
    ],
    "sections": [
      {
        "heading": "¿Dónde está el verdadero problema?",
        "paragraphs": [
          "Cuando pensamos en el pecado solemos hacer una lista de acciones incorrectas. Esas acciones importan, pero el diagnóstico bíblico nos obliga a preguntar de dónde proceden. [[Isaías 59:2|ISA|59|2|2]] relaciona el pecado con la separación de Dios; [[Romanos 6:23|ROM|6|23|23]] contrapone su consecuencia, la muerte, con el don de la vida eterna en Cristo. No estamos hablando solamente de las consecuencias sociales de una mala decisión.",
          "La palabra hamartia, que encontramos en el Nuevo Testamento, se usa para hablar del pecado. La imagen de errar al blanco nos permite comprender una de sus dimensiones: si el objetivo es vivir conforme al propósito de Dios, podemos hacer muchas cosas y, sin embargo, dirigir toda nuestra vida hacia otra finalidad. [[Romanos 3:23|ROM|3|23|23]] presenta esta necesidad como común a todos. No es una categoría reservada a las personas que consideramos peores que nosotros."
        ]
      },
      {
        "heading": "La elección entre la vida y la muerte",
        "paragraphs": [
          "Regresa por un momento al Edén. El árbol prohibido no era únicamente el árbol del mal. Era el árbol del conocimiento del bien y del mal. En este enfoque, el contraste fundamental no está entre parecer bueno y parecer malo, sino entre recibir la vida de Dios y gobernar la existencia de manera autónoma. Las buenas obras tienen valor, pero no pueden tomar el lugar de la salvación.",
          "Imagina una planta cuya raíz está dañada. Limpiar sus hojas puede mejorar su apariencia, pero no restaura la raíz. El virus espiritual es una analogía de esa condición: la corrupción se manifiesta en distintos comportamientos. No describe un virus biológico ni una alteración literal del ADN. [[1 Juan 3:4-5|1JN|3|4|5]] vincula el pecado con la transgresión y presenta la misión de Cristo de quitar los pecados.",
          "Si el problema se resolviera solamente mediante disciplina externa, no necesitaríamos un Salvador. El evangelio no ofrece simplemente una mejor versión de nuestros propios esfuerzos. Nos anuncia una vida que procede de Cristo."
        ]
      }
    ],
    "discipleship": "No confundimos la educación moral con la salvación. Enseñamos a reconocer la responsabilidad por las acciones y la necesidad de la gracia.",
    "challenge": "Medita en [[Romanos 6:23|ROM|6|23|23]]. Escribe la diferencia entre corregir una conducta y recibir vida nueva.",
    "next": "Mañana veremos cómo la corrupción interior se manifiesta y por qué permanece aun cuando las circunstancias cambian."
  },
  {
    "title": "El Mayor Problema de la Humanidad",
    "module": "Módulo 1 · El Gran Diagnóstico y la Revelación del Misterio",
    "pages": [
      31,
      34
    ],
    "sections": [
      {
        "heading": "El fruto revela lo que ocurre dentro",
        "paragraphs": [
          "Cuando Dios pregunta a Adán por lo sucedido, este señala a la mujer y relaciona su decisión con Dios. Lee [[Génesis 3:8-13|GEN|3|8|13]]. La vergüenza, la evasión de la responsabilidad y la desconfianza revelan que el problema no terminó al comer del árbol. La forma de relacionarse con el Padre y con el prójimo ha cambiado.",
          "David reconoce su condición delante de Dios en [[Salmos 51:5|PSA|51|5|5]]. La naturaleza caída se manifiesta en tendencias que no pueden corregirse únicamente aparentando rectitud. Esta enseñanza no atribuye a una víctima la culpa de los daños que recibió; invita a examinar la responsabilidad propia y la necesidad de restauración.",
          "En [[Gálatas 5:19-23|GAL|5|19|23]], Pablo describe dos orientaciones de vida. Las obras de la carne muestran una existencia dominada por deseos y rivalidades. El fruto del Espíritu expresa otra dirección. El fruto no nace de esconder lo que ocurre dentro de nosotros, sino de una relación que transforma nuestras decisiones."
        ]
      },
      {
        "heading": "Dios ve la necesidad de un rescate",
        "paragraphs": [
          "Avanza hasta [[Génesis 6:5-9|GEN|6|5|9]]. La corrupción se ha extendido y el texto presenta el dolor de Dios frente a ella. En medio de ese panorama, Noé halla gracia y camina con Dios. La Escritura reconoce su integridad, pero no afirma que por ello deje de pertenecer a la humanidad que necesita redención.",
          "Si todo pudiera resolverse dejando atrás a las personas que actúan mal, bastaría encontrar una familia justa y empezar de nuevo. El diluvio nos permitirá observar la diferencia entre preservar la vida frente al juicio y transformar la condición humana."
        ]
      }
    ],
    "discipleship": "Formamos discípulos que reconocen sus errores, buscan el fruto del Espíritu y no justifican sus propias decisiones culpando a los demás.",
    "challenge": "Elige un fruto del Espíritu y una manera concreta de cultivarlo.",
    "next": "El arca preservará a una familia. ¿Será suficiente para resolver el problema que comenzó en el Edén?"
  },
  {
    "title": "Un Diluvio, Juicio y Esperanza",
    "module": "Módulo 1 · El Gran Diagnóstico y la Revelación del Misterio",
    "pages": [
      35,
      36
    ],
    "sections": [
      {
        "heading": "Una puerta abierta en medio del juicio",
        "figure": 2,
        "paragraphs": [
          "Dios no permanece indiferente a la violencia y la corrupción. [[Génesis 6:11-22|GEN|6|11|22]] presenta el juicio y también el medio de preservación que Dios dispone. Noé recibe la instrucción de construir un arca y responde con obediencia. En medio del juicio hay una iniciativa de rescate.",
          "Las aguas cambian el entorno. Cuando la familia sale, comienza una etapa diferente. [[Génesis 8:15-22|GEN|8|15|22]] describe el altar que Noé levanta y la promesa de Dios. El relato continúa con un pacto. La historia no acaba en destrucción: hay una oportunidad para continuar."
        ]
      },
      {
        "heading": "Un mundo nuevo, el mismo problema",
        "paragraphs": [
          "Sin embargo, [[Génesis 9:20-23|GEN|9|20|23]] registra una situación de vulnerabilidad y deshonra en la familia preservada. Noé había sido reconocido como justo, pero el nuevo entorno no lo había convertido en un ser humano incapaz de fallar. Dios había protegido la vida de una familia; la necesidad de transformación interior seguía presente.",
          "El diluvio nos ayuda a distinguir la preservación frente al juicio de la renovación de la naturaleza humana. [[1 Pedro 3:20-21|1PE|3|20|21]] retoma la figura de las aguas y la relaciona con el bautismo y la resurrección de Jesús. Profundizaremos en esto más adelante. Hoy es suficiente comprender que el rescate apunta hacia una obra mayor.",
          "Fíjate en el contraste: el arca fue construida de acuerdo con una instrucción que Noé recibió, no según un plan que él inventó. Esa respuesta de fe aparece en [[Hebreos 11:7|HEB|11|7|7]]. Noé no podía detener las aguas por su propia fuerza; debía responder a aquello que Dios había dispuesto. Esto prepara otra pregunta: cuando llegue Cristo, ¿intentaremos fabricar nuestra propia forma de salvación o responderemos a la que Dios ofrece?"
        ]
      }
    ],
    "discipleship": "Reconocemos la gracia de Dios en los nuevos comienzos sin confundir un cambio de ambiente con la redención que recibimos en Cristo.",
    "challenge": "Explica qué cambió después del diluvio y qué problema seguía necesitando una respuesta.",
    "next": "Dios levantará personas extraordinarias. ¿Podrá alguna de ellas resolver el problema de la humanidad?"
  },
  {
    "title": "Héroes Caídos: Su Lucha y Su Fracaso",
    "module": "Módulo 1 · El Gran Diagnóstico y la Revelación del Misterio",
    "pages": [
      37,
      38
    ],
    "sections": [
      {
        "heading": "La promesa continúa",
        "paragraphs": [
          "Con Abraham, la historia toma una dirección decisiva. [[Génesis 12:1-3|GEN|12|1|3]] presenta un llamado que alcanza a las familias de la tierra. Dios desarrolla Su propósito por medio de promesas, generaciones y acontecimientos que preparan el camino hacia Cristo.",
          "Los personajes bíblicos reciben responsabilidades y capacidades extraordinarias, pero no son presentados como seres humanos impecables. Moisés, Sansón, David y Salomón ocuparon lugares diferentes dentro de la historia. La fuerza, la autoridad y la sabiduría no podían cancelar por sí solas el problema espiritual de la humanidad. Lee [[2 Samuel 11:1-5|2SA|11|1|5]] y [[1 Reyes 11:1-6|1KI|11|1|6]]. Sus decisiones nos muestran por qué una posición extraordinaria no elimina la necesidad de redención.",
          "Incluso la historia de Sansón muestra esa diferencia. [[Jueces 16:15-21|JDG|16|15|21]] presenta a un hombre cuya fuerza extraordinaria no lo eximía de las consecuencias de sus decisiones. No se trata de desmerecer los dones recibidos, sino de comprender su lugar. Un don permite servir; no convierte al discípulo en la fuente de su propia redención."
        ]
      },
      {
        "heading": "La ley no sustituye al Salvador",
        "paragraphs": [
          "La ley revela la voluntad de Dios y expone el pecado. [[Gálatas 3:19-25|GAL|3|19|25]] relaciona su función con la promesa y con la llegada de Cristo. La solución no consistía en encontrar alguien más fuerte que Sansón, más sabio que Salomón o más disciplinado que quienes conocían la ley. La humanidad necesitaba una obra que no podía producir por sí misma.",
          "Esto nos permite valorar a los personajes bíblicos sin convertirlos en el centro del plan. Cada uno ocupa un lugar en la historia; Cristo da sentido al recorrido. [[Gálatas 3:16|GAL|3|16|16]] relaciona la promesa con Él. La esperanza permanece incluso frente a los fracasos de aquellos que fueron llamados."
        ]
      }
    ],
    "discipleship": "No construimos la fe alrededor de la perfección de un líder. Aprendemos de su ejemplo y de sus errores, manteniendo a Cristo como fundamento.",
    "challenge": "Escoge uno de estos personajes y explica por qué sus capacidades no podían sustituir la obra de Jesús.",
    "next": "Si la respuesta no podía venir de la fuerza humana, ¿cómo entraría el Salvador en nuestra historia?"
  },
  {
    "title": "La Llegada del Salvador",
    "module": "Módulo 2 · El Plan en Acción",
    "pages": [
      39,
      41
    ],
    "sections": [
      {
        "heading": "El propósito entra en nuestra historia",
        "figure": 3,
        "paragraphs": [
          "El anuncio del nacimiento de Jesús llega a personas que no ocupaban una posición de poder político. [[Lucas 1:26-38|LUK|1|26|38]] presenta la respuesta de María al mensaje del ángel; [[Mateo 1:18-25|MAT|1|18|25]] muestra a José recibiendo una explicación acerca del niño. La concepción por obra del Espíritu Santo señala una iniciativa divina que no nace del poder humano.",
          "Presta atención a la misión expresada en [[Mateo 1:21|MAT|1|21|21]]. El nombre de Jesús está vinculado con salvar a Su pueblo de sus pecados. Aquí aparece la respuesta al diagnóstico que hemos estudiado. Dios entra en nuestra historia para atender la raíz del problema. La llegada del Salvador es una etapa del propósito que habíamos descubierto en las cartas de Pablo."
        ]
      },
      {
        "heading": "Un enemigo más profundo",
        "paragraphs": [
          "En tiempos de Jesús existían expectativas de liberación nacional. Incluso entre los discípulos aparece la pregunta por la restauración del reino de Israel en [[Hechos 1:6-8|ACT|1|6|8]]. Jesús orienta Su respuesta hacia la misión y el poder del Espíritu. Las injusticias humanas son reales, pero la misión salvadora no se limita a cambiar quién gobierna externamente.",
          "Juan presenta a Jesús mediante la imagen del Cordero en [[Juan 1:29|JHN|1|29|29]]. Esta expresión nos conecta con el tema del sacrificio y prepara lo que veremos en la cruz. Sus enseñanzas, Sus señales y Su identidad deben entenderse dentro de esa misión, no como acontecimientos independientes."
        ]
      }
    ],
    "discipleship": "Compartimos a Jesús como Salvador, no como un recurso para obtener comodidad o éxito personal.",
    "challenge": "Lee [[Mateo 1:21|MAT|1|21|21]] y [[Juan 1:29|JHN|1|29|29]]. Explica qué vino a resolver Jesús.",
    "next": "Jesús comienza a manifestar Su identidad, pero en varias ocasiones pide que guarden silencio. ¿Qué propósito sigue?"
  },
  {
    "title": "El Plan en Acción: La Identidad de Jesús",
    "module": "Módulo 2 · El Plan en Acción",
    "pages": [
      42,
      44
    ],
    "sections": [
      {
        "heading": "El Hijo conoce Su propósito",
        "paragraphs": [
          "En [[Lucas 2:41-50|LUK|2|41|50]], Jesús permanece en el templo mientras Sus padres lo buscan. Su respuesta orienta nuestra atención a los asuntos de Su Padre. Desde esta etapa, Su vida muestra una dirección que no depende de las expectativas de quienes lo rodeaban.",
          "Cuando comienza Su ministerio, Jesús enseña, sana y confronta el mal. Sin embargo, no busca convertir cada señal en publicidad sobre sí mismo. En [[Marcos 1:40-45|MRK|1|40|45]], después de sanar a un hombre, le da instrucciones precisas. El relato también muestra cómo la difusión de la noticia afecta Su desplazamiento. No todos los mandatos de silencio tienen la misma explicación; dentro del recorrido redentor nos ayudan a reconocer que Jesús no actúa movido por la popularidad."
        ]
      },
      {
        "heading": "Las señales apuntan a algo mayor",
        "paragraphs": [
          "En [[Juan 2:1-11|JHN|2|1|11]], la señal de Caná manifiesta Su gloria y conduce a los discípulos hacia la fe. La señal no es el destino final: invita a preguntar quién es el que la realiza. Su misión va a culminar en una entrega que todavía no comprenden plenamente.",
          "El tiempo de la revelación importa. En [[Juan 7:6-8|JHN|7|6|8]], Jesús distingue Su momento del de sus hermanos. Su vida no está dirigida por la presión de los demás. Camina hacia el cumplimiento de la voluntad del Padre, aunque otros no comprendan el sentido de cada etapa."
        ]
      }
    ],
    "discipleship": "Aprendemos a reconocer las señales sin convertirlas en una búsqueda de reconocimiento. El discípulo sigue a Jesús y Su propósito.",
    "challenge": "Reflexiona sobre una ocasión en que sentiste presión por demostrar tu valor. ¿Qué cambia si tu prioridad es cumplir tu responsabilidad ante Dios?",
    "next": "La oposición aumentará cuando Jesús revele quién es. Veremos por qué Su entrega constituye el centro del plan."
  },
  {
    "title": "La Cruz, la Sustitución y la Maldición Revertida",
    "module": "Módulo 2 · El Plan en Acción",
    "pages": [
      45,
      53
    ],
    "sections": [
      {
        "heading": "La entrega voluntaria",
        "paragraphs": [
          "En [[Juan 10:14-18|JHN|10|14|18]], Jesús habla como el buen pastor que da Su vida por las ovejas. Su muerte no es simplemente la consecuencia de perder una confrontación. La autoridad y la entrega pertenecen a la misma misión. Para comprender la cruz, necesitamos recordar el problema del que venimos hablando.",
          "Los dirigentes religiosos enfrentan a Jesús, pero Su hora no depende finalmente de ellos. [[1 Corintios 2:7-8|1CO|2|7|8]] relaciona el misterio de la sabiduría de Dios con aquello que los gobernantes no comprendieron. La cruz, que parecía una derrota, ocupa el centro del propósito redentor."
        ]
      },
      {
        "heading": "Las espinas del Edén y la corona",
        "figure": 4,
        "paragraphs": [
          "Después de la caída, [[Génesis 3:17-18|GEN|3|17|18]] describe la tierra produciendo espinas y cardos. En [[Mateo 27:27-31|MAT|27|27|31]], los soldados colocan una corona de espinas sobre Jesús mientras se burlan de Su realeza. Esta conexión funciona como una imagen de la redención: el Rey lleva sobre Sí la señal de la maldición que había entrado en la historia humana.",
          "[[Isaías 53:10-11|ISA|53|10|11]] presenta al siervo que carga con las faltas de muchos; [[2 Corintios 5:21|2CO|5|21|21]] expresa el intercambio entre Cristo, el pecado y la justicia de Dios. La figura del virus espiritual, utilizada anteriormente, permite expresar la gravedad de aquello que Cristo asume. No describe un proceso físico ni una explicación médica de Sus heridas.",
          "El sufrimiento del siervo aparece también en [[Isaías 52:13-15|ISA|52|13|15]]. La imagen contrasta Su humillación con la exaltación que Dios anuncia. Cuando relacionamos esta profecía con Jesús, podemos comprender que la vergüenza de la cruz no niega Su realeza. Su entrega manifiesta una forma de victoria que no depende de vencer mediante la fuerza de quienes lo condenan."
        ]
      },
      {
        "heading": "De la separación al clamor de un hijo",
        "paragraphs": [
          "En [[Mateo 27:45-46|MAT|27|45|46]] escuchamos el clamor de Jesús en la cruz. Compáralo con [[Romanos 8:15-17|ROM|8|15|17]], donde el Espíritu de adopción permite clamar Abba, Padre. La enseñanza sobre la sustitución relaciona el dolor de Cristo con el acceso a una relación que la humanidad no podía recuperar por sus propios méritos.",
          "[[Juan 3:16-17|JHN|3|16|17]] sitúa esta entrega dentro del amor de Dios. No se trata de contemplar el sufrimiento como un espectáculo, sino de comprender la reconciliación. El inocente entrega Su vida por los culpables. La gracia que recibimos no necesita ser completada mediante nuestros esfuerzos."
        ]
      }
    ],
    "discipleship": "Enseñamos la cruz como centro de la reconciliación y fundamento de la identidad de hijos.",
    "challenge": "Relaciona [[Génesis 3:17-18|GEN|3|17|18]], [[Mateo 27|MAT|27|27|31]] y [[2 Corintios 5:21|2CO|5|21|21]]. ¿Qué expresa la corona de espinas dentro de esta enseñanza?",
    "next": "El misterio no termina en la cruz. La tumba vacía mostrará la victoria decisiva sobre la muerte."
  },
  {
    "title": "Victoria Final: La Tumba Vacía",
    "module": "Módulo 2 · El Plan en Acción",
    "pages": [
      54,
      56
    ],
    "sections": [
      {
        "heading": "La muerte no tiene la última palabra",
        "paragraphs": [
          "Jesús muere realmente y Su cuerpo es sepultado. La esperanza cristiana no descansa únicamente en la admiración por Su sacrificio, sino en el anuncio de Su resurrección. En [[1 Corintios 15:1-8|1CO|15|1|8]], Pablo recuerda el contenido del evangelio: la muerte de Cristo, Su sepultura, Su resurrección y las apariciones a testigos. El mensaje no termina con un mártir, sino con el Señor que vive.",
          "Surge una pregunta: ¿cómo se relaciona la obra de Jesús con quienes vivieron antes de Su venida? [[1 Pedro 3:18-20|1PE|3|18|20]] habla de Su sufrimiento, de los espíritus encarcelados y de los días de Noé. Existen diferentes interpretaciones de ese pasaje. En este recorrido, destaca que Cristo sufre una vez por los pecados para llevarnos a Dios; Su obra supera los límites de nuestra experiencia individual."
        ]
      },
      {
        "heading": "La vida que Cristo ofrece",
        "paragraphs": [
          "Regresa a [[Romanos 6:23|ROM|6|23|23]]. Si la consecuencia del pecado es la muerte, el regalo de Dios es la vida eterna en Cristo. La resurrección permite comprender por qué la salvación no se limita a cancelar un registro de faltas. Dios abre un camino de vida.",
          "Si Jesús vive, ¿cómo participa el discípulo de esa vida? No basta con observar desde lejos lo que ocurrió en Jerusalén. [[Juan 16:7|JHN|16|7|7]] prepara la respuesta: Jesús explica la importancia de Su partida y de la venida del Consolador. El plan está llegando a una etapa en la que la comunión con Cristo no depende de estar físicamente junto a Él.",
          "En [[1 Corintios 15:20-22|1CO|15|20|22]], Pablo contrasta a Adán con Cristo y habla de la resurrección como una primicia. La relación con el diagnóstico edénico es decisiva: el primer hombre está unido a la historia de muerte que hemos estudiado, y Cristo inaugura la esperanza de vida. La tumba vacía no es un episodio aislado; señala hacia la restauración que aparecerá al final de la Biblia."
        ]
      }
    ],
    "discipleship": "Proclamamos la muerte y la resurrección como una unidad. La esperanza de Cristo orienta nuestra vida presente.",
    "challenge": "Explica la diferencia entre creer que Jesús fue un maestro extraordinario y comprender que resucitó.",
    "next": "Pedro caminó con Jesús durante años y todavía mostró debilidad. ¿Qué cambió después de Pentecostés?"
  },
  {
    "title": "El Secreto Escondido por Siglos — Cristo en Vosotros",
    "module": "Módulo 3 · El Nuevo Nacimiento y la Vida de Cristo",
    "pages": [
      57,
      60
    ],
    "sections": [
      {
        "heading": "De caminar con Jesús a recibir Su vida",
        "figure": 5,
        "paragraphs": [
          "Piensa en Pedro. Los evangelios muestran a un discípulo que escuchó a Jesús y presenció Sus señales. Aun así, en [[Mateo 14:28-31|MAT|14|28|31]] vemos su temor, y en [[Mateo 26:69-75|MAT|26|69|75]] lo encontramos negando conocer al Señor. La cercanía física no había eliminado todas sus debilidades.",
          "Jesús había anunciado en [[Juan 16:7-15|JHN|16|7|15]] que vendría el Espíritu Santo. En [[Hechos 2:1-4|ACT|2|1|4]], los discípulos viven Pentecostés; después Pedro proclama públicamente el evangelio. Este contraste permite comprender una dimensión fundamental del plan: Cristo no solo nos llama a conocer lo que hizo, sino a participar de Su vida por el Espíritu."
        ]
      },
      {
        "heading": "El misterio ahora revelado",
        "paragraphs": [
          "Regresemos a los textos con los que comenzamos. [[Colosenses 1:26-27|COL|1|26|27]] presenta el misterio escondido durante generaciones y ahora revelado: Cristo en los creyentes, la esperanza de gloria. El centro de la vida cristiana no consiste en fabricar una perfección exterior independiente de Dios. Consiste en recibir una vida que transforma nuestra relación con Él.",
          "[[Romanos 8:9-11|ROM|8|9|11]] relaciona la vida del creyente con el Espíritu de Cristo. [[Gálatas 2:20|GAL|2|20|20]] expresa la nueva identidad desde la unión con el Señor. La libertad espiritual no significa que desaparezcan todas las decisiones difíciles o que nunca podamos equivocarnos; significa que el pecado no tiene que gobernar nuestra vida. [[Juan 8:36|JHN|8|36|36]] centra esa libertad en el Hijo.",
          "¿Ves cómo comienzan a conectarse los acontecimientos? La humanidad fue creada para vivir en comunión, perdió esa relación y ahora Cristo abre el camino para restaurarla. Todavía debemos comprender cómo se expresa esta nueva vida en el nacimiento de agua y Espíritu."
        ]
      }
    ],
    "discipleship": "No enseñamos una fe de utilidad, donde Dios sirve únicamente nuestros planes. Formamos discípulos que orientan su vida al señorío de Cristo.",
    "challenge": "Medita en [[Colosenses 1:27|COL|1|27|27]] y [[Gálatas 2:20|GAL|2|20|20]]. ¿Qué cambia en una decisión cuando Cristo es el centro?",
    "next": "La siguiente lectura introduce el bautismo como parte de la comprensión del nuevo nacimiento."
  },
  {
    "title": "¿Bautismo? No es Solo un Símbolo",
    "module": "Módulo 3 · El Nuevo Nacimiento y la Vida de Cristo",
    "pages": [
      61,
      62
    ],
    "sections": [
      {
        "heading": "Una vida nueva, no simplemente un registro limpio",
        "paragraphs": [
          "Imagina que alguien cancela todas tus deudas, pero deja intacta la manera en que volvías a endeudarte. La cancelación es valiosa, aunque queda una pregunta sobre el futuro. Esta comparación distingue el perdón y el nuevo nacimiento. La obra de Cristo no se limita a corregir una cuenta del pasado: ofrece una vida nueva.",
          "En [[Tito 3:4-7|TIT|3|4|7]], la salvación se funda en la misericordia de Dios y se relaciona con la regeneración y la renovación por el Espíritu Santo. [[Colosenses 2:13-14|COL|2|13|14]] presenta el perdón y la cancelación de aquello que estaba contra nosotros. El evangelio no puede reducirse a los méritos humanos."
        ]
      },
      {
        "heading": "Sepultados y resucitados con Cristo",
        "paragraphs": [
          "En [[Romanos 6:3-6|ROM|6|3|6]], Pablo relaciona el bautismo con la muerte, la sepultura y la resurrección de Cristo. La palabra baptizo se vincula con la inmersión. En la enseñanza de VIDA, el bautismo consciente no se reduce a una ceremonia de membresía; expresa una realidad espiritual que depende de la obra de Cristo.",
          "[[Hechos 2:37-38|ACT|2|37|38]] conecta la respuesta de los oyentes con el arrepentimiento, el bautismo en el Nombre de Jesucristo y la promesa del Espíritu. Profundizaremos en el segundo plan, estudiando el diálogo con Nicodemo, las figuras del Antiguo Testamento y la autoridad de Jesús. Hoy es importante reconocer que el misterio de Cristo en nosotros conduce a una vida nueva, no simplemente a adoptar una tradición."
        ]
      }
    ],
    "discipleship": "Acompañamos al discípulo a comprender la obra de Cristo y responder al evangelio de manera consciente.",
    "challenge": "Lee [[Romanos 6:3-6|ROM|6|3|6]] y explica qué significa ser sepultado y resucitado con Cristo.",
    "next": "El plan todavía tiene una etapa futura. Veremos por qué la Escritura habla de Cristo y de la Iglesia mediante la imagen de una boda."
  },
  {
    "title": "El Rey Regresa por los Suyos",
    "module": "Módulo 4 · La Esperanza Eterna",
    "pages": [
      63,
      70
    ],
    "sections": [
      {
        "heading": "Una promesa que orienta el futuro",
        "figure": 6,
        "paragraphs": [
          "El plan concebido antes de los siglos no termina cuando conocemos a Cristo. Jesús promete en [[Juan 14:1-3|JHN|14|1|3]] preparar un lugar y recibir a los suyos. Esa promesa permite mirar la historia desde una perspectiva más amplia: la vida presente no agota el propósito de Dios.",
          "En [[1 Tesalonicenses 4:16-18|1TH|4|16|18]], Pablo anuncia el encuentro con el Señor. Observa el propósito pastoral del pasaje: alentar a quienes enfrentan la muerte. La esperanza del regreso de Cristo sostiene la confianza, y no tiene como finalidad alimentar una búsqueda ilimitada de fechas."
        ]
      },
      {
        "heading": "La Iglesia y la imagen de una boda",
        "paragraphs": [
          "[[2 Corintios 11:2|2CO|11|2|2]] utiliza la figura del compromiso para hablar de la fidelidad de la comunidad a Cristo. [[Apocalipsis 19:7-9|REV|19|7|9]] desarrolla la imagen de las bodas del Cordero. La comunión con Dios que vimos en el Edén encuentra aquí otra expresión: el propósito redentor busca una relación, no una vida reducida a cumplir requisitos.",
          "En el recorrido escatológico de esta enseñanza, el arrebatamiento precede a la gran tribulación y a una etapa de siete años. Se relacionan diversos pasajes con ese esquema; es una interpretación del orden de los acontecimientos, no una fecha revelada. [[Mateo 24:36|MAT|24|36|36]] recuerda que el día y la hora no se conocen. La parábola de las diez vírgenes en [[Mateo 25:1-13|MAT|25|1|13]] invita a la preparación y a la vigilancia."
        ]
      }
    ],
    "discipleship": "Formamos discípulos que viven con fidelidad y esperanza, sin establecer fechas ni utilizar el miedo como medio de presión.",
    "challenge": "Explica qué expresa la imagen de las bodas del Cordero sobre la relación entre Cristo y la Iglesia.",
    "next": "Llegamos al tema del juicio y la renovación de toda la creación."
  },
  {
    "title": "El Gran Juicio y el Destino Final",
    "module": "Módulo 4 · La Esperanza Eterna",
    "pages": [
      71,
      73
    ],
    "sections": [
      {
        "heading": "El Rey y la justicia",
        "paragraphs": [
          "En Apocalipsis, la historia avanza hacia la victoria de Cristo y el juicio. [[Apocalipsis 19:11-16|REV|19|11|16]] presenta al Rey que actúa con justicia. La perspectiva escatológica de esta serie vincula Su regreso con la derrota de las fuerzas que se oponen a Dios y con el reino milenario. [[Apocalipsis 20:4-6|REV|20|4|6]] es uno de los textos centrales de esa interpretación.",
          "El sentido de esta parte no se limita a construir un calendario. Al principio, la humanidad recibió una responsabilidad sobre la creación. La corrupción afectó esa relación. La esperanza de un gobierno justo permite ver hacia dónde conduce el propósito redentor."
        ]
      },
      {
        "heading": "El juicio y una creación renovada",
        "paragraphs": [
          "En [[Apocalipsis 20:11-15|REV|20|11|15]], el trono y el libro de la vida muestran que la injusticia humana no queda sin respuesta. La visión comunica la seriedad de nuestra relación con Dios y de nuestras decisiones. La gracia no es un permiso para ignorar la responsabilidad.",
          "[[2 Pedro 3:3-13|2PE|3|3|13]] relaciona la promesa futura con la creación y el diluvio. Así como la historia de Noé mostraba juicio y preservación, la esperanza bíblica se dirige hacia cielos nuevos y tierra nueva donde habita la justicia. La expectativa cristiana no consiste en desentenderse del mundo presente, sino en vivir ahora con una perspectiva que trasciende sus límites."
        ]
      }
    ],
    "discipleship": "Enseñamos la responsabilidad y la esperanza de justicia sin presentar las inferencias cronológicas como certezas adicionales del texto.",
    "challenge": "Relaciona la historia del diluvio con [[2 Pedro 3:13|2PE|3|13|13]]. ¿Qué esperanza anuncia el pasaje?",
    "next": "Mañana regresaremos al punto donde comenzó nuestra historia: el Árbol de la Vida."
  },
  {
    "title": "La Esperanza Escatológica — La Boda y el Árbol de la Vida",
    "module": "Módulo 4 · La Esperanza Eterna",
    "pages": [
      74,
      78
    ],
    "sections": [
      {
        "heading": "El final responde a la pregunta del principio",
        "figure": 7,
        "paragraphs": [
          "Después de recorrer la creación, la caída, las promesas, la llegada de Cristo, la cruz, la resurrección y el nuevo nacimiento, estamos preparados para mirar otra vez el Edén. En [[Génesis 3:22-24|GEN|3|22|24]], el acceso al Árbol de la Vida queda impedido. La humanidad no permanece en el huerto disfrutando de vida eterna en su condición caída.",
          "Ahora lee [[Apocalipsis 22:1-5|REV|22|1|5]]. El árbol reaparece, la maldición desaparece y los siervos de Dios disfrutan de Su presencia. El comienzo y el final se iluminan mutuamente. La esperanza no es únicamente escapar del sufrimiento, sino vivir eternamente en comunión con Dios. Aquello que había quedado interrumpido encuentra su consumación.",
          "[[Apocalipsis 22:14|REV|22|14|14]] relaciona la entrada en la ciudad y el acceso al árbol con los redimidos. La enseñanza del nuevo nacimiento conecta la imagen de la limpieza con la obra de Cristo. Las variantes textuales de este versículo pueden expresarse de manera distinta según la versión bíblica; lo central en el conjunto es la vida que Dios concede a quienes le pertenecen."
        ]
      },
      {
        "heading": "Una decisión consciente",
        "paragraphs": [
          "Volvemos a [[Colosenses 1:26-27|COL|1|26|27]]. El misterio tiene un centro: Cristo en nosotros. La relación con el Padre, la vida nueva y el futuro de la creación no son mensajes separados. Forman parte de una esperanza que orienta nuestra vida presente.",
          "Las últimas páginas de Apocalipsis incluyen la promesa de la venida del Señor en [[Apocalipsis 22:20|REV|22|20|20]]. El llamado del discípulo no consiste en predecir la fecha, sino en responder al evangelio con fe y perseverancia. La gracia es un regalo que no podemos producir por nuestros méritos. Ahora comprendemos por qué necesitamos al Salvador y hacia dónde conduce Su obra.",
          "Queda un paso de profundización: comprender el nacimiento de agua y Espíritu, el bautismo y la relación de hijos con el Padre. El primer recorrido termina, pero nuestra formación continúa."
        ]
      }
    ],
    "discipleship": "Compartimos el evangelio como una historia coherente, desde la comunión original hasta la esperanza eterna, para formar discípulos que conozcan a Cristo y vivan Su propósito.",
    "challenge": "Escribe una síntesis del misterio: ¿cómo se relacionan Edén, cruz, resurrección, Cristo en nosotros y el Árbol de la Vida?",
    "next": "Continúa con Nacer de nuevo: agua y Espíritu. Allí profundizaremos en la respuesta al evangelio y la vida que Cristo ofrece."
  }
]
export function mysteryBookEpisode(planId:string,day:number):MysteryEpisode|null{return planId==='vida-misterio-1'?episodes[day-1]??null:null}
export function mysteryTextParts(value:string):Array<{text:string;passage?:MysteryPassage}>{
 const out:Array<{text:string;passage?:MysteryPassage}>=[];let end=0
 for(const match of value.matchAll(/\[\[([^|\]]+)\|([A-Z0-9]{3})\|(\d+)\|(\d+)\|(\d+)\]\]/g)){
  const at=match.index??0;if(at>end)out.push({text:value.slice(end,at)})
  const [,reference,bookCode,c,a,b]=match,chapter=Number(c),start=Number(a),finish=Number(b)
  if(chapter<1||start<1||finish<start)out.push({text:reference});else out.push({text:reference,passage:{reference,bookCode,chapter,start,end:finish}})
  end=at+match[0].length
 }
 if(end<value.length)out.push({text:value.slice(end)})
 return out
}
export function mysteryFirstReference(episode:MysteryEpisode){return episode.sections.flatMap(s=>s.paragraphs.flatMap(mysteryTextParts)).find(p=>p.passage)?.passage?.reference}
