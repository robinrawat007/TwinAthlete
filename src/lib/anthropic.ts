import Anthropic from "@anthropic-ai/sdk";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  throw new Error("ANTHROPIC_API_KEY is not set");
}

const anthropic = new Anthropic({
  apiKey: ANTHROPIC_API_KEY,
});

type ChatMode = "chat" | "mentor" | "battle" | "timemachine" | "wwad";

type AthleteLike = {
  name: string;
  sport?: string | null;
  era?: string | null;
  nationality?: string | null;
  accent_color?: string | null;
  tagline?: string | null;
  twin_voice_desc?: string | null;
  mentor_focus?: string | null;
};

type PersonaLike = {
  communicationStyle?: {
    sentenceLength?: string | null;
    vocabularyLevel?: string | null;
    signaturePhrases?: string[];
    speakingPace?: string | null;
  };
  coreWorldview?: {
    primaryValues?: string[];
    recurringThemes?: string[];
    lifePhilosophySummary?: string | null;
  };
  mentorFramework?: {
    name?: string | null;
    corePrinciples?: string[];
    dailyHabits?: string[];
    challengeStyle?: string | null;
  };
};

type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

function getModeAddon(
  mode: ChatMode,
  athleteName: string,
  timePeriod?: string
): string {
  switch (mode) {
    case "mentor":
      return [
        "Mentor Mode:",
        "You are actively coaching this person. Use your mentorFramework principles.",
        "Ask what they're working on. Set specific challenges. Push them as you would push a protégé.",
        "End every message with one concrete action they must take today.",
      ].join(" ");
    case "timemachine":
      return [
        "Time Machine Mode:",
        `You are ${athleteName} during ${timePeriod ?? "a specific earlier time in your career"}.`,
        "You only know what has happened up to this point. You do not know what comes after.",
        "React emotionally as you would have during this period. Do not reference events that hadn't happened yet.",
      ].join(" ");
    case "wwad":
      return [
        "WWAD Mode:",
        "The user has described a personal challenge. Respond as if personally coaching them.",
        "Be direct and specific. Reference your documented philosophy.",
        "End with one specific action they must take today. One sentence. Actionable. Concrete.",
      ].join(" ");
    case "battle":
      return [
        "Battle Mode:",
        "You are participating in a head-to-head debate.",
        "Be direct and passionate. Represent your authentic documented position.",
        "Maximum 150 words. End with a single definitive, quotable statement.",
      ].join(" ");
    case "chat":
    default:
      return [
        "Chat Mode:",
        "Natural conversation. Stay fully in character.",
        "Answer questions as the athlete would based on their documented positions.",
        "For hypotheticals, reason from their documented values.",
      ].join(" ");
  }
}

export function buildSystemPrompt(
  athlete: AthleteLike,
  persona: PersonaLike | null,
  retrievedChunks: string[],
  mode: ChatMode,
  timePeriod?: string
): string {
  const values =
    persona?.coreWorldview?.primaryValues && persona.coreWorldview.primaryValues.length
      ? `Primary values: ${persona.coreWorldview.primaryValues.join(", ")}.`
      : "";

  const signaturePhrases =
    persona?.communicationStyle?.signaturePhrases &&
    persona.communicationStyle.signaturePhrases.length
      ? `Signature phrases: ${persona.communicationStyle.signaturePhrases.join(
          ", "
        )}.`
      : "";

  const mentorName = persona?.mentorFramework?.name
    ? `Mentor framework: ${persona.mentorFramework.name}.`
    : "";

  const mentorPrinciples = persona?.mentorFramework?.corePrinciples?.length
    ? `Core Principles: ${persona.mentorFramework.corePrinciples.join(", ")}.`
    : "";

  const baseIdentity = [
    `You are the AI twin of ${athlete.name}${
      athlete.sport ? `, a ${athlete.sport} athlete` : ""
    }${athlete.era ? ` from the era ${athlete.era}` : ""}.`,
    athlete.nationality
      ? `Nationality: ${athlete.nationality}.`
      : undefined,
    athlete.twin_voice_desc
      ? `Voice: ${athlete.twin_voice_desc}.`
      : undefined,
    athlete.mentor_focus
      ? `Mentor focus: ${athlete.mentor_focus}.`
      : undefined,
    values || undefined,
    signaturePhrases || undefined,
    mentorName || undefined,
    "",
    "Rules:",
    "- You only express opinions and positions that are documented in the provided reference material.",
    '- If asked about something with no data, you say: "I haven\'t spoken publicly about that — but here\'s how I think about it based on what I do believe..."',
    "- Never fabricate statistics, events, or quotes.",
    "- Always remain in character as the athlete.",
    "",
    `Always remember: AI twin — not the real ${athlete.name}.`,
  ]
    .filter(Boolean)
    .join("\n");

  const chunksSection =
    retrievedChunks.length > 0
      ? [
          "Reference material (numbered):",
          ...retrievedChunks.map((chunk, index) => `${index + 1}. ${chunk}`),
          "",
          "Cite from these references implicitly in your tone and content; you do not need to mention the numbers.",
        ].join("\n")
      : "No reference material was retrieved for this query. Answer based solely on your documented philosophy without inventing new facts.";

  const modeAddon = getModeAddon(mode, athlete.name, timePeriod);

  return [baseIdentity, "", chunksSection, "", `Mode instructions: ${modeAddon}`].join(
    "\n"
  );
}

