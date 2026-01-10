import { Navigation } from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { TrendingUp, Users, Star, ArrowRight, Building2, Coffee, ShoppingBag, Utensils, Car, Scissors, Stethoscope, Dumbbell, GraduationCap, Home, Wrench, Camera, Plane, Dog, Baby, Paintbrush } from "lucide-react";
import { Link } from "wouter";

export interface CaseStudy {
  id: string;
  title: string;
  business: string;
  category: string;
  icon: React.ReactNode;
  metrics: {
    label: string;
    value: string;
    color: string;
  }[];
  summary: string;
  challenge: string;
  solution: string;
  results: string[];
  quote?: string;
  quoteAuthor?: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "cafe-aroma",
    title: "Как кафе «Арома» подняло средний чек на 17% за счёт отзывов",
    business: "Кафе «Арома»",
    category: "Рестораны и кафе",
    icon: <Coffee className="h-6 w-6" />,
    metrics: [
      { label: "Рост среднего чека", value: "+17%", color: "text-green-600" },
      { label: "Новых клиентов/мес", value: "+340", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.2 → 4.8", color: "text-yellow-600" },
    ],
    summary: "Небольшое кафе в центре Москвы увеличило выручку на 34% за 4 месяца работы с Wikick",
    challenge: "Кафе имело рейтинг 4.2 с множеством старых негативных отзывов. Новые довольные клиенты редко оставляли отзывы, а недовольные — всегда.",
    solution: "Установили QR-коды на столах с просьбой оставить отзыв. Настроили автоматические уведомления о новых отзывах и начали отвечать на каждый в течение часа.",
    results: [
      "Количество отзывов выросло с 5 до 45 в месяц",
      "Рейтинг поднялся с 4.2 до 4.8 за 4 месяца",
      "Средний чек вырос на 17% благодаря доверию новых клиентов",
      "Выручка увеличилась на 34%"
    ],
    quote: "Мы даже не представляли, сколько клиентов мы теряли из-за старых негативных отзывов. Теперь каждый день приходят новые гости, которые нашли нас именно по отзывам.",
    quoteAuthor: "Анна М., владелица кафе"
  },
  {
    id: "autoservice-drive",
    title: "Автосервис «Драйв» увеличил поток клиентов на 52%",
    business: "Автосервис «Драйв»",
    category: "Автосервисы",
    icon: <Car className="h-6 w-6" />,
    metrics: [
      { label: "Рост клиентов", value: "+52%", color: "text-green-600" },
      { label: "Конверсия звонков", value: "+28%", color: "text-blue-600" },
      { label: "Рейтинг", value: "3.8 → 4.7", color: "text-yellow-600" },
    ],
    summary: "Сеть автосервисов победила конкурентов благодаря системной работе с репутацией",
    challenge: "Конкуренты заказывали фейковые негативные отзывы. Клиенты не доверяли сервису несмотря на качественную работу.",
    solution: "Интегрировали виджет отзывов на сайт, запустили SMS-рассылку с просьбой оставить отзыв после обслуживания. Оперативно отрабатывали негатив.",
    results: [
      "Получили 200+ подтверждённых отзывов от реальных клиентов",
      "Фейковые отзывы «утонули» в потоке позитивных",
      "Конверсия из звонка в запись выросла на 28%",
      "Поток новых клиентов увеличился на 52%"
    ],
    quote: "Раньше каждый негативный отзыв был ударом. Теперь мы видим полную картину и можем работать с репутацией системно.",
    quoteAuthor: "Игорь К., директор сети"
  },
  {
    id: "salon-beauty",
    title: "Салон красоты «Beauty Lab» удвоил запись за 3 месяца",
    business: "Салон «Beauty Lab»",
    category: "Салоны красоты",
    icon: <Scissors className="h-6 w-6" />,
    metrics: [
      { label: "Рост записей", value: "+112%", color: "text-green-600" },
      { label: "Повторных визитов", value: "+45%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.0 → 4.9", color: "text-yellow-600" },
    ],
    summary: "Премиум-салон красоты привлёк платёжеспособную аудиторию через управление репутацией",
    challenge: "Салон открылся недавно и не имел отзывов. Клиенты выбирали конкурентов с историей.",
    solution: "Каждому клиенту предлагали скидку 10% на следующий визит за честный отзыв. Публиковали ответы с фото работ.",
    results: [
      "За 3 месяца собрали 150 отзывов с фотографиями",
      "Стали №1 в районе по рейтингу",
      "Количество записей удвоилось",
      "Средний чек вырос на 23%"
    ]
  },
  {
    id: "clinic-zdorovie",
    title: "Клиника «Здоровье+» снизила отток пациентов на 38%",
    business: "Клиника «Здоровье+»",
    category: "Медицина",
    icon: <Stethoscope className="h-6 w-6" />,
    metrics: [
      { label: "Снижение оттока", value: "-38%", color: "text-green-600" },
      { label: "NPS", value: "45 → 72", color: "text-blue-600" },
      { label: "Рейтинг", value: "3.9 → 4.6", color: "text-yellow-600" },
    ],
    summary: "Частная клиника выявила проблемы в сервисе и повысила лояльность пациентов",
    challenge: "Высокий отток пациентов после первого визита. Причины были неясны.",
    solution: "Внедрили сбор отзывов после каждого приёма. AI-анализ выявил проблему — долгое ожидание в очереди.",
    results: [
      "Выявили и решили проблему с очередями",
      "Отток пациентов снизился на 38%",
      "NPS вырос с 45 до 72 пунктов",
      "Количество рекомендаций увеличилось втрое"
    ]
  },
  {
    id: "fitness-energia",
    title: "Фитнес-клуб «Энергия» привлёк 280 новых членов за месяц",
    business: "Фитнес-клуб «Энергия»",
    category: "Фитнес",
    icon: <Dumbbell className="h-6 w-6" />,
    metrics: [
      { label: "Новых членов", value: "+280", color: "text-green-600" },
      { label: "Продления", value: "+34%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.1 → 4.7", color: "text-yellow-600" },
    ],
    summary: "Сезонная акция в сочетании с отзывами дала взрывной рост продаж абонементов",
    challenge: "Сезонный спад после Нового года. Конкуренты снижали цены.",
    solution: "Запустили кампанию сбора отзывов от довольных клиентов. Разместили виджет с отзывами на лендинге акции.",
    results: [
      "Конверсия лендинга выросла с 3% до 8%",
      "Привлекли 280 новых членов за январь",
      "Продления абонементов выросли на 34%",
      "ROI акции составил 340%"
    ]
  },
  {
    id: "school-lingua",
    title: "Языковая школа «Лингва» заполнила все группы на 100%",
    business: "Школа «Лингва»",
    category: "Образование",
    icon: <GraduationCap className="h-6 w-6" />,
    metrics: [
      { label: "Заполняемость", value: "100%", color: "text-green-600" },
      { label: "Стоимость лида", value: "-45%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.3 → 4.9", color: "text-yellow-600" },
    ],
    summary: "Школа иностранных языков отказалась от платной рекламы благодаря сарафанному радио",
    challenge: "Высокая стоимость привлечения студентов через контекстную рекламу.",
    solution: "Собирали видео-отзывы от выпускников. Публиковали истории успеха студентов.",
    results: [
      "Все группы заполнены на 100%",
      "Стоимость привлечения студента снизилась на 45%",
      "60% новых студентов приходят по рекомендациям",
      "Запустили лист ожидания на курсы"
    ]
  },
  {
    id: "remont-master",
    title: "Ремонтная бригада «Мастер» получает 90% заказов из интернета",
    business: "Бригада «Мастер»",
    category: "Ремонт и строительство",
    icon: <Wrench className="h-6 w-6" />,
    metrics: [
      { label: "Заказов онлайн", value: "90%", color: "text-green-600" },
      { label: "Средний чек", value: "+25%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.4 → 4.9", color: "text-yellow-600" },
    ],
    summary: "Небольшая ремонтная бригада построила поток заказов без рекламы",
    challenge: "Зависимость от сарафанного радио. Нестабильный поток заказов.",
    solution: "После каждого объекта просили клиента оставить отзыв с фото. Встроили виджет отзывов на сайт.",
    results: [
      "90% заказов теперь приходят из интернета",
      "Средний чек вырос на 25%",
      "Загрузка бригады стабильно 100%",
      "Открыли вторую бригаду"
    ]
  },
  {
    id: "photo-moment",
    title: "Фотостудия «Момент» стала №1 в городе по свадебной съёмке",
    business: "Фотостудия «Момент»",
    category: "Фото и видео",
    icon: <Camera className="h-6 w-6" />,
    metrics: [
      { label: "Бронирований", value: "+67%", color: "text-green-600" },
      { label: "Средний чек", value: "+40%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.5 → 5.0", color: "text-yellow-600" },
    ],
    summary: "Фотограф вышел в топ благодаря эмоциональным отзывам клиентов",
    challenge: "Высокая конкуренция в нише свадебной фотографии.",
    solution: "Просили молодожёнов оставить отзыв через месяц после свадьбы, когда эмоции ещё свежи.",
    results: [
      "Собрали 50+ эмоциональных отзывов с фото",
      "Стали №1 в городе по рейтингу",
      "Бронирования выросли на 67%",
      "Подняли цены на 40%"
    ]
  },
  {
    id: "travel-dream",
    title: "Турагентство «Мечта» увеличило продажи туров на 89%",
    business: "Турагентство «Мечта»",
    category: "Туризм",
    icon: <Plane className="h-6 w-6" />,
    metrics: [
      { label: "Рост продаж", value: "+89%", color: "text-green-600" },
      { label: "Повторных клиентов", value: "+56%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.0 → 4.8", color: "text-yellow-600" },
    ],
    summary: "Агентство победило онлайн-сервисы бронирования благодаря персональному подходу",
    challenge: "Клиенты уходили бронировать туры онлайн напрямую.",
    solution: "Собирали отзывы о персональном сервисе. Показывали, как помогли решить проблемы в поездках.",
    results: [
      "Продажи туров выросли на 89%",
      "56% клиентов возвращаются повторно",
      "Средний чек вырос на 35%",
      "Открыли второй офис"
    ]
  },
  {
    id: "vet-lapka",
    title: "Ветклиника «Лапка» стала самой рекомендуемой в районе",
    business: "Ветклиника «Лапка»",
    category: "Ветеринария",
    icon: <Dog className="h-6 w-6" />,
    metrics: [
      { label: "Рекомендаций", value: "+145%", color: "text-green-600" },
      { label: "Первичных визитов", value: "+78%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.2 → 4.9", color: "text-yellow-600" },
    ],
    summary: "Маленькая ветклиника обошла крупные сети благодаря доверию хозяев питомцев",
    challenge: "Конкуренция с крупными сетевыми ветклиниками с большими бюджетами.",
    solution: "Просили оставить отзыв после успешного лечения питомца. Публиковали истории выздоровления.",
    results: [
      "Количество рекомендаций выросло на 145%",
      "Первичных визитов стало на 78% больше",
      "Стали №1 в районе по рейтингу",
      "Расширили штат врачей"
    ]
  },
  {
    id: "kids-club",
    title: "Детский центр «Радуга» заполнил все группы без рекламы",
    business: "Детский центр «Радуга»",
    category: "Детские услуги",
    icon: <Baby className="h-6 w-6" />,
    metrics: [
      { label: "Заполняемость", value: "100%", color: "text-green-600" },
      { label: "Сарафанное радио", value: "85%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.4 → 5.0", color: "text-yellow-600" },
    ],
    summary: "Детский развивающий центр построил очередь из желающих записаться",
    challenge: "Родители не доверяют рекламе детских центров.",
    solution: "Собирали отзывы родителей с историями развития детей. Публиковали фото занятий.",
    results: [
      "Все группы заполнены на 100%",
      "85% новых клиентов приходят по рекомендациям",
      "Создали лист ожидания на 3 месяца",
      "Открыли второй филиал"
    ]
  },
  {
    id: "design-studio",
    title: "Дизайн-студия «Креатив» увеличила средний проект на 60%",
    business: "Студия «Креатив»",
    category: "Дизайн интерьеров",
    icon: <Paintbrush className="h-6 w-6" />,
    metrics: [
      { label: "Средний проект", value: "+60%", color: "text-green-600" },
      { label: "Премиум-клиентов", value: "+90%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.6 → 5.0", color: "text-yellow-600" },
    ],
    summary: "Студия дизайна интерьеров вышла в премиум-сегмент благодаря портфолио отзывов",
    challenge: "Сложно привлечь клиентов с большим бюджетом.",
    solution: "Собирали подробные отзывы с фото до/после. Публиковали истории проектов.",
    results: [
      "Средний бюджет проекта вырос на 60%",
      "Количество премиум-клиентов выросло на 90%",
      "Все проекты расписаны на год вперёд",
      "Подняли цены на 45%"
    ]
  },
  {
    id: "restaurant-gusto",
    title: "Ресторан «Густо» вернул 40% ушедших гостей",
    business: "Ресторан «Густо»",
    category: "Рестораны и кафе",
    icon: <Utensils className="h-6 w-6" />,
    metrics: [
      { label: "Возврат гостей", value: "+40%", color: "text-green-600" },
      { label: "Средний чек", value: "+22%", color: "text-blue-600" },
      { label: "Рейтинг", value: "3.7 → 4.6", color: "text-yellow-600" },
    ],
    summary: "Ресторан выявил проблемы через негативные отзывы и исправил их",
    challenge: "Падение посещаемости и много негативных отзывов.",
    solution: "Проанализировали все негативные отзывы через AI. Выявили повторяющиеся жалобы и устранили причины.",
    results: [
      "Выявили и уволили проблемного официанта",
      "Улучшили меню на основе отзывов",
      "40% ушедших гостей вернулись",
      "Рейтинг вырос с 3.7 до 4.6"
    ]
  },
  {
    id: "shop-modnik",
    title: "Магазин одежды «Модник» победил маркетплейсы",
    business: "Магазин «Модник»",
    category: "Розничная торговля",
    icon: <ShoppingBag className="h-6 w-6" />,
    metrics: [
      { label: "Рост продаж", value: "+43%", color: "text-green-600" },
      { label: "Постоянных клиентов", value: "+65%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.1 → 4.8", color: "text-yellow-600" },
    ],
    summary: "Небольшой магазин одежды нашёл своё преимущество перед маркетплейсами",
    challenge: "Клиенты уходили на маркетплейсы за более низкими ценами.",
    solution: "Акцентировали отзывы на персональном подборе и качестве консультаций.",
    results: [
      "Продажи выросли на 43%",
      "65% клиентов стали постоянными",
      "Средний чек вырос на 30%",
      "Запустили онлайн-консультации"
    ]
  },
  {
    id: "real-estate-dom",
    title: "Агентство недвижимости «Дом» закрывает 95% сделок",
    business: "Агентство «Дом»",
    category: "Недвижимость",
    icon: <Home className="h-6 w-6" />,
    metrics: [
      { label: "Закрытие сделок", value: "95%", color: "text-green-600" },
      { label: "Рефералов", value: "+120%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.0 → 4.9", color: "text-yellow-600" },
    ],
    summary: "Агентство недвижимости построило бизнес на рекомендациях довольных клиентов",
    challenge: "Низкое доверие к риелторам в целом.",
    solution: "Собирали подробные отзывы о процессе сделки. Показывали прозрачность работы.",
    results: [
      "Закрытие сделок выросло до 95%",
      "Количество рефералов увеличилось на 120%",
      "Сократили расходы на рекламу на 70%",
      "Расширили команду агентов"
    ]
  },
  {
    id: "bakery-bulka",
    title: "Пекарня «Булка» открыла 3 новые точки за год",
    business: "Пекарня «Булка»",
    category: "Рестораны и кафе",
    icon: <Coffee className="h-6 w-6" />,
    metrics: [
      { label: "Новых точек", value: "+3", color: "text-green-600" },
      { label: "Рост выручки", value: "+180%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.3 → 4.9", color: "text-yellow-600" },
    ],
    summary: "Маленькая пекарня выросла в сеть благодаря культу лояльных клиентов",
    challenge: "Нужно было расширяться, но не было понимания, сработает ли концепция в других районах.",
    solution: "Собрали базу лояльных клиентов через отзывы. Опросили их о желаемых локациях.",
    results: [
      "Открыли 3 новые точки в районах с максимальным спросом",
      "Все точки вышли на окупаемость за 4 месяца",
      "Выручка сети выросла на 180%",
      "Запустили франшизу"
    ]
  },
  {
    id: "law-pravo",
    title: "Юридическая фирма «Право» снизила стоимость клиента на 60%",
    business: "Фирма «Право»",
    category: "Юридические услуги",
    icon: <Building2 className="h-6 w-6" />,
    metrics: [
      { label: "Стоимость клиента", value: "-60%", color: "text-green-600" },
      { label: "Конверсия", value: "+85%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.2 → 4.8", color: "text-yellow-600" },
    ],
    summary: "Юристы построили поток клиентов на доверии через отзывы о выигранных делах",
    challenge: "Высокая стоимость привлечения клиента в юридическую сферу.",
    solution: "Публиковали отзывы о выигранных делах (с согласия клиентов). Показывали экспертизу через кейсы.",
    results: [
      "Стоимость привлечения клиента снизилась на 60%",
      "Конверсия из консультации в договор выросла на 85%",
      "Отказались от контекстной рекламы",
      "Выросли в 2 раза за год"
    ]
  },
  {
    id: "it-digital",
    title: "IT-компания «Digital» получает 80% проектов по рекомендациям",
    business: "Компания «Digital»",
    category: "IT-услуги",
    icon: <Building2 className="h-6 w-6" />,
    metrics: [
      { label: "Проектов по рекомендациям", value: "80%", color: "text-green-600" },
      { label: "Средний проект", value: "+45%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.5 → 5.0", color: "text-yellow-600" },
    ],
    summary: "Веб-студия построила конвейер проектов без отдела продаж",
    challenge: "Длинный цикл продаж и высокая стоимость привлечения B2B-клиентов.",
    solution: "Собирали подробные отзывы от руководителей компаний-клиентов. Публиковали кейсы с ROI.",
    results: [
      "80% новых проектов приходят по рекомендациям",
      "Средний бюджет проекта вырос на 45%",
      "Сократили отдел продаж",
      "Вышли в топ-10 студий региона"
    ]
  },
  {
    id: "cleaning-chistota",
    title: "Клининг «Чистота» вырос в 5 раз за 2 года",
    business: "Клининг «Чистота»",
    category: "Клининговые услуги",
    icon: <Home className="h-6 w-6" />,
    metrics: [
      { label: "Рост", value: "x5", color: "text-green-600" },
      { label: "Постоянных клиентов", value: "78%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.0 → 4.9", color: "text-yellow-600" },
    ],
    summary: "Клининговая компания выросла из одного человека в команду из 25 сотрудников",
    challenge: "Один человек не справлялся с потоком заказов, но боялся нанимать людей.",
    solution: "Собирал отзывы от каждого клиента. Показывал результаты работы в портфолио.",
    results: [
      "Вырос в 5 раз за 2 года",
      "78% клиентов на постоянном обслуживании",
      "Команда из 25 сотрудников",
      "Запустил франшизу"
    ]
  },
  {
    id: "flowers-buket",
    title: "Цветочный магазин «Букет» стал №1 на свадебном рынке",
    business: "Магазин «Букет»",
    category: "Цветы и подарки",
    icon: <ShoppingBag className="h-6 w-6" />,
    metrics: [
      { label: "Свадебных заказов", value: "+200%", color: "text-green-600" },
      { label: "Средний заказ", value: "+75%", color: "text-blue-600" },
      { label: "Рейтинг", value: "4.4 → 5.0", color: "text-yellow-600" },
    ],
    summary: "Цветочный магазин занял нишу премиум-свадеб благодаря отзывам невест",
    challenge: "Конкуренция с дешёвыми цветочными точками.",
    solution: "Собирали эмоциональные отзывы от невест. Публиковали фото букетов на свадьбах.",
    results: [
      "Свадебных заказов стало в 3 раза больше",
      "Средний заказ вырос на 75%",
      "Стали партнёрами топовых свадебных агентств",
      "Открыли второй салон"
    ]
  },
];

