import type { UsernameProblem } from "@/lib/username";

// Asks the backend whether a username can be used. Returns null when it can.
export async function checkUsername(username: string): Promise<UsernameProblem | null> {
  const input = encodeURIComponent(JSON.stringify({ username: username.trim() }));
  const response = await fetch(`/api/public/username-check?input=${input}`);
  if (!response.ok) throw new Error("Username check failed");
  const body = (await response.json()) as { ok: boolean; reason: UsernameProblem | null };
  return body.ok ? null : (body.reason ?? "blocked");
}