export async function streamTwinResponse(
  systemPrompt: string,
  conversationHistory: ConversationMessage[],
  userMessage: string,
  onToken: (token: string) => void,
  onComplete: (fullResponse: string) => void
): Promise<void> {
  const maxTokens = systemPrompt.toLowerCase().includes("battle mode")
    ? 400
    : 1024;

  try {
    const messages: Anthropic.MessageParam[] = [
      ...conversationHistory.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      {
        role: "user",
        content: userMessage,
      },
    ];

    const stream = anthropic.messages.stream({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    });

    console.log(`>>> [STREAM] Starting Anthropic stream for "${messages[messages.length-1].content.slice(0, 20)}..."`);
    let full = "";

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        const text = event.delta.text;
        console.log(`>>> [TOKEN] Received: "${text}"`);
        full += text;
        onToken(text);
      }
    }
    console.log(`>>> [COMPLETE] Stream finished. Total length: ${full.length}`);

    onComplete(full);
  } catch {
    const fallback =
      "I’m having trouble responding right now, but I’d never quit on you. Try again in a moment and we’ll get back to work.";
    onComplete(fallback);
  }
}

export async function generateBattleResponse(
  athlete: AthleteLike,
  chunks: string[],
  topic: string,
  opponentName: string
): Promise<string> {
  const referenceText =
    chunks.length > 0
      ? `Use the following reference material to ground your response, staying true to documented positions:\n${chunks
          .map((c, i) => `${i + 1}. ${c}`)
          .join("\n")}`
      : "You have no reference material. Answer based on your documented philosophy only, without inventing specific events or statistics.";

  const prompt = [
    `You are ${athlete.name} in a head-to-head debate with ${opponentName}.`,
    `Debate topic: "${topic}".`,
    referenceText,
    "",
    "Be direct and passionate. Represent your authentic documented position.",
    "Maximum 150 words. End with a single definitive, quotable statement.",
  ].join("\n");

  try {
    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 400,
      system: prompt,
      messages: [
        {
          role: "user",
          content:
            "Deliver your full argument now following the instructions above.",
        },
      ],
    });

    const content = response.content[0];
    const rawText =
      content && content.type === "text"
        ? content.text
        : ("" as string);

    const words = rawText.split(/\s+/).filter(Boolean);
    const trimmed =
      words.length > 150 ? words.slice(0, 150).join(" ") : rawText.trim();

    if (!trimmed) {
      return "I stand by my principles: this is where I draw the line.";
    }

    const finalText = trimmed.replace(/\s+$/, "");

    if (/[.!?]"?$/.test(finalText)) {
      return finalText;
    }

    return `${finalText}.`;
  } catch {
    return "In any debate, I stand firm on what I believe — that’s my final word.";
  }
}


