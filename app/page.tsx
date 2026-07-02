"use client";

import { useState } from "react";

interface Question {
  id: number;
  type: string;
  question: string;
  rationale: string;
}

interface Feedback {
  score: number;
  strengths: string[];
  improvements: string[];
  suggestedAnswer: string;
}

interface AnswerRecord {
  question: Question;
  answer: string;
  feedback: Feedback;
}

type Stage = "setup" | "interview" | "summary";

export default function Home() {
  const [stage, setStage] = useState<Stage>("setup");
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState("");
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startInterview() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, resume }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setQuestions(data.questions);
      setStage("interview");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswer() {
    setLoading(true);
    setError("");
    try {
      const q = questions[current];
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q.question, answer, jobDescription }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFeedback(data.feedback);
      setRecords([...records, { question: q, answer, feedback: data.feedback }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function nextQuestion() {
    setFeedback(null);
    setAnswer("");
    if (current + 1 >= questions.length) {
      setStage("summary");
    } else {
      setCurrent(current + 1);
    }
  }

  const avgScore =
    records.length > 0
      ? (records.reduce((s, r) => s + r.feedback.score, 0) / records.length).toFixed(1)
      : "—";

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          uHired <span className="text-indigo-500">Job Search</span>
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          AI-powered interview prep for your dream job
        </p>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {stage === "setup" && (
        <section className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Job description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={8}
              placeholder="Paste the job posting here…"
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              Your resume <span className="text-gray-400">(optional)</span>
            </label>
            <textarea
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              rows={6}
              placeholder="Paste your resume text for more personalized questions…"
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-900"
            />
          </div>
          <button
            onClick={startInterview}
            disabled={loading || !jobDescription.trim()}
            className="w-full rounded-lg bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Generating questions…" : "Start mock interview"}
          </button>
        </section>
      )}

      {stage === "interview" && questions[current] && (
        <section className="space-y-4">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>
              Question {current + 1} of {questions.length}
            </span>
            <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
              {questions[current].type}
            </span>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <p className="font-medium">{questions[current].question}</p>
            <p className="mt-2 text-xs text-gray-500">
              Why they ask: {questions[current].rationale}
            </p>
          </div>

          {!feedback ? (
            <>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={6}
                placeholder="Type your answer as if you were in the interview…"
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-900"
              />
              <button
                onClick={submitAnswer}
                disabled={loading || !answer.trim()}
                className="w-full rounded-lg bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Evaluating…" : "Submit answer"}
              </button>
            </>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-2xl font-bold text-indigo-600">
                    {feedback.score}/10
                  </span>
                  <span className="text-sm text-gray-500">answer score</span>
                </div>
                <h3 className="text-sm font-semibold text-green-700 dark:text-green-400">
                  Strengths
                </h3>
                <ul className="mb-3 list-inside list-disc text-sm">
                  {feedback.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
                <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                  Improvements
                </h3>
                <ul className="mb-3 list-inside list-disc text-sm">
                  {feedback.improvements.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
                <h3 className="text-sm font-semibold">Suggested answer</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {feedback.suggestedAnswer}
                </p>
              </div>
              <button
                onClick={nextQuestion}
                className="w-full rounded-lg bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-700"
              >
                {current + 1 >= questions.length ? "See summary" : "Next question"}
              </button>
            </div>
          )}
        </section>
      )}

      {stage === "summary" && (
        <section className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center dark:border-gray-800 dark:bg-gray-900">
            <p className="text-sm text-gray-500">Average score</p>
            <p className="text-5xl font-bold text-indigo-600">{avgScore}</p>
            <p className="mt-1 text-sm text-gray-500">
              across {records.length} answers
            </p>
          </div>
          {records.map((r, i) => (
            <div
              key={i}
              className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium">{r.question.question}</p>
                <span className="shrink-0 font-bold text-indigo-600">
                  {r.feedback.score}/10
                </span>
              </div>
              {r.feedback.improvements[0] && (
                <p className="mt-1 text-xs text-gray-500">
                  Focus: {r.feedback.improvements[0]}
                </p>
              )}
            </div>
          ))}
          <button
            onClick={() => {
              setStage("setup");
              setQuestions([]);
              setRecords([]);
              setCurrent(0);
            }}
            className="w-full rounded-lg border border-indigo-600 py-3 font-medium text-indigo-600 transition hover:bg-indigo-50 dark:hover:bg-indigo-950"
          >
            Start a new interview
          </button>
        </section>
      )}
    </main>
  );
}
