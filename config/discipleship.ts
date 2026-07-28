export type StageKey =
  | "explorando"
  | "perteneciendo"
  | "sirviendo"
  | "liderando"
  | "multiplicando";

export type AnswerValue = 0 | 1 | 2 | 3;
export type ResponseType = "frequency" | "yesNo" | "readiness";
export type AnswerOption = { label: string; value: AnswerValue };

export type StageConfig = {
  key: StageKey;
  name: string;
  role: string;
  shortRole: string;
  description: string;
  recommendation: string;
};

export type QuestionConfig = {
  id: number;
  stage: StageKey;
  text: string;
  responseType?: ResponseType;
  critical?: boolean;
};

export const answerOptionsByType: Record<ResponseType, AnswerOption[]> = {
  frequency: [
    { label: "Todavia no", value: 0 },
    { label: "Estoy comenzando", value: 1 },
    { label: "Lo hago regularmente", value: 2 },
    { label: "Tambien ayudo a otros a hacerlo", value: 3 },
  ],
  yesNo: [
    { label: "No", value: 0 },
    { label: "Si", value: 3 },
  ],
  readiness: [
    { label: "Todavia no", value: 0 },
    { label: "Estoy aprendiendo", value: 1 },
    { label: "Puedo hacerlo con acompanamiento", value: 2 },
    { label: "Puedo hacerlo con confianza", value: 3 },
  ],
};

export const answerOptions = answerOptionsByType.frequency;

export function getQuestionAnswerOptions(question: QuestionConfig) {
  return answerOptionsByType[question.responseType ?? "frequency"];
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
    role: "Visitante",
    shortRole: "Visitante",
    description:
      "Esta conociendo la iglesia, asistiendo a reuniones, Grupos Misionales, ministerios o eventos, y comenzando relaciones con la comunidad de IPC.",
    recommendation:
      "Participar regularmente los domingos, asistir a un Grupo Misional o evento y comenzar una relacion con un lider o miembro de IPC.",
  },
  {
    key: "perteneciendo",
    name: "PERTENECIENDO",
    role: "Miembro",
    shortRole: "Miembro",
    description:
      "Comprende la mision, vision, valores y estrategia misional de IPC, ha completado el proceso de integracion y ha decidido comprometerse formalmente con la iglesia.",
    recommendation:
      "Completar \"Quienes Somos\", conversar con un pastor y avanzar en el proceso formal de membresia.",
  },
  {
    key: "sirviendo",
    name: "SIRVIENDO",
    role: "Jugador de Equipo",
    shortRole: "Jugador de Equipo",
    description:
      "Participa regularmente en un ministerio y sirve con generosidad, hospitalidad, fidelidad y responsabilidad.",
    recommendation:
      "Integrarse regularmente a un equipo de servicio y recibir acompanamiento de un Jugador de Equipo o lider.",
  },
  {
    key: "liderando",
    name: "LIDERANDO",
    role: "Lider / Coordinador",
    shortRole: "Lider",
    description:
      "Coordina personas o responsabilidades, facilita un Grupo Misional, dirige un ministerio, organiza eventos o ayuda a desarrollar a otros.",
    recommendation:
      "Recibir entrenamiento, coordinar una responsabilidad definida y comenzar a desarrollar intencionalmente a otra persona.",
  },
  {
    key: "multiplicando",
    name: "MULTIPLICANDO",
    role: "Mentor / Director",
    shortRole: "Mentor",
    description:
      "Forma nuevos lideres, dirige equipos, reproduce ministerios y acompana intencionalmente a otros para que descubran y cumplan su llamado.",
    recommendation:
      "Mentorear lideres, reproducir equipos o grupos y colaborar en el desarrollo de nuevos ministerios o iniciativas misionales.",
  },
];

export const criticalQuestionIds = [5, 10, 11, 19, 21];

export const questions: QuestionConfig[] = [
  { id: 1, stage: "explorando", text: "Asisto a las reuniones dominicales de IPC." },
  { id: 2, stage: "explorando", responseType: "yesNo", text: "He participado en un Grupo Misional, ministerio o evento de IPC." },
  { id: 3, stage: "explorando", text: "Estoy comenzando a conocer personalmente a otras personas de la iglesia." },
  { id: 4, stage: "explorando", responseType: "yesNo", text: "Se con quien hablar cuando necesito oracion, ayuda o acompanamiento." },
  { id: 5, stage: "explorando", critical: true, text: "Deseo conocer mas acerca de IPC y crecer junto a esta comunidad." },
  { id: 6, stage: "perteneciendo", responseType: "readiness", text: "Puedo explicar de manera sencilla la mision de IPC." },
  { id: 7, stage: "perteneciendo", responseType: "readiness", text: "Conozco la vision, los valores y la estrategia misional de IPC." },
  { id: 8, stage: "perteneciendo", responseType: "yesNo", text: "He participado en la orientacion \"Quienes Somos\" o en el proceso de membresia." },
  { id: 9, stage: "perteneciendo", responseType: "yesNo", text: "He tenido una conversacion o entrevista pastoral acerca de mi compromiso con la iglesia." },
  { id: 10, stage: "perteneciendo", responseType: "yesNo", critical: true, text: "Me he comprometido formalmente como miembro de IPC." },
  { id: 11, stage: "sirviendo", responseType: "yesNo", critical: true, text: "Sirvo regularmente en un equipo, ministerio o actividad de IPC." },
  { id: 12, stage: "sirviendo", text: "Cuando me comprometo con una responsabilidad, procuro cumplirla con fidelidad." },
  { id: 13, stage: "sirviendo", text: "Uso mis dones, tiempo y recursos para beneficiar a otras personas." },
  { id: 14, stage: "sirviendo", text: "Procuro recibir y tratar a otros con generosidad y hospitalidad." },
  { id: 15, stage: "sirviendo", text: "Participo de alguna manera en evangelismo, misiones o servicio a la comunidad." },
  { id: 16, stage: "liderando", responseType: "readiness", text: "Puedo coordinar una responsabilidad, actividad o pequeno equipo." },
  { id: 17, stage: "liderando", responseType: "readiness", text: "Puedo facilitar una conversacion, reunion o ensenanza sencilla." },
  { id: 18, stage: "liderando", text: "Ayudo a personas nuevas a integrarse y encontrar su proximo paso." },
  { id: 19, stage: "liderando", critical: true, text: "Estoy desarrollando o acompanando intencionalmente a otra persona." },
  { id: 20, stage: "liderando", responseType: "readiness", text: "Puedo comunicar instrucciones, delegar responsabilidades y dar seguimiento." },
  { id: 21, stage: "multiplicando", responseType: "yesNo", critical: true, text: "He ayudado a preparar a otra persona para asumir una responsabilidad de liderazgo." },
  { id: 22, stage: "multiplicando", text: "Acompano regularmente a lideres o servidores para ayudarles a crecer." },
  { id: 23, stage: "multiplicando", responseType: "readiness", text: "Puedo dirigir un equipo o ministerio sin depender constantemente de supervision." },
  { id: 24, stage: "multiplicando", text: "Estoy ayudando a reproducir un grupo, equipo, ministerio o nueva iniciativa." },
  { id: 25, stage: "multiplicando", responseType: "readiness", text: "Tengo claridad sobre mi llamado y ayudo a otros a descubrir el suyo." },
];

export const followUpStatuses = [
  "Nuevo",
  "Contactar",
  "Contactado",
  "En proceso",
  "Proximo paso completado",
  "Sin seguimiento por ahora",
] as const;
