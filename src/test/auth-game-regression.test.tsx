import {
  act,
  cleanup,
  render,
  renderHook,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@supabase/supabase-js";
import AuthHandler from "@/components/auth/AuthHandler";
import { useGameState } from "@/hooks/useGameState";

const mocks = vi.hoisted(() => ({
  subscribe: vi.fn(),
  unsubscribe: vi.fn(),
  insert: vi.fn(),
  invalidate: vi.fn(),
  toast: vi.fn(),
  getSession: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { onAuthStateChange: mocks.subscribe, getSession: mocks.getSession },
    from: () => ({ insert: mocks.insert }),
  },
}));
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mocks.toast }),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mocks.invalidate }),
}));
vi.mock("@/utils/wordUtils", () => ({ getRandomLetter: () => "A" }));

let notify: (event: string, session: { user: User } | null) => void;
const player = { id: "player-1" } as User;
beforeEach(() => {
  vi.clearAllMocks();
  mocks.insert.mockResolvedValue({ error: null });
  mocks.subscribe.mockImplementation((callback) => {
    notify = callback;
    return { data: { subscription: { unsubscribe: mocks.unsubscribe } } };
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function Parent({ pending = null }: { pending?: number | null }) {
  const [, setUser] = useState<User | null>(null);
  const [score, setScore] = useState(pending);
  return (
    <AuthHandler
      onUserChange={setUser}
      pendingScore={score}
      onScoreSaved={() => setScore(null)}
    />
  );
}

describe("sign-in lifecycle", () => {
  it("keeps one subscription across fresh session objects and parent renders", () => {
    const view = render(<Parent />);
    for (let n = 0; n < 20; n++)
      act(() => notify("INITIAL_SESSION", { user: { ...player } }));
    view.rerender(<Parent />);
    expect(mocks.subscribe).toHaveBeenCalledTimes(1);
    expect(mocks.unsubscribe).not.toHaveBeenCalled();
    view.unmount();
    expect(mocks.unsubscribe).toHaveBeenCalledTimes(1);
  });
  it("saves a guest's pending score once outside the auth callback, including tab-focus events", async () => {
    render(<Parent pending={70} />);
    act(() => {
      notify("SIGNED_IN", { user: player });
      expect(mocks.insert).not.toHaveBeenCalled();
      notify("SIGNED_IN", { user: { ...player } });
    });
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledTimes(1));
    act(() => notify("SIGNED_IN", { user: { ...player } }));
    expect(mocks.insert).toHaveBeenCalledWith([
      { user_id: "player-1", score: 70 },
    ]);
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(mocks.getSession).not.toHaveBeenCalled();
  });
});

describe("round pause and restart", () => {
  it("preserves the board while paused and gives a full interval on return", () => {
    vi.useFakeTimers();
    const view = renderHook(
      ({ paused }) => useGameState(vi.fn(), 0, 0, paused),
      { initialProps: { paused: false } },
    );
    const letters = () =>
      view.result.current.grid.flat().filter(Boolean).length;
    act(() => vi.advanceTimersByTime(1300));
    expect(letters()).toBe(1);
    view.rerender({ paused: true });
    act(() => vi.advanceTimersByTime(60000));
    expect(letters()).toBe(1);
    view.rerender({ paused: false });
    act(() => vi.advanceTimersByTime(1200));
    expect(letters()).toBe(1);
    act(() => vi.advanceTimersByTime(100));
    expect(letters()).toBe(2);
  });
  it("new game clears an in-progress validation pause as well as the board", () => {
    vi.useFakeTimers();
    const view = renderHook(
      ({ reset }) => useGameState(vi.fn(), reset, 0, false),
      { initialProps: { reset: 0 } },
    );
    act(() => {
      view.result.current.setIsValidating(true);
      view.result.current.setGrid(
        Array.from({ length: 6 }, () => Array(6).fill("A")),
      );
    });
    view.rerender({ reset: 1 });
    expect(view.result.current.isValidating).toBe(false);
    expect(view.result.current.hasTriggeredGameOver).toBe(false);
    expect(view.result.current.grid.flat().filter(Boolean)).toHaveLength(0);
    act(() => vi.advanceTimersByTime(1300));
    expect(view.result.current.grid.flat().filter(Boolean)).toHaveLength(1);
  });
});
