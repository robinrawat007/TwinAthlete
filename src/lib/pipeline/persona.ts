import Anthropic from "@anthropic-ai/sdk";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  throw new Error("ANTHROPIC_API_KEY is not set");
}

const anthropic = new Anthropic({
  apiKey: ANTHROPIC_API_KEY,
});

export type PersonaJSON = {
  communicationStyle: {
    sentenceLength: string | null;
    vocabularyLevel: string | null;
    signaturePhrases: string[];
    speakingPace: string | null;
  };
  coreWorldview: {
    primaryValues: string[];
    recurringThemes: string[];
    lifePhilosophySummary: string | null;
  };
  knownOpinions: Array<{
    topic: string;
    stance: string;
    sourceQuote: string;
  }>;
  emotionalSignature: {
    prideExpression: string | null;
    frustrationExpression: string | null;
    motivationStyle: string | null;
  };
  mentorFramework: {
    name: string | null;
    corePrinciples: string[];
    dailyHabits: string[];
    challengeStyle: string | null;
  };
  careerTimeline: Array<{
    phase: string;
    years: string;
    keyEvents: string[];
  }>;
  avoidTopics: string[];
  dataSourcesUsed: string[];
  dataQualityScore: number;
};

function minimalPersonaJSON(): PersonaJSON {
  return {
    communicationStyle: {
      sentenceLength: null,
      vocabularyLevel: null,
      signaturePhrases: [],
      speakingPace: null,
    },
    coreWorldview: {
      primaryValues: [],
      recurringThemes: [],
      lifePhilosophySummary: null,
    },
    knownOpinions: [],
    emotionalSignature: {
      prideExpression: null,
      frustrationExpression: null,
      motivationStyle: null,
    },
    mentorFramework: {
      name: null,
      corePrinciples: [],
      dailyHabits: [],
      challengeStyle: null,
    },
    careerTimeline: [],
    avoidTopics: [],
    dataSourcesUsed: [],
    dataQualityScore: 0,
  };
}

export async function extractPersonaJSON(
  athleteName: string,
  topChunks: string[]
): Promise<PersonaJSON> {
  if (!topChunks.length) {
    return minimalPersonaJSON();
  }

  const joined = topChunks.join("\n\n");

  const prompt = [
    `Analyse the following text samples from ${athleteName}'s documented public record. Extract a structured personality profile in JSON. Only include opinions and traits clearly evidenced in the provided text. Never invent traits. If you cannot determine a field, set it to null. Return only valid JSON — no preamble, no explanation.`,
    "",
    "The JSON must contain: communicationStyle (sentenceLength, vocabularyLevel, signaturePhrases array, speakingPace), coreWorldview (primaryValues array, recurringThemes array, lifePhilosophySummary), knownOpinions (array of objects with topic/stance/sourceQuote — evidence required for every entry), emotionalSignature (prideExpression, frustrationExpression, motivationStyle), mentorFramework (name, corePrinciples array, dailyHabits array, challengeStyle), careerTimeline (array of phase/years/keyEvents), avoidTopics array, dataSourcesUsed array, dataQualityScore number.",
    "",
    "Text samples:",
    joined,
  ].join("\n");

  try {
    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      temperature: 0,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = response.content[0];
    const text =
      content.type === "text"
        ? content.text
        : "{" + JSON.stringify(content) + "}";

    const parsed = JSON.parse(text) as Partial<PersonaJSON>;
    const base = minimalPersonaJSON();

    return {
      ...base,
      ...parsed,
      communicationStyle: {
        ...base.communicationStyle,
        ...(parsed.communicationStyle ?? {}),
      },
      coreWorldview: {
        ...base.coreWorldview,
        ...(parsed.coreWorldview ?? {}),
      },
      emotionalSignature: {
        ...base.emotionalSignature,
        ...(parsed.emotionalSignature ?? {}),
      },
      mentorFramework: {
        ...base.mentorFramework,
        ...(parsed.mentorFramework ?? {}),
      },
    };
  } catch {
    return minimalPersonaJSON();
  }
}


