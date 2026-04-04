/**
 * ML API Placeholder Module
 *
 * This module is a placeholder for future integration with an external ML API.
 * You will train your models separately in JupyterLab and expose them via an API.
 * Configure ML_API_URL in your environment to point to that service.
 *
 * To use: uncomment and implement the functions below, then call them from route handlers.
 */

// const ML_API_URL = process.env.ML_API_URL ?? "http://localhost:5000";

/**
 * Predict when a user might run out of cash based on spending patterns.
 * Calls an external ML API endpoint.
 */
// export async function getCashGapPrediction(userId: number): Promise<{
//   predictedDate: string;
//   daysRemaining: number;
//   confidence: number;
// }> {
//   const response = await fetch(`${ML_API_URL}/predict/cash-gap`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ userId }),
//   });
//   if (!response.ok) throw new Error("ML API error");
//   return response.json();
// }

/**
 * Forecast the user's account balance N days into the future.
 * Based on historical transaction patterns.
 */
// export async function getBalanceForecast(userId: number, daysAhead = 30): Promise<{
//   forecastDate: string;
//   projectedBalance: number;
//   lowerBound: number;
//   upperBound: number;
// }[]> {
//   const response = await fetch(`${ML_API_URL}/predict/balance-forecast`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ userId, daysAhead }),
//   });
//   if (!response.ok) throw new Error("ML API error");
//   return response.json();
// }

/**
 * Helper: fetch summarized transaction data for a user to send to ML API.
 * Call this to prepare the payload before sending to any ML endpoint.
 */
// export async function getUserFinancialSummary(userId: number) {
//   const { db, transactionsTable } = await import("@workspace/db");
//   const { eq } = await import("drizzle-orm");
//   const transactions = await db
//     .select()
//     .from(transactionsTable)
//     .where(eq(transactionsTable.userId, userId))
//     .orderBy(transactionsTable.date);
//   return transactions.map((t) => ({
//     date: t.date,
//     type: t.type,
//     amount: parseFloat(t.amount),
//     category: t.category,
//   }));
// }

export {};
