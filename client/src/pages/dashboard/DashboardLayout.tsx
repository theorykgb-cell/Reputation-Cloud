import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMyBusinesses } from "@/hooks/use-business";
import { BusinessContext } from "@/hooks/use-current-business";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { 
  BarChart3, 
  MessageSquare, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  UserCircle,
  QrCode,
  ShieldCheck,
  Menu,
  Home,
  MessageCircleQuestion
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { clsx } from "clsx";
import { motion } from "framer-motion";
import { useState } from "react";
import wikickLogo from "@assets/8c0a1289-d122-4be2-bde5-4ce841e1c9b2_1768023410455.png";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Обзор", badgeKey: null },
  { href: "/dashboard/reviews", icon: MessageSquare, label: "Отзывы", badgeKey: "pendingReviews" as const },
  { href: "/dashboard/questions", icon: MessageCircleQuestion, label: "Вопросы", badgeKey: "pendingQuestions" as const },
  { href: "/dashboard/analytics", icon: BarChart3, label: "Аналитика", badgeKey: null },
  { href: "/dashboard/tools", icon: QrCode, label: "Инструменты", badgeKey: null },
  { href: "/dashboard/verification", icon: ShieldCheck, label: "Верификация", badgeKey: null },
  { href: "/dashboard/settings", icon: Settings, label: "Настройки", badgeKey: null },
];

interface PendingCounts {
  pendingReviews: number;
  pendingQuestions: number;
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const { data: myBusinesses, isLoading: loadingBusinesses, refetch } = useMyBusinesses();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentBusinessId, setCurrentBusinessId] = useState<number | null>(null);
  
  const currentBusiness = currentBusinessId 
    ? myBusinesses?.find(b => b.id === currentBusinessId) || myBusinesses?.[0] || null
    : myBusinesses?.[0] || null;

  const { data: pendingCounts } = useQuery<PendingCounts>({
    queryKey: ['/api/dashboard/pending-counts', currentBusiness?.id],
    queryFn: async () => {
      if (!currentBusiness?.id) return { pendingReviews: 0, pendingQuestions: 0 };
      const res = await fetch(`/api/dashboard/pending-counts?businessId=${currentBusiness.id}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch counts');
      return res.json();
    },
    enabled: !!user && !!currentBusiness?.id,
    refetchInterval: 30000,
  });

  if (isLoading || loadingBusinesses) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    window.location.href = '/auth';
    return null;
  }

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-3 mb-10"
      >
        <img src={wikickLogo} alt="Wikick" className="h-12 w-auto" />
      </motion.div>

      <div className="space-y-1 flex-1">
        {navItems.map((item, index) => {
          const badgeCount = item.badgeKey && pendingCounts ? pendingCounts[item.badgeKey] : 0;
          return (
            <NavLink 
              key={item.href}
              href={item.href} 
              icon={<item.icon size={20} />} 
              label={item.label} 
              active={location === item.href}
              delay={0.1 + index * 0.05}
              onClick={onNavigate}
              badgeCount={badgeCount}
            />
          );
        })}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="pt-6 border-t border-border/50"
      >
        <div className="flex items-center gap-3 mb-4 px-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-secondary to-muted flex items-center justify-center overflow-hidden">
             {user?.profileImageUrl ? <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" /> : <UserCircle className="h-5 w-5 text-muted-foreground" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.firstName || 'Пользователь'}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <Link href="/" onClick={onNavigate}>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground rounded-xl mb-2">
            <Home size={18} className="mr-2" />
            На сайт
          </Button>
        </Link>
        <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive rounded-xl" onClick={() => { logout(); onNavigate?.(); }}>
          <LogOut size={18} className="mr-2" />
          Выйти
        </Button>
      </motion.div>
    </>
  );

  return (
    <BusinessContext.Provider value={{ 
      business: currentBusiness, 
      isLoading: loadingBusinesses, 
      refetch, 
      setCurrentBusinessId: (id: number) => setCurrentBusinessId(id),
      allBusinesses: myBusinesses || []
    }}>
      <div className="min-h-screen bg-background flex">
        <nav className="fixed left-0 top-0 h-full w-64 glass-nav p-6 flex-col z-50 hidden lg:flex">
          <SidebarContent />
        </nav>

        <header className="fixed top-0 left-0 right-0 h-14 glass-nav border-b border-border/50 flex items-center justify-between px-4 z-40 lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <img src={wikickLogo} alt="Wikick" className="h-8 w-auto" />
          </Link>
          
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl" data-testid="button-dashboard-mobile-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-6 flex flex-col glass-nav">
              <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto min-h-screen bg-secondary/20 lg:ml-64">
          <div className="lg:hidden h-14" />
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </BusinessContext.Provider>
  );
}

function NavLink({ href, icon, label, active, delay = 0, onClick, badgeCount = 0 }: { href: string; icon: React.ReactNode; label: string; active?: boolean; delay?: number; onClick?: () => void; badgeCount?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
    >
      <Link href={href} onClick={onClick} className={clsx(
        "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300",
        active 
          ? "bg-gradient-to-r from-primary/15 to-accent/10 text-primary shadow-sm border border-primary/20" 
          : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
      )}>
        {icon}
        <span className="flex-1">{label}</span>
        {badgeCount > 0 && (
          <Badge variant="destructive" className="text-xs px-1.5 py-0 min-w-[20px] h-5 flex items-center justify-center">
            +{badgeCount}
          </Badge>
        )}
      </Link>
    </motion.div>
  );
}
