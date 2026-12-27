import { describe, expect, it } from "vitest";
import { classifyReply, ReplyIntent } from "@/lib/replyClassifier";

const REPLIES: Record<ReplyIntent, string[]> = {
  positive: [
    "Sounds great, let's schedule a call",
    "I'm interested, tell me more",
    "Tenho interesse, pode me ligar?",
    "Temos muito interesse",
    "Estou interessada",
    "Estamos interessados, vamos marcar uma reunião",
  ],
  objection: ["We have no budget this year", "Maybe later", "Agora não é o momento", "Está muito caro"],
  negative: [
    "Not interested",
    "I'm not really interested, sorry",
    "We are not currently interested",
    "Não tenho interesse",
    "Não estou interessado",
    "Não estamos interessados no momento",
    "Não temos mais interesse",
    "Não, obrigado",
    "We're no longer interested",
    "We aren't interested",
    "No thanks",
    "No, thank you",
  ],
  ooo: ["I am out of the office until Monday", "Estou de férias, retorno em janeiro", "Resposta automática"],
  unsubscribe: ["Please unsubscribe me", "Remove me from this list", "Não me envie mais e-mails"],
  other: ["Who is this?", "", "   "],
};

describe("what a reply means", () => {
  const cases = Object.entries(REPLIES).flatMap(([intent, texts]) => texts.map((text) => [text, intent]));

  it.each(cases)("%j is %s", (text, intent) => {
    expect(classifyReply(text)).toBe(intent);
  });

  it("asking to leave the list wins over everything else in the text", () => {
    expect(classifyReply("Sounds interesting, but please unsubscribe me")).toBe("unsubscribe");
  });

  it("a missing reply has no meaning", () => {
    expect(classifyReply(null)).toBe("other");
  });
});
