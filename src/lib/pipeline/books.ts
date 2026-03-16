import axios from "axios";

type BookChunk = {
  text: string;
  source: string;
  sourceType: "book";
  date: string | null;
};

export async function fetchBookChunks(
  athleteName: string
): Promise<BookChunk[]> {
  try {
    const res = await axios.get(
      "https://www.googleapis.com/books/v1/volumes",
      {
        params: {
          q: `inauthor:${athleteName}`,
          maxResults: 3,
        },
      }
    );

    const items: Array<{
      volumeInfo?: {
        title?: string;
        publishedDate?: string;
        description?: string;
      };
    }> = res.data.items ?? [];

    const chunks: BookChunk[] = [];

    for (const item of items) {
      const info = item.volumeInfo;
      if (!info || !info.description) continue;

      chunks.push({
        text: info.description,
        source: info.title ?? "",
        sourceType: "book",
        date: info.publishedDate ?? null,
      });
    }

    return chunks;
  } catch {
    return [];
  }
}


