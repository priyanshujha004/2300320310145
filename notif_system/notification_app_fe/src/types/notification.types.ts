/**
 * notification_app_fe/src/types/notification.types.ts
 *
 * Single source of truth for the Notification contract.
 * Matches the exact field names from the evaluation API
 * (ID, Type, Message, Timestamp — all capitalised).
 *
 * Both BE (priority.ts) and FE components import from here.
 * Delete the local Notification interface in priority.ts after adding this.
 */

// ─── API field names (capitalised — match the real API) ──────────────────

export type NotificationType = "Placement" | "Result" | "Event";

/** Raw shape returned by GET /evaluation-service/notifications */
export interface Notification {
  ID:        string;
  Type:      NotificationType;
  Message:   string;
  Timestamp: string; // ISO-8601
}

export interface NotificationsApiResponse {
  notifications: Notification[];
}

// ─── Priority weights — single place to change if values shift ───────────

export const PRIORITY_WEIGHTS: Record<NotificationType, number> = {
  Placement: 3,
  Result:    2,
  Event:     1,
};

// ─── FE-only: view state added by the React layer, never comes from API ──

export type ViewState = "unread" | "viewed";

export interface NotificationWithState extends Notification {
  viewState: ViewState;
}