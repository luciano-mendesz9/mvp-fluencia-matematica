"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { evaluateAnswer, normalizeAnswer } from "@/lib/teacher-grading";
import type { FlashConfig, FlashQuestion } from "@/lib/tabuada-flash";
export { normalizeAnswer };

export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type QuestionType = "OBJECTIVE" | "SUBJECTIVE" | "TRUE_FALSE";
export type Question = {
  id: string; type: QuestionType; prompt: string; topic: string; gradeYear: number; difficulty: Difficulty;
  options: string[]; correctOption: number; correctBoolean: boolean | null; expectedAnswer: string; sourceGlobalId?: string; flashData?: FlashQuestion | null;
};
export type GlobalQuestion = { id: string; authorId: string; authorName: string; schoolName: string; status: "DRAFT" | "PUBLISHED"; createdAt: string; question: Question };
export type TeacherStudent = { id: string; name: string; accessCode: string; status?: "ACTIVE" | "INACTIVE"; createdAt?: string; hasHistory?: boolean };
export type TeacherClass = { id: string; name: string; gradeYear: number; academicYear: number; shift: string; students: TeacherStudent[] };
export type Activity = { id: string; teacherId: string; title: string; description: string; classId: string; className?: string; opensAt: string; closesAt: string; topic: string; game: "CONTRA_O_TEMPO" | "TABUADA_FLASH" | "CORRIDA_MATEMATICA"; status: "DRAFT" | "OPEN" | "CLOSED"; manualOverride?: "OPEN" | "CLOSED" | null; archivedAt?: string | null; flashConfig?: FlashConfig | null; createdAt: string; questions: Question[] };
export type Answer = { questionId: string; value: string; manualGrade?: boolean; feedback?: string; result?: "correct" | "incorrect" | "pending" | "unanswered"; elapsedMs?: number | null; attempts?: number | null; responseMode?: string | null; promptFormat?: string | null; isCorrect?: boolean | null };
export type Submission = { id: string; activityId: string; studentId: string; studentName?: string; studentAccessCode?: string; submittedAt: string; gameResult?: { totalXp: number; timeBonusXp: number; remainingMs: number; correctCount: number } | null; answers: Answer[] };
export type TeacherData = { classes: TeacherClass[]; activities: Activity[]; submissions: Submission[]; globals: GlobalQuestion[] };
export type TeacherIdentity = { id: string; firstName: string; lastName: string; schoolName: string; schoolId: string };

