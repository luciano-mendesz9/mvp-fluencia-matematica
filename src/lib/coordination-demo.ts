"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";

export type UserRole = "COORDINATOR" | "TEACHER" | "STUDENT";
export type RecordStatus = "ativo" | "inativo";
export type DemoUser = {
  id: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: RecordStatus;
  email: string;
  accessCode: string;
  classId: string | null;
  createdAt: string;
};
export type DemoClass = {
  id: string;
  name: string;
  gradeYear: number;
  academicYear: number;
  shift: "Manhã" | "Tarde";
  status: RecordStatus;
  teacherIds: string[];
};
export type CoordinationData = {
  users: DemoUser[];
  classes: DemoClass[];
  school?: { name: string; inepCode: string };
  viewer?: { firstName: string };
  loaded?: boolean;
  error?: string;
};
export const roleLabel: Record<UserRole, string> = { COORDINATOR: "Coordenação", TEACHER: "Professor", STUDENT: "Aluno" };

const empty: CoordinationData = { users: [], classes: [], loaded: false };
let snapshot: CoordinationData = empty;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
function emit() { listeners.forEach(listener => listener()); }
function setSnapshot(value: CoordinationData) { snapshot = value; emit(); }

async function request(path: string, method: string, payload?: unknown) {
  const response = await fetch(path, {
    method, credentials: "same-origin", cache: "no-store",
    headers: payload ? { "Content-Type": "application/json" } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Não foi possível salvar.");
  return result;
}

export function refreshCoordinationData() {
  if (!loading) loading = request("/api/coordination", "GET")
    .then((data: CoordinationData & { school: { name: string; inepCode: string }; viewer: { firstName: string } }) => {
      setSnapshot({ users: data.users, classes: data.classes, school: data.school, viewer: data.viewer, loaded: true });
    })
    .catch(error => {
      const message = error instanceof Error ? error.message : "Não foi possível carregar os cadastros.";
      setSnapshot({ ...snapshot, loaded: false, error: message });
      toast.error(message);
    })
    .finally(() => { loading = null; });
  return loading;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  void refreshCoordinationData();
  return () => { listeners.delete(listener); };
}
export function useCoordinationData() { return useSyncExternalStore(subscribe, () => snapshot, () => empty); }

function mutate(optimistic: CoordinationData, operation: Promise<unknown>) {
  setSnapshot({ ...snapshot, ...optimistic });
  void operation.then(() => refreshCoordinationData()).catch(error => {
    toast.error(error instanceof Error ? error.message : "Não foi possível salvar.");
    void refreshCoordinationData();
  });
}
export function upsertUser(user: DemoUser) {
  const exists = snapshot.users.some(item => item.id === user.id);
  mutate({ ...snapshot, users: exists ? snapshot.users.map(item => item.id === user.id ? user : item) : [user, ...snapshot.users] },
    request(`/api/coordination/users${exists ? `/${user.id}` : ""}`, exists ? "PUT" : "POST", user));
}
export function deleteUser(id: string) {
  mutate({ ...snapshot, users: snapshot.users.filter(user => user.id !== id), classes: snapshot.classes.map(item => ({ ...item, teacherIds: item.teacherIds.filter(teacherId => teacherId !== id) })) },
    request(`/api/coordination/users/${id}`, "DELETE"));
}
export async function resetUserPassword(id: string): Promise<{ signedOut: boolean }> {
  return request(`/api/coordination/users/${id}/reset-password`, "POST");
}
export function upsertClass(item: DemoClass) {
  const exists = snapshot.classes.some(entry => entry.id === item.id);
  mutate({ ...snapshot, classes: exists ? snapshot.classes.map(entry => entry.id === item.id ? item : entry) : [item, ...snapshot.classes] },
    request(`/api/coordination/classes${exists ? `/${item.id}` : ""}`, exists ? "PUT" : "POST", item));
}
export function deleteClass(id: string) {
  mutate({ users: snapshot.users.map(user => user.classId === id ? { ...user, classId: null } : user), classes: snapshot.classes.filter(item => item.id !== id) },
    request(`/api/coordination/classes/${id}`, "DELETE"));
}
export function createDemoId() { return crypto.randomUUID(); }
export function createStudentCode(users: DemoUser[]) {
  const taken = new Set(users.map(user => user.accessCode));
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 9999; attempt++) {
    const code = `ITA${year}.${String(crypto.getRandomValues(new Uint32Array(1))[0] % 9999 + 1).padStart(4, "0")}`;
    if (!taken.has(code)) return code;
  }
  throw new Error("Não foi possível gerar um código disponível.");
}
