import axios from "axios";
import * as dotenv from "dotenv";
import { Log } from "../../logging_middleware/logger";

dotenv.config();

// ─── Types ────────────────────────────────────────────────────────────────

export interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
}

// ─── Config ───────────────────────────────────────────────────────────────

const API_URL    = "http://4.224.186.213/evaluation-service/notifications";
const AUTH_TOKEN = process.env.EVAL_API_TOKEN;

if (!AUTH_TOKEN) {
  // Fail loudly at startup — a missing token means every request will 403.
  // Better to crash here than silently return empty results forever.
  throw new Error("EVAL_API_TOKEN is not set in environment variables.");
}

// ─── Priority weights ─────────────────────────────────────────────────────

const WEIGHTS: Record<Notification["Type"], number> = {
  Placement: 3,
  Result:    2,
  Event:     1,
};

// ─── Fetcher ──────────────────────────────────────────────────────────────

export const fetchPriorityNotifications = async (
  n: number = 10
): Promise<Notification[]> => {
  await Log("backend", "info", "api", `Fetching top ${n} priority notifications`);

  try {
    const response = await axios.get<{ notifications: Notification[] }>(API_URL, {
      headers: {
        Authorization: `Bearer ${AUTH_TOKEN}`,
        Accept:        "application/json",
      },
    });

    const notifications = response.data.notifications ?? [];

    await Log("backend", "info", "api", `Received ${notifications.length} notifications`);

    const sorted = notifications
      .sort((a, b) => {
        const weightDiff = WEIGHTS[b.Type] - WEIGHTS[a.Type];
        if (weightDiff !== 0) return weightDiff;
        // Tiebreak: most recent first
        return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
      })
      .slice(0, n);

    await Log("backend", "info", "api", `Returning ${sorted.length} sorted notifications`);

    return sorted;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    // Log the failure — but swallow and return [] so the UI degrades
    // gracefully rather than crashing.
    await Log("backend", "error", "api", `Failed to fetch notifications: ${message}`);

    return [];
  }
};