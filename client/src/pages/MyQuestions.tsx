import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircleQuestion, Building2, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

type Question = {
  id: number;
  businessId: number;
  businessName?: string;
  question: string;
  answer: string | null;
  status: "pending" | "approved" | "answered" | "rejected";
  createdAt: string;
  answeredAt: string | null;
};

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "На модерации", variant: "secondary" },
  approved: { label: "Ожидает ответа", variant: "default" },
  answered: { label: "Отвечен", variant: "outline" },
  rejected: { label: "Отклонён", variant: "destructive" },
};

export default function MyQuestions() {
  const { user, isLoading: authLoading } = useAuth();

  const { data: questions, isLoading } = useQuery<Question[]>({
    queryKey: ['/api/my/questions'],
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-secondary/20">
        <Navigation />
        <div className="container mx-auto px-4 py-12 text-center">
          <MessageCircleQuestion className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">Мои вопросы</h1>
          <p className="text-muted-foreground mb-6">Войдите, чтобы увидеть свои вопросы</p>
          <Link href="/auth">
            <a className="text-primary hover:underline">Войти</a>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/20">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-2">Мои вопросы</h1>
            <p className="text-muted-foreground">Вопросы, которые вы задали компаниям</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : questions?.length === 0 ? (
            <Card className="p-12 text-center">
              <MessageCircleQuestion className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-medium mb-2">У вас пока нет вопросов</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Задайте вопрос на странице любой компании
              </p>
              <Link href="/businesses">
                <a className="text-primary hover:underline">Найти компании</a>
              </Link>
            </Card>
          ) : (
            <div className="space-y-4">
              {questions?.map((q) => (
                <Card key={q.id} className="p-5" data-testid={`my-question-${q.id}`}>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <MessageCircleQuestion className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <Link href={`/businesses/${q.businessId}`}>
                              <a className="font-medium text-primary hover:underline">{q.businessName}</a>
                            </Link>
                            <Badge variant={statusLabels[q.status]?.variant || "secondary"}>
                              {statusLabels[q.status]?.label || q.status}
                            </Badge>
                          </div>
                          <p className="text-sm">{q.question}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDistanceToNow(new Date(q.createdAt), { addSuffix: true, locale: ru })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex-shrink-0">
                        {q.status === "answered" && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                        {q.status === "rejected" && <XCircle className="w-5 h-5 text-destructive" />}
                        {(q.status === "pending" || q.status === "approved") && <Clock className="w-5 h-5 text-muted-foreground" />}
                      </div>
                    </div>
                    
                    {q.answer && (
                      <div className="ml-11 bg-secondary/50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-4 h-4 text-primary" />
                          <span className="text-sm font-medium text-primary">Ответ компании</span>
                        </div>
                        <p className="text-sm">{q.answer}</p>
                        {q.answeredAt && (
                          <p className="text-xs text-muted-foreground mt-2">
                            {formatDistanceToNow(new Date(q.answeredAt), { addSuffix: true, locale: ru })}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
