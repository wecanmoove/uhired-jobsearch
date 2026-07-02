import { NextResponse } from "next/server";
import { generateText, parseJson } from "@/lib/claude";

export interface Question {
  id: number;
  type: "behavioral" | "technical" | "situational";
  question: string;
  rationale: string;
}

export async function POST(req: Request) {
  try {
    const { jobDescription, resume } = await req.json();
    if (!jobDescription?.trim()) {
      return NextResponse.json(
        { error: "jobDescription is required" },
        { status: 400 }
      );
    }

    const prompt = `You are an expert interview coach. Based on the job description${
      resume ? " and the candidate's resume" : ""
    } below, generate 8 likely interview questions: a mix of behavioral, technical, and situational. For each, explain briefly why the interviewer would ask it.

JOB DESCRIPTION:
${jobDescription}
${resume ? `\nCANDIDATE RESUME:\n${resume}` : ""}

Respond with ONLY a JSON array of objects: [{"id": 1, "type": "behavioral"|"technical"|"situational", "question": "...", "rationale": "..."}]`;

    const text = await generateText(prompt);
    const questions = parseJson<Question[]>(text);
    return NextResponse.json({ questions });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
