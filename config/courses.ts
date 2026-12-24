import doctrineCourseContent from "./doctrine-course.generated.json";

export type VideoScene = {
  title: string;
  eyebrow: string;
  narration: string;
  seconds: number;
  videoUrl: string;
  sourceUrl: string;
  visualDirection?: string;
  shots?: Array<{
    videoUrl: string;
    sourceUrl: string;
  }>;
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type CourseLesson = {
  slug: string;
  order: number;
  title: string;
  subtitle: string;
  summary: string;
  passage: {
    reference: string;
    readings: string[];
    invitation: string;
    reflection: string;
  };
  supportingReferences?: string;
  practice?: string;
  reflectionQuestions?: string[];
  objectives: string[];
  scenes: VideoScene[];
  quiz: QuizQuestion[];
};

export type CourseDefinition = {
  slug: string;
  title: string;
  eyebrow: string;
  heroTitle: string;
  description: string;
  overviewTitle: string;
  lessons: CourseLesson[];
  heroVideoUrl: string;
  heroPosterUrl: string;
  heroSourceUrl: string;
};

const videos = {
  world: {
    url: "https://videos.pexels.com/video-files/32120722/13694051_1920_1080_30fps.mp4",
    source: "https://www.pexels.com/video/aerial-view-of-coastal-cliffs-and-ocean-waves-32120722/",
  },
  city: {
    url: "https://videos.pexels.com/video-files/5129237/5129237-hd_1920_1080_30fps.mp4",
    source: "https://www.pexels.com/video/walking-through-the-city-5129237/",
  },
  people: {
    url: "https://videos.pexels.com/video-files/8126231/8126231-hd_1920_1080_25fps.mp4",
    source: "https://www.pexels.com/video/people-talking-outdoor-8126231/",
  },
  prayer: {
    url: "https://videos.pexels.com/video-files/6861294/6861294-hd_1920_1080_25fps.mp4",
    source: "https://www.pexels.com/video/christians-praying-together-6861294/",
  },
  worship: {
    url: "https://videos.pexels.com/video-files/33743585/14326165_2726_1440_30fps.mp4",
    source: "https://www.pexels.com/video/vibrant-worship-experience-in-modern-church-33743585/",
  },
  bible: {
    url: "https://videos.pexels.com/video-files/7451826/7451826-hd_1920_1080_30fps.mp4",
    source: "https://www.pexels.com/video/people-having-a-bible-study-7451826/",
  },
  bibleClose: {
    url: "https://videos.pexels.com/video-files/13011587/13011587-hd_1920_1080_30fps.mp4",
    source: "https://www.pexels.com/video/close-up-view-of-hand-pointing-to-text-in-bible-13011587/",
  },
  family: {
    url: "https://videos.pexels.com/video-files/6305039/6305039-hd_1920_1080_25fps.mp4",
    source: "https://www.pexels.com/video/family-having-a-nice-dinner-at-home-6305039/",
  },
  service: {
    url: "https://videos.pexels.com/video-files/6894046/6894046-hd_1920_1080_25fps.mp4",
    source: "https://www.pexels.com/video/volunteers-serving-food-to-poor-people-6894046/",
  },
  team: {
    url: "https://videos.pexels.com/video-files/6646718/6646718-hd_1920_1080_24fps.mp4",
    source: "https://www.pexels.com/video/a-group-of-volunteers-setting-up-at-the-back-of-a-van-6646718/",
  },
} as const;

function scene(
  eyebrow: string,
  title: string,
  narration: string,
  video: (typeof videos)[keyof typeof videos],
  seconds = 55,
  alternateVideos: Array<(typeof videos)[keyof typeof videos]> = [],
): VideoScene {
  const shotVideos = [video, ...alternateVideos];
  return {
    eyebrow,
    title,
    narration,
    seconds,
    videoUrl: video.url,
    sourceUrl: video.source,
    shots: shotVideos.map((item) => ({ videoUrl: item.url, sourceUrl: item.source })),
  };
}

function quiz(
  id: string,
  prompt: string,
  options: string[],
  correctIndex: number,
  explanation: string,
): QuizQuestion {
  return { id, prompt, options, correctIndex, explanation };
}

function scripture(...readings: string[]) {
  return { readings, reference: new Intl.ListFormat("es").format(readings) };
}

const ipcFormationLessonLibrary: CourseLesson[] = [
  {
    slug: "una-iglesia-para-las-naciones",
    order: 1,
    title: "Una iglesia para las naciones",
    subtitle: "Misión, visión y el horizonte que compartimos",
    summary: "Descubre por qué IPC existe y hacia dónde caminamos juntos como una familia enviada por Cristo.",
    passage: {
      ...scripture("Mateo 28:18-20", "Hechos 1:8"),
      invitation: "Lee ambos pasajes lentamente. Observa quién envía, a quiénes envía y hasta dónde llega la misión.",
      reflection: "Escribe o piensa el nombre de una persona, una familia o una comunidad por la que puedes comenzar a orar.",
    },
    objectives: [
      "Explicar la misión de IPC con palabras sencillas.",
      "Reconocer la visión multicultural, multigeneracional y multiplicadora.",
      "Identificar una forma personal de participar en la misión.",
    ],
    scenes: [
      scene("El horizonte", "El mundo delante de nosotros", "Antes de hablar de programas, reuniones o responsabilidades, levantemos la mirada. Cristo ama personas de cada familia, ciudad, lengua y nacion. Desde el principio de la historia biblica, Dios revela su deseo de bendecir a todos los pueblos; y al final de la historia vemos una multitud de cada lengua adorando delante de su trono. La iglesia forma parte de ese gran proposito. No existe para encerrarse en si misma, sino para mostrar con palabras y con vida las buenas noticias de Jesus. Wendell es nuestro punto de partida, pero el corazon de la mision alcanza mucho mas lejos que nuestras paredes. Dios nos invita a mirar el mundo con sus ojos y a creer que ninguna persona queda fuera del alcance de su gracia.", videos.world, 55, [videos.city, videos.people, videos.worship]),
      scene("Nuestra ciudad", "La misión tiene nombres", "Las naciones tambien caminan por nuestras calles. Son vecinos, companeros de trabajo, ninos que comparten un salon de clases, familias que acaban de llegar y personas que cargan preguntas, heridas y esperanza. Cuando IPC habla de alcanzar familias y comunidades, no habla de una idea abstracta ni de una estadistica. Habla de aprender nombres, escuchar historias y reconocer la dignidad que Dios ha puesto en cada persona. Habla de servir sin condiciones, abrir la mesa, orar con compasion y compartir a Cristo con claridad y humildad. La mision comienza prestando atencion a quien Dios ya puso cerca. Antes de cruzar un oceano, podemos cruzar la calle, iniciar una conversacion y convertirnos en una presencia fiel en nuestra comunidad.", videos.city, 55, [videos.family, videos.service, videos.people]),
      scene("La gran comisión", "Discípulos que hacen discípulos", "Jesus no nos envio solamente a reunir asistentes o llenar un calendario de actividades. Nos envio a hacer discipulos de todas las naciones. Por eso nuestra mision completa dice: discipulos que alcanzan a sus familias, comunidades y las naciones. Son personas que reciben el evangelio, conocen a Cristo, aprenden a obedecer sus palabras y ayudan a otros a seguirle tambien. Hacer discipulos requiere tiempo, relacion y paciencia. Incluye anunciar la buena noticia, bautizar, ensenar y caminar junto a las personas mientras la verdad toma forma en la vida cotidiana. Para recordarlo con claridad lo decimos asi: discipulos que hacen discipulos. Nadie necesita saberlo todo para comenzar, pero cada creyente puede recibir, crecer y luego compartir con fidelidad lo que Cristo ha hecho. La madurez cristiana no termina en nosotros; se convierte en una vida que acompana y forma a otros.", videos.bible, 55, [videos.bibleClose, videos.prayer, videos.worship]),
      scene("La visión", "Generaciones y culturas multiplicando iglesias juntos", "Hacia donde vamos? Nuestra vision completa lo expresa asi: una iglesia multicultural y multigeneracional, que multiplica discipulos e iglesias. Imaginamos generaciones y culturas distintas adorando bajo un mismo Senor, aprendiendo de la misma Palabra y participando juntas en la mision de Dios. Pero queremos que esta vision sea facil de recordar y de compartir. Por eso la resumimos en una frase que debe quedarse con nosotros: generaciones y culturas multiplicando iglesias juntos. No depende de un solo pastor, de un edificio o de una temporada. Se vuelve realidad cuando toda la comunidad participa, cuando nuevos discipulos son formados, cuando lideres abren espacio para otros y cuando una iglesia ayuda a que nazcan nuevas iglesias. Creemos que Dios da el crecimiento y nos llama a colaborar con fidelidad en lo que el esta haciendo.", videos.people, 55, [videos.family, videos.team, videos.world]),
      scene("Tu lugar", "Nadie observa desde lejos", "Esta vision incluye tus dones, tu historia, tus preguntas y las relaciones que Dios ya te confio. Tal vez tu primer paso sea aprender, recibir acompanamiento o establecer un ritmo de oracion y lectura biblica. Puede ser invitar a alguien a una comida, escuchar a un vecino o servir por primera vez en un equipo. Para otros, el siguiente paso sera liderar, discipular o abrir un nuevo espacio misional. No todos hacemos lo mismo y no todos avanzamos al mismo ritmo, pero todos podemos dar un paso obediente. La mision no pertenece solamente a especialistas. Avanza cuando personas comunes confian en el poder de Dios y ofrecen a Cristo lo que ya tienen en sus manos: tiempo, hospitalidad, habilidades, recursos y una historia que puede apuntar hacia su gracia.", videos.team, 55, [videos.service, videos.people, videos.prayer]),
      scene("Una respuesta", "Aquí estoy, envíame", "Al terminar esta primera leccion, no buscamos una emocion pasajera ni una respuesta apresurada. Buscamos una disposicion sencilla y sincera: Senor, abre mis ojos, forma mi corazon y usa mi vida. Pidele que te muestre una persona por quien orar, una necesidad que puedas atender y un paso que debas dar. IPC quiere caminar contigo para que conozcas a Cristo, encuentres tu lugar y ayudes a otros a hacer lo mismo. No tienes que recorrer la ruta a solas ni tener todas las respuestas desde el comienzo. La formacion ocurre en comunidad, con gracia y acompanamiento. La ruta comienza aqui: discipulos que hacen discipulos; generaciones y culturas multiplicando iglesias juntos, para la gloria de Dios.", videos.worship, 55, [videos.prayer, videos.world, videos.bible]),
    ],
    quiz: [
      quiz("mision", "¿Cuál es la misión completa de IPC?", ["Organizar reuniones cada semana", "Discípulos que alcanzan a sus familias, comunidades y las naciones", "Tener el edificio más grande"], 1, "La recordamos así: Discípulos que hacen discípulos."),
      quiz("vision", "¿Cuál es la visión completa de IPC?", ["Una iglesia multicultural y multigeneracional, que multiplica discípulos e iglesias", "Una comunidad cerrada", "Una plataforma solamente digital"], 0, "La recordamos así: Generaciones y culturas multiplicando iglesias juntos."),
      quiz("comision", "¿Qué mandó Jesús en Mateo 28?", ["Esperar a que todos lleguen", "Hacer discípulos de todas las naciones", "Evitar toda relación fuera de la iglesia"], 1, "La gran comisión nos envía a hacer discípulos de todas las naciones."),
      quiz("cercania", "¿Dónde puede comenzar la misión?", ["Solamente en otro país", "Con las personas que Dios ya puso cerca", "Únicamente desde una plataforma"], 1, "La misión global comienza con obediencia concreta y cercana."),
      quiz("participacion", "¿Quién tiene un lugar en la misión?", ["Solo los pastores", "Solo quienes pueden viajar", "Cada discípulo de Jesús"], 2, "Todos servimos de maneras distintas, pero cada discípulo puede participar."),
    ],
  },
  {
    slug: "cristo-al-centro",
    order: 2,
    title: "Cristo al centro",
    subtitle: "La Persona que ordena todo lo que somos y hacemos",
    summary: "Aprende por qué Jesús no es un tema entre muchos, sino el centro de la adoración, la Palabra y la vida diaria.",
    passage: {
      ...scripture("Colosenses 1:15-20"),
      invitation: "Lee el pasaje y subraya todo lo que afirma acerca de quién es Cristo y lo que él sostiene.",
      reflection: "¿Qué área de tu vida necesita volver a ordenarse alrededor de Cristo?",
    },
    objectives: ["Reconocer la supremacía de Cristo.", "Relacionar adoración, Palabra y vida devocional.", "Evaluar qué significa poner a Cristo primero."],
    scenes: [
      scene("El centro", "Más que una idea", "Toda comunidad termina organizándose alrededor de algo. Puede ser una personalidad, una tradición, una necesidad, una preferencia o una meta. También nuestra vida personal se ordena alrededor de aquello que más valoramos. En IPC queremos volver una y otra vez a una convicción que nos corrige y nos da esperanza: Cristo debe estar en el centro de todo. No buscamos que la iglesia sea recordada principalmente por su estilo, sus programas o el nombre de sus líderes. Queremos que las personas vean con claridad la belleza, la autoridad y la suficiencia de Jesús. Cuando Cristo ocupa el centro, cada ministerio encuentra su propósito, cada don encuentra su lugar y cada decisión puede ser evaluada a la luz de quién es Él.", videos.worship),
      scene("Quien es Jesús", "Señor de toda la creación", "Colosenses presenta a Cristo como la imagen del Dios invisible, el Creador y sustentador de todas las cosas. Todo fue creado por medio de Él y para Él. Él existe antes que todo y todo permanece unido en Él. También es la cabeza de la iglesia y el primero en la nueva creación. Nada queda fuera de su autoridad. Esto significa que Jesús no es una ayuda adicional para una vida que ya hemos organizado a nuestra manera. Él es el Señor que redefine nuestra identidad, nuestras prioridades y nuestro futuro. No venimos a Cristo solamente para resolver un problema; venimos para rendirle toda la vida. Las relaciones, el trabajo, el descanso, los recursos y los sueños encuentran su lugar correcto cuando los miramos a la luz de quién es Jesús.", videos.world),
      scene("La Palabra", "Escuchamos para conocerle", "La predicación expositiva y la lectura atenta de la Biblia importan porque no queremos construir nuestra fe sobre opiniones cambiantes. Abrimos la Escritura para escuchar a Dios y contemplar a Cristo en toda la historia de redención. No buscamos solamente información interesante ni frases que confirmen lo que ya pensamos. La Palabra corrige nuestras ideas, consuela nuestro corazón, confronta nuestro pecado y forma nuestras decisiones. También nos protege de fabricar una versión de Jesús parecida a nuestras preferencias. Leer la Biblia no es cumplir una tarea religiosa para ganar puntos delante de Dios. Es acercarnos con humildad para conocer al Salvador que ya nos amó. Preguntamos qué dice el texto, qué revela acerca de Dios y cómo debe responder una vida que confía en esa verdad.", videos.bibleClose),
      scene("La adoración", "Respondemos con toda la vida", "Adorar no es solamente cantar durante una reunión. La música es una expresión preciosa, pero la adoración incluye toda nuestra respuesta al valor de Cristo. Cantamos, oramos, damos, servimos, trabajamos, descansamos y tratamos a otras personas reconociendo su señorío. Adoramos cuando decimos la verdad aunque cueste, cuando perdonamos, cuando usamos nuestros recursos con generosidad y cuando escogemos obedecer en lo cotidiano. Una adoración centrada en Cristo no busca impresionar ni producir una emoción artificial. Busca declarar que Él es digno y ayudar a toda la iglesia a mirar más allá de sí misma. La pregunta no es solamente si disfrutamos una canción, sino si nuestra vida está aprendiendo a decir: Jesús, tú eres digno de todo lo que soy.", videos.worship),
      scene("En secreto", "Una vida devocional consistente", "La centralidad de Cristo se vuelve visible en los lugares que nadie aplaude. En la oración privada, la lectura paciente, el arrepentimiento y la obediencia cotidiana aprendemos a permanecer en Él. Una vida devocional consistente no significa que nunca nos distraemos, dudamos o fallamos. Significa que regresamos a Jesús una y otra vez, recibimos su gracia y permitimos que su Palabra forme nuestro carácter. Algunos días ese encuentro será profundo y memorable. Otros días parecerá sencillo y ordinario. Aun así, Dios usa esos ritmos para enseñarnos a escuchar. No buscamos una disciplina para sentirnos superiores, sino un espacio donde el corazón vuelva a ordenarse. Cuando fallamos, no escondemos la distancia: reconocemos nuestra necesidad y volvemos con confianza al trono de la gracia.", videos.prayer),
      scene("La pregunta", "Que ocupa el primer lugar?", "Poner a Cristo en el centro requiere revisar el corazón. Nuestros planes, relaciones, recursos, heridas y ambiciones necesitan rendirse a Él. A veces afirmamos que Jesús es primero, pero nuestras decisiones revelan que el control, la comodidad o la aprobación ocupan su lugar. Esta revisión no busca condenarnos. El mismo Cristo que nos confronta es quien nos recibe, perdona y transforma. No hacemos cambios para ganar su amor; respondemos porque ya hemos sido amados. Pregúntate con calma: ¿qué área de mi vida necesita volver a ordenarse alrededor de Jesús? El próximo paso puede ser sencillo: apartar tiempo para escucharle, obedecer algo que ya mostró, confesar una lucha o pedir acompañamiento. Cristo no quiere ocupar una parte religiosa de tu vida. Él es digno de gobernarla completa.", videos.people),
    ],
    quiz: [
      quiz("centro", "¿Qué significa que Cristo esté al centro?", ["Que sea un tema ocasional", "Que ordene nuestra identidad y prioridades", "Que solo aparezca en la música"], 1, "Cristo es el Señor que da forma a toda la vida."),
      quiz("colosenses", "¿Qué presenta Colosenses 1 acerca de Cristo?", ["Que sostiene todas las cosas", "Que fue solamente un maestro", "Que depende de la iglesia"], 0, "El pasaje muestra la supremacía y suficiencia de Cristo."),
      quiz("palabra", "¿Por qué abrimos la Biblia?", ["Para confirmar siempre nuestras opiniones", "Para escuchar a Dios y conocer a Cristo", "Para cumplir una formalidad"], 1, "La Escritura forma, corrige y acerca nuestro corazón a Cristo."),
      quiz("adoracion", "La adoración cristocéntrica incluye...", ["Solo canciones", "Toda nuestra vida", "Solo reuniones especiales"], 1, "Adoramos con palabras, decisiones, servicio y obediencia."),
      quiz("consistencia", "Una vida devocional consistente significa...", ["No fallar nunca", "Regresar a Cristo y permanecer en su gracia", "Leer sin comprender"], 1, "La consistencia nace de volver a Jesús con humildad."),
    ],
  },
  {
    slug: "el-evangelio-transforma",
    order: 3,
    title: "El evangelio transforma",
    subtitle: "La buena noticia que salva y renueva",
    summary: "Comprende el evangelio como el poder de Dios que produce una nueva vida y nuevas prioridades.",
    passage: {
      ...scripture("2 Corintios 5:17-21"),
      invitation: "Lee el pasaje dos veces. Identifica qué hace Dios y qué encargo entrega a quienes reconcilia.",
      reflection: "¿Qué evidencia de la gracia de Dios puedes reconocer hoy en tu historia?",
    },
    objectives: ["Resumir la buena noticia de Jesús.", "Distinguir transformación de simple conducta externa.", "Reconocer el llamado a la reconciliación."],
    scenes: [
      scene("Buenas noticias", "Dios actua primero", "El evangelio no comienza con lo que nosotros hacemos por Dios. Comienza con lo que Dios ha hecho por nosotros en Jesucristo. Dios nos creó para conocerle y reflejar su bondad, pero el pecado rompió nuestra comunión con Él y dañó cada parte de la vida. No podíamos reparar esa separación con buenas intenciones, religión o esfuerzo personal. Entonces Cristo vino a nuestro encuentro. Vivió en perfecta obediencia, murió llevando el juicio que merecíamos y resucitó venciendo el pecado y la muerte. Ahora ofrece perdón y reconciliación a quienes se vuelven a Él con arrepentimiento y fe. La salvación es un regalo de gracia. Por eso nuestra esperanza no descansa en nuestro desempeño, sino en la obra suficiente y terminada de Jesús.", videos.world),
      scene("Nueva creación", "Más que mejorar costumbres", "Cuando una persona está en Cristo, Dios no se limita a pulir su apariencia o enseñarle mejores modales. Le da una nueva identidad, nuevos afectos y una nueva dirección. Segunda de Corintios dice que hay una nueva creación. Lo viejo ya no define el futuro porque Dios ha comenzado algo nuevo. Este cambio no significa que desaparecen todas las luchas de inmediato. El crecimiento puede ser gradual y muchas veces incluye tropiezos, confesión y nuevos comienzos. Sin embargo, su fuente es profunda: el Espíritu de Dios obra desde adentro. El evangelio transforma el corazón y, desde allí, comienza a transformar palabras, relaciones, prioridades y decisiones. No buscamos aparentar una vida perfecta; buscamos evidencias reales de una gracia que sigue obrando.", videos.people),
      scene("Gracia", "No tenemos que fingir", "Una comunidad formada por el evangelio puede hablar con honestidad. No necesitamos aparentar que tenemos todo resuelto ni esconder cada debilidad por temor a ser rechazados. Podemos confesar pecado, pedir ayuda y caminar hacia la restauración porque nuestra aceptación delante de Dios no depende de mantener una imagen. Descansa en Cristo. La gracia no minimiza el pecado ni llama bueno a lo que destruye. Al contrario, nos da valor para enfrentarlo, abandonarlo y recibir ayuda sabiendo que Jesús es suficiente. En una iglesia saludable, la verdad y la ternura caminan juntas. Nos recordamos mutuamente el evangelio, establecemos límites cuando son necesarios y acompañamos procesos con paciencia. Nadie debe ser reducido a su peor momento cuando Dios todavía está escribiendo su historia.", videos.prayer),
      scene("Prioridades", "Una vida que cambia de dirección", "El evangelio cambia la pregunta de fondo. Ya no vivimos solamente para proteger nuestra comodidad, reputación o control. Aprendemos a preguntar: ¿qué honra a Cristo y bendice a otros? Nuestros recursos, tiempo, relaciones y capacidades reciben un nuevo propósito. Esto no significa que todos harán las mismas cosas. Significa que toda la vida queda disponible para Dios. Una profesión puede convertirse en un lugar de integridad y servicio. Una casa puede convertirse en un espacio de hospitalidad. Una experiencia dolorosa puede ayudarnos a acompañar a alguien con compasión. No compramos el favor de Dios con estas acciones. Servimos porque su amor ya nos alcanzó. La gracia abre nuestras manos y nos permite vivir con libertad, gratitud y generosidad.", videos.service),
      scene("Reconciliación", "Embajadores de Cristo", "Segunda de Corintios enseña que Dios nos confía el mensaje y el ministerio de la reconciliación. Quien ha recibido paz con Dios es enviado a anunciar esa paz. Somos embajadores de Cristo: representamos a otro Rey y comunicamos su invitación. Lo hacemos explicando el evangelio con claridad, pero también mostrando sus frutos en la manera de perdonar, buscar justicia, escuchar y acercarnos a quienes están lejos. No manipulamos a las personas ni usamos la fe para ganar discusiones. Tratamos a cada persona con dignidad, respondemos preguntas con humildad y confiamos en que Dios es quien abre el corazón. La buena noticia recibida se convierte en buena noticia compartida. Un discípulo reconciliado aprende a convertirse en una presencia reconciliadora.", videos.city),
      scene("Tu historia", "La gracia sigue obrando", "Tal vez tu historia tiene capítulos dolorosos, decisiones que lamentas o preguntas que todavía no tienen respuesta. El evangelio no promete una vida sin luchas, pero anuncia que en Cristo el pasado no tiene la última palabra. Dios sigue formando una nueva creación. Puedes responder hoy con arrepentimiento, fe y una obediencia concreta. También puedes contar tu historia con humildad. No necesitas presentarte como alguien perfecto; puedes decir que Jesús ha sido un Salvador fiel. Piensa en una evidencia de la gracia de Dios en tu vida: una relación restaurada, una nueva convicción, una esperanza que antes no tenías. Dale gracias por esa obra y pregúntale cuál es el próximo paso. La misma gracia que te alcanzó seguirá transformándote y puede alcanzar a otros por medio de ti.", videos.worship),
    ],
    quiz: [
      quiz("inicio", "¿Dónde comienza el evangelio?", ["En lo que hacemos para merecer a Dios", "En lo que Dios hizo en Cristo", "En mejorar nuestra reputación"], 1, "La gracia comienza con la iniciativa de Dios en Jesucristo."),
      quiz("nueva", "Ser nueva creación significa...", ["Solo cambiar la apariencia", "Recibir una nueva identidad y dirección", "Nunca volver a luchar"], 1, "Dios transforma desde el corazón y sigue formando nuestra vida."),
      quiz("honestidad", "¿Por qué podemos hablar con honestidad de nuestras luchas?", ["Porque el pecado no importa", "Porque la gracia de Cristo sostiene nuestra identidad", "Porque nadie necesita ayuda"], 1, "La gracia nos permite confesar y buscar restauración."),
      quiz("servicio", "¿Por qué sirve un cristiano?", ["Para comprar el favor de Dios", "Porque ya fue amado y transformado", "Para ser visto"], 1, "El servicio es respuesta agradecida, no una forma de ganar salvación."),
      quiz("encargo", "¿Qué encargo recibe quien ha sido reconciliado?", ["El ministerio de la reconciliación", "Ocultar su fe", "Vivir aislado"], 0, "Dios nos envía como embajadores de Cristo."),
    ],
  },
  {
    slug: "la-familia-en-mision",
    order: 4,
    title: "La familia en misión",
    subtitle: "El hogar como primer espacio de discipulado",
    summary: "Mira la familia como un lugar cotidiano para amar, formar, servir y transmitir la fe.",
    passage: {
      ...scripture("Deuteronomio 6:4-9", "Josué 24:15"),
      invitation: "Lee los pasajes y observa cuántos momentos cotidianos se convierten en oportunidades para hablar de Dios.",
      reflection: "¿Qué práctica sencilla puede ayudar a tu hogar a mirar a Cristo esta semana?",
    },
    objectives: ["Comprender el hogar como campo misional.", "Practicar discipulado en ritmos cotidianos.", "Extender la idea de familia a una comunidad que cuida."],
    scenes: [
      scene("El primer campo", "La misión comienza en casa", "Antes de pensar en lugares lejanos, Dios nos llama a mirar las relaciones más cercanas. El hogar es el primer campo misional porque allí nuestras palabras, decisiones y carácter se ven de cerca. La fe no se transmite solamente mediante una lección formal. Se hace visible cuando pedimos perdón, damos gracias, escuchamos con paciencia y enfrentamos una dificultad confiando en Dios. También se hace visible cuando tratamos con dignidad a quienes viven con nosotros y cumplimos nuestras responsabilidades aunque nadie nos aplauda. No existe un hogar perfecto, pero sí puede existir un hogar que aprende a regresar a Cristo. La misión comienza cuando permitimos que el evangelio transforme la manera en que amamos a las personas que mejor conocen nuestras fortalezas y debilidades.", videos.family),
      scene("En el camino", "Fe en la vida cotidiana", "Deuteronomio habla de conversar acerca de la Palabra al sentarse, caminar, acostarse y levantarse. El discipulado ocurre en los ritmos normales: en la mesa, en el automóvil, durante una dificultad y al celebrar una respuesta de Dios. No hace falta convertir cada momento en un sermón ni tener respuestas para todas las preguntas. Hace falta aprender a reconocer la presencia de Dios y nombrar su verdad con naturalidad y constancia. Podemos preguntar qué aprendimos, por qué estamos agradecidos o por quién debemos orar. Podemos leer un pasaje breve y conversar sobre una respuesta concreta. Los niños y jóvenes también pueden expresar dudas y observaciones. La meta no es controlar cada conversación, sino formar un ambiente donde hablar de Cristo sea tan natural como hablar de lo que ocurrió durante el día.", videos.family),
      scene("Generaciones", "Recibimos y transmitimos", "Cada generación necesita escuchar el evangelio de manera fiel y comprensible. Los mayores pueden compartir memoria, sabiduría y perseverancia. Han visto temporadas cambiar y pueden testificar acerca de la fidelidad de Dios. Los jóvenes aportan preguntas, energía, creatividad y una mirada nueva sobre la comunidad. Los niños también pertenecen a la vida de la iglesia; no son solamente la iglesia del futuro, sino parte del pueblo de Dios hoy. Una comunidad multigeneracional no compite por espacios ni trata una edad como superior a otra. Aprende a honrarse, escucharse y caminar junta hacia Cristo. Esto requiere paciencia y humildad. A veces tendremos estilos o expectativas diferentes, pero el evangelio nos da una identidad más profunda que nuestras preferencias y nos permite recibir el regalo que Dios puso en cada generación.", videos.people),
      scene("Familias reales", "Gracia para historias distintas", "Cuando hablamos de familia, reconocemos muchas historias. Hay matrimonios, personas solteras, padres, madres, abuelos, familias adoptivas, hogares reconstruidos y personas que han experimentado separación o pérdida. Algunos recuerdan su hogar con gratitud; otros cargan heridas profundas. La iglesia no debe idealizar una fotografía perfecta ni hacer que alguien se sienta menos valioso por su estado civil o su historia. En Cristo nos convertimos en familia espiritual, donde nadie tiene que caminar solo. Aprendemos a recibir, cuidar y acompañar con verdad y ternura a personas en etapas muy distintas. También respetamos procesos complejos y buscamos ayuda sabia cuando es necesaria. La gracia no borra las diferencias, pero crea una comunidad donde cada persona puede encontrar relaciones seguras, responsabilidad mutua y un lugar para crecer.", videos.prayer),
      scene("Hospitalidad", "Abrir espacio para otros", "La familia en misión mira más allá de sí misma. Una mesa, una conversación o una ayuda práctica pueden convertirse en puertas para el evangelio. Hospitalidad no significa tener una casa perfecta, cocinar de manera extraordinaria o gastar mucho dinero. Significa hacer espacio con lo que tenemos. Puede ocurrir en una casa, un parque, una cafetería o después de una reunión. Escuchamos, compartimos la vida y permitimos que otras personas vean una fe real, no una presentación ensayada. A veces la hospitalidad consistirá en celebrar; otras veces significará llorar con alguien o ayudar durante una necesidad. Cuando un hogar aprende a recibir a otros, la misión deja de ser solamente un evento de la iglesia y se vuelve parte de su ritmo normal. La mesa puede convertirse en un lugar de pertenencia, verdad y esperanza.", videos.service),
      scene("Una práctica", "Comienza con algo sostenible", "Elige una práctica pequeña que puedas repetir. Puede ser leer un salmo, orar por una persona, compartir una comida sin pantallas o preguntar dónde vieron la gracia de Dios durante el día. Tal vez puedas invitar a alguien una vez al mes o llamar a un familiar con quien necesitas acercarte. La meta no es producir una familia impresionante ni llenar cada semana de actividades. La meta es formar un hogar que vuelve a Cristo, aprende a servir y abre su vida para que otros también puedan conocerle. Comienza con lo que puedes sostener y permite que la fidelidad crezca con el tiempo. Pregunta a las personas de tu hogar qué práctica sería útil y escúchalas. Un paso sencillo, repetido con amor, puede formar recuerdos, conversaciones y convicciones que acompañarán a una persona durante muchos años.", videos.bible),
    ],
    quiz: [
      quiz("campo", "¿Cuál es el primer campo misional?", ["El hogar", "Una conferencia", "Solo otro país"], 0, "La misión comienza en las relaciones más cercanas."),
      quiz("ritmo", "Según Deuteronomio 6, ¿cuándo puede hablarse de la Palabra?", ["Solo el domingo", "En los ritmos cotidianos", "Únicamente en una clase"], 1, "La fe se conversa al sentarse, caminar, acostarse y levantarse."),
      quiz("generaciones", "¿Cómo conviven las generaciones en la iglesia?", ["Compitiendo", "Separadas siempre", "Honrándose y aprendiendo juntas"], 2, "Una iglesia multigeneracional recibe los aportes de cada edad."),
      quiz("familia", "¿Cómo responde IPC a historias familiares distintas?", ["Idealizando una familia perfecta", "Siendo familia espiritual y acompañando", "Evitando conversaciones difíciles"], 1, "En Cristo cuidamos a personas con historias y etapas distintas."),
      quiz("hospitalidad", "¿Qué requiere la hospitalidad?", ["Una casa perfecta", "Hacer espacio con lo que tenemos", "Mucho dinero"], 1, "La hospitalidad nace de abrir la vida, no de impresionar."),
    ],
  },
  {
    slug: "clamamos-a-dios",
    order: 5,
    title: "Clamamos a Dios",
    subtitle: "La misión comienza de rodillas",
    summary: "Descubre la oración como dependencia, intercesión y participación activa en la misión de Dios.",
    passage: {
      ...scripture("Colosenses 4:2-4", "Lucas 18:1"),
      invitation: "Lee los pasajes y nota las palabras que describen constancia, vigilancia y puertas abiertas.",
      reflection: "Escribe el nombre de una persona por quien orarás de manera intencional durante los próximos siete días.",
    },
    objectives: ["Ver la oración como dependencia.", "Practicar intercesión por personas reales.", "Relacionar oración y oportunidades misionales."],
    scenes: [
      scene("Dependencia", "No avanzamos solos", "La misión de Dios es demasiado grande para nuestras fuerzas. No podemos cambiar un corazón, producir vida espiritual ni sostener la iglesia solamente con organización y talento. Por eso la oración no es una introducción decorativa antes de hacer el trabajo importante. Orar es reconocer que Dios es quien abre corazones, transforma vidas, concede sabiduría y sostiene a su pueblo. Cuando clamamos, dejamos de actuar como si todo dependiera de nuestra capacidad. También dejamos de usar la actividad como una forma de esconder nuestra ansiedad. La oración coloca nuevamente la misión en las manos de Dios y nos enseña a participar desde la confianza. Trabajamos, planificamos y servimos, pero lo hacemos dependiendo del poder que Él provee y reconociendo que todo fruto verdadero pertenece a su gracia.", videos.prayer),
      scene("Personas reales", "Oramos por nombres", "Una oración misionera se vuelve concreta. Pensamos en familiares, vecinos, compañeros, amigos y personas que Dios ha cruzado en nuestro camino. Recordamos sus preguntas, alegrías y necesidades, y los presentamos delante del Señor con amor. No oramos para controlar sus decisiones ni para convertirlos en un proyecto. Pedimos que Dios se revele, conceda arrepentimiento y fe, sane heridas y nos muestre cómo servir con paciencia, respeto y claridad. También pedimos aprender a escuchar antes de hablar. Una lista de oración no debe convertirse en una lista fría de tareas. Cada nombre representa una historia que Dios conoce completamente. Cuando oramos de esta manera, nuestra mirada cambia. Comenzamos a ver oportunidades de cuidado y a acercarnos con más compasión y menos temor.", videos.people),
      scene("Perseverancia", "Seguimos llamando", "Jesús enseñó a orar siempre y no desmayar. Algunas respuestas llegan pronto; otras requieren meses o años de intercesión. Hay personas que han orado durante mucho tiempo por un hijo, un matrimonio, una sanidad o el regreso de alguien a la fe. Perseverar no significa negar el cansancio ni fingir que la espera es fácil. Tampoco intenta torcer el brazo de Dios mediante repeticiones. La perseverancia expresa una confianza que permanece cuando todavía no vemos resultados. Podemos llevarle al Padre nuestra frustración, nuestras preguntas y hasta nuestras lágrimas. La iglesia guarda nombres, historias y cargas, y continúa clamando porque conoce el carácter fiel de Dios. Aunque una respuesta sea diferente de lo esperado, sabemos que Él escucha y que su sabiduría es mayor que la nuestra.", videos.prayer),
      scene("Puertas abiertas", "Oramos y prestamos atención", "Pablo pidió oración para que Dios abriera puertas para la Palabra y le permitiera comunicar el misterio de Cristo con claridad. Una puerta abierta puede aparecer en una conversación inesperada, una necesidad práctica, una pregunta honesta o un momento de dolor. Quien ora también aprende a observar. No fuerza conversaciones artificiales ni trata a todas las personas de la misma manera. Escucha primero, presta atención y comparte el evangelio con gracia cuando Dios abre el espacio. También pide sabiduría para saber cuándo hablar y cuándo simplemente permanecer cerca. La oración y la acción no compiten. Oramos para depender de Dios y luego caminamos atentos a su dirección. Muchas oportunidades misioneras parecen pequeñas al principio: un mensaje, una visita, una comida o la decisión de hacer una pregunta más profunda.", videos.city),
      scene("Juntos", "La iglesia sostiene la carga", "Hay cargas que se vuelven demasiado pesadas cuando se llevan a solas. La oración comunitaria nos permite llorar, esperar y celebrar juntos. Podemos pedir apoyo sin tener que explicar cada detalle públicamente y podemos acompañar con discreción y respeto. Orar juntos también nos protege del individualismo. Nos recuerda que la misión no depende de una sola persona ni pertenece a quien recibe reconocimiento. Cuando Dios responde, toda la iglesia puede darle gloria. Cuando la respuesta tarda, otros pueden sostener nuestros brazos. Una comunidad de oración aprende a guardar confidencias, evitar rumores y responder con cuidado. No todas las necesidades requieren un consejo inmediato. Muchas veces, el regalo más importante es escuchar, presentar la situación delante de Dios y permanecer disponibles durante el proceso.", videos.worship),
      scene("Hoy", "Una lista que se convierte en amor", "Comienza con un nombre. Elige una persona y ora por ella cada día durante los próximos siete días. Pide que Dios obre en su vida y que te muestre una oportunidad para escuchar, animar o servir. Anota brevemente lo que observas. No necesitas fabricar una conversación espiritual; mantente disponible y actúa con amor cuando aparezca una puerta. Tal vez la primera respuesta ocurra en ti: más compasión, menos temor, mayor paciencia y una disposición nueva para acercarte. Al terminar la semana, comparte con alguien de confianza lo que aprendiste y decide si continuarás orando. La oración misionera cambia la forma en que vemos a las personas y prepara nuestros pasos para obedecer. Antes de intentar hacer algo grande, aprendemos a colocar un nombre delante de Dios con fidelidad.", videos.bibleClose),
    ],
    quiz: [
      quiz("oracion", "¿Qué expresa la oración en la misión?", ["Dependencia de Dios", "Falta de acción", "Control sobre otros"], 0, "Orar reconoce que Dios transforma y sostiene."),
      quiz("nombres", "¿Cómo se vuelve concreta la intercesión?", ["Con frases impersonales", "Orando por personas reales", "Evitando sus necesidades"], 1, "Presentamos nombres e historias delante de Dios."),
      quiz("perseverar", "¿Qué significa perseverar?", ["Exigir una respuesta inmediata", "Continuar confiando aunque no veamos resultados", "Repetir sin pensar"], 1, "La perseverancia descansa en el carácter fiel de Dios."),
      quiz("puertas", "¿Por qué oraba Pablo en Colosenses 4?", ["Por puertas abiertas para la Palabra", "Por reconocimiento personal", "Por evitar a las personas"], 0, "Oramos para reconocer y aprovechar oportunidades misionales."),
      quiz("primer", "¿Cuál es un buen primer paso?", ["Esperar una estrategia perfecta", "Elegir un nombre y orar esta semana", "Orar solo cuando hay problemas"], 1, "Una práctica pequeña y concreta puede formar constancia."),
    ],
  },
  {
    slug: "conocemos-a-cristo",
    order: 6,
    title: "Conocemos a Cristo",
    subtitle: "Una relación formada por la Palabra",
    summary: "Aprende a acercarte a la Escritura para conocer, amar y obedecer a Jesús en comunidad.",
    passage: {
      ...scripture("Juan 17:3", "Filipenses 3:7-10"),
      invitation: "Lee y observa cómo ambos pasajes describen conocer a Cristo, no solamente conocer datos acerca de él.",
      reflection: "¿Qué diferencia hay entre acumular información bíblica y crecer en una relación obediente con Cristo?",
    },
    objectives: ["Distinguir información de relación.", "Practicar lectura bíblica atenta.", "Valorar el aprendizaje en comunidad."],
    scenes: [
      scene("La meta", "Conocerle de verdad", "La vida cristiana no se reduce a aprender vocabulario religioso, memorizar datos o asistir a reuniones. Jesús describió la vida eterna en términos de conocer al Padre y al Hijo. Conocer implica relación, confianza, amor y obediencia. Por supuesto, la doctrina importa profundamente porque nos ayuda a conocer al Dios verdadero y nos protege de ideas falsas. Sin embargo, su meta no es alimentar orgullo ni ayudarnos a ganar discusiones. La verdad debe llevarnos a adorar, depender y caminar con Cristo. Podemos saber muchas cosas acerca de una persona sin conocerla realmente. De manera parecida, podemos acumular información bíblica sin permitir que transforme nuestras decisiones. La invitación de Jesús es más profunda: venir a Él, escuchar su voz y aprender a permanecer en su amor.", videos.bibleClose),
      scene("La Escritura", "Dios se da a conocer", "No inventamos a Jesús según nuestras preferencias ni lo reducimos a las ideas que nos resultan cómodas. Le conocemos por medio de la Palabra que Dios inspiró. En sus páginas vemos la creación, la caída, las promesas, la obra de Cristo y la esperanza de una restauración completa. La Biblia nos permite interpretar nuestra historia dentro de la historia de Dios. Una lectura atenta pregunta: ¿qué dice el texto?, ¿qué revela acerca de Dios?, ¿qué muestra acerca de las personas? y ¿cómo responde una vida que confía en esta verdad? No comenzamos preguntando solamente qué significa para mí. Primero buscamos comprender lo que Dios comunicó. Después permitimos que esa verdad examine nuestras ideas, consuele nuestro corazón y forme una respuesta concreta.", videos.bible),
      scene("Profundidad", "Más que una frase suelta", "Crecer en la Palabra requiere paciencia. Leemos cada pasaje dentro de su contexto, observamos quién habla, a quién se dirige y qué ocurre antes y después. Comparamos con el resto de la Escritura y reconocemos el género que estamos leyendo. No buscamos versos aislados para justificar lo que ya decidimos ni tratamos la Biblia como una colección de frases motivacionales. Permitimos que cuestione nuestras suposiciones. También reconocemos que algunas partes son difíciles y requieren estudio, conversación y humildad. No hay vergüenza en decir: todavía no entiendo. Podemos anotar preguntas y buscar ayuda de maestros confiables. Esa postura nos protege de conclusiones apresuradas y nos ayuda a recibir todo el consejo de Dios, incluso cuando corrige algo que preferiríamos conservar.", videos.bibleClose),
      scene("Comunidad", "Aprendemos con otros", "La Biblia puede y debe leerse personalmente, pero nunca fue dada para formar cristianos aislados. Escuchamos predicación, participamos en conversaciones y recibimos la sabiduría de hermanos y hermanas de distintas edades y experiencias. Otros pueden ver algo que nosotros pasamos por alto. También pueden ayudarnos a reconocer una aplicación incorrecta o una actitud que necesita cambiar. En comunidad hacemos preguntas, discernimos y nos animamos a obedecer. Esto no significa aceptar cualquier opinión sin examinarla. Toda enseñanza debe evaluarse a la luz de la Escritura. Una comunidad saludable no se burla de las preguntas sinceras ni depende de una sola personalidad. Aprende a escuchar, estudiar y reconocer con humildad que todos seguimos creciendo bajo la autoridad de la misma Palabra.", videos.people),
      scene("Obediencia", "La verdad toma forma", "Conocer a Cristo produce una respuesta. Perdonamos, servimos, decimos la verdad y reorganizamos prioridades porque su Palabra nos ha encontrado. La obediencia no es un intento de comprar el amor de Dios; es el fruto de haber sido amados y de confiar en su sabiduría. A veces la respuesta será visible, como reconciliarnos con alguien o comenzar a servir. Otras veces ocurrirá en secreto, al abandonar un pensamiento, ordenar una práctica o pedir perdón. Cuando no entendemos o nos cuesta obedecer, no escondemos la lucha. Oramos, pedimos ayuda y seguimos caminando en gracia. La madurez no consiste en aparentar que obedecer siempre es fácil. Consiste en llevar honestamente nuestra resistencia delante de Cristo y permitir que Él forme en nosotros una voluntad disponible.", videos.service),
      scene("Un ritmo", "Lee, escucha, responde", "Puedes comenzar con un ritmo sencillo. Ora antes de leer y pide a Dios atención y humildad. Lee un pasaje manejable, observa las palabras que se repiten y resume la idea principal con tus propias palabras. Pregunta qué muestra acerca de Dios y elige una respuesta concreta. Después comparte lo aprendido con alguien. No midas el éxito solamente por cuántas páginas terminaste o cuánto recuerdas. La meta es permanecer el tiempo suficiente para escuchar y responder. Algunos días leerás mucho; otros días una sola frase acompañará tu jornada. La constancia crece cuando escoges un horario y un lugar realistas. Cristo quiere formar toda tu vida, y la Escritura es uno de sus regalos principales para hacerlo. Ábrela con expectativa, paciencia y disposición para obedecer.", videos.prayer),
    ],
    quiz: [
      quiz("meta", "¿Cuál es la meta de aprender doctrina?", ["Ganar discusiones", "Conocer y adorar al Dios verdadero", "Parecer más preparado"], 1, "La verdad nos conduce a relación, adoración y obediencia."),
      quiz("fuente", "¿Cómo conocemos fielmente a Jesús?", ["Según preferencias personales", "Por medio de la Escritura", "Solo por emociones"], 1, "Dios se da a conocer de manera autoritativa en su Palabra."),
      quiz("contexto", "¿Qué hace una lectura bíblica atenta?", ["Aísla frases", "Lee el pasaje en su contexto", "Busca confirmar decisiones previas"], 1, "El contexto ayuda a escuchar lo que el texto realmente comunica."),
      quiz("comunidad", "¿Por qué aprendemos con otros?", ["Porque la Biblia no puede leerse personalmente", "Porque otros ayudan a discernir y obedecer", "Para depender de una sola opinión"], 1, "La comunidad aporta sabiduría, corrección y ánimo."),
      quiz("obediencia", "¿Qué relación tiene la obediencia con el amor de Dios?", ["Compra su amor", "Es fruto de haber sido amados", "No tiene relación"], 1, "Obedecemos como respuesta de amor y confianza."),
    ],
  },
  {
    slug: "caminamos-en-el-espiritu",
    order: 7,
    title: "Caminamos en el Espíritu",
    subtitle: "Dependencia diaria y transformación compartida",
    summary: "Comprende cómo el Espíritu Santo guía, forma el carácter y capacita a la iglesia para vivir su misión.",
    passage: {
      ...scripture("Gálatas 5:16, 22-25", "Romanos 8:14"),
      invitation: "Lee los pasajes y compara las obras que nacen del ego con el fruto que produce el Espíritu.",
      reflection: "¿Qué aspecto del fruto del Espíritu necesitas pedir que Dios forme con mayor profundidad?",
    },
    objectives: ["Reconocer la obra del Espíritu.", "Entender el fruto como carácter formado.", "Valorar el acompañamiento comunitario."],
    scenes: [
      scene("Presencia", "Dios habita con su pueblo", "La vida cristiana no se vive solamente intentando copiar un modelo externo. Dios da su Espíritu a quienes están en Cristo. El Espíritu confirma nuestra adopción, ilumina la Palabra, convence de pecado, consuela y nos capacita para obedecer. Su presencia no es un premio para un grupo especial de creyentes; es un regalo de la gracia de Dios para su pueblo. Tampoco buscamos experiencias desconectadas de la verdad o una espiritualidad centrada en impresionar. El Espíritu siempre glorifica a Cristo y forma una vida que responde a la Palabra. No caminamos solamente con disciplina humana ni dependemos de nuestra personalidad. Necesitamos su poder para amar cuando cuesta, discernir con sabiduría, resistir el pecado y vivir como hijos e hijas de Dios en medio de la vida cotidiana.", videos.worship),
      scene("Caminar", "Una dependencia cotidiana", "Gálatas utiliza la imagen de caminar porque la vida en el Espíritu ocurre paso a paso. No se limita a momentos extraordinarios. Involucra decisiones pequeñas, repetidas y conscientes. Escuchamos la Palabra, respondemos a la convicción, rechazamos deseos que nos alejan de Cristo y elegimos lo que produce vida. Caminar en el Espíritu no significa esperar pasivamente una sensación antes de obedecer. Es una obediencia activa sostenida por el poder que Dios provee. A veces sentiremos una convicción clara; otras veces obedeceremos simplemente porque ya conocemos la voluntad de Dios en la Escritura. La dependencia se expresa al comenzar el día, durante una conversación difícil, al manejar recursos y cuando nadie está observando. Cada paso ofrece una oportunidad para decirle sí al Espíritu y no al ego.", videos.city),
      scene("Fruto", "El carácter de Cristo", "Amor, gozo, paz, paciencia, benignidad, bondad, fe, mansedumbre y dominio propio no son adornos opcionales. Son evidencia del carácter que el Espíritu forma en quienes permanecen en Cristo. El fruto crece con el tiempo. No podemos pegarlo por fuera como una decoración ni producirlo solamente controlando apariencias. Se vuelve especialmente visible en relaciones difíciles, temporadas de espera y momentos de presión. Allí descubrimos cuánto necesitamos la obra de Dios. No evaluamos el crecimiento para compararnos con otros, sino para responder con honestidad. Podemos celebrar avances y también reconocer áreas donde necesitamos arrepentimiento. Permanecemos en Cristo mediante la Palabra, la oración y la comunidad, y cooperamos con la obra del Espíritu escogiendo la obediencia. El fruto no busca llamar atención sobre nosotros, sino hacer visible a Jesús.", videos.family),
      scene("Dones", "Poder para servir", "El Espíritu también distribuye dones para edificar a la iglesia y bendecir a otros. Ningún don convierte a una persona en más valiosa, espiritual o importante que otra. Cada capacidad es una gracia para servir, no una plataforma para destacar. Algunas personas enseñan, otras organizan, reciben, animan, dan, lideran o ayudan de maneras que casi nadie ve. Todos estos aportes pueden glorificar a Dios cuando están bajo el señorío de Cristo. Aprendemos a reconocer nuestros dones a través del servicio, la confirmación de la comunidad y el fruto que producen. No necesitamos esperar hasta sentirnos completamente preparados. Podemos comenzar con humildad, recibir orientación y crecer. Un don saludable no construye dependencia alrededor de una personalidad; fortalece a otras personas y ayuda a que todo el cuerpo participe.", videos.team),
      scene("Juntos", "El Espíritu y la comunidad", "Caminar en el Espíritu no significa caminar solo. Necesitamos personas que oren, escuchen, corrijan con amor y celebren el crecimiento. La comunidad también nos ayuda a discernir impresiones y decisiones a la luz de la Escritura. No toda idea intensa ni toda emoción proviene automáticamente de Dios. Preguntamos si algo honra a Cristo, coincide con la Palabra, produce buen fruto y puede ser confirmado por creyentes maduros. Este proceso no apaga la obra del Espíritu; nos ayuda a responder con sabiduría. El Espíritu une el cuerpo de Cristo y distribuye dones para el bien común. No nos conduce hacia orgullo, aislamiento o desprecio por otros. Una vida espiritual saludable aprende a recibir consejo, rendir cuentas y valorar la manera en que Dios habla y sirve por medio de toda la iglesia.", videos.prayer),
      scene("Rendicion", "Un si renovado", "Cada día podemos presentarnos delante de Dios y decir: llena mi vida, gobierna mis deseos y haz visible a Cristo en mí. Muéstrame dónde necesito arrepentirme, a quién debo servir y qué paso debo obedecer. Esta oración nos prepara para pedir perdón, esperar con paciencia y permanecer fieles cuando servir cuesta. No buscamos construir una imagen de espiritualidad ni vivir detrás de experiencias constantes. Buscamos una vida rendida, donde el fruto y los dones del Espíritu bendigan a personas concretas. Piensa en un aspecto del fruto que necesitas ver crecer. Preséntalo a Dios y comparte esa petición con alguien de confianza. Después presta atención a las oportunidades para practicarlo. La transformación ocurre por la gracia de Dios y también se expresa en los pequeños sí que ofrecemos cada día.", videos.service),
    ],
    quiz: [
      quiz("obra", "¿Qué hace el Espíritu Santo en el creyente?", ["Solo produce emociones", "Guía, convence y capacita para obedecer", "Reemplaza la Escritura"], 1, "El Espíritu forma una vida obediente y centrada en Cristo."),
      quiz("caminar", "¿Por qué Gálatas habla de caminar?", ["Porque el crecimiento ocurre paso a paso", "Porque debemos viajar", "Porque la fe no requiere decisiones"], 0, "La dependencia se expresa en decisiones cotidianas."),
      quiz("fruto", "¿Qué representa el fruto del Espíritu?", ["Una imagen religiosa", "El carácter de Cristo formado en nosotros", "Talentos naturales"], 1, "El fruto hace visible una transformación interna."),
      quiz("dones", "¿Para qué da dones el Espíritu?", ["Para crear categorías de valor", "Para edificar y servir", "Para evitar la comunidad"], 1, "Los dones son gracia para el bien de otros."),
      quiz("discernir", "¿Cómo ayuda la comunidad a caminar en el Espíritu?", ["Aislando a cada persona", "Ayudando a orar, corregir y discernir", "Sustituyendo toda decisión personal"], 1, "Dios usa a su pueblo para acompañar y discernir."),
    ],
  },
  {
    slug: "compartimos-lo-recibido",
    order: 8,
    title: "Compartimos lo recibido",
    subtitle: "Gracia, recursos y evangelio con manos abiertas",
    summary: "Cierra la serie descubriendo una vida que comparte el evangelio, sirve con sus dones y vive con generosidad para impulsar la misión.",
    passage: {
      ...scripture("Mateo 10:8", "1 Pedro 4:10", "2 Corintios 9:7"),
      invitation: "Lee los textos y anota qué hemos recibido, para quién lo recibimos y con qué actitud lo compartimos.",
      reflection: "¿Qué recurso, don o experiencia puedes poner al servicio de alguien durante esta semana?",
    },
    objectives: ["Relacionar gracia y generosidad.", "Compartir el evangelio con claridad y respeto.", "Elegir un próximo paso de servicio."],
    scenes: [
      scene("Recibimos", "Todo comienza con gracia", "La vida cristiana comienza con manos vacías. Recibimos perdón, adopción, el Espíritu, una nueva familia y una esperanza que no podíamos producir. Incluso las capacidades, oportunidades y recursos que administramos son regalos de Dios. Por eso compartir no es una estrategia para sentirnos superiores ni una manera de ganar reconocimiento. Es la respuesta de personas que saben que todo comenzó con gracia. Jesús dijo: de gracia recibisteis, dad de gracia. Recordar lo que hemos recibido protege nuestro corazón del orgullo y de la comparación. También nos libera del temor de no tener suficiente. Tal vez no podamos responder a cada necesidad, pero siempre podemos preguntar qué puso Dios en nuestras manos y cómo puede convertirse en una bendición para alguien más.", videos.worship),
      scene("El evangelio", "Contamos lo que Cristo hizo", "Compartir el evangelio requiere claridad y amor. Escuchamos la historia de la otra persona, hacemos preguntas y tratamos de comprender antes de responder. Después explicamos quién es Jesús, por qué necesitamos reconciliación y cómo respondemos con arrepentimiento y fe. No manipulamos emociones, no presionamos una decisión y no tratamos la conversación como una competencia. Confiamos en que Dios obra por medio de su Palabra y tratamos a cada persona con la dignidad que merece. También podemos contar nuestra historia sin presentarnos como héroes. Decimos con honestidad cómo Cristo nos encontró, qué está transformando y por qué nuestra esperanza descansa en Él. Una conversación fiel combina verdad, paciencia y respeto. Nuestro trabajo es hablar y amar; Dios es quien abre el corazón.", videos.people),
      scene("Los dones", "Administradores, no propietarios", "Primera de Pedro enseña que cada persona debe ministrar a otros el don que recibió, como buena administradora de la multiforme gracia de Dios. Nuestros dones no nos pertenecen para construir una marca personal o proteger una posición. Somos administradores. Ya sea que enseñemos, organicemos, demos, recibamos, lideremos, animemos o ayudemos, preguntamos cómo esta gracia puede fortalecer a alguien y hacer visible el carácter de Cristo. Algunos dones se observan desde una plataforma; muchos otros operan en conversaciones, preparación, cuidado y trabajo constante. Todos importan. También debemos permitir que otros crezcan, practiquen y participen. Un buen administrador no acumula oportunidades. Comparte conocimiento, recibe corrección y usa su capacidad para que todo el cuerpo sea edificado.", videos.team),
      scene("Los recursos", "Generosidad con proposito", "Compartimos tiempo, atención, mesa, habilidades y recursos económicos. La generosidad bíblica no nace de presión, culpa o manipulación. Nace de un corazón agradecido que confía en la provisión de Dios. Segunda de Corintios enseña que cada persona dé como propuso en su corazón, no con tristeza ni por obligación. A veces la generosidad se expresa en una ofrenda. Otras veces aparece en una visita, una comida, transporte, cuidado de niños, una conversación paciente o una responsabilidad cumplida con fidelidad. También necesitamos sabiduría, límites saludables y transparencia para administrar bien. Ser generoso no significa responder sí a toda petición. Significa mantener las manos abiertas delante de Dios y estar dispuestos a usar lo recibido de una manera que honre a Cristo e impulse su misión.", videos.service),
      scene("Multiplicacion", "Lo recibido sigue avanzando", "Cuando compartimos lo aprendido y acompañamos a otra persona, la ruta comienza a multiplicarse. Un discípulo ayuda a formar a otro discípulo. Un servidor prepara a otro servidor. Un líder abre espacio para nuevos líderes. Esta multiplicación no busca copiar personalidades ni producir resultados rápidos. Transmite el evangelio, el carácter y las prácticas que ayudan a una persona a caminar con Cristo. También requiere confianza. Quien lidera debe aprender a entregar responsabilidad, permitir que otros practiquen y acompañar los errores con verdad y gracia. La multiplicación saludable no protege posiciones. Ofrece entrenamiento, retroalimentación y oportunidades para que más personas participen en la obra de Dios. Lo que recibiste puede continuar mucho más allá de ti cuando lo compartes con fidelidad.", videos.bible),
      scene("Enviados", "La serie termina, la ruta continúa", "Estas lecciones no terminan con un certificado guardado. Terminan con un próximo paso de obediencia. Puedes clamar por una persona, conocer más profundamente a Cristo, caminar acompañado o compartir lo que Dios puso en tus manos. A lo largo de la serie viste los cuatro ritmos de un compañero de camino: clama, conoce, camina y comparte. Ahora deben tomar forma en relaciones y decisiones reales. No necesitas hacerlo todo esta semana. Elige un paso claro, compártelo con alguien y establece cuándo comenzarás. Dios usa decisiones pequeñas y fieles para producir fruto con el tiempo. Has recibido gracia para caminar y también para ayudar a otros. La serie termina aquí, pero la misión continúa.", videos.world),
    ],
    quiz: [
      quiz("gracia", "¿Qué sostiene una vida generosa?", ["La culpa", "La gracia recibida", "El deseo de reconocimiento"], 1, "Compartimos porque primero hemos recibido de Dios."),
      quiz("evangelio", "¿Cómo compartimos el evangelio?", ["Manipulando", "Con claridad, amor y respeto", "Evitando escuchar"], 1, "Escuchamos y hablamos con verdad, confiando en la obra de Dios."),
      quiz("dones", "¿Qué somos respecto a nuestros dones?", ["Propietarios absolutos", "Administradores para servir a otros", "Competidores"], 1, "Cada don es una gracia confiada para edificar."),
      quiz("generosidad", "¿Qué puede incluir la generosidad?", ["Solo dinero", "Tiempo, atención, recursos y habilidades", "Solo actividades públicas"], 1, "Compartimos todo lo que Dios ha puesto en nuestras manos."),
      quiz("final", "¿Qué debe producir el final de la serie?", ["Solamente un certificado", "Un próximo paso de obediencia", "Una pausa indefinida"], 1, "La formación busca una respuesta concreta en la vida real."),
    ],
  },
];

export const conoceIpcLessons = ipcFormationLessonLibrary.slice(0, 4);

const companionIntroLesson: CourseLesson = {
  slug: "un-companero-de-camino",
  order: 1,
  title: "Un compañero de camino",
  subtitle: "Así se ve un discípulo en IPC",
  summary: "Descubre una vida que sigue a Jesús y hace espacio para que otras personas también caminen con él.",
  passage: {
    ...scripture("Lucas 24:13-35"),
    invitation: "Lee el encuentro de Jesús con los discípulos camino a Emaús. Observa cómo se acerca, escucha, explica la Palabra y permanece con ellos.",
    reflection: "¿Quién ha caminado conmigo y para quién puedo comenzar a ser una presencia fiel?",
  },
  supportingReferences: "Marcos 3:13-15; Juan 13:34-35; 2 Timoteo 2:2; Hebreos 10:24-25",
  practice: "Busca a una persona de IPC y tengan una conversación intencional. Escucha su historia, compartan una petición y acuerden cómo animarse durante esta semana.",
  reflectionQuestions: [
    "¿Quién ha caminado conmigo y para quién puedo comenzar a ser una presencia fiel?",
    "¿Cuál de los cuatro ritmos necesito fortalecer primero: clamar, conocer, caminar o compartir?",
  ],
  objectives: [
    "Explicar qué significa ser un compañero de camino.",
    "Recordar los cuatro ritmos del discípulo en IPC.",
    "Identificar una relación donde acompañar y ser acompañado.",
  ],
  scenes: [
    scene(
      "Una invitación",
      "Más que ocupar un asiento",
      "Un discípulo no es solamente alguien que asiste a una reunión, completa una clase o acumula información bíblica. Un discípulo es una persona que responde al llamado de Jesús, aprende a permanecer con Él y permite que toda su vida sea formada por su Palabra. En IPC usamos una expresión sencilla para describir cómo queremos vivir ese llamado: compañero de camino. Es una persona que sigue a Jesús y hace espacio para que otros caminen con él. No hablamos de alguien que ya tiene todas las respuestas. Hablamos de una persona disponible para aprender, obedecer, recibir ayuda y acompañar a otros con paciencia. El discipulado no ocurre desde lejos. Toma forma en relaciones reales, conversaciones honestas y pasos de obediencia que se repiten con el tiempo.",
      videos.people,
      60,
      [videos.city, videos.family, videos.bible],
    ),
    scene(
      "El llamado de Jesús",
      "Estar con Él y ser enviados",
      "Marcos 3 nos muestra que Jesús llamó a sus discípulos para que estuvieran con Él y para enviarlos. Esas dos dimensiones permanecen unidas. Primero recibimos su presencia, escuchamos su enseñanza y somos transformados por su gracia. Después participamos en su misión. No podemos ofrecer a otros una vida que no estamos aprendiendo a vivir con Cristo. Tampoco recibimos su gracia para guardarla solamente para nosotros. Jesús forma una comunidad que permanece cerca de Él y sale para servir. Por eso un compañero de camino no se presenta como el centro ni busca que otros dependan de su personalidad. Señala a Cristo, abre la Escritura, ora, escucha y ayuda a que la otra persona también responda al Señor con fe y obediencia.",
      videos.bible,
      60,
      [videos.bibleClose, videos.worship, videos.team],
    ),
    scene(
      "En el camino",
      "Jesús se acerca, escucha y enseña",
      "En el camino a Emaús, Jesús se acercó a dos discípulos confundidos y desanimados. Caminó a su ritmo, hizo preguntas y escuchó lo que llevaban en el corazón. Después abrió las Escrituras y les mostró cómo la historia apuntaba hacia Él. Finalmente permaneció con ellos, y sus ojos fueron abiertos. Este encuentro nos da una imagen pastoral del acompañamiento. Caminar con alguien no significa apresurar su proceso, controlar sus decisiones ni ofrecer respuestas fáciles para cada dolor. Significa acercarnos con verdad y ternura, escuchar bien, llevar la conversación hacia Cristo y permanecer disponibles. Algunas conversaciones producirán claridad inmediata; otras necesitarán tiempo. El compañero de camino confía en que Jesús es quien transforma el corazón.",
      videos.city,
      60,
      [videos.people, videos.bibleClose, videos.prayer],
    ),
    scene(
      "Cuatro ritmos",
      "Clama, conoce, camina y comparte",
      "En IPC describimos esta vida mediante cuatro ritmos. Clama a Dios: depende de Él en oración e intercede por personas reales. Conoce a Cristo: permanece en la Palabra para amar al Señor, comprender el evangelio y obedecer su verdad. Camina en el Espíritu y con otros: recibe dirección, desarrolla el carácter de Cristo y no vive la fe en aislamiento. Comparte lo recibido: anuncia el evangelio, sirve con sus dones, vive con generosidad y ayuda a otros a participar en la misión. Estos ritmos no son escalones que dejamos atrás. Se fortalecen juntos durante toda la vida. Oramos mientras aprendemos, aprendemos mientras caminamos y compartimos mientras seguimos siendo formados.",
      videos.worship,
      60,
      [videos.prayer, videos.bible, videos.service],
    ),
    scene(
      "Una comunidad",
      "Acompañamos y somos acompañados",
      "Nadie madura completamente a solas. Necesitamos personas que nos recuerden el evangelio, hagan buenas preguntas, oren con nosotros y nos ayuden a reconocer tanto el crecimiento como las áreas que necesitan atención. También necesitamos ofrecer esa presencia a otros. Ser compañero de camino no requiere un cargo formal. Puede comenzar compartiendo una comida, estudiando un pasaje, llamando a alguien durante una semana difícil o invitando a una persona a servir contigo. El acompañamiento saludable respeta límites, protege confidencias y sabe cuándo buscar ayuda pastoral. No reemplaza a Jesús ni intenta resolver cada necesidad. Crea un espacio seguro donde podemos mirar juntos hacia Cristo, responder a su Palabra y dar el próximo paso con honestidad.",
      videos.family,
      60,
      [videos.people, videos.prayer, videos.team],
    ),
    scene(
      "Tu próximo paso",
      "Haz espacio para una persona",
      "Piensa en las personas que Dios ya puso cerca. Tal vez alguien te ha acompañado y necesitas agradecerle o pedirle continuar caminando contigo. Tal vez otra persona necesita una conversación, una oración o una invitación sencilla. No tienes que comenzar prometiendo algo que no podrás sostener. Elige un paso concreto y fiel. Aprende su nombre, escucha su historia, compartan una petición y acuerden cuándo volverán a conversar. A lo largo de esta serie profundizaremos en los cuatro ritmos que sostienen esa vida: clamar, conocer, caminar y compartir. La meta no es producir una imagen perfecta del discípulo. Es seguir a Jesús de una manera visible y ayudar a que nadie tenga que recorrer el camino a solas.",
      videos.team,
      60,
      [videos.service, videos.people, videos.world],
    ),
  ],
  quiz: [
    quiz("definicion", "¿Qué es un compañero de camino?", ["Una persona que conoce todas las respuestas", "Una persona que sigue a Jesús y hace espacio para que otros caminen con él", "Alguien que sirve sin recibir acompañamiento"], 1, "El discípulo sigue a Jesús y acompaña a otros desde una vida que también continúa siendo formada."),
    quiz("llamado", "¿Para qué llamó Jesús a sus discípulos en Marcos 3?", ["Para estar con Él y ser enviados", "Para aislarse de otras personas", "Para competir por reconocimiento"], 0, "La comunión con Jesús y la participación en su misión permanecen unidas."),
    quiz("emaus", "¿Qué hizo Jesús en el camino a Emaús?", ["Se acercó, escuchó y abrió las Escrituras", "Apresuró el proceso y se marchó", "Evitó sus preguntas"], 0, "Jesús acompañó con presencia, preguntas y verdad bíblica."),
    quiz("ritmos", "¿Cuáles son los cuatro ritmos del discípulo en IPC?", ["Asistir, observar, opinar y esperar", "Clamar, conocer, caminar y compartir", "Leer, viajar, dirigir y descansar"], 1, "Clamamos a Dios, conocemos a Cristo, caminamos en el Espíritu y compartimos lo recibido."),
    quiz("comenzar", "¿Cómo puede comenzar el acompañamiento?", ["Con una relación y un paso fiel", "Con un cargo oficial", "Solamente después de completar todas las clases"], 0, "Una conversación, una oración y un próximo encuentro pueden abrir un camino de acompañamiento."),
  ],
};

export const companeroDeCaminoLessons: CourseLesson[] = [
  companionIntroLesson,
  ...ipcFormationLessonLibrary.slice(4).map((lesson, index) => ({
    ...lesson,
    order: index + 2,
  })),
];

export const conoceIpcCourse = {
  slug: "conoce-ipc",
  title: "Conoce IPC",
  eyebrow: "Serie 01 · Identidad y misión",
  heroTitle: "Conoce IPC. Vive la misión.",
  description: "Cuatro lecciones para conocer lo que mueve a Iglesia Providencia de Cristo y encontrar tu lugar en la misión.",
  overviewTitle: "Una visión que se vuelve práctica",
  lessons: conoceIpcLessons,
  heroVideoUrl: videos.world.url,
  heroPosterUrl: "https://images.pexels.com/videos/32120722/pexels-photo-32120722.jpeg?auto=compress&cs=tinysrgb&w=1600",
  heroSourceUrl: videos.world.source,
} satisfies CourseDefinition;

const doctrineVideoSets = [
  [videos.bibleClose, videos.bible, videos.people, videos.bibleClose, videos.worship, videos.prayer],
  [videos.world, videos.worship, videos.bibleClose, videos.people, videos.worship, videos.prayer],
  [videos.worship, videos.bibleClose, videos.people, videos.world, videos.prayer, videos.worship],
  [videos.family, videos.bibleClose, videos.people, videos.worship, videos.prayer, videos.bible],
  [videos.city, videos.bibleClose, videos.people, videos.prayer, videos.service, videos.worship],
  [videos.worship, videos.bibleClose, videos.people, videos.family, videos.service, videos.team],
  [videos.world, videos.bibleClose, videos.worship, videos.people, videos.service, videos.prayer],
] as const;

function narrationSeconds(narration: string) {
  const wordCount = narration.trim().split(/\s+/).length;
  return Math.max(55, Math.round((wordCount / 130) * 60));
}

export const enQueCreemosLessons: CourseLesson[] = doctrineCourseContent.lessons.map((lesson, lessonIndex) => {
  const videoSet = doctrineVideoSets[lessonIndex];
  return {
    slug: lesson.slug,
    order: lesson.order,
    title: lesson.title,
    subtitle: lesson.subtitle,
    summary: lesson.summary,
    passage: {
      ...scripture(lesson.readingReference),
      invitation: "Lee el pasaje lentamente y observa qué revela acerca de Dios y de nuestra respuesta.",
      reflection: lesson.reflectionQuestions[0],
    },
    supportingReferences: lesson.passageReference,
    practice: lesson.practice,
    reflectionQuestions: lesson.reflectionQuestions,
    objectives: lesson.objectives,
    scenes: lesson.blocks.map((block, blockIndex) => {
      const primaryVideo = videoSet[blockIndex];
      const alternateVideos = [videoSet[(blockIndex + 1) % videoSet.length], videoSet[(blockIndex + 2) % videoSet.length]];
      return {
        ...scene(
          blockIndex === 1 ? "Lo que creemos en IPC" : `Doctrina ${String(lesson.order).padStart(2, "0")}`,
          block.title,
          block.narration,
          primaryVideo,
          narrationSeconds(block.narration),
          alternateVideos,
        ),
        visualDirection: block.visual,
      };
    }),
    quiz: lesson.quiz,
  };
});

export const enQueCreemosCourse = {
  slug: "en-que-creemos",
  title: "En qué creemos",
  eyebrow: "Serie 02 · Fundamentos doctrinales",
  heroTitle: "En qué creemos. Cómo vivimos.",
  description: "Siete lecciones para comprender las convicciones doctrinales de IPC, reconocerlas en las Escrituras y vivir a la luz del evangelio.",
  overviewTitle: "Convicciones firmes para una fe vivida",
  lessons: enQueCreemosLessons,
  heroVideoUrl: videos.bibleClose.url,
  heroPosterUrl: "https://images.pexels.com/videos/13011587/pexels-photo-13011587.jpeg?auto=compress&cs=tinysrgb&w=1600",
  heroSourceUrl: videos.bibleClose.source,
} satisfies CourseDefinition;

export const companeroDeCaminoCourse = {
  slug: "companero-de-camino",
  title: "Compañero de Camino",
  eyebrow: "Serie 03 · El discípulo en IPC",
  heroTitle: "Sigue a Jesús. Camina con otros.",
  description: "Cinco lecciones para vivir los ritmos de un discípulo que clama, conoce, camina y comparte lo recibido.",
  overviewTitle: "Una fe que acompaña y se multiplica",
  lessons: companeroDeCaminoLessons,
  heroVideoUrl: videos.people.url,
  heroPosterUrl: "https://images.pexels.com/videos/8126231/pexels-photo-8126231.jpeg?auto=compress&cs=tinysrgb&w=1600",
  heroSourceUrl: videos.people.source,
} satisfies CourseDefinition;

export const formationCourses: CourseDefinition[] = [
  conoceIpcCourse,
  enQueCreemosCourse,
  companeroDeCaminoCourse,
];

export function getConoceIpcLesson(slug: string) {
  return conoceIpcLessons.find((lesson) => lesson.slug === slug);
}

export function getCourseLesson(courseSlug: string, lessonSlug: string) {
  return formationCourses.find((course) => course.slug === courseSlug)?.lessons.find((lesson) => lesson.slug === lessonSlug);
}

export function getLessonVideoScenes(lesson: CourseLesson): VideoScene[] {
  const readingScene = scene(
    "Lectura biblica",
    lesson.passage.reference,
    `Espacio reservado para la lectura completa de ${lesson.passage.reference}. En la version final, aqui escucharas el pasaje leido en la traduccion aprobada por IPC.`,
    videos.bibleClose,
    45,
    [videos.bible],
  );

  return [...lesson.scenes.slice(0, 2), readingScene, ...lesson.scenes.slice(2)];
}

export function getLessonDurationSeconds(lesson: CourseLesson) {
  return getLessonVideoScenes(lesson).reduce((total, item) => total + item.seconds, 0);
}
