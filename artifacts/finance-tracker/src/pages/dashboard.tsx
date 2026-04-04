import React from "react";
import { useGetDashboardSummary, getGetDashboardSummaryQueryKey, useGetRecentTransactions, getGetRecentTransactionsQueryKey, useGetByCategory, getGetByCategoryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownRight, ArrowUpRight, Activity } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey()
    }
  });

  const { data: recent, isLoading: isLoadingRecent } = useGetRecentTransactions({
    query: {
      queryKey: getGetRecentTransactionsQueryKey()
    }
  });

  const { data: categories, isLoading: isLoadingCategories } = useGetByCategory({
    query: {
      queryKey: getGetByCategoryQueryKey()
    }
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(amount);
  };

  const expenseCategories = categories?.filter(c => c.type === "expense") || [];
  const CHART_COLORS = ['#e57373', '#f06292', '#ba68c8', '#9575cd', '#7986cb', '#64b5f6', '#4fc3f7', '#4dd0e1', '#4db6ac', '#81c784'];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-500">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground" data-testid="text-dashboard-title">Главная</h1>
        <p className="text-muted-foreground mt-1">Ваш финансовый обзор.</p>
      </div>

      {isLoadingSummary ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-20 bg-muted/50"></CardHeader>
              <CardContent className="h-16 bg-muted/20"></CardContent>
            </Card>
          ))}
        </div>
      ) : summary ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-primary text-primary-foreground border-none shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Общий баланс</CardTitle>
              <span className="text-sm font-bold opacity-70">₽</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-summary-balance">{formatCurrency(summary.balance)}</div>
            </CardContent>
          </Card>
          
          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Общий доход</CardTitle>
              <div className="w-8 h-8 rounded-full bg-chart-1/10 flex items-center justify-center text-chart-1">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-1" data-testid="text-summary-income">+{formatCurrency(summary.totalIncome)}</div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Общие расходы</CardTitle>
              <div className="w-8 h-8 rounded-full bg-chart-2/10 flex items-center justify-center text-chart-2">
                <ArrowDownRight className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-2" data-testid="text-summary-expense">-{formatCurrency(summary.totalExpenses)}</div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Количество операций</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground" data-testid="text-summary-count">{summary.transactionCount}</div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Последние операции</CardTitle>
            </div>
            <Link href="/transactions" className="text-sm text-primary font-medium hover:underline" data-testid="link-view-all">Смотреть все</Link>
          </CardHeader>
          <CardContent>
            {isLoadingRecent ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-12 bg-muted/50 rounded-md"></div>
                ))}
              </div>
            ) : recent && recent.length > 0 ? (
              <div className="space-y-4">
                {recent.slice(0, 5).map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors border border-transparent hover:border-border">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'income' ? 'bg-chart-1/10 text-chart-1' : 'bg-chart-2/10 text-chart-2'}`}>
                        {tx.type === 'income' ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">{tx.category}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(tx.date), "d MMM yyyy", { locale: ru })}</p>
                      </div>
                    </div>
                    <div className={`font-semibold ${tx.type === 'income' ? 'text-chart-1' : 'text-chart-2'}`} data-testid={`text-recent-amount-${tx.id}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-muted/30 rounded-lg border border-dashed border-border">
                <p className="text-muted-foreground">Нет операций.</p>
                <Link href="/transactions/new" className="text-primary hover:underline text-sm font-medium mt-2 inline-block">Добавить первую операцию</Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Расходы по категориям</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingCategories ? (
              <div className="h-[250px] bg-muted/50 rounded-md animate-pulse"></div>
            ) : expenseCategories.length > 0 ? (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategories}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="total"
                      nameKey="category"
                    >
                      {expenseCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-center text-muted-foreground text-sm border border-dashed rounded-lg bg-muted/30">
                Недостаточно данных для отображения.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
