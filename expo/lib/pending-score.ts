// A guest's last finished score, kept until they sign in so it can be saved then. Lives for the app session.
let pending: number | null = null;

export function setPendingScore(score: number | null): void {
  pending = score;
}

export function takePendingScore(): number | null {
  const score = pending;
  pending = null;
  return score;
}

export function hasPendingScore(): boolean {
  return pending !== null;
}
