import { Router, type IRouter } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import {
  ListTransactionsQueryParams,
  CreateTransactionBody,
  UpdateTransactionParams,
  UpdateTransactionBody,
  DeleteTransactionParams,
  GetTransactionParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import type { Request } from "express";

const router: IRouter = Router();

type AuthReq = Request & { userId: number };

function formatTx(tx: typeof transactionsTable.$inferSelect) {
  return {
    id: tx.id,
    userId: tx.userId,
    type: tx.type,
    amount: parseFloat(tx.amount),
    date: tx.date,
    category: tx.category,
    note: tx.note ?? null,
    createdAt: tx.createdAt.toISOString(),
    updatedAt: tx.updatedAt.toISOString(),
  };
}

router.get("/transactions", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthReq).userId;
  const parsed = ListTransactionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { type, dateFrom, dateTo, limit = 50, offset = 0 } = parsed.data;

  const conditions = [eq(transactionsTable.userId, userId)];
  if (type) conditions.push(eq(transactionsTable.type, type));
  if (dateFrom) conditions.push(gte(transactionsTable.date, dateFrom));
  if (dateTo) conditions.push(lte(transactionsTable.date, dateTo));

  const where = and(...conditions);

  const [countResult, rows] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)` })
      .from(transactionsTable)
      .where(where),
    db
      .select()
      .from(transactionsTable)
      .where(where)
      .orderBy(sql`${transactionsTable.date} desc, ${transactionsTable.createdAt} desc`)
      .limit(limit)
      .offset(offset),
  ]);

  res.json({
    transactions: rows.map(formatTx),
    total: Number(countResult[0]?.count ?? 0),
  });
});

router.post("/transactions", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthReq).userId;
  const parsed = CreateTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tx] = await db
    .insert(transactionsTable)
    .values({
      userId,
      type: parsed.data.type,
      amount: String(parsed.data.amount),
      date: parsed.data.date,
      category: parsed.data.category,
      note: parsed.data.note ?? null,
    })
    .returning();

  res.status(201).json(formatTx(tx));
});

router.get("/transactions/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthReq).userId;
  const paramsParsed = GetTransactionParams.safeParse({
    id: parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10),
  });
  if (!paramsParsed.success) {
    res.status(400).json({ error: paramsParsed.error.message });
    return;
  }

  const [tx] = await db
    .select()
    .from(transactionsTable)
    .where(and(eq(transactionsTable.id, paramsParsed.data.id), eq(transactionsTable.userId, userId)));

  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  res.json(formatTx(tx));
});

router.patch("/transactions/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthReq).userId;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const paramsParsed = UpdateTransactionParams.safeParse({ id: parseInt(raw, 10) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: paramsParsed.error.message });
    return;
  }

  const bodyParsed = UpdateTransactionBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }

  const updates: Partial<{
    type: "income" | "expense";
    amount: string;
    date: string;
    category: string;
    note: string | null;
  }> = {};
  if (bodyParsed.data.type !== undefined) updates.type = bodyParsed.data.type;
  if (bodyParsed.data.amount !== undefined) updates.amount = String(bodyParsed.data.amount);
  if (bodyParsed.data.date !== undefined) updates.date = bodyParsed.data.date;
  if (bodyParsed.data.category !== undefined) updates.category = bodyParsed.data.category;
  if ("note" in bodyParsed.data) updates.note = bodyParsed.data.note ?? null;

  const [tx] = await db
    .update(transactionsTable)
    .set(updates)
    .where(and(eq(transactionsTable.id, paramsParsed.data.id), eq(transactionsTable.userId, userId)))
    .returning();

  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  res.json(formatTx(tx));
});

router.delete("/transactions/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthReq).userId;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const paramsParsed = DeleteTransactionParams.safeParse({ id: parseInt(raw, 10) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: paramsParsed.error.message });
    return;
  }

  const [tx] = await db
    .delete(transactionsTable)
    .where(and(eq(transactionsTable.id, paramsParsed.data.id), eq(transactionsTable.userId, userId)))
    .returning();

  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
