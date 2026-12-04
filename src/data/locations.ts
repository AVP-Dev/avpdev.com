export interface Location {
  slug: string;
  /** Название города в именительном падеже — для списков и подписей. */
  name_ru: string;
  name_en: string;
  country: string;
}

// География работы (одна страница /[lang]/locations/). Отдельных страниц под
// города больше нет — см. docs/site-decisions.md от 2026-12-05.
// Слаги городов используются ещё и в middleware: старые /uslugi/<city>/ и
// /services/<city>/ отдают 301 на страницу географии, поэтому список здесь —
// единственный источник правды.
export const locations: Location[] = [
  // --- Беларусь ---
  { slug: 'minsk', name_ru: 'Минск', name_en: 'Minsk', country: 'BY' },
  { slug: 'gomel', name_ru: 'Гомель', name_en: 'Gomel', country: 'BY' },
  { slug: 'mogilev', name_ru: 'Могилёв', name_en: 'Mogilev', country: 'BY' },
  { slug: 'vitebsk', name_ru: 'Витебск', name_en: 'Vitebsk', country: 'BY' },
  { slug: 'grodno', name_ru: 'Гродно', name_en: 'Grodno', country: 'BY' },
  { slug: 'brest', name_ru: 'Брест', name_en: 'Brest', country: 'BY' },

  // --- Россия ---
  { slug: 'moscow', name_ru: 'Москва', name_en: 'Moscow', country: 'RU' },
  { slug: 'saint-petersburg', name_ru: 'Санкт-Петербург', name_en: 'Saint Petersburg', country: 'RU' },
  { slug: 'novosibirsk', name_ru: 'Новосибирск', name_en: 'Novosibirsk', country: 'RU' },
  { slug: 'yekaterinburg', name_ru: 'Екатеринбург', name_en: 'Yekaterinburg', country: 'RU' },
  { slug: 'kazan', name_ru: 'Казань', name_en: 'Kazan', country: 'RU' },
  { slug: 'krasnodar', name_ru: 'Краснодар', name_en: 'Krasnodar', country: 'RU' },
  { slug: 'sochi', name_ru: 'Сочи', name_en: 'Sochi', country: 'RU' },

  // --- Казахстан ---
  { slug: 'almaty', name_ru: 'Алматы', name_en: 'Almaty', country: 'KZ' },
  { slug: 'astana', name_ru: 'Астана', name_en: 'Astana', country: 'KZ' },
  { slug: 'karaganda', name_ru: 'Караганда', name_en: 'Karaganda', country: 'KZ' },
  { slug: 'shymkent', name_ru: 'Шымкент', name_en: 'Shymkent', country: 'KZ' },

  // --- Великобритания ---
  { slug: 'london', name_ru: 'Лондон', name_en: 'London', country: 'GB' },
  { slug: 'manchester', name_ru: 'Манчестер', name_en: 'Manchester', country: 'GB' },
  { slug: 'birmingham', name_ru: 'Бирмингем', name_en: 'Birmingham', country: 'GB' },
  { slug: 'edinburgh', name_ru: 'Эдинбург', name_en: 'Edinburgh', country: 'GB' },
  { slug: 'glasgow', name_ru: 'Глазго', name_en: 'Glasgow', country: 'GB' },

  // --- Франция ---
  { slug: 'paris', name_ru: 'Париж', name_en: 'Paris', country: 'FR' },
  { slug: 'lyon', name_ru: 'Лион', name_en: 'Lyon', country: 'FR' },
  { slug: 'marseille', name_ru: 'Марсель', name_en: 'Marseille', country: 'FR' },
  { slug: 'toulouse', name_ru: 'Тулуза', name_en: 'Toulouse', country: 'FR' },

  // --- Германия ---
  { slug: 'berlin', name_ru: 'Берлин', name_en: 'Berlin', country: 'DE' },
  { slug: 'munich', name_ru: 'Мюнхен', name_en: 'Munich', country: 'DE' },
  { slug: 'frankfurt', name_ru: 'Франкфурт', name_en: 'Frankfurt', country: 'DE' },
  { slug: 'hamburg', name_ru: 'Гамбург', name_en: 'Hamburg', country: 'DE' },
  { slug: 'cologne', name_ru: 'Кёльн', name_en: 'Cologne', country: 'DE' },
  { slug: 'stuttgart', name_ru: 'Штутгарт', name_en: 'Stuttgart', country: 'DE' },

  // --- Испания ---
  { slug: 'madrid', name_ru: 'Мадрид', name_en: 'Madrid', country: 'ES' },
  { slug: 'barcelona', name_ru: 'Барселона', name_en: 'Barcelona', country: 'ES' },
  { slug: 'valencia', name_ru: 'Валенсия', name_en: 'Valencia', country: 'ES' },
  { slug: 'seville', name_ru: 'Севилья', name_en: 'Seville', country: 'ES' },

  // --- Италия ---
  { slug: 'rome', name_ru: 'Рим', name_en: 'Rome', country: 'IT' },
  { slug: 'milan', name_ru: 'Милан', name_en: 'Milan', country: 'IT' },
  { slug: 'naples', name_ru: 'Неаполь', name_en: 'Naples', country: 'IT' },
  { slug: 'turin', name_ru: 'Турин', name_en: 'Turin', country: 'IT' },

  // --- Польша ---
  { slug: 'warsaw', name_ru: 'Варшава', name_en: 'Warsaw', country: 'PL' },
  { slug: 'krakow', name_ru: 'Краков', name_en: 'Krakow', country: 'PL' },
  { slug: 'wroclaw', name_ru: 'Вроцлав', name_en: 'Wroclaw', country: 'PL' },
  { slug: 'poznan', name_ru: 'Познань', name_en: 'Poznan', country: 'PL' },

  // --- Чехия ---
  { slug: 'prague', name_ru: 'Прага', name_en: 'Prague', country: 'CZ' },

  // --- Нидерланды ---
  { slug: 'amsterdam', name_ru: 'Амстердам', name_en: 'Amsterdam', country: 'NL' },

  // --- Прибалтика ---
  { slug: 'vilnius', name_ru: 'Вильнюс', name_en: 'Vilnius', country: 'LT' },
  { slug: 'riga', name_ru: 'Рига', name_en: 'Riga', country: 'LV' },
  { slug: 'tallinn', name_ru: 'Таллин', name_en: 'Tallinn', country: 'EE' },

  // --- ОАЭ, Азия ---
  { slug: 'dubai', name_ru: 'Дубай', name_en: 'Dubai', country: 'AE' },
  { slug: 'abu-dhabi', name_ru: 'Абу-Даби', name_en: 'Abu Dhabi', country: 'AE' },
  { slug: 'singapore', name_ru: 'Сингапур', name_en: 'Singapore', country: 'SG' },
  { slug: 'tokyo', name_ru: 'Токио', name_en: 'Tokyo', country: 'JP' },

  // --- США ---
  { slug: 'new-york', name_ru: 'Нью-Йорк', name_en: 'New York', country: 'US' },
  { slug: 'los-angeles', name_ru: 'Лос-Анджелес', name_en: 'Los Angeles', country: 'US' },
  { slug: 'chicago', name_ru: 'Чикаго', name_en: 'Chicago', country: 'US' },
  { slug: 'miami', name_ru: 'Майами', name_en: 'Miami', country: 'US' },
  { slug: 'austin', name_ru: 'Остин', name_en: 'Austin', country: 'US' },
  { slug: 'san-francisco', name_ru: 'Сан-Франциско', name_en: 'San Francisco', country: 'US' },
  { slug: 'seattle', name_ru: 'Сиэтл', name_en: 'Seattle', country: 'US' },
  { slug: 'denver', name_ru: 'Денвер', name_en: 'Denver', country: 'US' },
  { slug: 'boston', name_ru: 'Бостон', name_en: 'Boston', country: 'US' },
  { slug: 'houston', name_ru: 'Хьюстон', name_en: 'Houston', country: 'US' },
  { slug: 'atlanta', name_ru: 'Атланта', name_en: 'Atlanta', country: 'US' },
  { slug: 'las-vegas', name_ru: 'Лас-Вегас', name_en: 'Las Vegas', country: 'US' },
  { slug: 'washington', name_ru: 'Вашингтон', name_en: 'Washington D.C.', country: 'US' },

  // --- Канада ---
  { slug: 'toronto', name_ru: 'Торонто', name_en: 'Toronto', country: 'CA' },
  { slug: 'vancouver', name_ru: 'Ванкувер', name_en: 'Vancouver', country: 'CA' },
  { slug: 'montreal', name_ru: 'Монреаль', name_en: 'Montreal', country: 'CA' },
  { slug: 'calgary', name_ru: 'Калгари', name_en: 'Calgary', country: 'CA' },

  // --- Австралия ---
  { slug: 'sydney', name_ru: 'Сидней', name_en: 'Sydney', country: 'AU' },
  { slug: 'melbourne', name_ru: 'Мельбурн', name_en: 'Melbourne', country: 'AU' },
  { slug: 'brisbane', name_ru: 'Брисбен', name_en: 'Brisbane', country: 'AU' },
  { slug: 'perth', name_ru: 'Перт', name_en: 'Perth', country: 'AU' },
  { slug: 'adelaide', name_ru: 'Аделаида', name_en: 'Adelaide', country: 'AU' },
];

