import { DashboardLayout } from "./DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Download, QrCode, Layout } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Tools() {
  const { toast } = useToast();
  const businessId = 1; // Demo ID
  const reviewUrl = `${window.location.origin}/business/${businessId}`;
  const [widgetCode] = useState(`<script src="${window.location.origin}/widget.js" data-id="${businessId}"></script>`);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Скопировано",
      description: `${label} скопирован в буфер обмена`,
    });
  };

  return (
    <DashboardLayout>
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
            <Layout size={16} /> Виджет для сайта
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
                <div className="flex gap-3">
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
      </Tabs>
    </DashboardLayout>
  );
}
