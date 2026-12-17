import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from "../../shared/const.js";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

const requireBot = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.bot) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Bot token required." });
  }
  if (!ctx.bot.enabled) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Bot is disabled." });
  }
  return next({ ctx: { ...ctx, bot: ctx.bot } });
});

export const botProcedure = t.procedure.use(requireBot);

const requireActor = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user && !ctx.bot) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({ ctx });
});

export const actorProcedure = t.procedure.use(requireActor);

export const adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
