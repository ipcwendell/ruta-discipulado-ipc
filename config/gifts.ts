export type GiftKey =
  | "liderazgo"
  | "administracion"
  | "ensenanza"
  | "conocimiento"
  | "sabiduria"
  | "discernimiento"
  | "exhortacion"
  | "pastoreo"
  | "fe"
  | "evangelismo"
  | "mision"
  | "servicio"
  | "misericordia"
  | "generosidad"
  | "hospitalidad"
  | "adoracion";

export type GiftAnswerValue = 1 | 2 | 3 | 4 | 5;

export type GiftConfig = {
  key: GiftKey;
  name: string;
  summary: string;
  ministryFit: string[];
  nextStep: string;
};

export type GiftQuestion = {
  id: number;
  gift: GiftKey;
  text: string;
};

export const giftAnswerOptions: { label: string; value: GiftAnswerValue }[] = [
  { label: "Casi nunca", value: 1 },
  { label: "Pocas veces", value: 2 },
  { label: "A veces", value: 3 },
  { label: "Frecuentemente", value: 4 },
  { label: "Muy frecuente", value: 5 },
];

export const gifts: GiftConfig[] = [
  {
    key: "liderazgo",
    name: "Liderazgo",
    summary: "Movilizas personas hacia una visión clara y ayudas a que otros den pasos concretos.",
    ministryFit: ["Coordinación de equipos", "Grupos Misionales", "Desarrollo de líderes"],
    nextStep: "Conversa con un pastor o líder para asumir una responsabilidad definida y medible.",
  },
  {
    key: "administracion",
    name: "Administración",
    summary: "Organizas procesos, detalles y recursos para que el ministerio avance con claridad.",
    ministryFit: ["Operación ministerial", "Eventos", "Seguimiento de personas"],
    nextStep: "Ofrécete para ordenar un proceso pequeño y documentar lo que ayuda al equipo.",
  },
  {
    key: "ensenanza",
    name: "Enseñanza",
    summary: "Ayudas a otros a entender la Palabra y aplicarla con fidelidad y sencillez.",
    ministryFit: ["Clases", "Discipulado", "Formación de nuevos creyentes"],
    nextStep: "Prepara una enseñanza breve con acompañamiento y pide retroalimentación pastoral.",
  },
  {
    key: "conocimiento",
    name: "Conocimiento",
    summary: "Investigas, estudias y conectas verdades bíblicas para fortalecer a la iglesia.",
    ministryFit: ["Estudio bíblico", "Recursos de formación", "Apoyo a enseñanza"],
    nextStep: "Comparte un recurso o guía de estudio que ayude a un grupo o ministerio.",
  },
  {
    key: "sabiduria",
    name: "Sabiduría",
    summary: "Aportas perspectiva espiritual y práctica para tomar decisiones maduras.",
    ministryFit: ["Consejo pastoral", "Mentoría", "Acompañamiento de decisiones"],
    nextStep: "Pide servir junto a un líder en conversaciones de acompañamiento y discernimiento.",
  },
  {
    key: "discernimiento",
    name: "Discernimiento",
    summary: "Percibes riesgos, motivaciones y necesidades espirituales con sensibilidad.",
    ministryFit: ["Oración", "Cuidado pastoral", "Acompañamiento espiritual"],
    nextStep: "Canaliza tus observaciones con humildad a través de líderes responsables.",
  },
  {
    key: "exhortacion",
    name: "Exhortación",
    summary: "Animas, corriges y acompañas a otros a vivir con obediencia y esperanza.",
    ministryFit: ["Discipulado", "Mentoría", "Seguimiento de nuevos"],
    nextStep: "Acompaña a una persona por algunas semanas con una meta espiritual concreta.",
  },
  {
    key: "pastoreo",
    name: "Pastoreo",
    summary: "Cuidas personas con paciencia, presencia y compromiso sostenido.",
    ministryFit: ["Grupos Misionales", "Cuidado pastoral", "Visitación y seguimiento"],
    nextStep: "Únete a un equipo de cuidado y aprende el proceso pastoral de IPC.",
  },
  {
    key: "fe",
    name: "Fe",
    summary: "Inspiras confianza en Dios y animas a otros a depender de Él en pasos difíciles.",
    ministryFit: ["Oración", "Proyectos de visión", "Acompañamiento en crisis"],
    nextStep: "Participa en espacios de oración y ayuda a sostener iniciativas que requieren perseverancia.",
  },
  {
    key: "evangelismo",
    name: "Evangelismo",
    summary: "Compartes el evangelio con claridad, cercanía y deseo de ver personas acercarse a Cristo.",
    ministryFit: ["Alcance comunitario", "Bienvenida", "Conversaciones con nuevos"],
    nextStep: "Practica tu testimonio y participa en una oportunidad de alcance con otro líder.",
  },
  {
    key: "mision",
    name: "Apostolado / Misión",
    summary: "Ves oportunidades nuevas y ayudas a iniciar obras, equipos o esfuerzos misionales.",
    ministryFit: ["Misiones", "Nuevas iniciativas", "Expansión de grupos"],
    nextStep: "Presenta una idea misional pequeña con objetivo, personas y primer paso.",
  },
  {
    key: "servicio",
    name: "Servicio / Ayuda",
    summary: "Ves necesidades prácticas y respondes con disposición, excelencia y constancia.",
    ministryFit: ["Equipos de servicio", "Logística", "Apoyo a ministerios"],
    nextStep: "Intégrate a un equipo donde puedas servir de forma regular por una temporada.",
  },
  {
    key: "misericordia",
    name: "Misericordia",
    summary: "Te acercas al dolor de otros con compasión, ternura y ayuda concreta.",
    ministryFit: ["Cuidado", "Consejería inicial", "Ayuda benevolente"],
    nextStep: "Sirve junto a un líder en una necesidad pastoral o comunitaria con límites saludables.",
  },
  {
    key: "generosidad",
    name: "Generosidad",
    summary: "Das recursos, tiempo y oportunidades con gozo para fortalecer la obra de Dios.",
    ministryFit: ["Mayordomía", "Proyectos especiales", "Ayuda a necesidades"],
    nextStep: "Ora por una manera concreta de invertir en una necesidad ministerial este mes.",
  },
  {
    key: "hospitalidad",
    name: "Hospitalidad",
    summary: "Creas espacios donde las personas se sienten recibidas, vistas e integradas.",
    ministryFit: ["Bienvenida", "Grupos en hogares", "Integración de nuevos"],
    nextStep: "Ayuda a recibir personas nuevas y conectarlas con un Grupo Misional o líder.",
  },
  {
    key: "adoracion",
    name: "Adoración / Creatividad",
    summary: "Usas creatividad, música, arte o comunicación para dirigir la atención hacia Dios.",
    ministryFit: ["Adoración", "Producción", "Comunicación y creatividad"],
    nextStep: "Comparte tu área creativa con el equipo correspondiente y sirve bajo acompañamiento.",
  },
];

