import { useCallback, useEffect, useReducer } from "react";
import { Log } from "../../../logging_middleware/logger";
import {
  Notification,
  NotificationWithState,
  ViewState,
} from "../types/notification.types";

// Vite proxy handles auth header — see vite.config.ts
const API_ENDPOINT = "/api/notifications";

// ─── State ────────────────────────────────────────────────────────────────

interface State {
  notifications: NotificationWithState[];
  loading:       boolean;
  error:         string | null;
}

type Action =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; payload: NotificationWithState[] }
  | { type: "FETCH_ERROR";   payload: string }
  | { type: "SET_VIEW_STATE"; id: string; viewState: ViewState }
  | { type: "MARK_ALL_READ" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, loading: true, error: null };
    case "FETCH_SUCCESS":
      return { notifications: action.payload, loading: false, error: null };
    case "FETCH_ERROR":
      return { ...state, loading: false, error: action.payload };
    case "SET_VIEW_STATE":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.ID === action.id ? { ...n, viewState: action.viewState } : n
        ),
      };
    case "MARK_ALL_READ":
      return {
        ...state,
        notifications: state.notifications.map((n) => ({
          ...n,
          viewState: "viewed" as ViewState,
        })),
      };
    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────

export interface UseNotificationsReturn {
  notifications: NotificationWithState[];
  loading:       boolean;
  error:         string | null;
  unreadCount:   number;
  refetch:       () => Promise<void>;
  markAsViewed:  (id: string) => void;
  markAllRead:   () => void;
}

export function useNotifications(): UseNotificationsReturn {
  const [state, dispatch] = useReducer(reducer, {
    notifications: [],
    loading:       false,
    error:         null,
  });

  const fetchData = useCallback(async () => {
    dispatch({ type: "FETCH_START" });
    await Log("frontend", "info", "hook", "useNotifications: fetch started");

    try {
      const res = await fetch(API_ENDPOINT);

      if (!res.ok) {
        const text = await res.text();
        await Log("frontend", "error", "hook", `useNotifications: ${res.status} — ${text}`);
        dispatch({ type: "FETCH_ERROR", payload: `Server error ${res.status}` });
        return;
      }

      // API returns Notification[] — viewState is FE-only, added here
      const raw: Notification[] = await res.json();
      const data: NotificationWithState[] = raw.map((n) => ({
        ...n,
        viewState: "unread" as ViewState,
      }));

      await Log("frontend", "info", "hook", `useNotifications: loaded ${data.length} notifications`);
      dispatch({ type: "FETCH_SUCCESS", payload: data });

    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await Log("frontend", "error", "hook", `useNotifications: threw — ${message}`);
      dispatch({ type: "FETCH_ERROR", payload: message });
    }
  }, []);

  useEffect(() => { void fetchData(); }, [fetchData]);

  const markAsViewed = useCallback((id: string) => {
    void Log("frontend", "info", "hook", `Notification ${id} marked viewed`);
    dispatch({ type: "SET_VIEW_STATE", id, viewState: "viewed" });
  }, []);

  const markAllRead = useCallback(() => {
    void Log("frontend", "info", "hook", "All notifications marked read");
    dispatch({ type: "MARK_ALL_READ" });
  }, []);

  return {
    notifications: state.notifications,
    loading:       state.loading,
    error:         state.error,
    unreadCount:   state.notifications.filter((n) => n.viewState === "unread").length,
    refetch:       fetchData,
    markAsViewed,
    markAllRead,
  };
}