import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MessageCircleQuestion, Send, Clock, CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useCurrentBusiness } from "@/hooks/use-current-business";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";

type Question = {
  id: number;
  businessId: number;
  businessName?: string;
  authorId: string;
  question: string;
  answer: string | null;
  answeredBy: string | null;
  status: "pending" | "approved" | "answered" | "rejected";
  isPublic: boolean;
  createdAt: string;
  answeredAt: string | null;
};

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "На модерации", variant: "secondary" },
  approved: { label: "Ожидает ответа", variant: "default" },
  answered: { label: "Отвечен", variant: "outline" },
  rejected: { label: "Отклонён", variant: "destructive" },
};

export default function Questions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { business } = useCurrentBusiness();
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState("");

  const { data: questions, isLoading } = useQuery<Question[]>({
    queryKey: ['/api/dashboard/questions', business?.id],
    queryFn: async () => {
      if (!business?.id) return [];
      const res = await fetch(`/api/dashboard/questions?businessId=${business.id}`);
      if (!res.ok) throw new Error('Failed to fetch questions');
      return res.json();
    },
    enabled: !!business?.id,
  });

  const answerMutation = useMutation({
    mutationFn: async ({ questionId, answer }: { questionId: number; answer: string }) => {
      const res = await fetch(`/api/dashboard/questions/${questionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Ошибка при ответе");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Ответ отправлен", description: "Ваш ответ опубликован" });
      setSelectedQuestion(null);
      setAnswer("");
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/questions'] });
    },
    onError: (error: Error) => {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    },
  });

  const handleAnswer = () => {
    if (!selectedQuestion || answer.trim().length < 5) return;
    answerMutation.mutate({ questionId: selectedQuestion.id, answer: answer.trim() });
  };

  const pendingCount = questions?.filter(q => q.status === "approved" || q.status === "pending").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Вопросы и ответы</h1>
          <p className="text-muted-foreground">Отвечайте на вопросы клиентов</p>
        </div>
        {pendingCount > 0 && (
          <Badge variant="default" className="text-sm">
            {pendingCount} ожидают ответа
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Clock className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : questions?.length === 0 ? (
        <Card className="p-12 text-center">
          <MessageCircleQuestion className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="font-medium mb-2">Пока нет вопросов</h3>
          <p className="text-muted-foreground text-sm">
            Когда клиенты зададут вопросы, они появятся здесь
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {questions?.map((q) => (
            <Card key={q.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={statusLabels[q.status]?.variant || "secondary"}>
                      {statusLabels[q.status]?.label || q.status}
                    </Badge>
                    {q.businessName && (
                      <span className="text-sm text-muted-foreground">{q.businessName}</span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(q.createdAt), { addSuffix: true, locale: ru })}
                    </span>
                  </div>
                  
                  <p className="font-medium mb-2">{q.question}</p>
                  
                  {q.answer && (
                    <div className="bg-secondary/50 rounded-lg p-3 mt-3">
                      <p className="text-sm font-medium text-primary mb-1">Ваш ответ:</p>
                      <p className="text-sm">{q.answer}</p>
                    </div>
                  )}
                </div>

                {(q.status === "approved" || q.status === "pending") && !q.answer && (
                  <Dialog open={selectedQuestion?.id === q.id} onOpenChange={(open) => {
                    if (open) {
                      setSelectedQuestion(q);
                      setAnswer("");
                    } else {
                      setSelectedQuestion(null);
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="gap-2" data-testid={`button-answer-${q.id}`}>
                        <Send className="w-4 h-4" />
                        Ответить
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Ответить на вопрос</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div className="bg-secondary/50 rounded-lg p-3">
                          <p className="text-sm font-medium mb-1">Вопрос:</p>
                          <p>{q.question}</p>
                        </div>
                        <Textarea
                          value={answer}
                          onChange={(e) => setAnswer(e.target.value)}
                          placeholder="Напишите ваш ответ..."
                          className="min-h-[120px]"
                        />
                        <Button 
                          onClick={handleAnswer} 
                          className="w-full"
                          disabled={answerMutation.isPending || answer.trim().length < 5}
                        >
                          {answerMutation.isPending ? "Отправка..." : "Отправить ответ"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}

                {q.status === "answered" && (
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                )}
                
                {q.status === "rejected" && (
                  <XCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
