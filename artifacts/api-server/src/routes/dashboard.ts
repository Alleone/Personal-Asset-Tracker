import { Router, type IRouter } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import {
  GetDashboardSummaryQueryParams,
  GetByCategoryQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import type { Request } from "express";

const router: IRouter = Router();

type AuthReq = Request & { userId: number };

router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthReq).userId;
  const parsed = GetDashboardSummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { dateFrom, dateTo } = parsed.data;
  const conditions = [eq(transactionsTable.userId, userId)];
  if (dateFrom) conditions.push(gte(transactionsTable.date, dateFrom));
  if (dateTo) conditions.push(lte(transactionsTable.date, dateTo));

  const where = and(...conditions);

  const [result] = await db
    .select({
      totalIncome: sql<number>`coalesce(sum(case when type = 'income' then amount::numeric else 0 end), 0)`,
      totalExpenses: sql<number>`coalesce(sum(case when type = 'expense' then amount::numeric else 0 end), 0)`,
      count: sql<number>`count(*)`,
    })
    .from(transactionsTable)
    .where(where);

  const totalIncome = parseFloat(String(result?.totalIncome ?? 0));
  const totalExpenses = parseFloat(String(result?.totalExpenses ?? 0));

  res.json({
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    transactionCount: Number(result?.count ?? 0),
  });
});

router.get("/dashboard/recent", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthReq).userId;

  const rows = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, userId))
    .orderBy(sql`${transactionsTable.date} desc, ${transactionsTable.createdAt} desc`)
    .limit(10);

  res.json(
    rows.map((tx) => ({
      id: tx.id,
      userId: tx.userId,
      type: tx.type,
      amount: parseFloat(tx.amount),
      date: tx.date,
      category: tx.category,
      note: tx.note ?? null,
      createdAt: tx.createdAt.toISOString(),
      updatedAt: tx.updatedAt.toISOString(),
    }))
  );
});

router.get("/dashboard/by-category", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthReq).userId;
  const parsed = GetByCategoryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { dateFrom, dateTo } = parsed.data;
  const conditions = [eq(transactionsTable.userId, userId)];
  if (dateFrom) conditions.push(gte(transactionsTable.date, dateFrom));
  if (dateTo) conditions.push(lte(transactionsTable.date, dateTo));

  const rows = await db
    .select({
      category: transactionsTable.category,
      type: transactionsTable.type,
      total: sql<number>`sum(amount::numeric)`,
      count: sql<number>`count(*)`,
    })
    .from(transactionsTable)
    .where(and(...conditions))
    .groupBy(transactionsTable.category, transactionsTable.type)
    .orderBy(sql`sum(amount::numeric) desc`);

  res.json(
    rows.map((r) => ({
      category: r.category,
      type: r.type,
      total: parseFloat(String(r.total)),
      count: Number(r.count),
    }))
  );
});

export default router;
