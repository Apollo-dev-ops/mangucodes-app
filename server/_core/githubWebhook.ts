import { createHmac, timingSafeEqual } from "node:crypto";
import type { Express, Request, Response } from "express";
import { and, eq } from "drizzle-orm";

import { githubIssues, githubPullRequests, githubWebhookDeliveries, kanbanCards, projects } from "../../drizzle/schema";
import { getDb } from "../db";
import { notifyUser } from "../notifications";

type WebhookRepository = { id?: number; full_name?: string };

type WebhookPullRequest = {
  number?: number;
  title?: string;
  state?: string;
  merged?: boolean;
  merged_at?: string | null;
  html_url?: string;
  created_at?: string;
  updated_at?: string;
  user?: { login?: string };
  head?: { ref?: string };
  base?: { ref?: string };
};

type WebhookIssue = {
  number?: number;
  title?: string;
  state?: string;
  html_url?: string;
  created_at?: string;
  updated_at?: string;
  user?: { login?: string };
  labels?: Array<{ name?: string } | string>;
  pull_request?: unknown;
};

type WebhookPayload = {
  action?: string;
  repository?: WebhookRepository;
  pull_request?: WebhookPullRequest;
  issue?: WebhookIssue;
};

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function parseDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function logDelivery(deliveryId: string, event: string, payload: WebhookPayload, projectId: number | null, status: "processed" | "ignored" | "failed", detail?: string) {
  const db = await getDb();
  if (!db) return;
  await db
    .insert(githubWebhookDeliveries)
    .values({
      deliveryId,
      event,
      action: payload.action ?? null,
      repoFullName: payload.repository?.full_name ?? null,
      projectId,
      status,
      detail: detail ?? null,
    })
    .onConflictDoNothing();
}

export async function applyGithubPullRequest(projectId: number, pull: WebhookPullRequest) {
  const db = await getDb();
  if (!db || !pull.number) return;
  const number = pull.number;
  const state = pull.merged || pull.merged_at ? "merged" : pull.state === "closed" ? "closed" : "open";
  const values = {
    projectId,
    number,
    title: (pull.title ?? `Pull request #${number}`).slice(0, 300),
    state: state as "open" | "closed" | "merged",
    author: pull.user?.login ?? null,
    htmlUrl: pull.html_url ?? null,
    headRef: pull.head?.ref ?? null,
    baseRef: pull.base?.ref ?? null,
    githubCreatedAt: parseDate(pull.created_at),
    githubUpdatedAt: parseDate(pull.updated_at),
  };
  await db
    .insert(githubPullRequests)
    .values(values)
    .onConflictDoUpdate({ target: [githubPullRequests.projectId, githubPullRequests.number], set: values });

  const cards = await db.select().from(kanbanCards).where(and(eq(kanbanCards.projectId, projectId), eq(kanbanCards.prNumber, number))).limit(1);
  if (cards[0]) {
    const column = state === "merged" ? "done" : state === "closed" ? "todo" : "review";
    await db.update(kanbanCards).set({ column, title: values.title, updatedAt: new Date() }).where(eq(kanbanCards.id, cards[0].id));
  } else if (state === "open") {
    await db.insert(kanbanCards).values({
      projectId,
      title: `PR #${number}: ${values.title}`.slice(0, 200),
      column: "review",
      prNumber: number,
      createdBy: 0,
    });
    const owner = await db.select({ userId: projects.userId, slug: projects.slug }).from(projects).where(eq(projects.id, projectId)).limit(1);
    if (owner[0]) {
      await notifyUser({
        userId: owner[0].userId,
        kind: "kanban",
        title: `New pull request #${number}: ${values.title}`,
        link: `/project/${owner[0].slug}/kanban`,
      });
    }
  }
}

