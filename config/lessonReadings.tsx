import React, { type ReactNode } from "react";

// Lecturas de Formación IPC. NBLA, Copyright © 2005 por The Lockman Foundation.
// Usadas con permiso. https://www.NuevaBiblia.com/ · Edición SWORD NBLA 1.0 de CrossWire.
// Cada objeto agrupa un párrafo; las claves conservan la numeración bíblica original.
export const lessonReadings: Record<string, Record<number, ReactNode>[]> = {
  "Mateo 28:18-20": [
    {
      18: "Acercándose Jesús, les dijo: «Toda autoridad me ha sido dada en el cielo y en la tierra.",
      19: "»Vayan, pues, y hagan discípulos de todas las naciones, bautizándolos en el nombre del Padre y del Hijo y del Espíritu Santo,",
      20: "enseñándoles a guardar todo lo que les he mandado; y ¡recuerden! Yo estoy con ustedes todos los días, hasta el fin del mundo».",
    },
  ],
  "Hechos 1:8": [
    {
      8: "pero recibirán poder cuando el Espíritu Santo venga sobre ustedes; y serán Mis testigos en Jerusalén, en toda Judea y Samaria, y hasta los confines de la tierra».",
    },
  ],
  "Colosenses 1:15-20": [
    {
      15: "Él es la imagen del Dios invisible, el primogénito de toda creación.",
      16: <>Porque en Él fueron creadas todas las cosas, <i>tanto</i> en los cielos <i>como</i> en la tierra, visibles e invisibles; ya sean tronos o dominios o poderes o autoridades; todo ha sido creado por medio de Él y para Él.</>,
      17: "Y Él es antes de todas las cosas, y en Él todas las cosas permanecen.",
    },
    {
      18: <>Él es también la cabeza del cuerpo <i>que es</i> la iglesia. Él es el principio, el primogénito de entre los muertos, a fin de que Él tenga en todo la primacía.</>,
      19: <>Porque agradó <i>al Padre</i> que en Él habitara toda la plenitud,</>,
      20: <>y por medio de Él reconciliar todas las cosas consigo, habiendo hecho la paz por medio de la sangre de Su cruz, por medio de Él, <i>repito</i>, ya sean las que están en la tierra o las que están en los cielos.</>,
    },
  ],
  "2 Corintios 5:17-21": [
    {
      17: <>De modo que si alguno está en Cristo, nueva criatura <i>es</i>; las cosas viejas pasaron, ahora han sido hechas nuevas.</>,
      18: "Y todo esto procede de Dios, quien nos reconcilió con Él mismo por medio de Cristo, y nos dio el ministerio de la reconciliación;",
      19: "es decir, que Dios estaba en Cristo reconciliando al mundo con Él mismo, no tomando en cuenta a los hombres sus transgresiones, y nos ha encomendado a nosotros la palabra de la reconciliación.",
    },
    {
      20: "Por tanto, somos embajadores de Cristo, como si Dios rogara por medio de nosotros, en nombre de Cristo les rogamos: ¡Reconcíliense con Dios!",
      21: "Al que no conoció pecado, lo hizo pecado por nosotros, para que fuéramos hechos justicia de Dios en Él.",
    },
  ],
  "Deuteronomio 6:4-9": [
    {
      4: <>»Escucha, oh Israel, el <span className="divine-name">Señor</span> es nuestro Dios, el <span className="divine-name">Señor</span> uno es.</>,
      5: <>»Amarás al <span className="divine-name">Señor</span> tu Dios con todo tu corazón, con toda tu alma y con toda tu fuerza.</>,
    },
    {
      6: "»Estas palabras que yo te mando hoy, estarán sobre tu corazón.",
      7: "»Las enseñarás diligentemente a tus hijos, y hablarás de ellas cuando te sientes en tu casa y cuando andes por el camino, cuando te acuestes y cuando te levantes.",
      8: "»Las atarás como una señal a tu mano, y serán por insignias entre tus ojos.",
      9: "»Las escribirás en los postes de tu casa y en tus puertas.",
    },
  ],
  "Josué 24:15": [
    {
      15: <>»Y si no les parece bien servir al <span className="divine-name">Señor</span>, escojan hoy a quién han de servir: si a los dioses que sirvieron sus padres, que <i>estaban</i> al otro lado del río, o a los dioses de los amorreos en cuya tierra habitan. Pero yo y mi casa, serviremos al <span className="divine-name">Señor</span>».</>,
    },
  ],
  "2 Timoteo 3:16–17": [
    {
      16: "Toda Escritura es inspirada por Dios y útil para enseñar, para reprender, para corregir, para instruir en justicia,",
      17: "a fin de que el hombre de Dios sea perfecto, equipado para toda buena obra.",
    },
  ],
  "Efesios 1:11": [
    {
      11: "También en Él hemos obtenido herencia, habiendo sido predestinados según el propósito de Aquel que obra todas las cosas conforme al consejo de Su voluntad,",
    },
  ],
  "Juan 14:16–17": [
    {
      16: "»Entonces Yo rogaré al Padre, y Él les dará otro Consolador para que esté con ustedes para siempre;",
      17: <><i>es decir</i>, el Espíritu de verdad, a quien el mundo no puede recibir, porque ni lo ve ni lo conoce, <i>pero</i> ustedes sí lo conocen porque mora con ustedes y estará en ustedes.</>,
    },
  ],
  "Isaías 53:4–6": [
    {
      4: "Ciertamente Él llevó nuestras enfermedades, Y cargó con nuestros dolores. Con todo, nosotros lo tuvimos por azotado, Por herido de Dios y afligido.",
      5: <>Pero Él fue herido por nuestras transgresiones, Molido por nuestras iniquidades. El castigo, por nuestra paz, <i>cay</i>ó sobre Él, Y por Sus heridas hemos sido sanados.</>,
      6: <>Todos nosotros nos descarriamos como ovejas, Nos apartamos cada cual por su camino; Pero el <span className="divine-name">Señor</span> hizo que cayera sobre Él La iniquidad de todos nosotros.</>,
    },
  ],
  "Efesios 2:1–10": [
    {
      1: <>Y <i>Él les dio vida</i> a ustedes, que estaban muertos en sus delitos y pecados,</>,
      2: "en los cuales anduvieron en otro tiempo según la corriente de este mundo, conforme al príncipe de la potestad del aire, el espíritu que ahora opera en los hijos de desobediencia.",
      3: "Entre ellos también todos nosotros en otro tiempo vivíamos en las pasiones de nuestra carne, satisfaciendo los deseos de la carne y de la mente, y éramos por naturaleza hijos de ira, lo mismo que los demás.",
    },
    {
      4: "Pero Dios, que es rico en misericordia, por causa del gran amor con que nos amó,",
      5: <>aun cuando estábamos muertos en <i>nuestros</i> delitos, nos dio vida juntamente con Cristo (por gracia ustedes han sido salvados),</>,
      6: <>y con Él <i>nos</i> resucitó y con Él <i>nos</i> sentó en los <i>lugares</i> celestiales en Cristo Jesús,</>,
      7: <>a fin de poder mostrar en los siglos venideros las sobreabundantes riquezas de Su gracia por <i>Su</i> bondad para con nosotros en Cristo Jesús.</>,
    },
    {
      8: <>Porque por gracia ustedes han sido salvados por medio de la fe, y esto no procede de ustedes, <i>sino que es</i> don de Dios;</>,
      9: "no por obras, para que nadie se gloríe.",
      10: <>Porque somos hechura Suya, creados en Cristo Jesús para <i>hacer</i> buenas obras, las cuales Dios preparó de antemano para que anduviéramos en ellas.</>,
    },
  ],
  "Efesios 2:19–22": [
    {
      19: "Así pues, ustedes ya no son extraños ni extranjeros, sino que son conciudadanos de los santos y son de la familia de Dios.",
      20: <>Están edificados sobre el fundamento de los apóstoles y profetas, siendo Cristo Jesús mismo la <i>piedra</i> angular,</>,
      21: <>en quien todo el edificio, bien ajustado, va creciendo para <i>ser</i> un templo santo en el Señor.</>,
      22: "En Cristo también ustedes son juntamente edificados para morada de Dios en el Espíritu.",
    },
  ],
  "1 Tesalonicenses 4:16–17": [
    {
      16: "Pues el Señor mismo descenderá del cielo con voz de mando, con voz de arcángel y con la trompeta de Dios, y los muertos en Cristo se levantarán primero.",
      17: <>Entonces nosotros, los que estemos vivos <i>y</i> que permanezcamos, seremos arrebatados juntamente con ellos en las nubes al encuentro del Señor en el aire, y así estaremos con el Señor siempre.</>,
    },
  ],
  "Lucas 24:13-35": [
    {
      13: "Aquel mismo día dos de los discípulos iban a una aldea llamada Emaús, que estaba como a once kilómetros de Jerusalén.",
      14: "Conversaban entre sí acerca de todas estas cosas que habían acontecido.",
      15: "Y mientras conversaban y discutían, Jesús mismo se acercó y caminaba con ellos.",
      16: "Pero sus ojos estaban velados para que no lo reconocieran.",
    },
    {
      17: "Y Él les dijo: «¿Qué discusiones son estas que tienen entre ustedes mientras van andando?». Y ellos se detuvieron, con semblante triste.",
      18: <>Uno <i>de ellos</i>, llamado Cleofas, le dijo: «¿Eres Tú el único visitante en Jerusalén que no sabe las cosas que en ella han acontecido en estos días?».</>,
    },
    {
      19: "«¿Qué cosas?», les preguntó Jesús. Y ellos le dijeron: «Las referentes a Jesús el Nazareno, que fue un profeta poderoso en obra y en palabra delante de Dios y de todo el pueblo;",
      20: "y cómo los principales sacerdotes y nuestros gobernantes lo entregaron a sentencia de muerte y lo crucificaron.",
      21: "»Pero nosotros esperábamos que Él era el que iba a redimir a Israel. Además de todo esto, este es el tercer día desde que estas cosas acontecieron.",
    },
    {
      22: <>»Y también algunas mujeres de entre nosotros nos asombraron; <i>pues</i> cuando fueron de madrugada al sepulcro,</>,
      23: "y al no hallar Su cuerpo, vinieron diciendo que también habían visto una aparición de ángeles que decían que Él vivía.",
      24: <>»Algunos de los que estaban con nosotros fueron al sepulcro, y <i>lo</i> hallaron tal como también las mujeres habían dicho; pero a Él no lo vieron».</>,
    },
    {
      25: "Entonces Jesús les dijo: «¡Oh insensatos y tardos de corazón para creer todo lo que los profetas han dicho!",
      26: "»¿No era necesario que el Cristo padeciera todas estas cosas y entrara en Su gloria?».",
      27: <>Comenzando por Moisés y <i>continuando</i> con todos los profetas, les explicó lo referente a Él en todas las Escrituras.</>,
    },
    {
      28: "Se acercaron a la aldea adonde iban, y Él hizo como que iba más lejos.",
      29: "Y ellos le insistieron, diciendo: «Quédate con nosotros, porque está atardeciendo, y el día ya ha declinado». Y entró a quedarse con ellos.",
    },
    {
      30: <>Al sentarse <i>a la mesa</i> con ellos, Jesús tomó pan, y <i>lo</i> bendijo; y partiéndo<i>lo</i>, les dio.</>,
      31: <>Entonces les fueron abiertos los ojos y lo reconocieron; pero Él desapareció de <i>la presencia de</i> ellos.</>,
      32: "Y se dijeron el uno al otro: «¿No ardía nuestro corazón dentro de nosotros mientras nos hablaba en el camino, cuando nos abría las Escrituras?».",
    },
    {
      33: <>Levantándose en esa misma hora, regresaron a Jerusalén, y hallaron reunidos a los once <i>apóstoles</i> y a los que estaban con ellos,</>,
      34: "que decían: «Es verdad que el Señor ha resucitado y se ha aparecido a Simón».",
      35: "Y ellos contaban sus experiencias en el camino, y cómo lo habían reconocido al partir el pan.",
    },
  ],
  "Colosenses 4:2-4": [
    {
      2: "Perseveren en la oración, velando en ella con acción de gracias.",
      3: "Oren al mismo tiempo también por nosotros, para que Dios nos abra una puerta para la palabra, a fin de dar a conocer el misterio de Cristo, por el cual también he sido encarcelado,",
      4: "para manifestarlo como debo hacerlo.",
    },
  ],
  "Lucas 18:1": [
    {
      1: <>Jesús les contó una parábola para enseñar<i>les</i> que ellos debían orar en todo tiempo, y no desfallecer:</>,
    },
  ],
  "Juan 17:3": [
    {
      3: "»Y esta es la vida eterna: que te conozcan a Ti, el único Dios verdadero, y a Jesucristo, a quien has enviado.",
    },
  ],
  "Filipenses 3:7-10": [
    {
      7: "Pero todo lo que para mí era ganancia, lo he estimado como pérdida por amor de Cristo.",
    },
    {
      8: "Y aún más, yo estimo como pérdida todas las cosas en vista del incomparable valor de conocer a Cristo Jesús, mi Señor. Por Él lo he perdido todo, y lo considero como basura a fin de ganar a Cristo,",
      9: <>y ser hallado en Él, no teniendo mi propia justicia derivada de <i>la</i> ley, sino la que es por la fe en Cristo, la justicia que <i>procede</i> de Dios sobre la base de la fe,</>,
      10: <><i>y</i> conocerlo a Él, el poder de Su resurrección y la participación en Sus padecimientos, llegando a ser como Él en Su muerte,</>,
    },
  ],
  "Gálatas 5:16, 22-25": [
    {
      16: "Digo, pues: anden por el Espíritu, y no cumplirán el deseo de la carne.",
    },
    {
      22: "Pero el fruto del Espíritu es amor, gozo, paz, paciencia, benignidad, bondad, fidelidad,",
      23: "mansedumbre, dominio propio; contra tales cosas no hay ley.",
      24: "Pues los que son de Cristo Jesús han crucificado la carne con sus pasiones y deseos.",
      25: "Si vivimos por el Espíritu, andemos también por el Espíritu.",
    },
  ],
  "Romanos 8:14": [
    {
      14: "Porque todos los que son guiados por el Espíritu de Dios, los tales son hijos de Dios.",
    },
  ],
  "Mateo 10:8": [
    {
      8: "»Sanen enfermos, resuciten muertos, limpien leprosos, expulsen demonios; de gracia recibieron, den de gracia.",
    },
  ],
  "1 Pedro 4:10": [
    {
      10: <>Según cada uno ha recibido un don <i>especial</i>, úselo sirviéndose los unos a los otros como buenos administradores de la multiforme gracia de Dios.</>,
    },
  ],
  "2 Corintios 9:7": [
    {
      7: <>Que cada uno <i>d</i>é como propuso en su corazón, no de mala gana ni por obligación, porque Dios ama al que da con alegría.</>,
    },
  ],
};
