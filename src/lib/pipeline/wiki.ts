import axios from "axios";

type WikiChunk = {
  text: string;
  source: string;
  sourceType: "wikipedia";
  date: string | null;
};

function stripMarkup(text: string): string {
  return text.replace(/\[[^\]]*\]/g, "").replace(/<{1}[^>]*>{1}/g, "");
}

export async function fetchWikiChunks(
  athleteName: string
): Promise<WikiChunk[]> {
  const title = encodeURIComponent(athleteName);

  try {
    const res = await axios.get(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${title}`
    );

    const extract: string = res.data.extract ?? "";

    if (!extract) {
      return [];
    }

    return [
      {
        text: stripMarkup(extract),
        source: res.data.content_urls?.desktop?.page ?? "",
        sourceType: "wikipedia",
        date: null,
      },
    ];
  } catch {
    return [];
  }
}


