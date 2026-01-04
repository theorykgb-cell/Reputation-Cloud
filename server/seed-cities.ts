import { db } from "./db";
import { cities } from "@shared/schema";

// Major Russian cities with coordinates
const russianCities = [
  // Central Federal District
  { name: "Москва", region: "Москва", federalDistrict: "Центральный", latitude: 55.7558, longitude: 37.6173, population: 12655050, isRegionalCenter: true },
  { name: "Воронеж", region: "Воронежская область", federalDistrict: "Центральный", latitude: 51.6720, longitude: 39.1843, population: 1058261, isRegionalCenter: true },
  { name: "Ярославль", region: "Ярославская область", federalDistrict: "Центральный", latitude: 57.6261, longitude: 39.8845, population: 608722, isRegionalCenter: true },
  { name: "Рязань", region: "Рязанская область", federalDistrict: "Центральный", latitude: 54.6269, longitude: 39.6916, population: 539290, isRegionalCenter: true },
  { name: "Тула", region: "Тульская область", federalDistrict: "Центральный", latitude: 54.1961, longitude: 37.6182, population: 473498, isRegionalCenter: true },
  { name: "Липецк", region: "Липецкая область", federalDistrict: "Центральный", latitude: 52.6031, longitude: 39.5708, population: 510439, isRegionalCenter: true },
  { name: "Иваново", region: "Ивановская область", federalDistrict: "Центральный", latitude: 56.9994, longitude: 40.9728, population: 401505, isRegionalCenter: true },
  { name: "Брянск", region: "Брянская область", federalDistrict: "Центральный", latitude: 53.2521, longitude: 34.3717, population: 405921, isRegionalCenter: true },
  { name: "Тверь", region: "Тверская область", federalDistrict: "Центральный", latitude: 56.8587, longitude: 35.9176, population: 425072, isRegionalCenter: true },
  { name: "Курск", region: "Курская область", federalDistrict: "Центральный", latitude: 51.7373, longitude: 36.1874, population: 449063, isRegionalCenter: true },
  { name: "Белгород", region: "Белгородская область", federalDistrict: "Центральный", latitude: 50.5997, longitude: 36.5873, population: 391554, isRegionalCenter: true },
  { name: "Орёл", region: "Орловская область", federalDistrict: "Центральный", latitude: 52.9668, longitude: 36.0625, population: 308843, isRegionalCenter: true },
  { name: "Калуга", region: "Калужская область", federalDistrict: "Центральный", latitude: 54.5293, longitude: 36.2754, population: 331842, isRegionalCenter: true },
  { name: "Смоленск", region: "Смоленская область", federalDistrict: "Центральный", latitude: 54.7903, longitude: 32.0501, population: 326861, isRegionalCenter: true },
  { name: "Владимир", region: "Владимирская область", federalDistrict: "Центральный", latitude: 56.1290, longitude: 40.4066, population: 357024, isRegionalCenter: true },
  { name: "Кострома", region: "Костромская область", federalDistrict: "Центральный", latitude: 57.7676, longitude: 40.9269, population: 277280, isRegionalCenter: true },
  { name: "Тамбов", region: "Тамбовская область", federalDistrict: "Центральный", latitude: 52.7212, longitude: 41.4523, population: 292140, isRegionalCenter: true },
  
  // Northwestern Federal District
  { name: "Санкт-Петербург", region: "Санкт-Петербург", federalDistrict: "Северо-Западный", latitude: 59.9343, longitude: 30.3351, population: 5601911, isRegionalCenter: true },
  { name: "Калининград", region: "Калининградская область", federalDistrict: "Северо-Западный", latitude: 54.7104, longitude: 20.4522, population: 493256, isRegionalCenter: true },
  { name: "Архангельск", region: "Архангельская область", federalDistrict: "Северо-Западный", latitude: 64.5401, longitude: 40.5433, population: 346979, isRegionalCenter: true },
  { name: "Мурманск", region: "Мурманская область", federalDistrict: "Северо-Западный", latitude: 68.9792, longitude: 33.0925, population: 282851, isRegionalCenter: true },
  { name: "Вологда", region: "Вологодская область", federalDistrict: "Северо-Западный", latitude: 59.2181, longitude: 39.8886, population: 311846, isRegionalCenter: true },
  { name: "Псков", region: "Псковская область", federalDistrict: "Северо-Западный", latitude: 57.8136, longitude: 28.3496, population: 210501, isRegionalCenter: true },
  { name: "Великий Новгород", region: "Новгородская область", federalDistrict: "Северо-Западный", latitude: 58.5215, longitude: 31.2755, population: 223191, isRegionalCenter: true },
  { name: "Петрозаводск", region: "Республика Карелия", federalDistrict: "Северо-Западный", latitude: 61.7849, longitude: 34.3469, population: 280711, isRegionalCenter: true },
  { name: "Сыктывкар", region: "Республика Коми", federalDistrict: "Северо-Западный", latitude: 61.6688, longitude: 50.8364, population: 243934, isRegionalCenter: true },
  { name: "Череповец", region: "Вологодская область", federalDistrict: "Северо-Западный", latitude: 59.1269, longitude: 37.9090, population: 315649, isRegionalCenter: false },
  
  // Southern Federal District
  { name: "Ростов-на-Дону", region: "Ростовская область", federalDistrict: "Южный", latitude: 47.2357, longitude: 39.7015, population: 1137904, isRegionalCenter: true },
  { name: "Краснодар", region: "Краснодарский край", federalDistrict: "Южный", latitude: 45.0355, longitude: 38.9753, population: 948827, isRegionalCenter: true },
  { name: "Волгоград", region: "Волгоградская область", federalDistrict: "Южный", latitude: 48.7080, longitude: 44.5133, population: 1004763, isRegionalCenter: true },
  { name: "Астрахань", region: "Астраханская область", federalDistrict: "Южный", latitude: 46.3497, longitude: 48.0408, population: 524371, isRegionalCenter: true },
  { name: "Сочи", region: "Краснодарский край", federalDistrict: "Южный", latitude: 43.6028, longitude: 39.7342, population: 443562, isRegionalCenter: false },
  { name: "Новороссийск", region: "Краснодарский край", federalDistrict: "Южный", latitude: 44.7234, longitude: 37.7687, population: 275213, isRegionalCenter: false },
  { name: "Таганрог", region: "Ростовская область", federalDistrict: "Южный", latitude: 47.2362, longitude: 38.8969, population: 248664, isRegionalCenter: false },
  { name: "Элиста", region: "Республика Калмыкия", federalDistrict: "Южный", latitude: 46.3078, longitude: 44.2558, population: 103749, isRegionalCenter: true },
  { name: "Севастополь", region: "Севастополь", federalDistrict: "Южный", latitude: 44.6166, longitude: 33.5254, population: 449138, isRegionalCenter: true },
  { name: "Симферополь", region: "Республика Крым", federalDistrict: "Южный", latitude: 44.9572, longitude: 34.1108, population: 340540, isRegionalCenter: true },
  
  // North Caucasian Federal District
  { name: "Ставрополь", region: "Ставропольский край", federalDistrict: "Северо-Кавказский", latitude: 45.0445, longitude: 41.9692, population: 454488, isRegionalCenter: true },
  { name: "Махачкала", region: "Республика Дагестан", federalDistrict: "Северо-Кавказский", latitude: 42.9849, longitude: 47.5046, population: 603518, isRegionalCenter: true },
  { name: "Грозный", region: "Чеченская Республика", federalDistrict: "Северо-Кавказский", latitude: 43.3180, longitude: 45.6982, population: 305911, isRegionalCenter: true },
  { name: "Владикавказ", region: "Республика Северная Осетия-Алания", federalDistrict: "Северо-Кавказский", latitude: 43.0249, longitude: 44.6818, population: 306258, isRegionalCenter: true },
  { name: "Нальчик", region: "Кабардино-Балкарская Республика", federalDistrict: "Северо-Кавказский", latitude: 43.4846, longitude: 43.6072, population: 265983, isRegionalCenter: true },
  { name: "Пятигорск", region: "Ставропольский край", federalDistrict: "Северо-Кавказский", latitude: 44.0486, longitude: 43.0594, population: 145605, isRegionalCenter: false },
  { name: "Черкесск", region: "Карачаево-Черкесская Республика", federalDistrict: "Северо-Кавказский", latitude: 44.2233, longitude: 42.0578, population: 123128, isRegionalCenter: true },
  { name: "Майкоп", region: "Республика Адыгея", federalDistrict: "Северо-Кавказский", latitude: 44.6098, longitude: 40.1006, population: 144246, isRegionalCenter: true },
  { name: "Магас", region: "Республика Ингушетия", federalDistrict: "Северо-Кавказский", latitude: 43.1689, longitude: 44.8130, population: 17190, isRegionalCenter: true },
  
  // Volga Federal District
  { name: "Нижний Новгород", region: "Нижегородская область", federalDistrict: "Приволжский", latitude: 56.2965, longitude: 43.9361, population: 1233948, isRegionalCenter: true },
  { name: "Казань", region: "Республика Татарстан", federalDistrict: "Приволжский", latitude: 55.8304, longitude: 49.0661, population: 1257391, isRegionalCenter: true },
  { name: "Самара", region: "Самарская область", federalDistrict: "Приволжский", latitude: 53.1959, longitude: 50.1002, population: 1163645, isRegionalCenter: true },
  { name: "Уфа", region: "Республика Башкортостан", federalDistrict: "Приволжский", latitude: 54.7388, longitude: 55.9721, population: 1144809, isRegionalCenter: true },
  { name: "Пермь", region: "Пермский край", federalDistrict: "Приволжский", latitude: 58.0105, longitude: 56.2502, population: 1055397, isRegionalCenter: true },
  { name: "Саратов", region: "Саратовская область", federalDistrict: "Приволжский", latitude: 51.5406, longitude: 46.0086, population: 830155, isRegionalCenter: true },
  { name: "Тольятти", region: "Самарская область", federalDistrict: "Приволжский", latitude: 53.5078, longitude: 49.4209, population: 693072, isRegionalCenter: false },
  { name: "Ижевск", region: "Удмуртская Республика", federalDistrict: "Приволжский", latitude: 56.8498, longitude: 53.2045, population: 648944, isRegionalCenter: true },
  { name: "Ульяновск", region: "Ульяновская область", federalDistrict: "Приволжский", latitude: 54.3142, longitude: 48.4031, population: 625462, isRegionalCenter: true },
  { name: "Оренбург", region: "Оренбургская область", federalDistrict: "Приволжский", latitude: 51.7682, longitude: 55.0968, population: 572188, isRegionalCenter: true },
  { name: "Пенза", region: "Пензенская область", federalDistrict: "Приволжский", latitude: 53.2001, longitude: 45.0046, population: 520338, isRegionalCenter: true },
  { name: "Набережные Челны", region: "Республика Татарстан", federalDistrict: "Приволжский", latitude: 55.7439, longitude: 52.4039, population: 534896, isRegionalCenter: false },
  { name: "Киров", region: "Кировская область", federalDistrict: "Приволжский", latitude: 58.6035, longitude: 49.6668, population: 507155, isRegionalCenter: true },
  { name: "Чебоксары", region: "Чувашская Республика", federalDistrict: "Приволжский", latitude: 56.1439, longitude: 47.2489, population: 489498, isRegionalCenter: true },
  { name: "Саранск", region: "Республика Мордовия", federalDistrict: "Приволжский", latitude: 54.1838, longitude: 45.1749, population: 318578, isRegionalCenter: true },
  { name: "Йошкар-Ола", region: "Республика Марий Эл", federalDistrict: "Приволжский", latitude: 56.6344, longitude: 47.8997, population: 277425, isRegionalCenter: true },
  
  // Ural Federal District
  { name: "Екатеринбург", region: "Свердловская область", federalDistrict: "Уральский", latitude: 56.8389, longitude: 60.6057, population: 1493749, isRegionalCenter: true },
  { name: "Челябинск", region: "Челябинская область", federalDistrict: "Уральский", latitude: 55.1644, longitude: 61.4368, population: 1196680, isRegionalCenter: true },
  { name: "Тюмень", region: "Тюменская область", federalDistrict: "Уральский", latitude: 57.1612, longitude: 65.5250, population: 816700, isRegionalCenter: true },
  { name: "Магнитогорск", region: "Челябинская область", federalDistrict: "Уральский", latitude: 53.4242, longitude: 58.9838, population: 413267, isRegionalCenter: false },
  { name: "Курган", region: "Курганская область", federalDistrict: "Уральский", latitude: 55.4500, longitude: 65.3333, population: 318045, isRegionalCenter: true },
  { name: "Нижний Тагил", region: "Свердловская область", federalDistrict: "Уральский", latitude: 57.9186, longitude: 59.9653, population: 348234, isRegionalCenter: false },
  { name: "Сургут", region: "Ханты-Мансийский АО", federalDistrict: "Уральский", latitude: 61.2540, longitude: 73.3961, population: 396657, isRegionalCenter: false },
  { name: "Нижневартовск", region: "Ханты-Мансийский АО", federalDistrict: "Уральский", latitude: 60.9344, longitude: 76.5531, population: 278401, isRegionalCenter: false },
  { name: "Ханты-Мансийск", region: "Ханты-Мансийский АО", federalDistrict: "Уральский", latitude: 61.0042, longitude: 69.0019, population: 107259, isRegionalCenter: true },
  { name: "Салехард", region: "Ямало-Ненецкий АО", federalDistrict: "Уральский", latitude: 66.5300, longitude: 66.6019, population: 51186, isRegionalCenter: true },
  
  // Siberian Federal District
  { name: "Новосибирск", region: "Новосибирская область", federalDistrict: "Сибирский", latitude: 55.0084, longitude: 82.9357, population: 1625631, isRegionalCenter: true },
  { name: "Омск", region: "Омская область", federalDistrict: "Сибирский", latitude: 54.9885, longitude: 73.3242, population: 1154116, isRegionalCenter: true },
  { name: "Красноярск", region: "Красноярский край", federalDistrict: "Сибирский", latitude: 56.0153, longitude: 92.8932, population: 1093771, isRegionalCenter: true },
  { name: "Барнаул", region: "Алтайский край", federalDistrict: "Сибирский", latitude: 53.3548, longitude: 83.7698, population: 632723, isRegionalCenter: true },
  { name: "Иркутск", region: "Иркутская область", federalDistrict: "Сибирский", latitude: 52.2978, longitude: 104.2964, population: 617473, isRegionalCenter: true },
  { name: "Томск", region: "Томская область", federalDistrict: "Сибирский", latitude: 56.4977, longitude: 84.9744, population: 576624, isRegionalCenter: true },
  { name: "Кемерово", region: "Кемеровская область", federalDistrict: "Сибирский", latitude: 55.3544, longitude: 86.0880, population: 556382, isRegionalCenter: true },
  { name: "Новокузнецк", region: "Кемеровская область", federalDistrict: "Сибирский", latitude: 53.7557, longitude: 87.1099, population: 544600, isRegionalCenter: false },
  { name: "Улан-Удэ", region: "Республика Бурятия", federalDistrict: "Сибирский", latitude: 51.8335, longitude: 107.5842, population: 437565, isRegionalCenter: true },
  { name: "Чита", region: "Забайкальский край", federalDistrict: "Сибирский", latitude: 52.0340, longitude: 113.5006, population: 349005, isRegionalCenter: true },
  { name: "Братск", region: "Иркутская область", federalDistrict: "Сибирский", latitude: 56.1512, longitude: 101.6342, population: 226269, isRegionalCenter: false },
  { name: "Абакан", region: "Республика Хакасия", federalDistrict: "Сибирский", latitude: 53.7212, longitude: 91.4426, population: 187239, isRegionalCenter: true },
  { name: "Горно-Алтайск", region: "Республика Алтай", federalDistrict: "Сибирский", latitude: 51.9581, longitude: 85.9603, population: 65401, isRegionalCenter: true },
  { name: "Кызыл", region: "Республика Тыва", federalDistrict: "Сибирский", latitude: 51.7191, longitude: 94.4378, population: 132181, isRegionalCenter: true },
  
  // Far Eastern Federal District
  { name: "Владивосток", region: "Приморский край", federalDistrict: "Дальневосточный", latitude: 43.1155, longitude: 131.8855, population: 600871, isRegionalCenter: true },
  { name: "Хабаровск", region: "Хабаровский край", federalDistrict: "Дальневосточный", latitude: 48.4827, longitude: 135.0838, population: 616372, isRegionalCenter: true },
  { name: "Якутск", region: "Республика Саха (Якутия)", federalDistrict: "Дальневосточный", latitude: 62.0355, longitude: 129.6755, population: 355443, isRegionalCenter: true },
  { name: "Благовещенск", region: "Амурская область", federalDistrict: "Дальневосточный", latitude: 50.2902, longitude: 127.5272, population: 226753, isRegionalCenter: true },
  { name: "Комсомольск-на-Амуре", region: "Хабаровский край", federalDistrict: "Дальневосточный", latitude: 50.5500, longitude: 137.0167, population: 244768, isRegionalCenter: false },
  { name: "Южно-Сахалинск", region: "Сахалинская область", federalDistrict: "Дальневосточный", latitude: 46.9590, longitude: 142.7380, population: 198973, isRegionalCenter: true },
  { name: "Петропавловск-Камчатский", region: "Камчатский край", federalDistrict: "Дальневосточный", latitude: 53.0244, longitude: 158.6492, population: 181015, isRegionalCenter: true },
  { name: "Магадан", region: "Магаданская область", federalDistrict: "Дальневосточный", latitude: 59.5682, longitude: 150.8089, population: 91781, isRegionalCenter: true },
  { name: "Биробиджан", region: "Еврейская АО", federalDistrict: "Дальневосточный", latitude: 48.7940, longitude: 132.9211, population: 73623, isRegionalCenter: true },
  { name: "Анадырь", region: "Чукотский АО", federalDistrict: "Дальневосточный", latitude: 64.7344, longitude: 177.5144, population: 15804, isRegionalCenter: true },
  { name: "Уссурийск", region: "Приморский край", federalDistrict: "Дальневосточный", latitude: 43.8020, longitude: 131.9457, population: 172410, isRegionalCenter: false },
  { name: "Находка", region: "Приморский край", federalDistrict: "Дальневосточный", latitude: 42.8138, longitude: 132.8735, population: 144507, isRegionalCenter: false },
];

export async function seedCities() {
  console.log("Seeding Russian cities...");
  
  // Check if cities already exist
  const existingCities = await db.select().from(cities).limit(1);
  if (existingCities.length > 0) {
    console.log("Cities already seeded, skipping...");
    return;
  }
  
  // Insert all cities
  await db.insert(cities).values(russianCities);
  console.log(`Seeded ${russianCities.length} Russian cities`);
}

// Run if called directly
seedCities().then(() => {
  console.log("Cities seeding complete");
  process.exit(0);
}).catch((err) => {
  console.error("Error seeding cities:", err);
  process.exit(1);
});
