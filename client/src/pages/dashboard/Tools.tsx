import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Download, QrCode, Layout, Building2, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCurrentBusiness } from "@/hooks/use-current-business";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { type BadgeType } from "@/components/TrustBadge";

export default function Tools() {
  const { toast } = useToast();
  const { business } = useCurrentBusiness();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Скопировано",
      description: `${label} скопирован в буфер обмена`,
    });
  };

  if (!business) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Building2 className="h-16 w-16 text-muted-foreground mb-6" />
        <h2 className="text-2xl font-bold mb-2">Нет зарегистрированного бизнеса</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          Чтобы использовать инструменты сбора отзывов, сначала создайте профиль вашего бизнеса.
        </p>
        <Link href="/dashboard/settings">
          <Button size="lg">Создать бизнес</Button>
        </Link>
      </div>
    );
  }

  const reviewUrl = `${window.location.origin}/businesses/${business.id}`;
  const widgetCode = `<script src="${window.location.origin}/widget.js" data-id="${business.id}"></script>`;
  const trustWidgetUrl = `${window.location.origin}/embed/trust/${business.id}`;
  const trustEmbedCode = `<iframe src="${trustWidgetUrl}" width="320" height="280" frameborder="0" style="border-radius: 12px; max-width: 100%;"></iframe>`;

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Инструменты сбора отзывов</h1>
        <p className="text-muted-foreground">Используйте эти инструменты, чтобы получить больше отзывов от ваших клиентов</p>
      </div>

      <Tabs defaultValue="qrcode" className="space-y-6">
        <TabsList>
          <TabsTrigger value="qrcode" className="gap-2">
            <QrCode size={16} /> QR-код
          </TabsTrigger>
          <TabsTrigger value="widget" className="gap-2">
            <Layout size={16} /> Виджет отзывов
          </TabsTrigger>
          <TabsTrigger value="trust" className="gap-2">
            <ShieldCheck size={16} /> Виджет доверия
          </TabsTrigger>
        </TabsList>

        <TabsContent value="qrcode">
          <Card>
            <CardHeader>
              <CardTitle>QR-код для отзывов</CardTitle>
              <CardDescription>
                Разместите этот QR-код в вашем заведении, чтобы клиенты могли быстро перейти к форме отзыва.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-8 items-center">
              <div className="p-4 bg-white rounded-xl border">
                <QRCodeSVG value={reviewUrl} size={200} />
              </div>
              <div className="space-y-4 flex-1">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Ссылка для отзывов</label>
                  <div className="flex gap-2">
                    <Input value={reviewUrl} readOnly />
                    <Button variant="outline" size="icon" onClick={() => copyToClipboard(reviewUrl, "URL")}>
                      <Copy size={16} />
                    </Button>
                  </div>
                </div>
                <div className="flex gap-3 flex-wrap">
                  <Button className="gap-2">
                    <Download size={16} /> Скачать PNG
                  </Button>
                  <Button variant="outline" className="gap-2">
                    Печать флаера
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="widget">
          <Card>
            <CardHeader>
              <CardTitle>Виджет отзывов</CardTitle>
              <CardDescription>
                Добавьте этот код на ваш сайт, чтобы отображать лучшие отзывы и кнопку «Оставить отзыв».
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted rounded-lg font-mono text-sm break-all">
                {widgetCode}
              </div>
              <Button onClick={() => copyToClipboard(widgetCode, "Код виджета")} className="gap-2">
                <Copy size={16} /> Копировать код
              </Button>
              
              <div className="pt-6">
                <h4 className="font-semibold mb-4">Предпросмотр</h4>
                <div className="border rounded-lg p-8 bg-secondary/10 flex items-center justify-center">
                   <div className="bg-card p-4 rounded shadow-sm border text-center">
                      <p className="font-bold">Нас рекомендуют!</p>
                      <div className="flex justify-center gap-1 my-2">
                        {[1,2,3,4,5].map(i => <QrCode key={i} size={12} className="text-yellow-400 fill-yellow-400" />)}
                      </div>
                      <Button size="sm" variant="outline">Оставить отзыв</Button>
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trust">
          <Card>
            <CardHeader>
              <CardTitle>Виджет доверия</CardTitle>
              <CardDescription>
                Добавьте виджет доверия на ваш сайт, чтобы показать клиентам ваш рейтинг и значки верификации.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted rounded-lg font-mono text-sm break-all">
                {trustEmbedCode}
              </div>
              <div className="flex gap-3 flex-wrap">
                <Button onClick={() => copyToClipboard(trustEmbedCode, "Код виджета")} className="gap-2" data-testid="button-copy-trust-embed">
                  <Copy size={16} /> Копировать код
                </Button>
                <a href={trustWidgetUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="gap-2" data-testid="button-open-trust-widget">
                    <ShieldCheck size={16} /> Открыть виджет
                  </Button>
                </a>
              </div>
              
              <div className="pt-6">
                <h4 className="font-semibold mb-4">Предпросмотр</h4>
                <div className="border rounded-lg p-8 bg-secondary/10 flex items-center justify-center">
                  <iframe 
                    src={trustWidgetUrl}
                    width="320"
                    height="280"
                    style={{ border: 'none', borderRadius: '12px' }}
                    title="Trust Widget Preview"
                    data-testid="iframe-trust-widget-preview"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
