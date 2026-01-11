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
  Palette,
  Menu,
  Home,
  MessageCircleQuestion,
  KeyRound
} from "lucide-react";
import { clsx } from "clsx";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { href: "/admin", icon: BarChart3, label: "Статистика" },
  { href: "/admin/users", icon: Users, label: "Пользователи" },
  { href: "/admin/businesses", icon: Building2, label: "Бизнесы" },
  { href: "/admin/claims", icon: KeyRound, label: "Заявки на владение" },
  { href: "/admin/authors", icon: PenTool, label: "Авторы" },
  { href: "/admin/reviews", icon: MessageSquare, label: "Отзывы" },
  { href: "/admin/questions", icon: MessageCircleQuestion, label: "Вопросы" },
  { href: "/admin/withdrawals", icon: Wallet, label: "Выплаты" },
  { href: "/admin/verification", icon: Shield, label: "Верификация" },
  { href: "/admin/appeals", icon: FileText, label: "Апелляции" },
  { href: "/admin/fraud-reports", icon: AlertTriangle, label: "Жалобы" },
  { href: "/admin/appearance", icon: Palette, label: "Оформление" },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <div className="flex items-center gap-3 mb-10">
        <div className="h-8 w-8 rounded-lg bg-destructive flex items-center justify-center">
          <Shield className="h-5 w-5 text-destructive-foreground" />
        </div>
        <span className="font-display font-bold text-xl tracking-tight">Админ</span>
      </div>

      <div className="space-y-2 flex-1">
        {navItems.map((item) => (
          <NavLink 
            key={item.href}
            href={item.href} 
            icon={<item.icon size={20} />} 
            label={item.label} 
            active={location === item.href}
            onClick={onNavigate}
          />
        ))}
      </div>

      <div className="pt-6 border-t border-border">
        <div className="flex items-center gap-3 mb-4 px-3">
          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
             {user?.profileImageUrl ? <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" /> : <UserCircle className="h-5 w-5" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.firstName || 'Админ'}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <Link href="/" onClick={onNavigate}>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground mb-2">
            <Home size={18} className="mr-2" />
            На сайт
          </Button>
        </Link>
        <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive" onClick={() => { logout(); onNavigate?.(); }}>
          <LogOut size={18} className="mr-2" />
          Выйти
        </Button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex">
      <nav className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border p-6 flex-col z-50 hidden lg:flex">
        <SidebarContent />
      </nav>

      <header className="fixed top-0 left-0 right-0 h-14 bg-card border-b border-border flex items-center justify-between px-4 z-40 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-destructive flex items-center justify-center">
            <Shield className="h-5 w-5 text-destructive-foreground" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">Админ</span>
        </div>
        
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-xl" data-testid="button-admin-mobile-menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] p-6 flex flex-col">
            <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 bg-background pt-18 lg:pt-8">
        <div className="lg:hidden h-14" />
        {children}
      </main>
    </div>
  );
}

function NavLink({ href, icon, label, active, onClick }: { href: string; icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className={clsx(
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
