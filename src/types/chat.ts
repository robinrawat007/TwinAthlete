export type ChatMessage = {
  id: string;
  role: "user" | "athlete";
  content: string;
};

export type ChatMode = "chat" | "mentor" | "battle" | "timemachine" | "wwad";

