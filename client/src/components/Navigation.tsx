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
  QrCode,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { clsx } from "clsx";
import { motion } from "framer-motion";
import { CitySelector } from "@/components/CitySelector";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const isBusinessRoute = location.startsWith("/dashboard");

  if (isBusinessRoute) {
    return (
      <nav className="fixed left-0 top-0 h-full w-64 glass-nav p-6 flex flex-col z-50">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 mb-10"
        >
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">Wikick</span>
        </motion.div>

        <div className="space-y-1 flex-1">
          <NavLink href="/dashboard" icon={<LayoutDashboard size={20} />} label="Обзор" active={location === "/dashboard"} delay={0.1} />
          <NavLink href="/dashboard/reviews" icon={<MessageSquare size={20} />} label="Отзывы" active={location === "/dashboard/reviews"} delay={0.15} />
          <NavLink href="/dashboard/analytics" icon={<BarChart3 size={20} />} label="Аналитика" active={location === "/dashboard/analytics"} delay={0.2} />
          <NavLink href="/dashboard/tools" icon={<QrCode size={20} />} label="Инструменты" active={location === "/dashboard/tools"} delay={0.25} />
          <NavLink href="/dashboard/verification" icon={<ShieldCheck size={20} />} label="Верификация" active={location === "/dashboard/verification"} delay={0.3} />
          <NavLink href="/dashboard/settings" icon={<Settings size={20} />} label="Настройки" active={location === "/dashboard/settings"} delay={0.35} />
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
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive rounded-xl" onClick={() => logout()}>
            <LogOut size={18} className="mr-2" />
            Выйти
          </Button>
        </motion.div>
      </nav>
    );
  }

  return (
    <motion.nav 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-50 w-full glass-nav"
    >
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-xl hover:opacity-90 transition-opacity">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary"
          >
            <Sparkles className="h-5 w-5 text-white" />
          </motion.div>
          <span className="text-gradient">Wikick</span>
        </Link>

        <div className="flex items-center gap-6">
          <CitySelector variant="header" />
          <NavItem href="/businesses" label="Компании" />
          <NavItem href="/map" label="Карта" />
          <NavItem href="/for-business" label="Для бизнеса" />
          <NavItem href="/calculator" label="Калькулятор" />
          <NavItem href="/for-authors" label="Стать автором" />
          {user ? (
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <Link href="/admin">
                  <Button variant="destructive" size="sm" className="rounded-xl" data-testid="link-admin">Админ</Button>
                </Link>
              )}
              <Link href="/author">
                <Button variant="ghost" size="sm" className="rounded-xl">Кабинет автора</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="rounded-xl">Панель</Button>
              </Link>
              <Button size="sm" className="rounded-xl" onClick={() => logout()}>Выйти</Button>
            </div>
          ) : (
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button size="sm" className="rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 border-0" onClick={() => window.location.href = '/api/login'}>
                Войти
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.nav>
  );
}

function NavItem({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href}>
      <motion.span 
        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        whileHover={{ y: -1 }}
      >
        {label}
      </motion.span>
    </Link>
  );
}

function NavLink({ href, icon, label, active, delay = 0 }: { href: string; icon: React.ReactNode; label: string; active?: boolean; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
    >
      <Link href={href} className={clsx(
        "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300",
        active 
          ? "bg-gradient-to-r from-primary/15 to-accent/10 text-primary shadow-sm border border-primary/20" 
          : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
      )}>
        {icon}
        {label}
      </Link>
    </motion.div>
  );
}
