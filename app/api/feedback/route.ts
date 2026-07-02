import { NextResponse } from "next/server";
import { getClient, parseJson, MODEL } from "@/lib/gemini";

export interface Feedback {
  score: number; // 1-10
  strengths: string[];
  improvements: string[];
  suggestedAnswer: string;
}

export async function POST(req: Request) {
  try {
    const { question, answer, jobDescription } = await req.json();
    if (!question?.trim() || !answer?.trim()) {
      return NextResponse.json(
        { error: "question and answer are required" },
        { status: 400 }
      );
    }

    const ai = getClient();
    const prompt = `You are an expert interview coach evaluating a candidate's answer in a mock interview.

JOB DESCRIPTION (context):
${jobDescription ?? "(not provided)"}

INTERVIEW QUESTION:
${question}

CANDIDATE'S ANSWER:
${answer}

Evaluate the answer. Respond with ONLY a JSON object:
{"score": <1-10>, "strengths": ["..."], "improvements": ["..."], "suggestedAnswer": "<a concise stronger example answer>"}`;

    const res = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });
    const feedback = parseJson<Feedback>(res.text ?? "");
    return NextResponse.json({ feedback });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
