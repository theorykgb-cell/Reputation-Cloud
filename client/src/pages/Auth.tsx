import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Mail, User, Building2, PenTool } from "lucide-react";
import { SiTelegram } from "react-icons/si";
import wikickLogo from "@assets/8c0a1289-d122-4be2-bde5-4ce841e1c9b2_1768023410455.png";

declare global {
  interface Window {
    onTelegramAuth?: (user: TelegramUser) => void;
  }
}

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

interface AuthProviders {
  email: boolean;
  replit: boolean;
  yandex: boolean;
  vk: boolean;
  telegram: boolean;
  telegramBotName: string | null;
}

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [accountType, setAccountType] = useState<"user" | "business" | "author">("user");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerFirstName, setRegisterFirstName] = useState("");
  const [registerLastName, setRegisterLastName] = useState("");

  const { data: providers, isLoading: loadingProviders } = useQuery<AuthProviders>({
    queryKey: ["/api/auth/providers"],
  });

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const res = await apiRequest("POST", "/api/auth/login/email", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Успешный вход", description: "Добро пожаловать!" });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка входа",
        description: error.message || "Неверный email или пароль",
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: {
      email: string;
      password: string;
      firstName: string;
      lastName?: string;
      accountType: string;
    }) => {
      const res = await apiRequest("POST", "/api/auth/register", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Регистрация успешна", description: "Добро пожаловать в Wikick!" });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка регистрации",
        description: error.message || "Не удалось создать аккаунт",
        variant: "destructive",
      });
    },
  });

  const telegramMutation = useMutation({
    mutationFn: async (data: TelegramUser & { accountType: string }) => {
      const res = await apiRequest("POST", "/api/auth/telegram", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Успешный вход", description: "Добро пожаловать!" });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка входа через Telegram",
        description: error.message || "Не удалось войти",
        variant: "destructive",
      });
    },
  });

  const handleTelegramAuth = useCallback((user: TelegramUser) => {
    telegramMutation.mutate({ ...user, accountType });
  }, [accountType, telegramMutation]);

  useEffect(() => {
    window.onTelegramAuth = handleTelegramAuth;
    return () => {
      delete window.onTelegramAuth;
    };
  }, [handleTelegramAuth]);

  useEffect(() => {
    if (providers?.telegram && providers.telegramBotName) {
      const container = document.getElementById("telegram-login-widget");
      if (container && !container.hasChildNodes()) {
        const script = document.createElement("script");
        script.src = "https://telegram.org/js/telegram-widget.js?22";
        script.async = true;
        script.setAttribute("data-telegram-login", providers.telegramBotName);
        script.setAttribute("data-size", "large");
        script.setAttribute("data-onauth", "onTelegramAuth(user)");
        script.setAttribute("data-request-access", "write");
        container.appendChild(script);
      }
    }
  }, [providers?.telegram, providers?.telegramBotName]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email: loginEmail, password: loginPassword });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({
      email: registerEmail,
      password: registerPassword,
      firstName: registerFirstName,
      lastName: registerLastName || undefined,
      accountType,
    });
  };

  const handleOAuthLogin = (provider: string) => {
    window.location.href = `/api/auth/${provider}?accountType=${accountType}`;
  };

  const handleReplitLogin = () => {
    window.location.href = "/api/login";
  };

  if (loadingProviders) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <img src={wikickLogo} alt="Wikick" className="h-16 w-auto" />
          </div>
          <CardDescription>Платформа управления репутацией</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "login" | "register")}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login" data-testid="tab-login">Вход</TabsTrigger>
              <TabsTrigger value="register" data-testid="tab-register">Регистрация</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="your@email.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    data-testid="input-login-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Пароль</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Введите пароль"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    data-testid="input-login-password"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginMutation.isPending}
                  data-testid="button-login-email"
                >
                  {loginMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Mail className="mr-2 h-4 w-4" />
                  Войти по email
                </Button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">или войти через</span>
                </div>
              </div>

              <div className="grid gap-2">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleReplitLogin}
                  data-testid="button-login-replit"
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2 2h8v8H2V2zm12 0h8v8h-8V2zM2 14h8v8H2v-8zm12 0h8v8h-8v-8z" />
                  </svg>
                  Replit
                </Button>

                {providers?.yandex && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleOAuthLogin("yandex")}
                    data-testid="button-login-yandex"
                  >
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2 14.5h-2v-5.88l-2.5 5.88H8l3-7h2l3 7h-1.5l-.5-1.18V16.5z" />
                    </svg>
                    Яндекс
                  </Button>
                )}

                {providers?.vk && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleOAuthLogin("vk")}
                    data-testid="button-login-vk"
                  >
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.785 16.241s.288-.032.436-.194c.136-.148.132-.427.132-.427s-.02-1.304.587-1.496c.598-.189 1.367 1.259 2.182 1.814.616.42 1.085.328 1.085.328l2.175-.03s1.138-.07.598-.966c-.044-.074-.314-.66-1.618-1.865-1.364-1.263-1.182-1.058.462-3.24.998-1.329 1.397-2.14 1.272-2.487-.119-.332-.853-.244-.853-.244l-2.45.015s-.181-.025-.316.056c-.131.079-.216.263-.216.263s-.387 1.031-.903 1.908c-1.088 1.848-1.523 1.946-1.701 1.832-.413-.267-.31-1.071-.31-1.643 0-1.784.27-2.527-.527-2.72-.265-.064-.46-.106-1.137-.113-.869-.009-1.605.003-2.021.207-.277.135-.49.438-.36.455.16.021.523.098.716.361.248.338.24 1.098.24 1.098s.142 2.098-.332 2.358c-.326.179-.773-.186-1.733-1.856-.492-.856-.864-1.8-.864-1.8s-.072-.176-.2-.27c-.155-.114-.371-.15-.371-.15l-2.33.015s-.35.01-.478.161c-.114.136-.009.416-.009.416s1.822 4.267 3.886 6.417c1.892 1.97 4.04 1.84 4.04 1.84h.973z" />
                    </svg>
                    ВКонтакте
                  </Button>
                )}

                {providers?.telegram && providers.telegramBotName && (
                  <div className="flex flex-col items-center gap-2" data-testid="telegram-login-container">
                    <div id="telegram-login-widget" className="flex justify-center w-full" />
                    {telegramMutation.isPending && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Входим через Telegram...
                      </div>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="register" className="space-y-4">
              <div className="space-y-3 mb-4">
                <Label>Тип аккаунта</Label>
                <RadioGroup
                  value={accountType}
                  onValueChange={(v) => setAccountType(v as typeof accountType)}
                  className="grid grid-cols-1 gap-2"
                >
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="user" id="type-user" data-testid="radio-account-user" />
                    <Label htmlFor="type-user" className="flex items-center gap-2 cursor-pointer flex-1">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">Пользователь</div>
                        <div className="text-xs text-muted-foreground">Читаю отзывы, ищу компании</div>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="business" id="type-business" data-testid="radio-account-business" />
                    <Label htmlFor="type-business" className="flex items-center gap-2 cursor-pointer flex-1">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">Компания</div>
                        <div className="text-xs text-muted-foreground">Управляю репутацией бизнеса</div>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="author" id="type-author" data-testid="radio-account-author" />
                    <Label htmlFor="type-author" className="flex items-center gap-2 cursor-pointer flex-1">
                      <PenTool className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">Автор</div>
                        <div className="text-xs text-muted-foreground">Пишу отзывы, зарабатываю</div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-firstName">Имя</Label>
                    <Input
                      id="register-firstName"
                      placeholder="Иван"
                      value={registerFirstName}
                      onChange={(e) => setRegisterFirstName(e.target.value)}
                      required
                      data-testid="input-register-firstName"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-lastName">Фамилия</Label>
                    <Input
                      id="register-lastName"
                      placeholder="Иванов"
                      value={registerLastName}
                      onChange={(e) => setRegisterLastName(e.target.value)}
                      data-testid="input-register-lastName"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="your@email.com"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    required
                    data-testid="input-register-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-password">Пароль</Label>
                  <Input
                    id="register-password"
                    type="password"
                    placeholder="Минимум 6 символов"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    required
                    minLength={6}
                    data-testid="input-register-password"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={registerMutation.isPending}
                  data-testid="button-register"
                >
                  {registerMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Создать аккаунт
                </Button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">или через соцсети</span>
                </div>
              </div>

              <div className="grid gap-2">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleReplitLogin}
                  data-testid="button-register-replit"
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2 2h8v8H2V2zm12 0h8v8h-8V2zM2 14h8v8H2v-8zm12 0h8v8h-8v-8z" />
                  </svg>
                  Replit
                </Button>

                {providers?.yandex && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleOAuthLogin("yandex")}
                    data-testid="button-register-yandex"
                  >
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2 14.5h-2v-5.88l-2.5 5.88H8l3-7h2l3 7h-1.5l-.5-1.18V16.5z" />
                    </svg>
                    Яндекс
                  </Button>
                )}

                {providers?.vk && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleOAuthLogin("vk")}
                    data-testid="button-register-vk"
                  >
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.785 16.241s.288-.032.436-.194c.136-.148.132-.427.132-.427s-.02-1.304.587-1.496c.598-.189 1.367 1.259 2.182 1.814.616.42 1.085.328 1.085.328l2.175-.03s1.138-.07.598-.966c-.044-.074-.314-.66-1.618-1.865-1.364-1.263-1.182-1.058.462-3.24.998-1.329 1.397-2.14 1.272-2.487-.119-.332-.853-.244-.853-.244l-2.45.015s-.181-.025-.316.056c-.131.079-.216.263-.216.263s-.387 1.031-.903 1.908c-1.088 1.848-1.523 1.946-1.701 1.832-.413-.267-.31-1.071-.31-1.643 0-1.784.27-2.527-.527-2.72-.265-.064-.46-.106-1.137-.113-.869-.009-1.605.003-2.021.207-.277.135-.49.438-.36.455.16.021.523.098.716.361.248.338.24 1.098.24 1.098s.142 2.098-.332 2.358c-.326.179-.773-.186-1.733-1.856-.492-.856-.864-1.8-.864-1.8s-.072-.176-.2-.27c-.155-.114-.371-.15-.371-.15l-2.33.015s-.35.01-.478.161c-.114.136-.009.416-.009.416s1.822 4.267 3.886 6.417c1.892 1.97 4.04 1.84 4.04 1.84h.973z" />
                    </svg>
                    ВКонтакте
                  </Button>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
