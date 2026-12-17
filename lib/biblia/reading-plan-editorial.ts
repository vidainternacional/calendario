// Presentation copy is used only for the original seed description. Editorial edits in the pastoral center always take precedence.
const featured=[
  {id:'vida-misterio-1',number:1},
  {id:'vida-misterio-2',number:2},
  {id:'vida-misterio-3',number:3}
] as const
export function featuredPlan(id:string){return featured.find(item=>item.id===id)}
export function featuredPlanRank(id:string){return featuredPlan(id)?.number??4}
const descriptions:Record<string,[string,string]>={
  "amor-biblico-6": [
    "Seis días para descubrir cómo la Biblia describe un amor paciente, verdadero, práctico y centrado en Jesús.",
    "¿Cómo se ve el amor cuando deja de ser solo un sentimiento? Durante seis días estudiarás el carácter del amor, el ejemplo de Jesús y la sinceridad que requiere amar a los demás, incluso cuando resulta difícil. Descubre maneras de expresar ese amor mediante tus decisiones, tu servicio y tu generosidad."
  ],
  "ansiedad-paz-7": [
    "Siete días para llevar tus preocupaciones a Dios, aprender a descansar y caminar con confianza.",
    "Cuando las preocupaciones ocupan tu mente, encontrar descanso puede parecer difícil. Este recorrido de siete días te invita a considerar las enseñanzas bíblicas sobre la confianza, la presencia de Dios y el cuidado de cada día. Aprenderás a reflexionar sobre tus temores, buscar refugio en la oración y cultivar esperanza sin negar las dificultades reales."
  ],
  "antiguo-testamento-12": [
    "Doce días para comprender las grandes historias, pactos, personajes y promesas que preparan el camino para el resto de la Biblia.",
    "Descubre el hilo que conecta las grandes historias del Antiguo Testamento. Desde la creación y la promesa a Abraham hasta la liberación de Israel, David, los profetas y el anuncio de un nuevo pacto, estas doce lecturas te ayudarán a ubicar personajes, acontecimientos y promesas dentro de la historia bíblica."
  ],
  "caminar-14": [
    "Lecturas progresivas sobre confianza, oración, fe y vida diaria.",
    "Durante catorce días, construye un hábito de lectura que conecte la fe con tu vida cotidiana. Comienza fortaleciendo tus raíces, aprende a esperar con confianza, orar y descansar, escuchar y poner en práctica la Palabra. El recorrido concluye con la vida en el Espíritu y una fe que se expresa en decisiones concretas."
  ],
  "esperanza-tristeza-7": [
    "Siete días para reconocer el dolor sin esconderlo y volver a encontrar consuelo, compañía y esperanza en Dios.",
    "Una guía de siete días para acercarte a Dios en tiempos de tristeza, sin esconder tus emociones. Estudiarás pasajes sobre el quebranto, la presencia de Dios en la adversidad, el llanto de Jesús y la esperanza en medio del dolor. Encuentra espacio para reflexionar, descansar y reconocer que no tienes que recorrer este camino en soledad."
  ],
  "espiritu-santo-7": [
    "Siete días para conocer su presencia, guía, poder y obra en la vida cotidiana del creyente.",
    "Conoce lo que las Escrituras enseñan sobre el Espíritu Santo y su obra en los creyentes. Durante siete días recorrerás la promesa del Consolador, su guía hacia la verdad, el poder para dar testimonio, la vida en comunidad y los dones para servir. Descubre cómo relacionar estas enseñanzas con tu vida cotidiana."
  ],
  "identidad-proposito-7": [
    "Siete días para recordar quién eres delante de Dios y cómo vivir con propósito sin depender de la comparación.",
    "¿De dónde viene tu identidad? Este recorrido de siete días explora la imagen de Dios, la adopción en Cristo, la libertad de la condenación y el lugar de cada creyente en la comunidad. Reflexiona sobre quién eres delante de Dios y cómo poner tus capacidades al servicio de otros, sin definir tu valor por la comparación."
  ],
  "jesus-7": [
    "Una semana para conocer su mensaje, gracia y llamado.",
    "Acércate a Jesús a través de siete lecturas centradas en su mensaje y su obra. Desde la Palabra que vino a nosotros y el nuevo nacimiento hasta la gracia, la confianza en el Padre y la invitación a permanecer en Cristo, descubrirás el significado de creer y seguirle en la vida diaria."
  ],
  "matrimonio-gracia-8": [
    "Ocho días para mirar el pacto, el conflicto, la separación y la gracia desde principios bíblicos con verdad y cuidado.",
    "Ocho lecturas para reflexionar sobre el matrimonio, el compromiso y la gracia en situaciones complejas. Estudia el sentido del pacto, el amor cotidiano, la fidelidad, las respuestas ante el conflicto y la búsqueda de paz con verdad. Un recorrido que invita a actuar con sabiduría y cuidado, sin confundir reconciliación con tolerar el daño."
  ],
  "oracion-cercania-5": [
    "Cinco días para hacer de la oración una conversación sincera, constante y centrada en la presencia de Dios.",
    "La oración puede convertirse en un espacio cotidiano de encuentro con Dios. En cinco días aprenderás a orar con sencillez, comenzar la jornada escuchando, acercarte al Padre en medio de las preocupaciones y reflexionar sobre pedir, buscar y permanecer en su presencia."
  ],
  "panorama-30": [
    "Un recorrido inicial desde la creación hasta la iglesia del primer siglo.",
    "Explora la historia bíblica como un recorrido conectado en treinta días. Desde la creación, la caída y las promesas de Dios hasta Israel, los profetas, la llegada de Jesús, su resurrección y la misión de los primeros discípulos. Comprende cómo los grandes acontecimientos se relacionan entre sí y cómo la esperanza de la nueva creación da sentido al conjunto."
  ],
  "perdon-reconciliacion-6": [
    "Seis días para comprender el perdón, trabajar el resentimiento y buscar relaciones más sanas con sabiduría.",
    "Perdonar no siempre es fácil, especialmente cuando una experiencia ha dejado heridas. En seis días descubrirás cómo las Escrituras presentan el perdón, la gracia del Padre y la respuesta al mal desde el bien. Reflexionarás sobre el resentimiento, el primer paso hacia la reconciliación y la restauración interior, distinguiendo el perdón de la obligación de restablecer una relación que no es segura."
  ]
}
export function planEditorialDescription(id:string,original:string){
  const copy=descriptions[id]
  return copy&&original.trim()===copy[0]?copy[1]:original
}
