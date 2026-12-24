export type StageKey =
  | "explorando"
  | "perteneciendo"
  | "sirviendo"
  | "liderando"
  | "multiplicando";

export type AnswerValue = 0 | 1 | 2 | 3;
export type ResponseType =
  | "frequency" | "occasions" | "connections" | "interest" | "yesNo"
  | "membership" | "knowledge" | "readiness" | "accompaniment" | "initiative";
export type AnswerOption = { label: string; value: AnswerValue };

export type StageConfig = {
  key: StageKey;
  name: string;
  topic: string;
  role: string;
  shortRole: string;
  description: string;
  formationInvitation: string;
  recommendation: string;
};

export type QuestionConfig = {
  id: number;
  stage: StageKey;
  text: string;
  responseType: ResponseType;
  critical?: boolean;
};

export const answerOptionsByType: Record<ResponseType, AnswerOption[]> = {
  frequency: [
    { label: "Nunca o casi nunca", value: 0 },
    { label: "A veces", value: 1 },
    { label: "La mayoría de las veces", value: 2 },
    { label: "Siempre", value: 3 },
  ],
  occasions: [
    { label: "Ninguna vez", value: 0 },
    { label: "Una vez", value: 1 },
    { label: "Dos veces", value: 2 },
    { label: "Tres veces o más", value: 3 },
  ],
  connections: [
    { label: "Todavía no conozco a nadie", value: 0 },
    { label: "Solo conozco a algunas personas de vista", value: 1 },
    { label: "He conversado con alguien, pero no de forma regular", value: 2 },
    { label: "Estoy en contacto frecuente con alguien de IPC", value: 3 },
  ],
  interest: [
    { label: "Ninguno por ahora", value: 0 },
    { label: "Poco", value: 1 },
    { label: "Bastante", value: 2 },
    { label: "Mucho", value: 3 },
  ],
  yesNo: [
    { label: "No", value: 0 },
    { label: "Sí", value: 3 },
  ],
  membership: [
    { label: "No", value: 0 },
    { label: "No estoy seguro", value: 1 },
    { label: "Sí", value: 3 },
  ],
  knowledge: [
    { label: "Es la primera vez que oigo hablar de ella", value: 0 },
    { label: "He oído hablar de ella, pero aún no podría explicarla", value: 1 },
    { label: "Podría explicarla si consulto el texto", value: 2 },
    { label: "Podría explicarla con mis palabras sin consultar nada", value: 3 },
  ],
  readiness: [
    { label: "Primero necesitaría ver cómo se hace", value: 0 },
    { label: "Necesitaría ayuda paso a paso", value: 1 },
    { label: "Me bastaría con un poco de orientación", value: 2 },
    { label: "Podría hacerlo sin ayuda", value: 3 },
  ],
  accompaniment: [
    { label: "Por ahora no acompaño a nadie", value: 0 },
    { label: "He tenido conversaciones puntuales, sin darles seguimiento", value: 1 },
    { label: "Acabamos de empezar y ya acordamos volver a hablar", value: 2 },
    { label: "Sí, conversamos con regularidad", value: 3 },
  ],
  initiative: [
    { label: "Todavía no he participado", value: 0 },
    { label: "Estoy conversando sobre la idea", value: 1 },
    { label: "Estoy ayudando a ponerlo en marcha", value: 2 },
    { label: "Ya ayudé a iniciar uno", value: 3 },
  ],
};

export function getQuestionAnswerOptions(question: QuestionConfig) {
  return answerOptionsByType[question.responseType];
}

export const normalizedAnswerMaximum = 3;

export const scoringRules = {
  establishedAverage: 2,
  maxZeroAnswers: 1,
  criticalMinimumValue: 2,
};

export const stages: StageConfig[] = [
  {
    key: "explorando",
    name: "EXPLORANDO",
    topic: "Tus vínculos con IPC",
    role: "Visitante",
    shortRole: "Visitante",
    description:
      "Estás conociendo a la comunidad de IPC. Hay lugar para tus preguntas, estés donde estés en tu camino de fe.",
    formationInvitation:
      "Quizá te preguntes qué nos une como iglesia. Descubre por qué seguimos a Jesús y cómo puedes dar tus primeros pasos con nosotros.",
    recommendation:
      "Este domingo, preséntate a alguien de IPC y pregúntale por un Grupo Misional que puedas visitar.",
  },
  {
    key: "perteneciendo",
    name: "PERTENECIENDO",
    topic: "Tu participación en IPC",
    role: "Miembro",
    shortRole: "Miembro",
    description:
      "Has decidido ser parte de IPC y compartir la misión de la iglesia con otras personas.",
    formationInvitation:
      "Ya eres parte de esta familia. Descubre cómo podemos llevar juntos el amor de Jesús a nuestros vecinos y a las naciones.",
    recommendation:
      "Conversa con un líder de tu Grupo Misional sobre una necesidad que puedan atender juntos.",
  },
  {
    key: "sirviendo",
    name: "SIRVIENDO",
    topic: "Cómo sirves a otros",
    role: "Jugador de Equipo",
    shortRole: "Jugador de Equipo",
    description:
      "Ya sirves en un equipo de IPC. Al compartir tu tiempo y tus dones, acompañas a otros a seguir a Jesús.",
    formationInvitation:
      "Piensa en las personas que encuentras al servir. ¿Cómo puede tu equipo ayudarlas a conocer a Jesús y seguirlo?",
    recommendation:
      "Pregúntale a tu líder a quién podrías acompañar en sus primeros pasos de servicio.",
  },
  {
    key: "liderando",
    name: "LIDERANDO",
    topic: "Cómo acompañas a otros",
    role: "Lider / Coordinador",
    shortRole: "Lider",
    description:
      "Acompañas a otras personas y asumes responsabilidades en un grupo, equipo o ministerio.",
    formationInvitation:
      "Piensa en el grupo que acompañas. ¿Cómo le explicarías con tus propias palabras la misión que Jesús nos confió?",
    recommendation:
      "Invita a una persona de tu equipo a preparar y dirigir contigo su próxima reunión.",
  },
  {
    key: "multiplicando",
    name: "MULTIPLICANDO",
    topic: "La formación de nuevos líderes",
    role: "Mentor / Director",
    shortRole: "Mentor",
    description:
      "Estás formando líderes que a su vez pueden acompañar a otros a seguir a Jesús.",
    formationInvitation:
      "Trae a la mente a un líder que estás formando. ¿Cómo podrían hacer discípulos juntos en una comunidad donde aún no hay una iglesia?",
    recommendation:
      "Reúnete con un líder que estés formando y oren por una comunidad donde puedan iniciar un nuevo grupo.",
  },
];

