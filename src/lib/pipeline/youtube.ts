import axios from "axios";
import { YoutubeTranscript } from "youtube-transcript";

const YOUTUBE_API_KEY = process.env.YOUTUBE_DATA_API_KEY;

type YoutubeChunk = {
  text: string;
  source: string;
  sourceType: "youtube";
  date: string | null;
};

export async function fetchYoutubeChunks(
  athleteName: string
): Promise<YoutubeChunk[]> {
  if (!YOUTUBE_API_KEY) {
    return [];
  }

  const queries = [
    `${athleteName} interview`,
    `${athleteName} press conference`,
    `${athleteName} documentary`,
    `${athleteName} podcast`,
  ];

  const videoIds = new Set<string>();

  for (const q of queries) {
    const res = await axios.get("https://www.googleapis.com/youtube/v3/search", {
      params: {
        key: YOUTUBE_API_KEY,
        part: "snippet",
        q,
        type: "video",
        maxResults: 20,
      },
    });

    const items: Array<{ id?: { videoId?: string } }> = res.data.items ?? [];

    for (const item of items) {
      const id = item.id?.videoId;
      if (id) {
        videoIds.add(id);
      }
    }
  }

  const chunks: YoutubeChunk[] = [];

  for (const videoId of Array.from(videoIds)) {
    try {
      const transcript = await YoutubeTranscript.fetchTranscript(videoId);

      const text = transcript.map((t) => t.text).join(" ");
      const wordCount = text.split(/\s+/).filter(Boolean).length;

      if (wordCount < 500) {
        continue;
      }

      chunks.push({
        text,
        source: `https://www.youtube.com/watch?v=${videoId}`,
        sourceType: "youtube",
        date: null,
      });
    } catch {
      // Skip videos without transcripts or on API failure
    }
  }

  return chunks;
}


