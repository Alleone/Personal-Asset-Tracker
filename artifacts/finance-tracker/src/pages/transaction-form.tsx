import React, { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { ArrowLeft, CalendarIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { TRANSACTION_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

import { 
  useCreateTransaction, 
  useUpdateTransaction, 
  useGetTransaction,
  getGetTransactionQueryKey
} from "@workspace/api-client-react";

const formSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive("Amount must be greater than zero"),
  date: z.string().min(1, "Date is required"),
  category: z.string().min(1, "Category is required"),
  note: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function TransactionForm() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const isEditing = params.id && params.id !== "new";
  const txId = isEditing ? parseInt(params.id as string, 10) : 0;
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();

  const { data: txData, isLoading: isLoadingTx } = useGetTransaction(txId, {
    query: {
      enabled: isEditing && !!txId,
      queryKey: getGetTransactionQueryKey(txId)
    }
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "expense",
      amount: undefined,
      date: format(new Date(), "yyyy-MM-dd"),
      category: "",
      note: "",
    },
  });

  // Pre-fill form when editing
  useEffect(() => {
    if (isEditing && txData) {
      form.reset({
        type: txData.type,
        amount: txData.amount,
        date: txData.date.split("T")[0], // Convert ISO string to YYYY-MM-DD
        category: txData.category,
        note: txData.note || "",
      });
    }
  }, [isEditing, txData, form]);

  const onSubmit = (data: FormValues) => {
    if (isEditing) {
      updateMutation.mutate(
        { id: txId, data },
        {
          onSuccess: () => {
            toast({ title: "Transaction updated" });
            queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
            queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
            setLocation("/transactions");
          },
          onError: (err) => {
            toast({ 
              title: "Update failed", 
              description: err.data?.error || "Could not update transaction",
              variant: "destructive"
            });
          }
        }
      );
    } else {
      createMutation.mutate(
        { data },
        {
          onSuccess: () => {
            toast({ title: "Transaction created" });
            queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
            queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
            setLocation("/transactions");
          },
          onError: (err) => {
            toast({ 
              title: "Creation failed", 
              description: err.data?.error || "Could not create transaction",
              variant: "destructive"
            });
          }
        }
      );
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEditing && isLoadingTx) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setLocation("/transactions")}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {isEditing ? "Edit Transaction" : "New Transaction"}
        </h1>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="p-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label>Type</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "flex-1 border-2",
                      form.watch("type") === "income" 
                        ? "border-chart-1 bg-chart-1/10 text-chart-1 hover:bg-chart-1/20 hover:text-chart-1" 
                        : "border-border"
                    )}
                    onClick={() => form.setValue("type", "income")}
                  >
                    Income
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "flex-1 border-2",
                      form.watch("type") === "expense" 
                        ? "border-chart-2 bg-chart-2/10 text-chart-2 hover:bg-chart-2/20 hover:text-chart-2" 
                        : "border-border"
                    )}
                    onClick={() => form.setValue("type", "expense")}
                  >
                    Expense
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-muted-foreground sm:text-sm">$</span>
                  </div>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    className="pl-7 text-lg font-medium"
                    {...form.register("amount")}
                    data-testid="input-amount"
                  />
                </div>
                {form.formState.errors.amount && (
                  <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <div className="relative">
                  <Input
                    id="date"
                    type="date"
                    {...form.register("date")}
                    data-testid="input-date"
                    className="block w-full"
                  />
                </div>
                {form.formState.errors.date && (
                  <p className="text-sm text-destructive">{form.formState.errors.date.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select 
                  value={form.watch("category")} 
                  onValueChange={(val) => form.setValue("category", val)}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {TRANSACTION_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.category && (
                  <p className="text-sm text-destructive">{form.formState.errors.category.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="note">Note (Optional)</Label>
              <Textarea
                id="note"
                placeholder="What was this for?"
                className="resize-none"
                {...form.register("note")}
                data-testid="input-note"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setLocation("/transactions")}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isPending}
                data-testid="button-submit-transaction"
              >
                {isPending ? "Saving..." : "Save Record"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