export const membershipQuestionId = 10;

export const questions: QuestionConfig[] = [
  { id: 1, stage: "explorando", responseType: "occasions", text: "En las últimas cuatro semanas, ¿cuántas veces asististe a la reunión del domingo en IPC?" },
  { id: 2, stage: "explorando", responseType: "yesNo", text: "¿Has participado en alguna actividad de IPC fuera de la reunión del domingo, como un Grupo Misional?" },
  { id: 3, stage: "explorando", responseType: "connections", text: "¿Cómo es tu relación con las personas de IPC?" },
  { id: 4, stage: "explorando", responseType: "yesNo", text: "Si hoy necesitaras apoyo, ¿sabrías con quién hablar en IPC?" },
  { id: 5, stage: "explorando", responseType: "interest", critical: true, text: "¿Cuánto interés tienes en crecer en tu fe junto a la comunidad de IPC?" },

  { id: 6, stage: "perteneciendo", responseType: "knowledge", text: "¿Qué tan bien conoces la misión de IPC, es decir, para qué existimos?" },
  { id: 7, stage: "perteneciendo", responseType: "knowledge", text: "¿Qué tan bien conoces la visión de IPC, es decir, hacia dónde vamos?" },
  { id: 8, stage: "perteneciendo", responseType: "yesNo", text: "¿Has participado en la orientación para conocer nuestra iglesia, como «Conoce IPC» o «Quiénes somos»?" },
  { id: 9, stage: "perteneciendo", responseType: "yesNo", text: "¿Has conversado con un pastor sobre lo que significa ser miembro de IPC?" },
  { id: membershipQuestionId, stage: "perteneciendo", responseType: "membership", critical: true, text: "¿Actualmente eres miembro formal de IPC?" },

  { id: 11, stage: "sirviendo", responseType: "yesNo", critical: true, text: "¿Tienes una tarea regular en algún equipo o ministerio de IPC?" },
  { id: 12, stage: "sirviendo", responseType: "frequency", text: "Cuando aceptas una tarea, ¿con qué frecuencia cumples lo acordado?" },
  { id: 13, stage: "sirviendo", responseType: "occasions", text: "En el último mes, ¿cuántas veces usaste algo que sabes hacer para ayudar a otra persona?" },
  { id: 14, stage: "sirviendo", responseType: "occasions", text: "En el último mes, ¿cuántas veces te acercaste a saludar a alguien nuevo en IPC?" },
  { id: 15, stage: "sirviendo", responseType: "occasions", text: "En los últimos tres meses, ¿cuántas veces participaste en una actividad de servicio o misión fuera de la iglesia?" },

  { id: 16, stage: "liderando", responseType: "readiness", text: "¿Cuánta ayuda necesitarías para organizar una actividad de tu iglesia?" },
  { id: 17, stage: "liderando", responseType: "readiness", text: "¿Cuánta ayuda necesitarías para guiar una conversación en grupo sobre un pasaje bíblico?" },
  { id: 18, stage: "liderando", responseType: "occasions", text: "En los últimos tres meses, ¿cuántas veces ayudaste a alguien nuevo a integrarse a un grupo de IPC?" },
  { id: 19, stage: "liderando", responseType: "accompaniment", critical: true, text: "¿Estás acompañando a alguien para que crezca en su fe?" },
  { id: 20, stage: "liderando", responseType: "readiness", text: "¿Cuánta ayuda necesitarías para repartir las tareas entre los miembros de un equipo?" },

  { id: 21, stage: "multiplicando", responseType: "yesNo", critical: true, text: "¿Has preparado a alguien para asumir una responsabilidad de liderazgo en la iglesia?" },
  { id: 22, stage: "multiplicando", responseType: "occasions", text: "En los últimos tres meses, ¿cuántas veces orientaste a un líder sobre cómo dirigir su equipo?" },
  { id: 23, stage: "multiplicando", responseType: "readiness", text: "¿Cuánta ayuda necesitarías para dirigir un ministerio de la iglesia?" },
  { id: 24, stage: "multiplicando", responseType: "initiative", text: "¿Hasta qué punto has participado en la creación de un nuevo grupo o equipo en la iglesia?" },
  { id: 25, stage: "multiplicando", responseType: "readiness", text: "¿Cuánta ayuda necesitarías para orientar a alguien que quiere descubrir sus dones?" },
];

export const criticalQuestionIds = questions.filter(q => q.critical).map(q => q.id);

export const followUpStatuses = [
  "Nuevo",
  "Contactar",
  "Contactado",
  "En proceso",
  "Proximo paso completado",
  "Sin seguimiento por ahora",
] as const;