export const giftQuestions: GiftQuestion[] = [
  { id: 1, gift: "liderazgo", text: "Me nace ayudar a un grupo a ver el próximo paso y avanzar unido." },
  { id: 2, gift: "administracion", text: "Disfruto ordenar detalles para que una actividad salga clara y puntual." },
  { id: 3, gift: "ensenanza", text: "Me gusta explicar verdades bíblicas de manera sencilla y aplicable." },
  { id: 4, gift: "conocimiento", text: "Me atrae estudiar temas bíblicos con profundidad y compartir lo aprendido." },
  { id: 5, gift: "sabiduria", text: "Otros suelen buscarme cuando necesitan consejo para una decisión importante." },
  { id: 6, gift: "discernimiento", text: "Percibo cuando algo necesita ser tratado con cuidado espiritual." },
  { id: 7, gift: "exhortacion", text: "Me nace animar a otros a obedecer a Dios sin condenarlos." },
  { id: 8, gift: "pastoreo", text: "Me preocupa dar seguimiento a personas, no solo saludarlas una vez." },
  { id: 9, gift: "fe", text: "Me resulta natural confiar en Dios aun cuando el camino no está claro." },
  { id: 10, gift: "evangelismo", text: "Busco oportunidades para conversar de Jesús con personas que aún no le conocen." },
  { id: 11, gift: "mision", text: "Veo posibilidades de iniciar nuevos grupos, equipos o esfuerzos de alcance." },
  { id: 12, gift: "servicio", text: "Identifico necesidades prácticas y me ofrezco a ayudar sin mucha ceremonia." },
  { id: 13, gift: "misericordia", text: "El dolor de otros me mueve a acercarme y acompañar con compasión." },
  { id: 14, gift: "generosidad", text: "Me alegra usar mis recursos para bendecir personas o proyectos del Reino." },
  { id: 15, gift: "hospitalidad", text: "Me importa que las personas nuevas se sientan recibidas e incluidas." },
  { id: 16, gift: "adoracion", text: "La creatividad me ayuda a expresar adoración y edificar a otros." },
  { id: 17, gift: "liderazgo", text: "Puedo tomar iniciativa cuando un equipo está confundido o detenido." },
  { id: 18, gift: "administracion", text: "Me fijo en sistemas, calendarios, materiales y responsables." },
  { id: 19, gift: "ensenanza", text: "Disfruto preparar una lección, guía o conversación bíblica." },
  { id: 20, gift: "conocimiento", text: "Hago preguntas para entender mejor el contexto de un pasaje o doctrina." },
  { id: 21, gift: "sabiduria", text: "Puedo ver implicaciones prácticas que otros no habían considerado." },
  { id: 22, gift: "discernimiento", text: "Me inquieta proteger la salud espiritual de personas y equipos." },
  { id: 23, gift: "exhortacion", text: "Puedo confrontar con amor cuando alguien necesita volver al camino." },
  { id: 24, gift: "pastoreo", text: "Puedo escuchar por largo tiempo sin apresurar a la persona." },
  { id: 25, gift: "fe", text: "Animo a otros a orar y esperar en Dios cuando hay presión." },
  { id: 26, gift: "evangelismo", text: "Puedo explicar el evangelio con palabras simples y personales." },
  { id: 27, gift: "mision", text: "Me emociona cruzar barreras culturales, sociales o generacionales por el evangelio." },
  { id: 28, gift: "servicio", text: "Puedo servir fielmente aunque nadie lo note." },
  { id: 29, gift: "misericordia", text: "Me acerco con paciencia a personas heridas, solas o cargadas." },
  { id: 30, gift: "generosidad", text: "Pienso en maneras concretas de suplir necesidades sin buscar reconocimiento." },
  { id: 31, gift: "hospitalidad", text: "Me gusta abrir espacios, mesas o conversaciones donde otros puedan pertenecer." },
  { id: 32, gift: "adoracion", text: "Tengo sensibilidad para escoger palabras, música o elementos que ayudan a adorar." },
  { id: 33, gift: "liderazgo", text: "Me siento responsable de formar a otros, no solo de cumplir tareas." },
  { id: 34, gift: "administracion", text: "Puedo convertir una idea grande en pasos pequeños y responsables claros." },
  { id: 35, gift: "ensenanza", text: "Me importa que las personas no solo escuchen, sino entiendan y practiquen." },
  { id: 36, gift: "conocimiento", text: "Me gusta buscar recursos confiables antes de dar una respuesta." },
  { id: 37, gift: "sabiduria", text: "Suelo ayudar a bajar la tensión y encontrar un camino maduro." },
  { id: 38, gift: "discernimiento", text: "Puedo notar cuando una decisión parece buena, pero necesita más oración." },
  { id: 39, gift: "exhortacion", text: "Me alegra ver a alguien levantarse después de una temporada difícil." },
  { id: 40, gift: "pastoreo", text: "Me nace cuidar la continuidad espiritual de un grupo o persona." },
  { id: 41, gift: "fe", text: "Puedo sostener esperanza cuando otros se sienten desanimados." },
  { id: 42, gift: "evangelismo", text: "Me interesa conocer historias personales para conectar el evangelio con la vida real." },
  { id: 43, gift: "mision", text: "Me atrae servir donde hay poca estructura o una necesidad nueva." },
  { id: 44, gift: "servicio", text: "Me siento útil cuando puedo aliviar la carga práctica de otra persona." },
  { id: 45, gift: "misericordia", text: "Puedo estar presente con alguien sin sentir que debo arreglarlo todo." },
  { id: 46, gift: "generosidad", text: "Veo mis posesiones como herramientas para servir a Dios y a otros." },
  { id: 47, gift: "hospitalidad", text: "Puedo ayudar a que personas distintas se conecten entre sí." },
  { id: 48, gift: "adoracion", text: "Me interesa que lo creativo sea excelente, humilde y centrado en Dios." },
  { id: 49, gift: "liderazgo", text: "Puedo delegar responsabilidades y dar seguimiento con respeto." },
  { id: 50, gift: "administracion", text: "Me gusta evaluar qué funcionó y qué debe mejorar después de una actividad." },
  { id: 51, gift: "ensenanza", text: "Puedo adaptar una explicación según la edad o madurez de quien escucha." },
  { id: 52, gift: "conocimiento", text: "Me ayuda tomar notas, comparar ideas y organizar lo aprendido." },
  { id: 53, gift: "sabiduria", text: "Me interesa que las decisiones honren a Dios y cuiden a las personas." },
  { id: 54, gift: "discernimiento", text: "Puedo distinguir entre urgencia emocional y dirección espiritual." },
  { id: 55, gift: "exhortacion", text: "Me nace recordar promesas de Dios a quienes están cansados." },
  { id: 56, gift: "pastoreo", text: "Puedo comprometerme a caminar con alguien por un proceso, no solo por un momento." },
  { id: 57, gift: "fe", text: "Suelo invitar a otros a creer que Dios puede obrar más allá de lo visible." },
  { id: 58, gift: "evangelismo", text: "No me incomoda iniciar conversaciones espirituales con respeto." },
  { id: 59, gift: "mision", text: "Puedo reunir personas alrededor de una necesidad y comenzar algo nuevo." },
  { id: 60, gift: "servicio", text: "Soy constante en tareas necesarias aunque sean repetitivas." },
  { id: 61, gift: "misericordia", text: "Me importa defender la dignidad de personas vulnerables o ignoradas." },
  { id: 62, gift: "generosidad", text: "Me gusta dar de manera planificada, no solo impulsiva." },
  { id: 63, gift: "hospitalidad", text: "Estoy atento a quien está solo o desconectado en una reunión." },
  { id: 64, gift: "adoracion", text: "Puedo colaborar con otros para crear un ambiente que ayude a la congregación." },
  { id: 65, gift: "liderazgo", text: "Puedo mantener el rumbo aunque haya opiniones diferentes." },
  { id: 66, gift: "administracion", text: "Me resulta natural anticipar problemas logísticos antes de que ocurran." },
  { id: 67, gift: "ensenanza", text: "Me gustaría entrenar a otros para que también puedan enseñar." },
  { id: 68, gift: "conocimiento", text: "Me interesa cuidar la fidelidad bíblica de lo que comunicamos." },
  { id: 69, gift: "sabiduria", text: "Puedo ayudar a otros a elegir prioridades sanas." },
  { id: 70, gift: "discernimiento", text: "Oro antes de compartir una preocupación espiritual con alguien." },
  { id: 71, gift: "exhortacion", text: "Puedo celebrar avances pequeños y ayudar a otros a perseverar." },
  { id: 72, gift: "pastoreo", text: "Me importa que las personas sean conocidas por nombre e historia." },
  { id: 73, gift: "fe", text: "Me animo al ver desafíos que requieren dependencia de Dios." },
  { id: 74, gift: "evangelismo", text: "Me alegra invitar personas a la iglesia, a un grupo o a una conversación de fe." },
  { id: 75, gift: "mision", text: "Pienso en cómo la iglesia puede servir mejor fuera de sus paredes." },
  { id: 76, gift: "servicio", text: "Me siento honrado de apoyar el trabajo de otros para que puedan liderar mejor." },
  { id: 77, gift: "misericordia", text: "Puedo responder al sufrimiento con acción concreta y sensibilidad." },
  { id: 78, gift: "generosidad", text: "Busco oportunidades para bendecir sin controlar el resultado." },
  { id: 79, gift: "hospitalidad", text: "Puedo crear un ambiente cálido sin que todo tenga que estar perfecto." },
  { id: 80, gift: "adoracion", text: "Deseo que mis habilidades creativas apunten a Cristo y edifiquen a la iglesia." },
];
