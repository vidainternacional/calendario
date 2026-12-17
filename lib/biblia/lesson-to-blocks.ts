import type {TheologicalLesson} from './theological-guide'
import type {PlanContentBlock} from './plan-content-blocks'
import {mysteryTextParts,type MysteryEpisode} from './mystery-book-episodes'
const lessons:Record<string,PlanContentBlock[]>={
  "La Necesidad de Nacer de Nuevo — Ver vs. Entrar al Reino": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "En Juan 3 ([[Juan 3:1-7|JHN|3|1|7]]), Jesús le declara a Nicodemo —un maestro y teólogo erudito de la ley— que a menos que una persona nazca de nuevo de agua y de Espíritu, no puede ver ni entrar al Reino de Dios. La religión ofrece instrucción moral e información doctrinaria, pero la entrada al Reino requiere un cambio ontológico: una defunción de la vieja vida y el engendramiento de una nueva naturaleza espiritual ([[2 Corintios 5:17|2CO|5|17|17]]).\n\nNo alcanza con saber el mensaje ni con asentir intelectualmente a la verdad. De la resurrección de Cristo en adelante ([[Hechos 2:37-38|ACT|2|37|38]]), el diseño normativo para ingresar a la experiencia del Reino comprende: escuchar la verdad del plan redentor, arrepentimiento genuino de la vieja vida y el bautismo en agua y Espíritu."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "No basamos la salvación en emociones momentáneas o en rituales religiosos externos, sino en la vivencia del nuevo nacimiento decretado por Jesucristo."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Examina tu fe: ¿Has dependido de una tradición religiosa heredada o has experimentado un arrepentimiento profundo que te llevó a rendir tu vieja vida?"
    }
  ],
  "Antes y después de la cruz": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "La promesa que Jesús hizo al ladrón en la cruz ([[Lucas 23:39-43|LUK|23|39|43]]) pertenece al momento anterior a Su muerte y resurrección. La gracia de Dios se manifiesta en esa respuesta. Después de la resurrección, los discípulos anuncian el evangelio y llaman a una respuesta de arrepentimiento y bautismo ([[Hechos 2:37-38|ACT|2|37|38]]). La cruz y la resurrección permiten comprender esa nueva etapa del diseño redentor.\n\nLos relatos deben leerse en su contexto: la gracia que ofrece Jesús y el anuncio apostólico pertenecen al mismo propósito salvador."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Enseñamos el nuevo nacimiento desde el conjunto del evangelio, reconociendo la obra de Cristo como fundamento de la salvación."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Compara lo que Jesús promete en Lucas 23 con el llamado de Pedro en Hechos 2."
    }
  ],
  "La respuesta al evangelio": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Escuchar el evangelio y creer no consiste únicamente en recibir información. El arrepentimiento implica rendir la antigua dirección de vida. En Hechos 2 ([[Hechos 2:37-42|ACT|2|37|42]]), Pedro anuncia el arrepentimiento, el bautismo en el Nombre de Jesucristo y la promesa del Espíritu Santo. En Hechos 10 ([[Hechos 10:44-48|ACT|10|44|48]]), el Espíritu se manifiesta antes del bautismo en agua. La respuesta nace de la fe y de la obra de Cristo, no de una técnica humana.\n\nEl nuevo nacimiento debe comprenderse como una realidad espiritual ([[Juan 3:5|JHN|3|5|5]]), de la cual el bautismo forma parte en la enseñanza de VIDA."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Acompañamos al discípulo para que entienda el evangelio y responda conscientemente."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Explica qué tienen en común las respuestas al evangelio de Hechos 2 y Hechos 10."
    }
  ],
  "El cordero y la salida de Egipto": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "La Pascua permite comprender la diferencia entre ser librado de la muerte y dejar atrás la esclavitud. La sangre del cordero protegió a Israel ([[Éxodo 12:1-14|EXO|12|1|14]]), pero todavía quedaba el camino de salida de Egipto. Cristo es el Cordero que entrega Su vida para nuestra redención ([[1 Pedro 1:18-19|1PE|1|18|19]]).\n\nLa liberación no se origina en la capacidad del pueblo para rescatarse a sí mismo, sino en la iniciativa de Dios. El camino hacia el Mar Rojo ilustra la separación de la antigua esclavitud."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Enseñamos primero la obra del Salvador para que el bautismo se comprenda dentro del diseño completo de redención."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Relaciona la Pascua con la obra de Cristo y explica qué representa la salida de la esclavitud."
    }
  ],
  "El Bautismo Espiritual — La Sepultura y el Cruce del Mar Rojo": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "En el Antiguo Testamento, la salida de Israel de Egipto ilustra el proceso del nuevo nacimiento. La sangre del cordero en los dintel libró al pueblo de la muerte, pero la persecución del faraón y sus ejércitos continuó hasta que cruzaron el Mar Rojo ([[Éxodo 14:21-31|EXO|14|21|31]]). Al cerrarse las aguas, los enemigos de su vieja vida quedaron sepultados definitivamente.\n\nEl bautismo por inmersión (baptizo: sumergir por completo) no es un símbolo vástago o un mero ritual de membresía; es la ejecución de una realidad espiritual ([[Tito 3:5|TIT|3|5|5]]). En las aguas bautismales, el viejo hombre pecaminoso es sepultado con Cristo ([[Romanos 6:3-6|ROM|6|3|6]]) y las ataduras del pasado pierden legalidad espiritual sobre el creyente ([[1 Pedro 3:21|1PE|3|21|21]])."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Practicamos el bautismo por inmersión consciente, enseñando al discípulo que en el agua sepulta su pasado y emerge resucitado a una vida libre del dominio del pecado."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Si estás bautizado, proclama que tu viejo hombre fue destruido y que no tienes ninguna obligación legal con los hábitos o ataduras de tu pasado."
    }
  ],
  "Jesús, nuestro modelo": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Jesús no necesitaba arrepentirse de pecado, pero se bautizó para cumplir toda justicia ([[Mateo 3:13-17|MAT|3|13|17]]). El Hijo vive en obediencia al Padre ([[Juan 4:34|JHN|4|34|34]]) y el Espíritu Santo lo guía. Su modelo permite entender ([[Juan 5:19|JHN|5|19|19]]) que el nuevo nacimiento no se reduce a una ceremonia: abre una vida que se orienta hacia la voluntad de Dios.\n\nEl discípulo aprende a consultar al Espíritu Santo y a expresar el señorío de Cristo en las decisiones de su vida diaria."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Formamos discípulos que no intentan recuperar el gobierno autónomo de su vida después del bautismo."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Presenta una decisión concreta al Señor y examina cómo puedes actuar de acuerdo con Su voluntad."
    }
  ],
  "Arrepentimiento: cambiar de dirección": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "El arrepentimiento no es solamente sentir tristeza por lo que hicimos. Es un cambio de pensamiento y de dirección ([[Hechos 3:17-21|ACT|3|17|21]]). La vida que se gobernaba a sí misma se rinde al señorío de Cristo. La renovación de la mente continúa ([[Romanos 12:2|ROM|12|2|2]]) en el proceso de discipulado.\n\nReconocer nuestras faltas y volver a Dios no contradice la nueva identidad. La transformación se manifiesta en decisiones concretas."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Enseñamos a responder al evangelio de manera consciente y a renovar los patrones de pensamiento mediante la Palabra."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Identifica una forma de pensar que necesitas renovar y una acción concreta para comenzar."
    }
  ],
  "El Nombre de Jesucristo y la Autoridad Espiritual": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "En el libro de los Hechos, la iglesia primitiva ejecutó los bautismos invocando de manera consistente el Nombre de Jesucristo ([[Hechos 2:38|ACT|2|38|38]]; 8:16; 10:48; 19:5). Al examinar [[Mateo 28:19|MAT|28|19|19]] (“bautizándolos en el nombre del Padre, y del Hijo, y del Espíritu Santo”), la sintaxis revela la palabra \"nombre\" en singular, refiriéndose a una entidad legal y de autoridad compartida.\n\nJesús afirmó en Juan 17:11 que el Padre le había dado Su propio Nombre. No hay tres nombres divinos para salvación, sino un solo Nombre bajo el cielo dado a los hombres ([[Hechos 4:12|ACT|4|12|12]]): Jesucristo. Invocar el Nombre de Jesucristo ([[Colosenses 3:17|COL|3|17|17]]) en el bautismo y en la vida del discípulo activa la autoridad legal del Reino para romper cadenas, expulsar potestades y establecer la vida de Dios."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Enseñamos a realizar toda oración, ministración y ordenanza en la autoridad del Nombre de Jesucristo, donde reside la plenitud de la divinidad."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Estudia el pasaje de [[Filipenses 2:9-11|PHP|2|9|11]] y haz una oración declarando el Señorío absoluto del Nombre de Jesús sobre tu hogar y tu mente."
    }
  ],
  "Libertad y fruto del Espíritu": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Cristo vino para quitar el pecado ([[1 Juan 3:4-10|1JN|3|4|10]]) y romper su dominio. La vida del Espíritu permite entender la diferencia entre las obras de la carne y el fruto ([[Gálatas 5:19-23|GAL|5|19|23]]) que nace de la comunión con Dios. No se trata únicamente de producir una apariencia exterior de moralidad, sino de recibir y manifestar la vida de Cristo ([[Romanos 8:9-11|ROM|8|9|11]]).\n\nEl discípulo continúa creciendo, reconoce sus faltas y aprende a caminar en el Espíritu. El fruto no se obtiene intentando demostrar superioridad religiosa."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Acompañamos la formación del discípulo para que su nueva vida se exprese en amor, servicio y obediencia."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Elige un fruto del Espíritu y una forma práctica de cultivarlo esta semana."
    }
  ],
  "¿Un solo bautismo?": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Pablo anuncia un Señor, una fe y un bautismo ([[Efesios 4:1-6|EPH|4|1|6]]). En Hechos 19 ([[Hechos 19:1-5|ACT|19|1|5]]), unos discípulos habían recibido el bautismo de Juan y necesitaban comprender el mensaje acerca de Jesucristo. La enseñanza pone el énfasis en entender la realidad espiritual a la que responde el bautismo.\n\nLa unidad del cuerpo de Cristo y la comprensión del evangelio son más importantes que multiplicar ceremonias sin conocimiento de su significado."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Acompañamos una decisión informada de bautismo, con enseñanza y respeto a la libertad de cada persona."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Escribe las preguntas que conviene aclarar antes de tomar una decisión de bautismo."
    }
  ],
  "Discípulos que acompañan a otros": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Ananías recibió una responsabilidad concreta en la historia de Saulo ([[Hechos 9:10-19|ACT|9|10|19]]). Felipe acompañó al etíope ([[Hechos 8:36-38|ACT|8|36|38]]) en su comprensión del evangelio y su bautismo. La comisión de Jesús no termina en transmitir información: implica hacer discípulos ([[Mateo 28:18-20|MAT|28|18|20]]) y enseñarles a guardar lo que Él mandó.\n\nLa vida del que acompaña debe estar orientada por Cristo. La responsabilidad de enseñar y servir continúa después de la decisión inicial."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Formamos discípulos que pueden acompañar a otros con humildad, coherencia y responsabilidad."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Piensa en una forma de ayudar a alguien a comprender el evangelio respetando sus preguntas y decisiones."
    }
  ],
  "La Vida Sometida al Espíritu Santo — El Ejemplo de Jesús": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Jesús es la primicia y el modelo del nuevo hombre. A los 30 años, al bautizarse en el Jordán ([[Mateo 3:13-17|MAT|3|13|17]]), no regresó a su oficio terrenal en la carpintería; a partir de ese momento, Su vida fue guiada íntegramente por el Espíritu Santo ([[Mateo 4:1|MAT|4|1|1]]). Jesús declaró repetidamente en el Evangelio de Juan que Él no hacía Su propia voluntad, sino únicamente lo que veía hacer al Padre ([[Juan 5:19|JHN|5|19|19]]).\n\nEl error de muchos creyentes tras el bautismo es intentar retomar el control de sus vidas, aplicando su propia voluntad o \"su propio chip\" a la fe. Nacer del Espíritu implica que la voluntad propia es crucificada y la dirección cotidiana pasa a ser gobernada por la instrucción del Espíritu Santo."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Formamos discípulos que consultan al Espíritu Santo en sus decisiones diarias, entendiendo que el cristiano verdadero es aquel que es guiado por el Espíritu de Dios ([[Romanos 8:14|ROM|8|14|14]])."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Rinde un plan personal de esta semana al Señor. Pídele al Espíritu Santo que te muestre si debes modificar tus prioridades conforme a Su voluntad."
    }
  ],
  "De una relación distante a una familia": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "El propósito de Dios no consiste solamente en rescatar al ser humano de la condenación, sino en restaurar la comunión familiar. Después de Su resurrección, Jesús habla del Padre de los discípulos ([[Juan 20:11-18|JHN|20|11|18]]). El Espíritu de adopción ([[Romanos 8:15-17|ROM|8|15|17]]) permite comprender una identidad que se recibe en Cristo.\n\nLa orfandad espiritual ([[Juan 14:18|JHN|14|18|18]]) describe una forma de vivir desconectada de esa paternidad, intentando conseguir seguridad y aceptación por cuenta propia."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Enseñamos al discípulo a vivir desde la identidad de hijo, no desde la necesidad de ganar un lugar delante de Dios."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Explica cómo cambia tu manera de orar cuando comprendes la relación de hijo."
    }
  ],
  "El conflicto detrás de la desconfianza": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "La desconfianza en la bondad de Dios aparece en el diagnóstico de la caída. La tentación insinúa ([[Génesis 3:1-10|GEN|3|1|10]]) que el Creador está reteniendo algo bueno, y el ser humano comienza a buscar una vida independiente de Él. Después de la desobediencia aparecen el miedo y la vergüenza.\n\nEl conflicto espiritual ([[Apocalipsis 12:7-12|REV|12|7|12]]) se comprende dentro del propósito redentor: Dios manifiesta Su sabiduría ([[Efesios 3:10|EPH|3|10|10]]) por medio de la Iglesia. Los textos bíblicos ofrecen una base para comprender esta historia, aunque no describen todos los detalles de los acontecimientos anteriores a la creación."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Guiamos al discípulo a reconocer las decisiones que nacen de la desconfianza y a crecer en la seguridad del amor del Padre."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Identifica una decisión que nace del temor y reflexiona sobre cómo actuar desde la confianza."
    }
  ],
  "Los Dos Planos — Kairos vs. Cronos y el Diseño Eterno": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Para comprender el propósito humano es necesario diferenciar dos planos: el plano eterno (Kairos), donde Dios habita en un presente continuo, y el plano temporal (Cronos), marcado por el tiempo humano (pasado, presente y futuro). Dios no conoció al creyente cuando nació físicamente en la tierra; lo amó y lo escogió en Cristo antes de la fundación del mundo para ser adoptado como hijo en Su familia.\n\nEl plano temporal actúa como un escenario donde Dios exhibe Su multiforme sabiduría ante las potestades espirituales a través de la Iglesia ([[Efesios 3:10|EPH|3|10|10]]). La salvación no es una improvisación ([[2 Timoteo 1:9|2TI|1|9|9]]) ante el pecado, sino el despliegue del diseño eterno de la paternidad de Dios."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Enseñamos a sanar la identidad y la autoestima bíblica: el discípulo no es un accidente biológico ni el producto de las circunstancias de sus padres terrenales, sino alguien planeado eternamente por el Padre."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Declara en voz alta [[Efesios 1:4-5|EPH|1|4|5]]. Medita en la verdad de que fuiste amado y elegido por Dios antes de la creación del universo."
    }
  ],
  "Las Tres P de la Paternidad — Provisión, Protección y Propósito": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "La Paternidad de Dios en el plano eterno se expresa en tres dimensiones fundamentales: Provisión, Protección y Propósito ([[Mateo 6:25-33|MAT|6|25|33]]). En el diseño original, el hombre operaba bajo la cobertura del Padre: trabajaba por administración y no por ansiedad; disfrutaba de protección continua y caminaba en el propósito de gobernar la creación.\n\nTras la caída, la desconexión de la paternidad divina distorsionó estas tres áreas: el hombre comenzó a buscar la provisión con angustia ([[Lucas 12:22-32|LUK|12|22|32]]), a gestionar su propia protección mediante el temor y a perder la noción de su propósito eterno. La obra de Cristo restaura el acceso al Padre ([[Romanos 8:15|ROM|8|15|15]]), devolviendo al creyente la certeza de que su provisión y protección están garantizadas en la casa del Padre."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Reorientamos la oración: el discípulo no ora con desesperación por necesidades básicas, sino que busca primero el Reino de Dios, confiando en que el Padre conoce sus necesidades."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Evalúa tu oración diaria. ¿Dedicas tu tiempo a pedir por provisión con angustia o a colaborar con los intereses del Reino de tu Padre?"
    }
  ],
  "La restauración integral": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "La enseñanza distingue tres dimensiones de la restauración ([[1 Tesalonicenses 5:23-24|1TH|5|23|24]]): espíritu, alma y cuerpo. En el nuevo nacimiento se recibe vida espiritual; la redención del cuerpo se espera ([[Romanos 8:23|ROM|8|23|23]]) en la consumación, y el alma necesita un proceso ([[1 Pedro 1:9|1PE|1|9|9]]) de renovación de la mente, las emociones y la voluntad.\n\nRecibir una identidad nueva no significa que todos los hábitos del pasado desaparezcan de inmediato. El discipulado permite aprender a vivir de acuerdo con esa identidad."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Mantenemos el acompañamiento y la formación después del nuevo nacimiento, porque el alma necesita ser enseñada y restaurada."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Distingue la identidad espiritual recibida del aprendizaje progresivo de la mente y las emociones."
    }
  ],
  "Las Dos Plataformas — El Idioma del Miedo vs. el Amor del Padre": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Existen dos plataformas espirituales desde las cuales opera el ser humano: la Plataforma del Amor (Paternidad) y la Plataforma del Miedo (Orfandad). Tras el pecado edénico, la primera emoción manifestada por Adán fue el miedo y la vergüenza ([[Génesis 3:8-10|GEN|3|8|10]]), marcando el ingreso a la orfandad espiritual.\n\nEl idioma de la orfandad es el temor: miedo a la escasez, al rechazo, a la enfermedad, a la soledad y al futuro. Muchas personas realizan esfuerzos laborales, sociales o estéticos impulsadas por el miedo a la desprotección o al abandono. Sin embargo, el Espíritu de adopción ([[Romanos 8:15|ROM|8|15|15]]) expulsa el temor, permitiendo al creyente descansar en el amor perfecto del Padre."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Ayudamos a detectar los motivadores ocultos del corazón, guiando al creyente a desmantelar las decisiones impulsadas por el temor para actuar desde la seguridad de hijo."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Identifica tu mayor temor actual. Confiésalo delante del Padre y declara [[1 Juan 4:18|1JN|4|18|18]], permitiendo que Su amor perfecto eche fuera ese temor."
    }
  ],
  "El Entrenamiento del Alma y la Metáfora del Semáforo": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Al nacer de nuevo, el Espíritu del creyente es regenerado y se le promete un cuerpo glorificado futuro; sin embargo, el alma (mente, emociones y voluntad) ([[Salmos 23:3|PSA|23|3|3]]) debe ser entrenada y discipulada progresivamente. Un creyente puede ser legalmente hijo de Dios pero continuar reaccionando emocionalmente con patrones de orfandad.\n\nEsto se ilustra en la metáfora del niño adoptado que, teniendo la casa y la provisión de su nuevo padre, regresa a las calles a hacer malabares en un semáforo para conseguir comida por su cuenta. Aunque es hijo legítimo, su alma no ha aprendido a vivir como tal ([[Salmos 42:5|PSA|42|5|5]]). ([[Hebreos 13:17|HEB|13|17|17]]) El discipulado constante y la edificación mediante la Palabra son indispensables para reeducar las emociones y la mente del creyente ([[Mateo 26:38|MAT|26|38|38]])."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Mantenemos grupos de estudio, mentoría y rendición de cuentas porque entendemos que el alma del discípulo necesita ser restaurada y alineada a la realidad de la paternidad divina."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Reflexiona: ¿En qué área sigues haciendo \"malabares emocionales o religiosos\" para obtener validación, en lugar de descansar en lo que el Padre ya te otorgó?"
    }
  ],
  "Orar desde la confianza": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "La paternidad divina reordena la manera de orar. Cuando la provisión, la protección y el propósito ([[Mateo 6:25-34|MAT|6|25|34]]) se entienden dentro de la relación con el Padre, la oración no se reduce a buscar con angustia lo necesario para sobrevivir.\n\nJesús enseña a buscar primero el Reino de Dios ([[Lucas 12:29-32|LUK|12|29|32]]) y Su justicia. El Padre conoce nuestras necesidades; podemos presentárselas con confianza mientras aprendemos a participar de Sus intereses."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Reorientamos la oración hacia la relación con el Padre y el propósito del Reino, sin negar nuestras necesidades reales."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Escribe una oración que exprese confianza en el Padre y una decisión para colaborar con Su propósito."
    }
  ],
  "El Perdón que Desactiva la Trampa de la Ofensa": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "La ofensa es una trampa espiritual sutil diseñada para capturar el alma del discípulo. Cuando una persona retiene la ofensa o el rencor, permite que se instale una raíz de amargura ([[Efesios 4:31-32|EPH|4|31|32]]) que contamina la mente, afecta la salud emocional e interrumpe el flujo del propósito de Dios.\n\nEl perdón no es una emoción ni una justificación de la falta cometida por el ofensor; el perdón es una decisión legal de la voluntad para cancelar la deuda espiritual ([[Mateo 18:21-35|MAT|18|21|35]]). Al perdonar, el creyente no absuelve al culpable de su responsabilidad ante Dios, sino que desactiva el mecanismo de la trampa en su propio corazón, liberando su alma de la amargura y restaurando la paz ([[Colosenses 3:13|COL|3|13|13]])."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Enseñamos y practicamos la liberación de ofensas de forma inmediata, entendiendo que un discípulo atado al rencor queda paralizado en su crecimiento espiritual."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Haz una lista de las personas que te han ofendido o herido. Toma la decisión consciente de perdonarlas en el Nombre de Jesús y suelta la carga emocional."
    }
  ],
  "Vivir el propósito del Padre": [
    {
      "kind": "heading",
      "value": "Exposición Teológica y Exegética"
    },
    {
      "kind": "text",
      "value": "Cristo en nosotros ([[Gálatas 2:19-21|GAL|2|19|21]]) es la clave del diseño redentor. La cruz, el nuevo nacimiento y la paternidad divina forman parte de una misma enseñanza: el ser humano recibe una vida nueva y aprende a vivir desde la comunión con Dios.\n\nLa esperanza eterna da dirección a esta vida. ([[Romanos 8:14-17|ROM|8|14|17]]) Desde el Edén hasta el Árbol de la Vida ([[Apocalipsis 22:1-5|REV|22|1|5]]) en la nueva creación, el propósito de Dios se manifiesta en la restauración de la comunión familiar. La formación de discípulos expresa ese propósito en el presente."
    },
    {
      "kind": "heading",
      "value": "¿Por qué hacemos lo que hacemos en el discipulado?"
    },
    {
      "kind": "text",
      "value": "Formamos discípulos que comprendan el evangelio, vivan como hijos y puedan acompañar a otros en ese mismo recorrido."
    },
    {
      "kind": "heading",
      "value": "Desafío Discipular"
    },
    {
      "kind": "text",
      "value": "Resume los tres planes y define una práctica concreta para vivir lo aprendido."
    }
  ]
}
export function lessonToBlocks(lesson:TheologicalLesson,_planId:string):PlanContentBlock[]{return lessons[lesson.title]?.map(b=>({...b,value:linkAdditional(b.value)}))??[{kind:'heading',value:'Exposición Teológica y Exegética'},{kind:'text',value:lesson.exposition},{kind:'heading',value:'¿Por qué hacemos lo que hacemos en el discipulado?'},{kind:'text',value:lesson.discipleship},{kind:'heading',value:'Desafío Discipular'},{kind:'text',value:lesson.challenge}]}