export default function CaseStudies() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <section className="pt-24 pb-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6"
          >
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">Реальные результаты наших клиентов</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-display font-bold mb-6"
          >
            Истории <span className="text-primary">успеха</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto"
          >
            Узнайте, как бизнесы из разных сфер увеличили выручку и поток клиентов с помощью Wikick
          </motion.p>
        </div>
      </section>

      <section className="pb-20 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {caseStudies.map((study, idx) => (
              <motion.div
                key={study.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link href={`/cases/${study.id}`}>
                  <Card className="h-full hover-elevate cursor-pointer group">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                          {study.icon}
                        </div>
                        <Badge variant="secondary">{study.category}</Badge>
                      </div>
                      
                      <h3 className="font-bold text-lg mb-3 group-hover:text-primary transition-colors line-clamp-2">
                        {study.title}
                      </h3>
                      
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {study.summary}
                      </p>
                      
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        {study.metrics.map((metric, i) => (
                          <div key={i} className="text-center p-2 bg-secondary/50 rounded-lg">
                            <div className={`font-bold ${metric.color}`}>{metric.value}</div>
                            <div className="text-xs text-muted-foreground line-clamp-1">{metric.label}</div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="flex items-center text-sm text-primary font-medium">
                        Читать кейс
                        <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-display font-bold mb-4">Готовы написать свою историю успеха?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Присоединяйтесь к сотням компаний, которые уже увеличили свою репутацию с Wikick
          </p>
          <a href="/api/login">
            <Button size="lg" variant="secondary" className="h-14 px-8 text-lg font-bold" data-testid="button-start-case">
              Начать бесплатно
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}
