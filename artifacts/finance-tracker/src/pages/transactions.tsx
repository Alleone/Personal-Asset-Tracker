import React, { useState } from "react";
import { Link } from "wouter";
import { 
  useListTransactions, 
  getListTransactionsQueryKey,
  useDeleteTransaction,
  ListTransactionsType
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Plus, Search, Filter, Edit2, Trash2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function Transactions() {
  const [typeFilter, setTypeFilter] = useState<ListTransactionsType | "all">("all");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useListTransactions({
    type: typeFilter === "all" ? undefined : typeFilter,
  }, {
    query: {
      queryKey: getListTransactionsQueryKey({ type: typeFilter === "all" ? undefined : typeFilter })
    }
  });

  const deleteMutation = useDeleteTransaction();

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Операция удалена" });
        queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      },
      onError: (err) => {
        toast({ 
          title: "Ошибка удаления", 
          description: err.data?.error || "Произошла ошибка",
          variant: "destructive"
        });
      }
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(amount);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground" data-testid="text-transactions-title">Операции</h1>
          <p className="text-muted-foreground mt-1">Управляйте доходами и расходами.</p>
        </div>
        <Link href="/transactions/new">
          <Button className="gap-2" data-testid="button-new-transaction">
            <Plus className="w-4 h-4" />
            Добавить запись
          </Button>
        </Link>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/20 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as any)}>
              <SelectTrigger className="w-[200px]" data-testid="select-filter-type">
                <SelectValue placeholder="Фильтр по типу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все типы</SelectItem>
                <SelectItem value="income">Только доходы</SelectItem>
                <SelectItem value="expense">Только расходы</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead>Дата</TableHead>
                <TableHead>Категория</TableHead>
                <TableHead>Примечание</TableHead>
                <TableHead className="text-right">Сумма</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <TableRow key={i} className="animate-pulse">
                    <TableCell><div className="h-4 bg-muted rounded w-24"></div></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-32"></div></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-48"></div></TableCell>
                    <TableCell className="text-right"><div className="h-4 bg-muted rounded w-20 ml-auto"></div></TableCell>
                    <TableCell><div className="h-8 bg-muted rounded w-16 ml-auto"></div></TableCell>
                  </TableRow>
                ))
              ) : data?.transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                        <Search className="w-6 h-6 text-muted-foreground/50" />
                      </div>
                      <p>Операции не найдены.</p>
                      <Link href="/transactions/new">
                        <Button variant="outline" size="sm">Добавить первую операцию</Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                data?.transactions.map(tx => (
                  <TableRow key={tx.id} className="group hover:bg-muted/20" data-testid={`row-transaction-${tx.id}`}>
                    <TableCell className="font-medium whitespace-nowrap text-muted-foreground">
                      {format(new Date(tx.date), "d MMM yyyy", { locale: ru })}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {tx.type === "income" ? (
                          <ArrowUpRight className="w-4 h-4 text-chart-1" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4 text-chart-2" />
                        )}
                        <span className="font-medium text-foreground">{tx.category}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground truncate max-w-[200px]">
                      {tx.note || "—"}
                    </TableCell>
                    <TableCell className={`text-right font-semibold whitespace-nowrap ${tx.type === "income" ? "text-chart-1" : "text-chart-2"}`}>
                      {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/transactions/${tx.id}/edit`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" data-testid={`button-edit-${tx.id}`}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </Link>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" data-testid={`button-delete-${tx.id}`}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Удалить операцию?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Вы уверены, что хотите удалить эту операцию? Это действие нельзя отменить.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Отмена</AlertDialogCancel>
                              <AlertDialogAction 
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => handleDelete(tx.id)}
                              >
                                Удалить
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