const emptyData: TeacherData = { classes: [], activities: [], submissions: [], globals: [] };
async function request<T>(path: string, method = "GET", payload?: unknown): Promise<T> {
  const response = await fetch(path, { method, credentials: "same-origin", cache: "no-store", headers: payload === undefined ? undefined : { "Content-Type": "application/json" }, body: payload === undefined ? undefined : JSON.stringify(payload) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? "Não foi possível concluir a operação.");
  return result as T;
}

type TeacherContextValue = {
  identity: TeacherIdentity; data: TeacherData; ready: boolean; refresh: () => Promise<void>;
  saveActivity: (activity: Activity) => Promise<string>;
  saveFlashActivity: (input: { title: string; description: string; classId: string; opensAt: string; closesAt: string; config: FlashConfig }) => Promise<string>;
  deleteActivity: (id: string) => Promise<{ archived: boolean }>;
  setActivityStatus: (id: string, status: Activity["status"]) => Promise<void>;
  saveGlobal: (question: GlobalQuestion) => Promise<void>;
  deleteGlobal: (id: string) => Promise<void>;
  gradeAnswer: (activityId: string, submissionId: string, questionId: string, manualGrade: boolean, feedback: string) => Promise<void>;
  saveStudent: (classId: string, student: TeacherStudent) => Promise<{ accessCode?: string }>;
  deleteStudent: (classId: string, studentId: string) => Promise<void>;
  resetStudentPassword: (classId: string, studentId: string) => Promise<void>;
};
const TeacherContext = createContext<TeacherContextValue | null>(null);
export function TeacherProvider({ identity, children }: { identity: TeacherIdentity; children: ReactNode }) {
  const [data, setData] = useState<TeacherData>(emptyData);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try { const result = await request<TeacherData>("/api/teacher"); setData(result); setError(""); setReady(true); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível carregar os dados do professor."); throw cause; }
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => { void refresh().catch(() => undefined); }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);
  const actions = useMemo<TeacherContextValue>(() => ({ identity, data, ready, refresh,
    saveActivity: async activity => { const result = await request<{ id: string }>("/api/teacher/activities", "POST", { ...activity, opensAt: new Date(activity.opensAt).toISOString(), closesAt: new Date(activity.closesAt).toISOString() }); await refresh(); return result.id; },
    saveFlashActivity: async input => { const result = await request<{ id: string }>("/api/teacher/activities/tabuada-flash", "POST", { ...input, opensAt: new Date(input.opensAt).toISOString(), closesAt: new Date(input.closesAt).toISOString() }); await refresh(); return result.id; },
    deleteActivity: async id => { const result = await request<{ archived: boolean }>(`/api/teacher/activities/${id}`, "DELETE"); await refresh(); return result; },
    setActivityStatus: async (id, status) => { await request(`/api/teacher/activities/${id}`, "PATCH", { status }); await refresh(); },
    saveGlobal: async question => { const exists = data.globals.some(item => item.id === question.id); await request(`/api/teacher/questions${exists ? `/${question.id}` : ""}`, exists ? "PUT" : "POST", { status: question.status, question: question.question }); await refresh(); },
    deleteGlobal: async id => { await request(`/api/teacher/questions/${id}`, "DELETE"); await refresh(); },
    gradeAnswer: async (activityId, submissionId, questionId, manualGrade, feedback) => { await request(`/api/teacher/activities/${activityId}/submissions/${submissionId}`, "PATCH", { questionId, manualGrade, feedback }); await refresh(); },
    saveStudent: async (classId, student) => { const exists = data.classes.some(item => item.id === classId && item.students.some(entry => entry.id === student.id)); const result = await request<{ accessCode?: string }>(`/api/teacher/classes/${classId}/students${exists ? `/${student.id}` : ""}`, exists ? "PUT" : "POST", { name: student.name, status: student.status ?? "ACTIVE" }); await refresh(); return result; },
    deleteStudent: async (classId, studentId) => { await request(`/api/teacher/classes/${classId}/students/${studentId}`, "DELETE"); await refresh(); },
    resetStudentPassword: async (classId, studentId) => { await request(`/api/teacher/classes/${classId}/students/${studentId}/reset-password`, "POST"); },
  }), [identity, data, ready, refresh]);
  if (error && !ready) return <div className="teacher-loading" role="alert"><p>{error}</p><button type="button" className="teacher-button teacher-button-secondary" onClick={() => void refresh().catch(() => undefined)}>Tentar novamente</button></div>;
  return <TeacherContext.Provider value={actions}>{ready ? children : <div className="teacher-loading">Carregando dados do professor...</div>}</TeacherContext.Provider>;
}
export function useTeacher() { const value = useContext(TeacherContext); if (!value) throw new Error("TeacherProvider ausente"); return value; }
export function blankQuestion(gradeYear = 3): Question { return { id: crypto.randomUUID(), type: "OBJECTIVE", prompt: "", topic: "", gradeYear, difficulty: "EASY", options: ["", "", "", ""], correctOption: -1, correctBoolean: null, expectedAnswer: "" }; }
export function cloneQuestion(question: Question, sourceGlobalId?: string): Question { return { ...question, id: crypto.randomUUID(), options: [...question.options], sourceGlobalId }; }
export function answerResult(question: Question, answer?: Answer): "correct" | "incorrect" | "pending" | "unanswered" {
  return answer?.result ?? evaluateAnswer(question, answer);
}
export function submissionStatus(activity: Activity, submission?: Submission): "PENDING" | "ANSWERED" | "AWAITING_REVIEW" {
  if (!submission) return "PENDING";
  return activity.questions.some(question => answerResult(question, submission.answers.find(answer => answer.questionId === question.id)) === "pending") ? "AWAITING_REVIEW" : "ANSWERED";
}
export function activityState(activity: Activity) {
  if (activity.manualOverride === "OPEN") return "Aberta";
  if (activity.manualOverride === "CLOSED") return "Fechada";
  if (activity.status === "CLOSED") return "Fechada";
  if (activity.status === "DRAFT") return "Rascunho";
  const now = Date.now();
  if (activity.opensAt && now < new Date(activity.opensAt).getTime()) return "Agendada";
  if (activity.closesAt && now > new Date(activity.closesAt).getTime()) return "Fechada";
  return "Aberta";
}
export const difficultyLabel: Record<Difficulty, string> = { EASY: "Fácil", MEDIUM: "Médio", HARD: "Difícil" };
export const questionTypeLabel: Record<QuestionType, string> = { OBJECTIVE: "Objetiva", SUBJECTIVE: "Subjetiva", TRUE_FALSE: "Verdadeiro ou falso" };
