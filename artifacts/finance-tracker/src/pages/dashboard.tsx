import React, { useState, useRef, useEffect } from "react";
import { useGetDashboardSummary, getGetDashboardSummaryQueryKey, useGetRecentTransactions, getGetRecentTransactionsQueryKey, useGetByCategory, getGetByCategoryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownRight, ArrowUpRight, Activity, Bot, Send, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ChatMessage = { role: "user" | "assistant"; text: string };

const BOT_RESPONSES = [
  "Спасибо за ваш вопрос! Рекомендательный модуль сейчас проходит настройку. Совсем скоро я смогу анализировать ваши транзакции и предлагать персональные советы по оптимизации бюджета.",
  "Отличный вопрос! Я уже готовлюсь к тому, чтобы помогать вам управлять финансами умнее. В ближайшее время функция персональных рекомендаций станет доступна.",
  "Ваш финансовый помощник на подходе! Скоро я смогу выявлять паттерны в ваших расходах, предлагать способы экономии и помогать планировать бюджет на будущее.",
  "Понял вас! Пока рекомендательный сервис дорабатывается, советую регулярно следить за разделом «Расходы по категориям» — это помогает быстро увидеть, куда уходит больше всего денег.",
  "Спасибо, что пользуетесь Ledger! Наша команда работает над тем, чтобы я мог давать вам точные и полезные финансовые рекомендации. Следите за обновлениями!",
];

let botResponseIndex = 0;

export default function Dashboard() {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: "Привет! Я ваш финансовый помощник. Задайте мне вопрос о вашем бюджете, расходах или накоплениях — и я постараюсь помочь." }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isBotTyping]);

  const sendMessage = () => {
    const text = chatInput.trim();
    if (!text) return;
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", text }]);
    setIsBotTyping(true);
    setTimeout(() => {
      const reply = BOT_RESPONSES[botResponseIndex % BOT_RESPONSES.length];
      botResponseIndex++;
      setChatMessages(prev => [...prev, { role: "assistant", text: reply }]);
      setIsBotTyping(false);
    }, 1200);
  };

  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary(undefined, {
    query: {
      queryKey: getGetDashboardSummaryQueryKey()
    }
  });

  const { data: recent, isLoading: isLoadingRecent } = useGetRecentTransactions({
    query: {
      queryKey: getGetRecentTransactionsQueryKey()
    }
  });

  const { data: categories, isLoading: isLoadingCategories } = useGetByCategory(undefined, {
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
        <p className="text-muted-foreground mt-1">Финансовый дашборд</p>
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

      {/* Чат с рекомендательным сервисом */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <CardTitle className="text-base">Финансовый помощник</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">Рекомендательный сервис · бета-версия</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-64 overflow-y-auto px-4 py-2 space-y-3 bg-muted/20">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : "bg-card border border-border text-foreground rounded-tl-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isBotTyping && (
              <div className="flex gap-2 justify-start">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-3.5 py-2.5 flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:0ms]"></span>
                  <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:150ms]"></span>
                  <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:300ms]"></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="p-3 border-t border-border flex gap-2">
            <Input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
              placeholder="Спросите что-нибудь о своих финансах..."
              className="flex-1 text-sm"
              disabled={isBotTyping}
            />
            <Button size="icon" onClick={sendMessage} disabled={isBotTyping || !chatInput.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
