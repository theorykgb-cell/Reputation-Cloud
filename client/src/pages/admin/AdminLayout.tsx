import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  Users, 
  Building2, 
  MessageSquare, 
  Wallet,
  PenTool,
  LogOut, 
  UserCircle,
  Shield,
  FileText,
  AlertTriangle,
  Palette
} from "lucide-react";
import { clsx } from "clsx";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex">
      <nav className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border p-6 flex flex-col z-50">
        <div className="flex items-center gap-3 mb-10">
          <div className="h-8 w-8 rounded-lg bg-destructive flex items-center justify-center">
            <Shield className="h-5 w-5 text-destructive-foreground" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">Админ</span>
        </div>

        <div className="space-y-2 flex-1">
          <NavLink href="/admin" icon={<BarChart3 size={20} />} label="Статистика" active={location === "/admin"} />
          <NavLink href="/admin/users" icon={<Users size={20} />} label="Пользователи" active={location === "/admin/users"} />
          <NavLink href="/admin/businesses" icon={<Building2 size={20} />} label="Бизнесы" active={location === "/admin/businesses"} />
          <NavLink href="/admin/authors" icon={<PenTool size={20} />} label="Авторы" active={location === "/admin/authors"} />
          <NavLink href="/admin/reviews" icon={<MessageSquare size={20} />} label="Отзывы" active={location === "/admin/reviews"} />
          <NavLink href="/admin/withdrawals" icon={<Wallet size={20} />} label="Выплаты" active={location === "/admin/withdrawals"} />
          <NavLink href="/admin/appeals" icon={<FileText size={20} />} label="Апелляции" active={location === "/admin/appeals"} />
          <NavLink href="/admin/fraud-reports" icon={<AlertTriangle size={20} />} label="Жалобы" active={location === "/admin/fraud-reports"} />
          <NavLink href="/admin/appearance" icon={<Palette size={20} />} label="Оформление" active={location === "/admin/appearance"} />
        </div>

        <div className="pt-6 border-t border-border">
          <div className="flex items-center gap-3 mb-4 px-3">
            <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
               {user?.profileImageUrl ? <img src={user.profileImageUrl} alt="Profile" /> : <UserCircle className="h-5 w-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.firstName || 'Админ'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <Link href="/">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground mb-2">
              На сайт
            </Button>
          </Link>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive" onClick={() => logout()}>
            <LogOut size={18} className="mr-2" />
            Выйти
          </Button>
        </div>
      </nav>
      
      <main className="flex-1 ml-64 p-8 bg-background">
        {children}
      </main>
    </div>
  );
}

function NavLink({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link href={href} className={clsx(
      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
      active 
        ? "bg-destructive/10 text-destructive shadow-sm" 
        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
    )}>
      {icon}
      {label}
    </Link>
  );
}
