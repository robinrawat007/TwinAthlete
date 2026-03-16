type Chunk = {
  text: string;
  tokenCount: number;
};

function approximateTokens(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function chunkText(text: string, maxTokens = 400, overlap = 50): Chunk[] {
  if (!text.trim()) {
    return [];
  }

  const words = text.split(/\s+/).filter(Boolean);
  const chunks: Chunk[] = [];

  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + maxTokens, words.length);
    const slice = words.slice(start, end);
    const chunkTextValue = slice.join(" ");
    const tokenCount = approximateTokens(chunkTextValue);

    chunks.push({
      text: chunkTextValue,
      tokenCount,
    });

    if (end === words.length) {
      break;
    }

    start = end - overlap;
    if (start < 0) start = 0;
  }

  return chunks;
}