function linkAdditional(value:string){return value.split(/(\[\[[^\]]+\]\])/g).map(part=>part.startsWith('[[')?part:part.replace(/\b(Juan 17:11|Hechos 8:16|Hechos 10:48|Hechos 19:5|1 Juan 4:18)\b/g,(label)=>{const refs:Record<string,string>={'Juan 17:11':'JHN|17|11|11','Hechos 8:16':'ACT|8|16|16','Hechos 10:48':'ACT|10|48|48','Hechos 19:5':'ACT|19|5|5','1 Juan 4:18':'1JN|4|18|18'};return '[['+label+'|'+refs[label]+']]'})).join('')}
export function episodeToBlocks(episode:MysteryEpisode):PlanContentBlock[]{return [...episode.sections.flatMap(s=>[...(s.figure===undefined?[]:[{kind:'image' as const,value:'vida-figure:'+s.figure}]),{kind:'heading' as const,value:s.heading},{kind:'text' as const,value:s.paragraphs.join('\n\n')}]),{kind:'heading',value:'¿Por qué hacemos lo que hacemos en el discipulado?'},{kind:'text',value:episode.discipleship},{kind:'heading',value:'Desafío Discipular'},{kind:'text',value:episode.challenge},{kind:'heading',value:'En la próxima lectura'},{kind:'text',value:episode.next}]}
export function firstEpisodePassage(episode:MysteryEpisode){return episode.sections.flatMap(s=>s.paragraphs.flatMap(mysteryTextParts)).find(p=>p.passage)?.passage}