export async function applyGithubIssue(projectId: number, issue: WebhookIssue) {
  const db = await getDb();
  if (!db || !issue.number || issue.pull_request) return;
  const number = issue.number;
  const state = issue.state === "closed" ? "closed" : "open";
  const labels = (issue.labels ?? [])
    .map((label) => (typeof label === "string" ? label : label.name ?? ""))
    .filter(Boolean)
    .join(", ")
    .slice(0, 300);
  const values = {
    projectId,
    number,
    title: (issue.title ?? `Issue #${number}`).slice(0, 300),
    state: state as "open" | "closed",
    author: issue.user?.login ?? null,
    labels: labels || null,
    htmlUrl: issue.html_url ?? null,
    githubCreatedAt: parseDate(issue.created_at),
    githubUpdatedAt: parseDate(issue.updated_at),
  };
  await db
    .insert(githubIssues)
    .values(values)
    .onConflictDoUpdate({ target: [githubIssues.projectId, githubIssues.number], set: values });

  const cards = await db.select().from(kanbanCards).where(and(eq(kanbanCards.projectId, projectId), eq(kanbanCards.issueNumber, number))).limit(1);
  if (cards[0]) {
    await db.update(kanbanCards).set({ column: state === "closed" ? "done" : cards[0].column, title: values.title, updatedAt: new Date() }).where(eq(kanbanCards.id, cards[0].id));
  } else if (state === "open") {
    await db.insert(kanbanCards).values({
      projectId,
      title: `Issue #${number}: ${values.title}`.slice(0, 200),
      column: "backlog",
      issueNumber: number,
      createdBy: 0,
    });
    const owner = await db.select({ userId: projects.userId, slug: projects.slug }).from(projects).where(eq(projects.id, projectId)).limit(1);
    if (owner[0]) {
      await notifyUser({
        userId: owner[0].userId,
        kind: "kanban",
        title: `New issue #${number}: ${values.title}`,
        link: `/project/${owner[0].slug}/kanban`,
      });
    }
  }
}

export function registerGithubWebhookRoutes(app: Express) {
  app.post("/api/github/webhook", async (req: Request, res: Response) => {
    const secret = (process.env.GITHUB_WEBHOOK_SECRET ?? "").trim();
    if (!secret) return res.status(503).json({ error: "GitHub webhooks are not configured." });

    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    if (!rawBody) return res.status(400).json({ error: "Missing request body." });
    const signature = req.headers["x-hub-signature-256"];
    const expected = `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
    if (typeof signature !== "string" || !safeEqual(signature, expected)) {
      return res.status(401).json({ error: "Invalid signature." });
    }

    const event = String(req.headers["x-github-event"] ?? "");
    const deliveryId = String(req.headers["x-github-delivery"] ?? "");
    if (!deliveryId) return res.status(400).json({ error: "Missing delivery id." });

    let payload: WebhookPayload;
    try {
      payload = JSON.parse(rawBody.toString("utf8")) as WebhookPayload;
    } catch {
      return res.status(400).json({ error: "Invalid JSON." });
    }

    if (event === "ping") {
      await logDelivery(deliveryId, event, payload, null, "ignored", "Ping received.");
      return res.json({ ok: true });
    }
    if (event !== "pull_request" && event !== "issues") {
      await logDelivery(deliveryId, event, payload, null, "ignored", "Event type is not handled.");
      return res.json({ ok: true, ignored: true });
    }
    const repoId = payload.repository?.id;
    if (!repoId) {
      await logDelivery(deliveryId, event, payload, null, "ignored", "No repository id.");
      return res.json({ ok: true, ignored: true });
    }

    const db = await getDb();
    if (!db) return res.status(503).json({ error: "Database is not available." });
    const linked = await db.select({ id: projects.id }).from(projects).where(eq(projects.githubRepoId, String(repoId)));
    if (!linked.length) {
      await logDelivery(deliveryId, event, payload, null, "ignored", "No project links this repository.");
      return res.json({ ok: true, ignored: true });
    }

    const duplicate = await db.select({ id: githubWebhookDeliveries.id }).from(githubWebhookDeliveries).where(eq(githubWebhookDeliveries.deliveryId, deliveryId)).limit(1);
    if (duplicate[0]) return res.json({ ok: true, duplicate: true });

    try {
      for (const project of linked) {
        if (event === "pull_request" && payload.pull_request) await applyGithubPullRequest(project.id, payload.pull_request);
        if (event === "issues" && payload.issue) await applyGithubIssue(project.id, payload.issue);
        await logDelivery(deliveryId, event, payload, project.id, "processed");
      }
      return res.json({ ok: true, projects: linked.length });
    } catch (error) {
      await logDelivery(deliveryId, event, payload, null, "failed", error instanceof Error ? error.message.slice(0, 300) : "Unknown error");
      return res.status(500).json({ error: "Webhook processing failed." });
    }
  });
}