/**
 * Группировка для страницы географии: регион → группы стран → города.
 * Города представлены слагами из `locations`, чтобы названия не дублировались
 * и не расходились между RU/EN. Группы стран объединены так же, как в макете
 * (например «Великобритания и Германия»), чтобы карточка оставалась читаемой.
 */
export interface LocationGroup {
  /** Подпись группы стран (RU/EN). */
  label: Record<'ru' | 'en', string>;
  cities: string[];
}

export interface LocationRegion {
  id: string;
  label: Record<'ru' | 'en', string>;
  /** Часовые пояса и рабочие языки — одинаково в обеих локалях. */
  meta: string;
  groups: LocationGroup[];
}

export const LOCATION_REGIONS: LocationRegion[] = [
  {
    id: 'cis',
    label: { ru: 'СНГ', en: 'CIS' },
    meta: 'UTC+3 … UTC+6 · RU',
    groups: [
      {
        label: { ru: 'Беларусь', en: 'Belarus' },
        cities: ['minsk', 'brest', 'vitebsk', 'gomel', 'grodno', 'mogilev'],
      },
      {
        label: { ru: 'Россия', en: 'Russia' },
        cities: ['moscow', 'saint-petersburg', 'yekaterinburg', 'kazan', 'krasnodar', 'novosibirsk', 'sochi'],
      },
      {
        label: { ru: 'Казахстан', en: 'Kazakhstan' },
        cities: ['almaty', 'astana', 'karaganda', 'shymkent'],
      },
    ],
  },
  {
    id: 'europe',
    label: { ru: 'Европа', en: 'Europe' },
    meta: 'UTC+0 … UTC+3 · RU / EN',
    groups: [
      {
        label: { ru: 'Великобритания и Германия', en: 'United Kingdom and Germany' },
        cities: ['london', 'manchester', 'birmingham', 'edinburgh', 'glasgow', 'berlin', 'munich', 'frankfurt', 'hamburg', 'cologne', 'stuttgart'],
      },
      {
        label: { ru: 'Польша, Прибалтика и Чехия', en: 'Poland, the Baltics and Czechia' },
        cities: ['warsaw', 'krakow', 'wroclaw', 'poznan', 'vilnius', 'riga', 'tallinn', 'prague'],
      },
      {
        label: { ru: 'Франция, Испания, Италия и Нидерланды', en: 'France, Spain, Italy and the Netherlands' },
        cities: ['paris', 'lyon', 'marseille', 'toulouse', 'madrid', 'barcelona', 'valencia', 'seville', 'rome', 'milan', 'naples', 'turin', 'amsterdam'],
      },
    ],
  },
  {
    id: 'americas',
    label: { ru: 'Америка и Океания', en: 'Americas and Oceania' },
    meta: 'UTC-8 … UTC-3 · EN / RU',
    groups: [
      {
        label: { ru: 'США', en: 'United States' },
        cities: ['new-york', 'boston', 'washington', 'los-angeles', 'san-francisco', 'miami', 'atlanta', 'denver', 'chicago', 'austin', 'seattle', 'houston', 'las-vegas'],
      },
      {
        label: { ru: 'Канада', en: 'Canada' },
        cities: ['toronto', 'montreal', 'vancouver', 'calgary'],
      },
      {
        label: { ru: 'Австралия', en: 'Australia' },
        cities: ['sydney', 'melbourne', 'brisbane', 'perth', 'adelaide'],
      },
    ],
  },
  {
    id: 'asia',
    label: { ru: 'Азия и Ближний Восток', en: 'Asia and the Middle East' },
    meta: 'UTC+4 … UTC+9 · EN / RU',
    groups: [
      {
        label: { ru: 'ОАЭ', en: 'United Arab Emirates' },
        cities: ['dubai', 'abu-dhabi'],
      },
      {
        label: { ru: 'Сингапур', en: 'Singapore' },
        cities: ['singapore'],
      },
      {
        label: { ru: 'Япония', en: 'Japan' },
        cities: ['tokyo'],
      },
    ],
  },
];
