import axios from "axios";

const NEWS_API_KEY = process.env.NEWS_API_KEY;

type NewsChunk = {
  text: string;
  source: string;
  sourceType: "news";
  date: string | null;
};

export async function fetchNewsChunks(
  athleteName: string
): Promise<NewsChunk[]> {
  if (!NEWS_API_KEY) {
    return [];
  }

  const to = new Date();
  const from = new Date();
  from.setFullYear(from.getFullYear() - 3);

  try {
    const res = await axios.get("https://newsapi.org/v2/everything", {
      params: {
        apiKey: NEWS_API_KEY,
        q: athleteName,
        from: from.toISOString().split("T")[0],
        to: to.toISOString().split("T")[0],
        language: "en",
        sortBy: "relevancy",
        pageSize: 100,
      },
    });

    const articles: Array<{
      url?: string;
      publishedAt?: string;
      content?: string | null;
      description?: string | null;
    }> = res.data.articles ?? [];

    const chunks: NewsChunk[] = [];

    for (const article of articles) {
      const body = `${article.content ?? ""} ${article.description ?? ""}`;
      const sentences = body.split(/(?<=[.!?])\s+/);

      const quotes = sentences.filter((sentence) => {
        const lower = sentence.toLowerCase();
        const hasKeyword =
          lower.includes(" said ") ||
          lower.includes(" told ") ||
          lower.includes(" according to ");
        const hasQuotes = /["“”]/.test(sentence);
        const hasNameNearby = lower.includes(athleteName.toLowerCase());
        return (hasKeyword || hasQuotes) && hasNameNearby;
      });

      for (const quote of quotes) {
        chunks.push({
          text: quote.trim(),
          source: article.url ?? "",
          sourceType: "news",
          date: article.publishedAt ?? null,
        });
      }
    }

    return chunks;
  } catch {
    return [];
  }
}


