import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";

const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
const PINECONE_INDEX_NAME =
  process.env.PINECONE_INDEX_NAME || "twinathlete";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Environment variables checked inside getter functions

let _pinecone: Pinecone | null = null;
function getPinecone(): Pinecone {
  if (!PINECONE_API_KEY) throw new Error("PINECONE_API_KEY is not set");
  if (!_pinecone) _pinecone = new Pinecone({ apiKey: PINECONE_API_KEY });
  return _pinecone;
}

let _openai: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not set");
  if (!_openai) _openai = new OpenAI({ apiKey: OPENAI_API_KEY });
  return _openai;
}

type ChunkInput = {
  text: string;
  source: string;
  sourceType: string;
  date: string | null;
};

export async function storeChunks(
  athleteSlug: string,
  chunks: ChunkInput[]
): Promise<void> {
  if (!chunks.length) return;

  const index = getPinecone().index(PINECONE_INDEX_NAME);
  const namespace = index.namespace(athleteSlug);

  const texts = chunks.map((chunk) => chunk.text);

  const embeddingsResponse = await getOpenAI().embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
  });

  const vectors = embeddingsResponse.data.map((item, i) => ({
    id: `${athleteSlug}-${Date.now()}-${i}`,
    values: item.embedding,
    metadata: {
      text: chunks[i]?.text || "",
      source: chunks[i]?.source || "",
      sourceType: chunks[i]?.sourceType || "",
      date: chunks[i]?.date || "",
    },
  }));

  await namespace.upsert(vectors as any);
}

export async function retrieveChunks(
  athleteSlug: string,
  query: string,
  topK = 6
): Promise<string[]> {
  try {
    if (!query.trim()) {
      return [];
    }

    const index = getPinecone().index(PINECONE_INDEX_NAME);
    const namespace = index.namespace(athleteSlug);

    const embeddingResponse = await getOpenAI().embeddings.create({
      model: "text-embedding-3-small",
      input: [query],
    });

    const [vector] = embeddingResponse.data;

    if (!vector) {
      return [];
    }

    const results = await namespace.query({
      topK,
      vector: vector.embedding,
      includeMetadata: true,
    });

    if (!results.matches || results.matches.length === 0) {
      return [];
    }

    const sorted = [...results.matches].sort(
      (a, b) => (b.score ?? 0) - (a.score ?? 0)
    );

    return sorted
      .map((match) => (match.metadata as { text?: string } | undefined)?.text)
      .filter((text): text is string => typeof text === "string" && text.length > 0);
  } catch {
    return [];
  }
}

export async function deleteNamespace(athleteSlug: string): Promise<void> {
  const index = getPinecone().index(PINECONE_INDEX_NAME);
  const namespace = index.namespace(athleteSlug);
  await namespace.deleteAll();
}


