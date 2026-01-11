import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LogOut, Menu } from "lucide-react";
import { clsx } from "clsx";
import { motion } from "framer-motion";
import { CitySelector } from "@/components/CitySelector";
import wikickLogo from "@assets/8c0a1289-d122-4be2-bde5-4ce841e1c9b2_1768023410455.png";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isBusinessRoute = location.startsWith("/dashboard");
  const isAdminRoute = location.startsWith("/admin");

  if (isBusinessRoute || isAdminRoute) {
    return null;
  }

  const navItems = [
    { href: "/businesses", label: "Компании" },
    { href: "/map", label: "Карта" },
    { href: "/for-business", label: "Для бизнеса" },
    { href: "/cases", label: "Кейсы" },
    { href: "/for-authors", label: "Стать автором" },
  ];

  return (
    <motion.nav 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-50 w-full glass-nav"
    >
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-xl hover:opacity-90 transition-opacity shrink-0">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <img src={wikickLogo} alt="Wikick" className="h-28 md:h-32 w-auto" />
          </motion.div>
        </Link>

        <div className="hidden lg:flex items-center gap-6">
          <CitySelector variant="header" />
          {navItems.map((item) => (
            <NavItem key={item.href} href={item.href} label={item.label} />
          ))}
          {user ? (
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <Link href="/admin">
                  <Button variant="destructive" size="sm" className="rounded-xl" data-testid="link-admin">Админ</Button>
                </Link>
              )}
              <Link href="/my/questions">
                <Button variant="ghost" size="sm" className="rounded-xl">Мои вопросы</Button>
              </Link>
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
              <Button size="sm" className="rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 border-0" onClick={() => window.location.href = '/auth'}>
                Войти
              </Button>
            </motion.div>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-3">
          {!user && (
            <Button size="sm" className="rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 border-0" onClick={() => window.location.href = '/auth'}>
              Войти
            </Button>
          )}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl" data-testid="button-mobile-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0">
              <SheetHeader className="p-6 pb-4 border-b">
                <SheetTitle className="flex items-center gap-3">
                  <img src={wikickLogo} alt="Wikick" className="h-8 w-auto" />
                  <span className="font-display font-bold">Меню</span>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col p-4">
                <div className="mb-4">
                  <CitySelector variant="header" />
                </div>
                <div className="space-y-1">
                  {navItems.map((item) => (
                    <Link 
                      key={item.href} 
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <div className={clsx(
                        "flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                        location === item.href 
                          ? "bg-primary/10 text-primary" 
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}>
                        {item.label}
                      </div>
                    </Link>
                  ))}
                </div>

                {user && (
                  <div className="mt-6 pt-6 border-t space-y-1">
                    {user.role === 'admin' && (
                      <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                        <div className="flex items-center px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10">
                          Админ панель
                        </div>
                      </Link>
                    )}
                    <Link href="/my/questions" onClick={() => setMobileMenuOpen(false)}>
                      <div className="flex items-center px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
                        Мои вопросы
                      </div>
                    </Link>
                    <Link href="/author" onClick={() => setMobileMenuOpen(false)}>
                      <div className="flex items-center px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
                        Кабинет автора
                      </div>
                    </Link>
                    <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      <div className="flex items-center px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
                        Панель управления
                      </div>
                    </Link>
                    <button 
                      onClick={() => { logout(); setMobileMenuOpen(false); }}
                      className="w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10"
                    >
                      <LogOut size={18} className="mr-2" />
                      Выйти
                    </button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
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

