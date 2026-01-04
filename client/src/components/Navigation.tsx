import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  Building2, 
  MessageSquare, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  UserCircle,
  QrCode
} from "lucide-react";
import { clsx } from "clsx";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const isBusinessRoute = location.startsWith("/dashboard");

  if (isBusinessRoute) {
    return (
      <nav className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border p-6 flex flex-col z-50">
        <div className="flex items-center gap-3 mb-10">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">Reputation.io</span>
        </div>

        <div className="space-y-2 flex-1">
          <NavLink href="/dashboard" icon={<LayoutDashboard size={20} />} label="Обзор" active={location === "/dashboard"} />
          <NavLink href="/dashboard/reviews" icon={<MessageSquare size={20} />} label="Отзывы" active={location === "/dashboard/reviews"} />
          <NavLink href="/dashboard/analytics" icon={<BarChart3 size={20} />} label="Аналитика" active={location === "/dashboard/analytics"} />
          <NavLink href="/dashboard/tools" icon={<QrCode size={20} />} label="Инструменты" active={location === "/dashboard/tools"} />
          <NavLink href="/dashboard/settings" icon={<Settings size={20} />} label="Настройки" active={location === "/dashboard/settings"} />
        </div>

        <div className="pt-6 border-t border-border">
          <div className="flex items-center gap-3 mb-4 px-3">
            <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
               {user?.profileImageUrl ? <img src={user.profileImageUrl} alt="Profile" /> : <UserCircle className="h-5 w-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.firstName || 'Пользователь'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive" onClick={() => logout()}>
            <LogOut size={18} className="mr-2" />
            Выйти
          </Button>
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl hover:opacity-90 transition-opacity">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span>Reputation.io</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/businesses" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            Компании
          </Link>
          <Link href="/for-business" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            Для бизнеса
          </Link>
          <Link href="/for-authors" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            Стать автором
          </Link>
          {user ? (
            <div className="flex items-center gap-4">
              {user.role === 'admin' && (
                <Link href="/admin">
                  <Button variant="destructive" size="sm" data-testid="link-admin">Админ</Button>
                </Link>
              )}
              <Link href="/author">
                <Button variant="ghost" size="sm">Кабинет автора</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="sm">Панель управления</Button>
              </Link>
              <Button size="sm" onClick={() => logout()}>Выйти</Button>
            </div>
          ) : (
             <Button size="sm" onClick={() => window.location.href = '/api/login'}>Войти</Button>
          )}
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link href={href} className={clsx(
      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
      active 
        ? "bg-primary/10 text-primary shadow-sm" 
        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
    )}>
      {icon}
      {label}
    </Link>
  );
}
