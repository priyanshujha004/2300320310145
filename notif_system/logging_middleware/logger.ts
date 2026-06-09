// logger.ts

const LOG_API_URL = "http://4.224.186.213/evaluation-service/logs";

/* -------------------------- */
/*        Stack Types         */
/* -------------------------- */

export type Stack = "backend" | "frontend";

export type LogLevel =
  | "debug"
  | "info"
  | "warn"
  | "error"
  | "fatal";

/* -------------------------- */
/*       Package Types        */
/* -------------------------- */

/**
 * Shared packages
 */
export type SharedPackage =
  | "api"
  | "component"
  | "hook"
  | "page"
  | "state"
  | "style"
  | "utils";

/**
 * Backend-only packages
 */
export type BackendPackage =
  | "cache"
  | "controller"
  | "cron_job"
  | "db"
  | "domain"
  | "handler"
  | "middleware"
  | "repository"
  | "route"
  | "service";

/**
 * Frontend-only packages
 */
export type FrontendPackage =
  | "auth"
  | "layout"
  | "store";

/**
 * Package restrictions based on stack
 */
export type PackageForStack<T extends Stack> =
  T extends "backend"
    ? BackendPackage | SharedPackage
    : FrontendPackage | SharedPackage;

/* -------------------------- */
/*      Request Payload       */
/* -------------------------- */

export interface LogPayload<
  TStack extends Stack,
  TPackage extends PackageForStack<TStack>
> {
  stack: TStack;
  level: LogLevel;
  package: TPackage;
  message: string;
}

/* -------------------------- */
/*        Log Function        */
/* -------------------------- */

export async function Log<
  TStack extends Stack,
  TPackage extends PackageForStack<TStack>
>(
  stack: TStack,
  level: LogLevel,
  pkg: TPackage,
  message: string
): Promise<void> {
  const payload: LogPayload<TStack, TPackage> = {
    stack,
    level,
    package: pkg,
    message,
  };

  try {
    const response = await fetch(LOG_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(
        `Logging failed: ${response.status} ${response.statusText}. ${errorText}`
      );
    }
  } catch (error) {
    console.error("[LOGGER ERROR]", error);
  }
}