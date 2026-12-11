import type { cargarPalabrasDelVersiculo } from '@/app/actions/biblia-palabras'
import { studyGlossScore,normalizeStudyTerm } from '@/lib/biblia/word-study-match'
export type WordStudyResult=Awaited<ReturnType<typeof cargarPalabrasDelVersiculo>>
type WordContext={reference:string;translation:string;text?:string;offset?:number}
type ReviewedLink={lexicalId:string;wordIndex:number;language?:WordStudyResult['editions'][number]['language'];context?:string;components?:Array<{index:number;lexicalId:string;form:string}>}
const reviewedRv1909:Record<string,ReviewedLink>={
  // RV1909, eBible, texto público; cotejo editorial de cada forma contra la ocurrencia en Neon.
  // No se copiaron etiquetas Strong de paquetes: varios tramos compuestos asignan otro lema.
  'exo 12:48:·:peregrinare':{lexicalId:'H1481A',wordIndex:2,context:"Aquí es vivir como forastero: el versículo habla de alguien que reside entre el pueblo y quiere celebrar la Pascua."},
  'exo 12:49:·:peregrinare':{lexicalId:'H1481A',wordIndex:6,context:"Describe al extranjero que vive entre el pueblo. La misma ley se aplica a él y al natural del país."},
  'lev 19:34:·:peregrinare':{lexicalId:'H1481A',wordIndex:6,context:"Se refiere al extranjero que vive entre ellos. El mandato dice que lo traten como a uno de su propio pueblo."},
  'ezr 1:4:·:peregrinare':{lexicalId:'H1481A',wordIndex:7,context:"Se refiere al lugar donde la persona vive como forastera y donde sus vecinos pueden ayudarla."},
  'ezk 47:23:·:peregrinare':{lexicalId:'H1481A',wordIndex:4,context:"Indica la tribu donde vive el extranjero. Allí, según el versículo, se le asigna su parte de la tierra."},
  'gen 6:1:·:hombres':{lexicalId:'H0120G',wordIndex:4,context:"Se refiere a la humanidad en conjunto: el versículo habla de su aumento en la tierra."},
  'gen 6:4:·:hombres':{lexicalId:'H0120G',wordIndex:15,context:"En «hijas de los hombres», designa a los seres humanos, no al nombre propio Adán."},
  'dan 2:5:·:rey':{lexicalId:'H4430',wordIndex:2,language:'aramaic',context:'Es el título de Nabucodonosor cuando responde a los caldeos.'},
  'dan 2:37:·:dios':{lexicalId:'H0426',wordIndex:6,language:'aramaic',context:'Daniel se refiere al Dios del cielo, a quien atribuye la autoridad que recibió el rey.'},
  'dan 2:37:·:reino':{lexicalId:'H4437',wordIndex:8,language:'aramaic',context:'Aquí describe el poder de gobernar que recibe el rey, no solamente un territorio.'},
  'exo 12:12:·:hombres':{lexicalId:'H0120G',wordIndex:11,context:"Aquí significa «personas»: el versículo contrapone a los seres humanos con los animales, no se refiere al nombre propio Adán."},
}
// Cada posición es un índice de palabra española (base cero), no un índice griego.
const reviewedOccurrences:Record<string,{text:string;links:Record<number,ReviewedLink>}>={
  // 1 Reyes 1: RV1909 cotejada con la forma y el morfema de TAHOT en el corpus aprobado.
  '1ki 1:1': {
    text: "como el rey david era viejo y entrado en días cubríanle de vestidos mas no se calentaba",
    links: {
      7: {"lexicalId":"H0935J","wordIndex":4,"language":"hebrew","components":[{"index":1,"lexicalId":"H0935J","form":"בָּ֖א"}],"context":"«Entrado en días» es una expresión para decir que David era de edad avanzada."},
    },
  },
  '1ki 1:13': {
    text: "ve y entra al rey david y dile rey señor mío no has tú jurado á tu sierva diciendo salomón tu hijo reinará después de mí y él se sentará en mi trono por qué pues reina adonía",
    links: {
      2: {"lexicalId":"H0935G","wordIndex":2,"language":"hebrew","components":[{"index":2,"lexicalId":"H0935G","form":"בֹ֣אִי"}],"context":"Es la orden de ir a la presencia del rey David."},
    },
  },
  '1ki 1:14': {
    text: "y estando tú aún hablando con el rey yo entraré tras ti y acabaré tus razones",
    links: {
      9: {"lexicalId":"H0935G","wordIndex":8,"language":"hebrew","components":[{"index":1,"lexicalId":"H0935G","form":"אָב֣וֹא"}],"context":"Natán dice que entrará después de Betsabé mientras ella esté hablando con el rey."},
    },
  },
  '1ki 1:15': {
    text: "entonces bath sheba entró al rey á la cámara y el rey era muy viejo y abisag sunamita servía al rey",
    links: {
      3: {"lexicalId":"H0935G","wordIndex":1,"language":"hebrew","components":[{"index":2,"lexicalId":"H0935G","form":"תָּבֹ֨א"}],"context":"El verbo describe la entrada de Betsabé en la cámara del rey."},
    },
  },
  '1ki 1:23': {
    text: "y dieron aviso al rey diciendo he aquí nathán profeta el cual como entró al rey postróse delante del rey inclinando su rostro á tierra",
    links: {
      13: {"lexicalId":"H0935G","wordIndex":7,"language":"hebrew","components":[{"index":2,"lexicalId":"H0935G","form":"יָּבֹא֙"}],"context":"El verbo describe cómo Natán se presenta ante el rey."},
    },
  },
  '1ki 1:28': {
    text: "entonces el rey david respondió y dijo llamadme á bath sheba y ella entró á la presencia del rey y púsose delante del rey",
    links: {
      13: {"lexicalId":"H0935G","wordIndex":9,"language":"hebrew","components":[{"index":2,"lexicalId":"H0935G","form":"תָּבֹא֙"}],"context":"El verbo indica que Betsabé acude cuando David pide que la llamen."},
    },
  },
  '1ki 1:32': {
    text: "y el rey david dijo llamadme á sadoc sacerdote y á nathán profeta y á benaía hijo de joiada y ellos entraron á la presencia del rey",
    links: {
      21: {"lexicalId":"H0935G","wordIndex":13,"language":"hebrew","components":[{"index":2,"lexicalId":"H0935G","form":"יָּבֹ֖אוּ"}],"context":"El plural se refiere a quienes acuden a la presencia del rey."},
    },
  },
  '1ki 1:42': {
    text: "estando aún él hablando he aquí jonathán hijo de abiathar sacerdote vino al cual dijo adonía entra porque tú eres hombre de esfuerzo y traerás buenas nuevas",
    links: {
      11: {"lexicalId":"H0935G","wordIndex":8,"language":"hebrew","components":[{"index":1,"lexicalId":"H0935G","form":"בָּ֑א"}],"context":"Esta forma narra la llegada de Jonatán. Más adelante en el versículo se repite el lema como mandato."},
      16: {"lexicalId":"H0935G","wordIndex":11,"language":"hebrew","components":[{"index":1,"lexicalId":"H0935G","form":"בֹּ֔א"}],"context":"Es el mandato con el que Adonías recibe a Jonatán."},
    },
  },
  'jhn 1:1':{
    text:'en el principio era el verbo y el verbo era con dios y el verbo era dios',
    links:{
      2:{lexicalId:'G0746',wordIndex:2,language:'greek',context:'Sitúa al Verbo en el principio, donde el versículo afirma que ya existía.'},
      5:{lexicalId:'G3056',wordIndex:5,language:'greek',context:'Es la primera mención del Verbo. Juan presenta su existencia en el principio.'},
      8:{lexicalId:'G3056',wordIndex:8,language:'greek',context:'La segunda mención del Verbo afirma que estaba con Dios.'},
      11:{lexicalId:'G2316A',wordIndex:12,language:'greek',context:'Es la primera mención de Dios, en la expresión «con Dios».'},
      14:{lexicalId:'G3056',wordIndex:17,language:'greek',context:'El cierre del versículo identifica al Verbo como el sujeto de «era Dios».'},
      16:{lexicalId:'G2316A',wordIndex:14,language:'greek',context:'Es la segunda mención de Dios, en lo que el versículo afirma del Verbo.'},
    },
  },
  // Índices de RV1909 contrastados con Neon. Base de alineación: Bible Aquifer / Clear Bible / Mission Mutual.
  // Datos de alineación bajo CC BY-SA 4.0: https://github.com/BibleAquifer/ReinaValera1909/releases/tag/v2026-09-18
  '1ch 29:19': {
    text: "asimismo da á mi hijo salomón corazón perfecto para que guarde tus mandamientos tus testimonios y tus estatutos y para que haga todas las cosas y te edifique la casa para la cual yo he hecho el apresto",
    links: {
      13: {"lexicalId": "H9021", "wordIndex": 8, "language": "hebrew", "components": [{"index": 2, "lexicalId": "H9021", "form": "ךָ"}], "context": "El sufijo ךָ indica posesión de segunda persona en el sustantivo al que se une."},
    },
  },
  '1co 2:6': {
    text: "empero hablamos sabiduría entre perfectos y sabiduría no de este siglo ni de los príncipes de este siglo que se deshacen",
    links: {
      3: {"lexicalId": "G1722", "wordIndex": 4, "language": "greek", "components": [{"index": 1, "lexicalId": "G1722", "form": "ἐν"}], "context": "ἐν introduce el grupo entre el cual se habla."},
      4: {"lexicalId": "G5046", "wordIndex": 6, "language": "greek", "components": [{"index": 1, "lexicalId": "G5046", "form": "τελείοις"}], "context": "τελείοις es el adjetivo plural de ese grupo. τοῖς lo sustantiva."},
    },
  },
  '1co 8:6': {
    text: "nosotros empero no tenemos más de un dios el padre del cual son todas las cosas y nosotros en él y un señor jesucristo por el cual son todas las cosas y nosotros por él",
    links: {
      21: {"lexicalId": "G1520", "wordIndex": 16, "language": "greek", "components": [{"index": 1, "lexicalId": "G1520", "form": "εἷς"}], "context": "εἷς expresa la unidad del Señor, en paralelo con «un Dios»."},
    },
  },
  '1co 9:25': {
    text: "y todo aquel que lucha de todo se abstiene y ellos á la verdad para recibir una corona corruptible mas nosotros incorruptible",
    links: {
      17: {"lexicalId": "G4735", "wordIndex": 12, "language": "greek", "components": [{"index": 1, "lexicalId": "G4735", "form": "στέφανον"}], "context": "στέφανον es la corona que recibe el vencedor. El indefinido se añade en español."},
    },
  },
  '1co 10:10': {
    text: "ni murmuréis como algunos de ellos murmuraron y perecieron por el destructor",
    links: {
      8: {"lexicalId": "G0622A", "wordIndex": 8, "language": "greek", "components": [{"index": 1, "lexicalId": "G0622A", "form": "ἀπώλοντο"}], "context": "ἀπώλοντο expresa el resultado de perecer, separado de la murmuración."},
    },
  },
  '1co 14:26': {
    text: "qué hay pues hermanos cuando os juntáis cada uno de vosotros tiene salmo tiene doctrina tiene lengua tiene revelación tiene interpretación hágase todo para edificación",
    links: {
      18: {"lexicalId": "G0602", "wordIndex": 12, "language": "greek", "components": [{"index": 1, "lexicalId": "G0602", "form": "ἀποκάλυψιν"}], "context": "ἀποκάλυψιν nombra la revelación entre las contribuciones de la reunión."},
    },
  },
  '1jn 2:27': {
    text: "pero la unción que vosotros habéis recibido de él mora en vosotros y no tenéis necesidad que ninguno os enseñe mas como la unción misma os enseña de todas cosas y es verdadera y no es mentira así como os ha enseñado perseveraréis en él",
    links: {
      42: {"lexicalId": "G3306", "wordIndex": 40, "language": "greek", "components": [{"index": 1, "lexicalId": "G3306", "form": "μένετε"}], "context": "μένετε expresa permanecer. La forma griega permite lectura indicativa o imperativa y carece de morfología futura."},
    },
  },
  '1jn 4:11': {
    text: "amados si dios así nos ha amado debemos también nosotros amarnos unos á otros",
    links: {
      7: {"lexicalId": "G3784", "wordIndex": 10, "language": "greek", "components": [{"index": 1, "lexicalId": "G3784", "form": "ὀφείλομεν"}], "context": "ὀφείλομεν expresa la obligación de amar, en primera persona plural."},
    },
  },
  '1pe 1:18': {
    text: "sabiendo que habéis sido rescatados de vuestra vana conversación la cual recibisteis de vuestros padres no con cosas corruptibles como oro ó plata",
    links: {
      8: {"lexicalId": "G0391", "wordIndex": 13, "language": "greek", "components": [{"index": 1, "lexicalId": "G0391", "form": "ἀναστροφῆς"}], "context": "ἀναστροφῆς significa manera de vivir. Aquí «conversación» tiene el sentido antiguo de conducta."},
    },
  },
  '1pe 3:2': {
    text: "considerando vuestra casta conversación que es en temor",
    links: {
      3: {"lexicalId": "G0391", "wordIndex": 6, "language": "greek", "components": [{"index": 1, "lexicalId": "G0391", "form": "ἀναστροφὴν"}], "context": "ἀναστροφήν alude a conducta observada, descrita como casta."},
    },
  },
  '2ch 34:24': {
    text: "he aquí yo traigo mal sobre este lugar y sobre los moradores de él todas las maldiciones que están escritas en el libro que leyeron delante del rey de judá",
    links: {
      14: {"lexicalId": "H3605", "wordIndex": 13, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H3605", "form": "כָּל"}], "context": "כָּל cuantifica las maldiciones. El femenino plural surge de la concordancia española."},
    },
  },
  '2sa 15:30': {
    text: "y david subió la cuesta de las olivas y subióla llorando llevando la cabeza cubierta y los pies descalzos también todo el pueblo que tenía consigo cubrió cada uno su cabeza y subieron llorando así como subían",
    links: {
      10: {"lexicalId": "H1058", "wordIndex": 6, "language": "hebrew", "components": [{"index": 2, "lexicalId": "H1058", "form": "בוֹכֶ֗ה"}], "context": "בוֹכֶה describe a David mientras subía, con valor simultáneo."},
    },
  },
  '2th 1:1': {
    text: "pablo y silvano y timoteo á la iglesia de los tesalonicenses que es en dios nuestro padre y en el señor jesucristo",
    links: {
      13: {"lexicalId": "G1722", "wordIndex": 9, "language": "greek", "components": [{"index": 1, "lexicalId": "G1722", "form": "ἐν"}], "context": "ἐν introduce la relación de la iglesia con Dios y el Señor."},
    },
  },
  '2th 1:9': {
    text: "los cuales serán castigados de eterna perdición por la presencia del señor y por la gloria de su potencia",
    links: {
      13: {"lexicalId": "G0575", "wordIndex": 11, "language": "greek", "components": [{"index": 1, "lexicalId": "G0575", "form": "ἀπὸ"}], "context": "ἀπό encabeza el complemento «por la presencia». El valor de separación o procedencia exige una nota propia."},
    },
  },
  '2th 2:2': {
    text: "que no os mováis fácilmente de vuestro sentimiento ni os conturbéis ni por espíritu ni por palabra ni por carta como nuestra como que el día del señor esté cerca",
    links: {
      18: {"lexicalId": "G1223", "wordIndex": 19, "language": "greek", "components": [{"index": 1, "lexicalId": "G1223", "form": "δι᾽"}], "context": "δι’ es διά ante vocal y expresa el medio «por palabra»."},
    },
  },
  '2ti 1:6': {
    text: "por lo cual te aconsejo que despiertes el don de dios que está en ti por la imposición de mis manos",
    links: {
      15: {"lexicalId": "G1223", "wordIndex": 15, "language": "greek", "components": [{"index": 1, "lexicalId": "G1223", "form": "διὰ"}], "context": "διά introduce el medio de la imposición de manos."},
    },
  },
  '2ti 4:11': {
    text: "lucas solo está conmigo toma á marcos y tráele contigo porque me es útil para el ministerio",
    links: {
      0: {"lexicalId": "G3065", "wordIndex": 1, "language": "greek", "components": [{"index": 1, "lexicalId": "G3065", "form": "Λουκᾶς"}], "context": "Λουκᾶς es la persona que permanece con el autor."},
    },
  },
  'act 7:32': {
    text: "yo soy el dios de tus padres el dios de abraham y el dios de isaac y el dios de jacob mas moisés temeroso no osaba mirar",
    links: {
      7: {"lexicalId": "G3588A", "wordIndex": 7, "language": "greek", "components": [{"index": 1, "lexicalId": "G3588A", "form": "ὁ"}], "context": "ὁ es el artículo de «el Dios de Abraham» en esta posición, entre artículos repetidos."},
    },
  },
  'act 13:13': {
    text: "y partidos de papho pablo y sus compañeros arribaron á perge de pamphylia entonces juan apartándose de ellos se volvió á jerusalem",
    links: {
      14: {"lexicalId": "G2491", "wordIndex": 14, "language": "greek", "components": [{"index": 1, "lexicalId": "G2491", "form": "Ἰωάννης"}], "context": "Ἰωάννης es el nombre del sujeto que se aparta."},
    },
  },
  'act 14:17': {
    text: "si bien no se dejó á sí mismo sin testimonio haciendo bien dándonos lluvias del cielo y tiempos fructíferos hinchiendo de mantenimiento y de alegría nuestros corazones",
    links: {
      24: {"lexicalId": "G2167", "wordIndex": 17, "language": "greek", "components": [{"index": 1, "lexicalId": "G2167", "form": "εὐφροσύνης"}], "context": "εὐφροσύνης nombra la alegría con la que se colman los corazones. El genitivo se vierte con «de»."},
    },
  },
  'act 14:25': {
    text: "y habiendo predicado la palabra en perge descendieron á atalia",
    links: {
      6: {"lexicalId": "G4011", "wordIndex": 4, "language": "greek", "components": [{"index": 1, "lexicalId": "G4011", "form": "Πέργῃ"}], "context": "Πέργῃ es el topónimo en dativo dentro de la expresión locativa."},
    },
  },
  'act 19:8': {
    text: "y entrando él dentro de la sinagoga hablaba libremente por espacio de tres meses disputando y persuadiendo del reino de dios",
    links: {
      14: {"lexicalId": "G1256", "wordIndex": 10, "language": "greek", "components": [{"index": 1, "lexicalId": "G1256", "form": "διαλεγόμενος"}], "context": "διαλεγόμενος expresa razonar o dialogar en la sinagoga, con valor simultáneo."},
    },
  },
  'act 20:4': {
    text: "y le acompañaron hasta asia sopater bereense y los tesalonicenses aristarco y segundo y gayo de derbe y timoteo y de asia tychîco y trófimo",
    links: {
      14: {"lexicalId": "G1050", "wordIndex": 13, "language": "greek", "components": [{"index": 1, "lexicalId": "G1050", "form": "Γάϊος"}], "context": "Γάϊος corresponde al nombre Gayo, identificado como procedente de Derbe."},
    },
  },
  'act 20:6': {
    text: "y nosotros pasados los días de los panes sin levadura navegamos de filipos y vinimos á ellos á troas en cinco días donde estuvimos siete días",
    links: {
      17: {"lexicalId": "G1519", "wordIndex": 15, "language": "greek", "components": [{"index": 1, "lexicalId": "G1519", "form": "εἰς"}], "context": "εἰς introduce Troas como destino. El otro «á» de la frase introduce a las personas."},
    },
  },
  'col 3:5': {
    text: "amortiguad pues vuestros miembros que están sobre la tierra fornicación inmundicia molicie mala concupiscencia y avaricia que es idolatría",
    links: {
      16: {"lexicalId": "G3748", "wordIndex": 17, "language": "greek", "components": [{"index": 1, "lexicalId": "G3748", "form": "ἥτις"}], "context": "ἥτις es el relativo que retoma la avaricia para identificarla como idolatría."},
    },
  },
  'ecc 10:3': {
    text: "y aun mientras va el necio por el camino fáltale su cordura y dice á todos que es necio",
    links: {
      10: {"lexicalId": "H9023", "wordIndex": 5, "language": "hebrew", "components": [{"index": 2, "lexicalId": "H9023", "form": "וֹ"}], "context": "El sufijo posesivo וֹ marca que la cordura es la del necio."},
    },
  },
  'eph 6:8': {
    text: "sabiendo que el bien que cada uno hiciere esto recibirá del señor sea siervo ó sea libre",
    links: {
      8: {"lexicalId": "G3778", "wordIndex": 8, "language": "greek", "components": [{"index": 1, "lexicalId": "G3778", "form": "τοῦτο"}], "context": "τοῦτο identifica aquello que cada cual recibirá según el bien que haga."},
    },
  },
  'est 8:8': {
    text: "escribid pues vosotros á los judíos como bien os pareciere en el nombre del rey y selladlo con el anillo del rey porque la escritura que se escribe en nombre del rey y se sella con el anillo del rey no es para revocarla",
    links: {
      17: {"lexicalId": "H9003", "wordIndex": 10, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9003", "form": "בְּ"}], "context": "El prefijo בְּ expresa el instrumento con que se sella la carta."},
    },
  },
  'exo 2:15': {
    text: "y oyendo faraón este negocio procuró matar á moisés mas moisés huyó de delante de faraón y habitó en la tierra de madián y sentóse junto á un pozo",
    links: {
      9: {"lexicalId": "H9001", "wordIndex": 10, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9001", "form": "וַ"}], "context": "La conjunción וַ enlaza la decisión de Faraón y la huida. En español toma valor adversativo por el contexto."},
    },
  },
  'ezk 6:3': {
    text: "y dirás montes de israel oid palabra del señor jehová así ha dicho el señor jehová á los montes y á los collados á los arroyos y á los valles he aquí que yo yo haré venir sobre vosotros cuchillo y destruiré vuestros altos",
    links: {
      22: {"lexicalId": "H1389I", "wordIndex": 13, "language": "hebrew", "components": [{"index": 3, "lexicalId": "H1389I", "form": "גְּבָע֜וֹת"}], "context": "גבעות es el sustantivo plural de colinas, diferenciado de los montes."},
      25: {"lexicalId": "H0650", "wordIndex": 14, "language": "hebrew", "components": [{"index": 2, "lexicalId": "H0650", "form": "אֲפִיקִ֣ים"}], "context": "אפיקים identifica los cauces, uno de los cuatro accidentes del pasaje."},
    },
  },
  'ezr 7:21': {
    text: "y por mí el rey artajerjes es dado mandamiento á todos los tesoreros que están al otro lado del río que todo lo que os demandare esdras sacerdote escriba de la ley del dios del cielo concédasele luego",
    links: {
      37: {"lexicalId": "H0629", "wordIndex": 23, "language": "aramaic", "components": [{"index": 1, "lexicalId": "H0629", "form": "אָסְפַּ֖רְנָא"}], "context": "אָסְפַּרְנָא es un adverbio arameo de diligencia. «Luego» tiene aquí el sentido de prontitud."},
    },
  },
  'heb 6:7': {
    text: "porque la tierra que embebe el agua que muchas veces vino sobre ella y produce hierba provechosa á aquellos de los cuales es labrada recibe bendición de dios",
    links: {
      24: {"lexicalId": "G3335", "wordIndex": 20, "language": "greek", "components": [{"index": 1, "lexicalId": "G3335", "form": "μεταλαμβάνει"}], "context": "μεταλαμβάνει expresa participar de o recibir la bendición."},
    },
  },
  'heb 10:28': {
    text: "el que menospreciare la ley de moisés por el testimonio de dos ó de tres testigos muere sin ninguna misericordia",
    links: {
      16: {"lexicalId": "G0599", "wordIndex": 12, "language": "greek", "components": [{"index": 1, "lexicalId": "G0599", "form": "ἀποθνῄσκει·"}], "context": "ἀποθνῄσκει expresa la muerte como consecuencia de infringir la ley."},
    },
  },
  'isa 46:11': {
    text: "que llamo desde el oriente al ave y de tierra lejana al varón de mi consejo yo hablé y lo haré venir helo pensado y también lo haré",
    links: {
      23: {"lexicalId": "H3335I", "wordIndex": 12, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H3335I", "form": "יָצַ֖רְתִּי"}], "context": "יָצַרְתִּי es formar o idear. En este contexto se refiere al plan que se ejecutará."},
    },
  },
  'isa 51:16': {
    text: "y en tu boca he puesto mis palabras y con la sombra de mi mano te cubrí para que plantase los cielos y fundase la tierra y que dijese á sión pueblo mío eres tú",
    links: {
      31: {"lexicalId": "H5971A", "wordIndex": 13, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H5971A", "form": "עַמִּ"}], "context": "עַם es pueblo. El sufijo de la forma hablada aporta el posesivo «mío»."},
    },
  },
  'isa 60:7': {
    text: "todo el ganado de cedar será juntado para ti carneros de nebayoth te serán servidos serán ofrecidos con agrado sobre mi altar y glorificaré la casa de mi gloria",
    links: {
      11: {"lexicalId": "H5032", "wordIndex": 7, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H5032", "form": "נְבָי֖וֹת"}], "context": "נְבָיוֹת corresponde al nombre Nebayoth, mencionado en relación con sus carneros."},
    },
  },
  'jdg 4:15': {
    text: "y jehová desbarató á sísara y á todos sus carros y á todo su ejército á filo de espada delante de barac y sísara descendió del carro y huyó á pie",
    links: {
      15: {"lexicalId": "H9005", "wordIndex": 11, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9005", "form": "לְ"}], "context": "לְ introduce el medio en la expresión «á filo de espada»."},
    },
  },
  'jer 7:6': {
    text: "ni oprimiereis al peregrino al huérfano y á la viuda ni en este lugar derramareis la sangre inocente ni anduviereis en pos de dioses ajenos para mal vuestro",
    links: {
      10: {"lexicalId": "H0408", "wordIndex": 8, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H0408", "form": "אַֽל"}], "context": "אַל niega la acción siguiente y se traduce con «ni» en la enumeración de prohibiciones."},
    },
  },
  'jhn 4:3': {
    text: "dejó á judea y fuése otra vez á galilea",
    links: {
      2: {"lexicalId": "G2449", "wordIndex": 3, "language": "greek", "components": [{"index": 1, "lexicalId": "G2449", "form": "Ἰουδαίαν"}], "context": "Ἰουδαίαν es Judea. El artículo griego no se reproduce delante del topónimo español."},
    },
  },
  'jhn 6:69': {
    text: "y nosotros creemos y conocemos que tú eres el cristo el hijo de dios viviente",
    links: {
      2: {"lexicalId": "G4100A", "wordIndex": 3, "language": "greek", "components": [{"index": 1, "lexicalId": "G4100A", "form": "πεπιστεύκαμεν"}], "context": "πεπιστεύκαμεν es perfecto de creer. La traducción presente destaca la convicción resultante."},
    },
  },
  'jhn 11:49': {
    text: "y caifás uno de ellos sumo pontífice de aquel año les dijo vosotros no sabéis nada",
    links: {
      1: {"lexicalId": "G2533", "wordIndex": 6, "language": "greek", "components": [{"index": 1, "lexicalId": "G2533", "form": "Καϊάφας"}], "context": "Καϊάφας es el nombre del sumo sacerdote mencionado como hablante."},
    },
  },
  'jhn 14:26': {
    text: "mas el consolador el espíritu santo al cual el padre enviará en mi nombre él os enseñará todas las cosas y os recordará todas las cosas que os he dicho",
    links: {
      8: {"lexicalId": "G3588A", "wordIndex": 10, "language": "greek", "components": [{"index": 1, "lexicalId": "G3588A", "form": "ὁ"}], "context": "ὁ determina «Padre» en esta posición. Los otros artículos del versículo tienen referentes distintos."},
    },
  },
  'jhn 16:14': {
    text: "el me glorificará porque tomará de lo mío y os lo hará saber",
    links: {
      4: {"lexicalId": "G2983", "wordIndex": 8, "language": "greek", "components": [{"index": 1, "lexicalId": "G2983", "form": "λήμψεται"}], "context": "λήμψεται expresa lo que tomará o recibirá de lo propio del hablante."},
    },
  },
  'job 36:10': {
    text: "despierta además el oído de ellos para la corrección y díceles que se conviertan de la iniquidad",
    links: {
      11: {"lexicalId": "H3588A", "wordIndex": 5, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H3588A", "form": "כִּֽי"}], "context": "כִּי introduce el contenido de la exhortación a apartarse del mal."},
    },
  },
  'jol 2:1': {
    text: "tocad trompeta en sión y pregonad en mi santo monte tiemblen todos los moradores de la tierra porque viene el día de jehová porque está cercano",
    links: {
      7: {"lexicalId": "H9020", "wordIndex": 6, "language": "hebrew", "components": [{"index": 2, "lexicalId": "H9020", "form": "י"}], "context": "El sufijo י marca primera persona posesiva en «mi santo monte»."},
    },
  },
  'neh 2:8': {
    text: "y carta para asaph guarda del bosque del rey á fin que me dé madera para enmaderar los portales del palacio de la casa y para el muro de la ciudad y la casa donde entraré y otorgómelo el rey según la benéfica mano de jehová sobre mí",
    links: {
      38: {"lexicalId": "H9009", "wordIndex": 26, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9009", "form": "הַ"}], "context": "El prefijo הַ determina al rey en «el rey» en esa posición."},
    },
  },
  'neh 5:7': {
    text: "meditélo entonces para conmigo y reprendí á los principales y á los magistrados y díjeles tomáis cada uno usura de vuestros hermanos y convoqué contra ellos una grande junta",
    links: {
      1: {"lexicalId": "H9001", "wordIndex": 1, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9001", "form": "וַ"}], "context": "וַ enlaza la reflexión y las acciones posteriores. «Entonces» expresa sucesión narrativa."},
    },
  },
  'php 3:5': {
    text: "circuncidado al octavo día del linaje de israel de la tribu de benjamín hebreo de hebreos cuanto á la ley fariseo",
    links: {
      13: {"lexicalId": "G1445", "wordIndex": 8, "language": "greek", "components": [{"index": 1, "lexicalId": "G1445", "form": "Ἑβραῖος"}], "context": "Ἑβραῖος identifica al hablante en la expresión «Hebreo de Hebreos»."},
    },
  },
  'psa 10:14': {
    text: "tú lo tienes visto porque tú miras el trabajo y la vejación para vengarle por tu mano á ti se acoge el pobre tú eres el amparo del huérfano",
    links: {
      14: {"lexicalId": "H9003", "wordIndex": 8, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9003", "form": "בְּ"}], "context": "בְּ introduce la mano en la expresión instrumental."},
    },
  },
  'psa 17:11': {
    text: "nuestros pasos nos han cercado ahora puestos tienen sus ojos para echarnos por tierra",
    links: {
      12: {"lexicalId": "H9003", "wordIndex": 7, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9003", "form": "בָּ"}], "context": "El prefijo בְּ introduce «tierra» dentro de la expresión locativa."},
    },
  },
  'psa 22:1': {
    text: "al músico principal sobre ajeleth sahar salmo de david dios mío dios mío por qué me has dejado por qué estás lejos de mi salud y de las palabras de mi clamor",
    links: {
      11: {"lexicalId": "H0410G", "wordIndex": 2, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H0410G", "form": "אֵ֭לִ"}], "context": "אֵל significa Dios y el sufijo indica «mío». La primera aparición corresponde a DIOS en esta posición, tras el encabezado que RV1909 reúne con el versículo."},
    },
  },
  'psa 41:6': {
    text: "y si venía á verme hablaba mentira su corazón se amontonaba iniquidad y salido fuera hablábala",
    links: {
      13: {"lexicalId": "H3318G", "wordIndex": 10, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H3318G", "form": "יֵצֵ֖א"}], "context": "יֵצֵא expresa salir. «Salido» aparece dentro de la construcción temporal en español."},
    },
  },
  'psa 83:7': {
    text: "gebal y ammón y amalec los filisteos con los habitadores de tiro",
    links: {
      2: {"lexicalId": "H5983", "wordIndex": 2, "language": "hebrew", "components": [{"index": 2, "lexicalId": "H5983", "form": "עַמּוֹן"}], "context": "עַמּוֹן es el nombre Ammón en la enumeración de pueblos."},
    },
  },
  'psa 89:41': {
    text: "menoscabáronle todos los que pasaron por el camino es oprobio á sus vecinos",
    links: {
      0: {"lexicalId": "H8155", "wordIndex": 1, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H8155", "form": "שַׁ֭סֻּ"}, {"index": 2, "lexicalId": "H9033", "form": "הוּ"}], "context": "שַׁסּוּ expresa despojar. «Le» recoge el pronombre del tramo."},
    },
  },
  'psa 107:2': {
    text: "díganlo los redimidos de jehová los que ha redimido del poder del enemigo",
    links: {
      6: {"lexicalId": "H0834A", "wordIndex": 4, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H0834A", "form": "אֲשֶׁ֥ר"}], "context": "אֲשֶׁר introduce la relativa sobre aquellos que fueron redimidos."},
    },
  },
  'psa 119:65': {
    text: "teth bien has hecho con tu siervo oh jehová conforme á tu palabra",
    links: {
      6: {"lexicalId": "H5650", "wordIndex": 4, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H5650", "form": "עַבְדְּ"}], "context": "עַבְדְּ expresa «siervo» y la forma completa lleva el posesivo «tu»."},
    },
  },
  'psa 119:145': {
    text: "coph clamé con todo mi corazón respóndeme jehová y guardaré tus estatutos",
    links: {
      7: {"lexicalId": "H3068G", "wordIndex": 5, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H3068G", "form": "יְהוָ֗ה"}], "context": "יְהוָה es el nombre invocado por quien pide respuesta."},
    },
  },
  'psa 125:1': {
    text: "cántico gradual los que confían en jehová son como el monte de sión que no deslizará estará para siempre",
    links: {
      4: {"lexicalId": "H0982", "wordIndex": 1, "language": "hebrew", "components": [{"index": 2, "lexicalId": "H0982", "form": "בֹּטְחִ֥ים"}], "context": "בֹּטְחִים es el participio plural de confiar, aplicado al grupo comparado con Sión."},
    },
  },
  'psa 144:1': {
    text: "salmo de david bendito sea jehová mi roca que enseña mis manos á la batalla y mis dedos á la guerra",
    links: {
      12: {"lexicalId": "H9005", "wordIndex": 6, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9005", "form": "לַ"}], "context": "לַ combina la preposición y el artículo en la expresión «á la batalla»."},
    },
  },
  'psa 148:6': {
    text: "y las hizo ser para siempre por los siglos púsoles ley que no será quebrantada",
    links: {
      10: {"lexicalId": "H2706G", "wordIndex": 4, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H2706G", "form": "חָק"}], "context": "חָק expresa un decreto o disposición que el texto describe como permanente."},
    },
  },
  'rom 1:20': {
    text: "porque las cosas invisibles de él su eterna potencia y divinidad se echan de ver desde la creación del mundo siendo entendidas por las cosas que son hechas de modo que son inexcusables",
    links: {
      1: {"lexicalId": "G3588A", "wordIndex": 1, "language": "greek", "components": [{"index": 1, "lexicalId": "G3588A", "form": "τὰ"}], "context": "τὰ es el artículo que sustantiva «invisibles» y se expande como «las cosas invisibles»."},
    },
  },
  'rom 3:7': {
    text: "empero si la verdad de dios por mi mentira creció á gloria suya por qué aun así yo soy juzgado como pecador",
    links: {
      7: {"lexicalId": "G1473A", "wordIndex": 9, "language": "greek", "components": [{"index": 1, "lexicalId": "G1473A", "form": "ἐμῷ"}], "context": "ἐμῷ es el posesivo de primera persona que determina «mentira»."},
    },
  },
  'sng 4:1': {
    text: "he aquí que tú eres hermosa amiga mía he aquí que tú eres hermosa tus ojos entre tus guedejas como de paloma tus cabellos como manada de cabras que se muestran desde el monte de galaad",
    links: {
      24: {"lexicalId": "H9004", "wordIndex": 11, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9004", "form": "כְּ"}], "context": "כְּ expresa semejanza en la imagen de los cabellos y el rebaño de cabras."},
    },
  },
  'zec 8:19': {
    text: "así ha dicho jehová de los ejércitos el ayuno del cuarto mes y el ayuno del quinto y el ayuno del séptimo y el ayuno del décimo se tornarán á la casa de judá en gozo y alegría y en festivas solemnidades amad pues verdad y paz",
    links: {
      21: {"lexicalId": "H7637", "wordIndex": 10, "language": "hebrew", "components": [{"index": 2, "lexicalId": "H7637", "form": "שְּׁבִיעִ֜י"}], "context": "שביעי es el ordinal del séptimo mes, entre el quinto y el décimo."},
    },
  },
  'zec 14:10': {
    text: "y toda la tierra se tornará como llanura desde gabaa hasta rimmón al mediodía de jerusalem y ésta será enaltecida y habitarse ha en su lugar desde la puerta de benjamín hasta el lugar de la puerta primera hasta la puerta de los rincones y desde la torre de hananeel hasta los lagares del rey",
    links: {
      44: {"lexicalId": "H9002", "wordIndex": 21, "language": "hebrew", "components": [{"index": 1, "lexicalId": "H9002", "form": "וּ"}], "context": "וּ enlaza las ubicaciones sucesivas al describir los límites de Jerusalén."},
    },
  },
}
const reviewedBooks:Record<string,string>={'1 reyes':'1ki','primera de reyes':'1ki',gen:'gen',genesis:'gen',exo:'exo',exodo:'exo',lev:'lev',levitico:'lev',ezr:'ezr',esdras:'ezr',ezk:'ezk',ezequiel:'ezk',dan:'dan',daniel:'dan',jhn:'jhn',juan:'jhn'}
function reviewedLink(term:string,context?:WordContext){
  if(context?.translation!=='spa_r09')return undefined
  const reference=/^(.+?)\s+(\d+):(\d+)$/.exec(normalizeStudyTerm(context.reference))
  if(!reference)return undefined
  const book=reviewedBooks[reference[1]]??reference[1]
  if(!book||!context.text)return undefined
  const key=`${book} ${reference[2]}:${reference[3]}`
  const normalizedTerm=term.toLocaleLowerCase('es').normalize('NFC')
  const positioned=reviewedOccurrences[key]
  if(positioned){
    // Tokenizar antes de normalizar conserva los offsets del texto que se tocó.
    const tokens=[...context.text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)]
    const words=tokens.map(token=>token[0].toLocaleLowerCase('es').normalize('NFC'))
    if(words.join(' ')!==positioned.text)return undefined
    const index=tokens.findIndex(token=>token.index===context.offset)
    return words[index]===normalizedTerm?positioned.links[index]:undefined
  }
  const link=reviewedRv1909[`${key}:·:${normalizedTerm}`]
  if(!link)return undefined
  const words=context.text.toLocaleLowerCase('es').normalize('NFC').match(/\p{L}[\p{L}\p{M}]*/gu)??[]
  return words.filter(word=>word===normalizedTerm).length===1?link:undefined
}
function originalFormKey(value:string){
  return value.normalize('NFC').toLowerCase().replace(/[\u0591-\u05af]|[^\p{L}\p{M}]/gu,'')
}

// NTV, NVI, NBLA y LBLA expresan «estar delante del rey» con «atienda».
// El complemento distingue este sentido de «prestar atención» en otros pasajes.
const carePhrases = ['que lo atienda y lo cuide', 'que atienda a nuestro señor el rey', 'que atienda al rey y sea quien lo cuide']
const careHebrew = [
  {index:9, id:'H5975G', form:'עָֽמְדָה֙'},
  {index:10, id:'H6440G', form:'פְנֵ֣י'},
  {index:11, id:'H4428G', form:'מֶּ֔לֶךְ'},
]

function careContext(result:WordStudyResult,term:string,context?:WordContext){
  if(!context?.text||context.offset===undefined||normalizeStudyTerm(term)!=='atienda'||
    !/^(?:1ki|1 reyes|primera de reyes)\s+1:2$/.test(normalizeStudyTerm(context.reference)))return undefined
  const tokens=[...context.text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)]
  const touched=tokens.findIndex(token=>token.index===context.offset)
  const matchesPhrase=carePhrases.some(phrase=>{
    const words=phrase.split(' '),start=touched-words.indexOf('atienda')
    return start>=0&&words.every((word,index)=>tokens[start+index]?.[0].toLocaleLowerCase('es').normalize('NFC')===word)
  })
  if(!matchesPhrase)return undefined
  for(const edition of result.editions){
    if(edition.language!=='hebrew')continue
    const words=careHebrew.map(({index,id,form})=>edition.words.find(word=>word.displayWordIndex===index&&
      word.morphemes.some(part=>part.lexicalId===id&&originalFormKey(part.surfaceForm)===originalFormKey(form))))
    if(words.every(word=>word!==undefined))return {words,gloss:'Estar al servicio del rey',note:'Los consejeros buscan a alguien que esté junto al rey para atenderlo. En hebreo la expresión dice literalmente «estar delante del rey».'}
  }
}

export function studyCandidates(result:WordStudyResult|null,term:string,context?:WordContext){
  if(!result||result.status!=='ready')return []
  const reviewed=reviewedLink(term,context)
  const phrase=careContext(result,term,context)
  const original=normalizeStudyTerm(term)
  const semitic=result.editions.some(edition=>edition.language==='hebrew'||edition.language==='aramaic')
  const candidates=result.editions.flatMap((edition,editionIndex)=>semitic&&edition.language==='greek'?[]:edition.words.map(word=>({edition,word,id:`${editionIndex}:${word.displayWordIndex}`}))).map(item=>{
    const matchesComponent=(part:typeof item.word.morphemes[number], component:NonNullable<ReviewedLink['components']>[number])=>
      part.morphemeIndex===component.index&&part.lexicalId===component.lexicalId&&originalFormKey(part.surfaceForm)===originalFormKey(component.form)
    const isReviewed=Boolean(reviewed&&item.edition.language===(reviewed.language??'hebrew')&&item.word.displayWordIndex===reviewed.wordIndex&&
      (reviewed.components
        ? reviewed.components.every(component=>item.word.morphemes.some(part=>matchesComponent(part,component)))
        : item.word.morphemes.some(part=>part.lexicalId===reviewed.lexicalId)))
    const singleComponent=reviewed?.components?.length===1?reviewed.components[0]:undefined
    const reviewedFocus=isReviewed&&singleComponent&&item.word.morphemes.length>1
      ? item.word.morphemes.find(part=>matchesComponent(part,singleComponent))
      : undefined
    const contextual=phrase?.words[0]===item.word?phrase:undefined
    const partScores=item.word.morphemes.map(part=>({part,score:studyGlossScore(term,[part.glossEs,...(part.alternativeGlossesEs??[]),...(part.meaningsEs??[])])}))
    const topPartScore=Math.max(0,...partScores.map(({score})=>score))
    const bestParts=partScores.filter(({score})=>score>0&&score===topPartScore)
    const affix=bestParts.length===1&&bestParts[0].part.tokenKind!=='word'?bestParts[0].part:undefined
    const focus=reviewedFocus??(contextual?item.word.morphemes.find(part=>part.lexicalId===careHebrew[0].id):isReviewed?undefined:affix)
    const primary=studyGlossScore(term,[item.word.glossEs,...item.word.morphemes.map(part=>part.glossEs)])
    const alternatives=studyGlossScore(term,item.word.morphemes.flatMap(part=>[...(part.alternativeGlossesEs??[]),...(part.meaningsEs??[]),...(part.studySensesEs??[])]))
    const isOriginalForm=/[\p{Script=Hebrew}\p{Script=Greek}]/u.test(original)
      && [item.word.surfaceForm,...item.word.morphemes.map(part=>part.lemma)].some(value=>value&&normalizeStudyTerm(value)===original)
    return {...item,focus,contextual,reviewed:isReviewed,isOriginalForm,contextNote:isReviewed?reviewed?.context:contextual?.note,score:isReviewed?10000:contextual?1000:original?(isOriginalForm?100:0)+primary*10+alternatives:0}
  }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score)
  if(candidates[0]?.reviewed)return candidates.filter(item=>item.reviewed)
  if(candidates[0]?.contextual)return candidates.filter(item=>item.contextual)
  const seen=new Set<string>()
  return candidates.filter(item=>{const key=!item.focus&&item.word.morphemes.filter(part=>part.tokenKind==='word').map(part=>part.lexicalId).join('|')||item.id;if(seen.has(key))return false;seen.add(key);return true})
}
