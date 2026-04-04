import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { 
  LayoutDashboard, 
  ListOrdered, 
  PlusCircle, 
  LogOut,
  Wallet
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { logout, user } = useAuth();
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const navItems = [
    { href: "/dashboard", label: "Обзор", icon: LayoutDashboard },
    { href: "/transactions", label: "Операции", icon: ListOrdered },
    { href: "/transactions/new", label: "Добавить", icon: PlusCircle },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Боковая панель / Шапка на мобильных */}
      <aside className="w-full md:w-64 bg-card border-b md:border-b-0 md:border-r border-border flex flex-col shrink-0">

        {/* Логотип + кнопка выхода на мобильных */}
        <div className="px-4 py-3 md:p-6 flex items-center gap-3 border-b md:border-b-0 border-border">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-foreground">Ledger</span>

          {/* Кнопка выхода — только мобильная, справа */}
          <button
            onClick={handleLogout}
            className="md:hidden ml-auto flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive active:bg-destructive/20 transition-colors min-h-[44px]"
            data-testid="button-logout"
            aria-label="Выйти из аккаунта"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Выйти</span>
          </button>
        </div>

        {/* Навигация */}
        <nav className="px-2 py-2 md:px-4 md:pb-4 md:flex-1 flex md:block gap-1 overflow-x-auto md:overflow-x-visible md:space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors shrink-0 md:w-full min-h-[44px]",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
                data-testid={`nav-${item.href.replace(/\//g, "-").slice(1)}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Пользователь + кнопка выхода — только на десктопе */}
        <div className="hidden md:block p-4 mt-auto border-t border-border">
          <div className="mb-3 px-2">
            <p className="text-xs text-muted-foreground mb-0.5">Аккаунт</p>
            <p className="text-sm font-medium text-foreground truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
            data-testid="button-logout-desktop"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Выйти
          </button>
        </div>
      </aside>

      {/* Основной контент */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 p-4 md:p-10 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
