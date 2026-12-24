import {
  criticalQuestionIds,
  normalizedAnswerMaximum,
  questions,
  scoringRules,
  stages,
  type AnswerValue,
  type StageKey,
} from "@/config/discipleship";

export type AnswerMap = Record<number, AnswerValue>;

export type StageScore = {
  stage: StageKey;
  total: number;
  average: number;
  percentage: number;
  zeros: number;
  criticalMet: boolean;
  established: boolean;
};

export type AssessmentResult = {
  currentStage: StageKey;
  stageName: string;
  role: string;
  description: string;
  nextStep: string;
  strengths: string[];
  growthAreas: string[];
  stageScores: Record<StageKey, StageScore>;
  advancedStrength?: string;
};

export function calculateAssessmentResult(answers: AnswerMap): AssessmentResult {
  const stageScores = stages.reduce((acc, stage) => {
    const stageQuestions = questions.filter((question) => question.stage === stage.key);
    const values = stageQuestions.map((question) => answers[question.id] ?? 0);
    const total = values.reduce<number>((sum, value) => sum + value, 0);
    const average = total / stageQuestions.length;
    const zeros = values.filter((value) => value === 0).length;
    const critical = stageQuestions.find((question) => criticalQuestionIds.includes(question.id));
    const criticalMet = critical ? (answers[critical.id] ?? 0) >= scoringRules.criticalMinimumValue : true;

    acc[stage.key] = {
      stage: stage.key,
      total,
      average: Number(average.toFixed(2)),
      percentage: Math.round((total / (stageQuestions.length * normalizedAnswerMaximum)) * 100),
      zeros,
      criticalMet,
      established:
        average >= scoringRules.establishedAverage &&
        zeros <= scoringRules.maxZeroAnswers &&
        criticalMet,
    };

    return acc;
  }, {} as Record<StageKey, StageScore>);

  let currentStage = stages[0].key;

  for (const stage of stages) {
    if (!stageScores[stage.key].established) {
      break;
    }
    currentStage = stage.key;
  }

  const currentStageIndex = stages.findIndex((stage) => stage.key === currentStage);
  const current = stages[currentStageIndex];
  const highestScored = [...stages].sort(
    (a, b) => stageScores[b.key].percentage - stageScores[a.key].percentage,
  )[0];
  const advancedStrength =
    stages.findIndex((stage) => stage.key === highestScored.key) > currentStageIndex + 1
      ? `También muestras fortalezas de la etapa «${highestScored.name.toLowerCase()}».`
      : undefined;

  return {
    currentStage,
    stageName: current.name,
    role: current.role,
    description: current.description,
    nextStep: chooseNextStep(currentStage, stageScores),
    strengths: identifyStrengths(stageScores, advancedStrength),
    growthAreas: identifyGrowthAreas(stageScores, currentStage),
    stageScores,
    advancedStrength,
  };
}

function chooseNextStep(currentStage: StageKey, scores: Record<StageKey, StageScore>) {
  const stage = stages.find((item) => item.key === currentStage)!;
  if (currentStage === "explorando" && scores.perteneciendo.percentage >= 55 && !scores.perteneciendo.criticalMet) {
    return "Conversa con un pastor o líder sobre tu proceso de pertenencia y lo que significa ser miembro de IPC.";
  }
  return stage.recommendation;
}

function identifyStrengths(scores: Record<StageKey, StageScore>, advancedStrength?: string) {
  const ordered = [...stages].sort((a, b) => scores[b.key].percentage - scores[a.key].percentage);
  const strengths: string[] = ordered
    .filter((stage) => scores[stage.key].percentage >= 60)
    .slice(0, 2)
    .map((stage) => {
      if (stage.key === "explorando") return "Estás dando pasos para conocer a la comunidad de IPC.";
      if (stage.key === "perteneciendo") return "Conoces la identidad de IPC y lo que significa comprometerte con la iglesia.";
      if (stage.key === "sirviendo") return "Tu disposición para servir fortalece a otras personas.";
      if (stage.key === "liderando") return "Sabes acompañar a otros y coordinar responsabilidades.";
      return "Puedes formar nuevos líderes.";
    });

  if (advancedStrength && !strengths.includes(advancedStrength)) {
    strengths.unshift(advancedStrength);
  }

  return strengths.length ? strengths.slice(0, 2) : ["Has dado un primer paso al reflexionar sobre tu camino de fe."];
}

function identifyGrowthAreas(scores: Record<StageKey, StageScore>, currentStage: StageKey) {
  const currentIndex = stages.findIndex((stage) => stage.key === currentStage);
  const next = stages[currentIndex + 1] ?? stages[currentIndex];
  const areas = [];

  if (!scores[next.key].criticalMet) {
    areas.push(next.recommendation);
  }
  if (scores[next.key].percentage < 67) {
    areas.push(`Conversa con tu líder sobre qué puedes practicar esta semana en la etapa «${next.name.toLowerCase()}».`);
  }

  return areas.length ? areas : ["Sigue acompañando a otros a participar en la misión de Dios."];
}
