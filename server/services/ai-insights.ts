import OpenAI from "openai";
import { storage } from "../storage";
import type { Review, Business, InsertBusinessInsight, AuthorLevel } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface InsightData {
  type: "pattern" | "recommendation" | "trend" | "alert" | "comparison";
  category: string;
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
  suggestedAction?: string;
  affectedReviews: number;
  percentageOfTotal: number;
}

export async function generateBusinessInsights(businessId: number): Promise<InsightData[]> {
  const business = await storage.getBusiness(businessId);
  if (!business) return [];

  const reviews = await storage.getReviewsByBusiness(businessId);
  if (reviews.length < 5) return []; // Need enough reviews for analysis

  const reviewTexts = reviews.map((r: Review) => ({
    rating: r.rating,
    text: r.text,
    sentiment: r.sentimentLabel,
    date: r.createdAt,
    category: r.category,
  }));

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Ты - AI-аналитик репутации бизнеса. Анализируй отзывы и выявляй паттерны, проблемы и возможности для улучшения.
          
Возвращай JSON-массив с инсайтами. Каждый инсайт должен иметь:
- type: "pattern" (повторяющаяся тема), "recommendation" (совет), "trend" (тенденция), "alert" (важная проблема), "comparison" (сравнение)
- category: "service", "quality", "price", "timing", "staff", "location", "atmosphere", "communication"
- title: краткий заголовок на русском
- description: подробное описание на русском (2-3 предложения)
- severity: "low", "medium", "high"
- suggestedAction: конкретное действие для улучшения
- affectedReviews: примерное кол-во затронутых отзывов
- percentageOfTotal: процент от всех отзывов

Верни ответ СТРОГО в формате JSON-объекта с ключом "insights", содержащим массив:
{
  "insights": [
    {
      "type": "pattern",
      "category": "timing",
      "title": "Долгое ожидание по пятницам вечером",
      "description": "30% негативных отзывов упоминают долгое время ожидания в пятницу после 18:00. Это повторяющаяся проблема последних 2 месяцев.",
      "severity": "high",
      "suggestedAction": "Рекомендуем добавить одного сотрудника в пятничную вечернюю смену или внедрить систему предварительной записи.",
      "affectedReviews": 15,
      "percentageOfTotal": 30
    }
  ]
}`
        },
        {
          role: "user",
          content: `Проанализируй эти ${reviews.length} отзывов о бизнесе "${business.name}" (категория: ${business.category}):

${JSON.stringify(reviewTexts, null, 2)}

Выяви 3-5 ключевых инсайтов. Обязательно включи хотя бы один инсайт о положительных аспектах бизнеса.`
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return [];

    const parsed = JSON.parse(content);
    return parsed.insights || [];
  } catch (error) {
    console.error("AI insights generation error:", error);
    return [];
  }
}

export async function saveBusinessInsights(businessId: number, insights: InsightData[]): Promise<void> {
  for (const insight of insights) {
    const insightData: InsertBusinessInsight = {
      businessId,
      type: insight.type,
      category: insight.category,
      title: insight.title,
      description: insight.description,
      severity: insight.severity,
      suggestedAction: insight.suggestedAction,
      affectedReviews: insight.affectedReviews,
      percentageOfTotal: insight.percentageOfTotal,
      actionable: !!insight.suggestedAction,
      isRead: false,
      isActioned: false,
    };
    
    await storage.createBusinessInsight(insightData);
  }
}

export async function refreshBusinessInsights(businessId: number): Promise<InsightData[]> {
  const insights = await generateBusinessInsights(businessId);
  if (insights.length > 0) {
    await saveBusinessInsights(businessId, insights);
  }
  return insights;
}

export function calculateAuthorLevel(reviewsCount: number): "novice" | "expert" | "insider" | "elite" {
  if (reviewsCount >= 100) return "elite";
  if (reviewsCount >= 50) return "insider";
  if (reviewsCount >= 10) return "expert";
  return "novice";
}

export function calculateReviewPayment(
  hasVideo: boolean, 
  hasPhotos: boolean, 
  authorLevel: "novice" | "expert" | "insider" | "elite"
): number {
  const basePayments = {
    text: 150,
    photo: 200,
    video: 350,
  };

  const levelMultipliers = {
    novice: 1.0,
    expert: 1.25,
    insider: 1.5,
    elite: 2.0,
  };

  let baseAmount = basePayments.text;
  if (hasVideo) {
    baseAmount = basePayments.video;
  } else if (hasPhotos) {
    baseAmount = basePayments.photo;
  }

  return Math.round(baseAmount * levelMultipliers[authorLevel]);
}
