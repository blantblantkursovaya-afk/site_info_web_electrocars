# EV Data Hub: информационный сайт о мировом рынке электромобилей по данным МЭА

Автор: Караман Владлена Валерьевна, группа 301.

Курсовая работа: многостраничный статический сайт об истории продаж электромобилей по странам на открытых данных Международного энергетического агентства (МЭА, IEA).

> Статус: **сайт собран** (7 страниц), версия `v1.0`. Пояснительная записка оформляется отдельно.

## Цель ресурса

Показать, как менялись продажи электромобилей в мире и по странам с 2010 по 2024 год, и объяснить, как читать эти данные: чем отличаются число продаж и доля рынка, BEV, PHEV и FCEV, история и сценарий МЭА.

## Ссылки

| Что | Ссылка |
|---|---|
| Сайт (GitHub Pages) | https://blantblantkursovaya-afk.github.io/site_info_web_electrocars/ |
| Набор данных (Kaggle) | https://www.kaggle.com/datasets/padmapiyush/global-electric-vehicle-dataset-2023 |
| Первоисточник (МЭА) | https://www.iea.org/data-and-statistics/data-tools/global-ev-data-explorer |
| Приложения к пояснительной записке | https://github.com/blantblantkursovaya-afk/site_info_web_electrocars/tree/main/appendices |
| Макеты страниц (телефон / планшет / ПК) | https://blantblantkursovaya-afk.github.io/site_info_web_electrocars/mockups/ |
| Ноутбук подготовки данных (Colab) | https://colab.research.google.com/drive/14ah7gj14KzWr6wwoMEM3Z1lqOspZVfJ1?usp=sharing |

## Страницы

| Файл | Главный вопрос |
|---|---|
| `index.html` | Каков масштаб рынка электромобилей? |
| `countries.html` | Какие страны лидируют по доле и по числу продаж? |
| `country.html?name=` | Как менялись продажи в выбранной стране? |
| `powertrains.html` | Как соотносятся BEV, PHEV и FCEV? |
| `scenarios.html` | Что показывает сценарий МЭА на 2030 год? |
| `compare.html` | Чем отличаются две страны? |
| `about.html` | Откуда данные и каковы их ограничения? |

## Данные

- Основной файл набора: `EV Data Explorer 2025.xlsx`, лист `GEVO_EV_2025` (первоисточник: МЭА, Global EV Data Explorer).
- Последний исторический год: **2024**. Сценарий МЭА: **STEPS, только точка 2030** (APS и 2035 в наборе нет).
- В каталог попадают страны с данными о продажах легковых автомобилей не менее чем за 5 лет; страны и агрегаты (мир, регионы) разделяются.
- Файлы для сайта: `data/countries.json`, `data/sales.json`, `data/world.json`, `data/scenarios.json` (готовит `scripts/prepare_data.py`).
- Исходные `.xlsx` и `.csv` в репозиторий не добавляются (см. `.gitignore`).

## Лицензии

- Код сайта: MIT (файл `LICENSE`).
- Набор на Kaggle: MIT (в тексте лицензии указаны правообладатели, не связанные с МЭА; это, по-видимому, шаблон).
- Первоисточник данных: МЭА; условия использования смотрите на странице продукта МЭА.
- Изображения в `images/` сгенерированы нейросетью Raphael AI по текстовым описаниям автора, затем переведены в WebP (480/800/1200/1600 px). Отдельная лицензия на изображения на сайте сервиса не найдена, поэтому они используются только в учебных некоммерческих целях.

## Стек

HTML5, CSS3 (Grid, Flexbox, CSS-переменные, Nested БЭМ), JavaScript без фреймворков, Chart.js (хранится в `vendor/`). Только фронтенд, без серверной части; все пути относительные.

## Структура репозитория

```
.
├── appendices/        # приложения А–Г к пояснительной записке (Markdown)
├── blocks/            # CSS-блоки по Nested БЭМ: block/{block.css, elements/, modifiers/}
├── data/              # JSON-файлы данных для сайта
├── fonts/             # Montserrat и Open Sans (woff2, локально) + лицензии
├── images/            # изображения WebP (480 / 800 / 1200 px)
│   └── screenshots/   # скриншоты сайта (320 / 768 / 1280 px)
├── mockups/           # макеты-каркасы 7 страниц для трёх устройств (build.py — генератор)
├── js/                # скрипты страниц (ES-модули)
├── scripts/           # prepare_data.py: подготовка JSON из xlsx
├── vendor/            # Chart.js (локально)
├── *.html             # 7 страниц сайта
├── style.css          # подключает блоки через @import
├── .gitignore
├── LICENSE
└── README.md
```

## Скриншоты

| Страница | 320 px | 768 px | 1280 px |
|---|---|---|---|
| Главная | ![Главная, 320](images/screenshots/index-320.webp) | ![Главная, 768](images/screenshots/index-768.webp) | ![Главная, 1280](images/screenshots/index-1280.webp) |
| Каталог стран | ![Каталог стран, 320](images/screenshots/countries-320.webp) | ![Каталог стран, 768](images/screenshots/countries-768.webp) | ![Каталог стран, 1280](images/screenshots/countries-1280.webp) |
| Карточка страны | ![Карточка страны, 320](images/screenshots/country-320.webp) | ![Карточка страны, 768](images/screenshots/country-768.webp) | ![Карточка страны, 1280](images/screenshots/country-1280.webp) |
| Типы электромобилей | ![Типы электромобилей, 320](images/screenshots/powertrains-320.webp) | ![Типы электромобилей, 768](images/screenshots/powertrains-768.webp) | ![Типы электромобилей, 1280](images/screenshots/powertrains-1280.webp) |
| Сценарии МЭА | ![Сценарии МЭА, 320](images/screenshots/scenarios-320.webp) | ![Сценарии МЭА, 768](images/screenshots/scenarios-768.webp) | ![Сценарии МЭА, 1280](images/screenshots/scenarios-1280.webp) |
| Сравнение | ![Сравнение, 320](images/screenshots/compare-320.webp) | ![Сравнение, 768](images/screenshots/compare-768.webp) | ![Сравнение, 1280](images/screenshots/compare-1280.webp) |
| О данных | ![О данных, 320](images/screenshots/about-320.webp) | ![О данных, 768](images/screenshots/about-768.webp) | ![О данных, 1280](images/screenshots/about-1280.webp) |

## Подготовка данных

Скрипт `scripts/prepare_data.py` (рабочий ноутбук Colab: ссылка выше) выполняет шаги:

1. Читает лист `GEVO_EV_2025` и удаляет 12 полных дубликатов строк.
2. Отделяет 9 агрегатов (мир, регионы, ЕС) от стран.
3. Оставляет в каталоге 52 страны с данными не менее чем за 5 лет.
4. Строит ряды «страна × год» для продаж, доли и парка; пропуски сохраняются как `null`.
5. Отдельно записывает историю и точку сценария STEPS 2030 (`scenarios.json`).
6. Сохраняет четыре файла в `data/`.

## Локальный запуск

`fetch()` не работает при открытии через `file://`, поэтому сайт запускается через локальный сервер:

```
python -m http.server 8000
```

После этого сайт доступен по адресу http://localhost:8000.
