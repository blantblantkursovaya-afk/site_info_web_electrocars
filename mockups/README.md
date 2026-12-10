# Макеты страниц EV Data Hub

Серые каркасы (wireframe) семи страниц для трёх устройств: телефон (360 px), планшет (768 px), ПК (1280 px). Открываются как HTML (`index.html` — галерея, на каждой странице есть переключатель устройства) или смотрятся ниже на скриншотах.

| Страница | Телефон | Планшет | ПК |
|---|---|---|---|
| Главная (`home.html`) | ![](screenshots/home-mobile.webp) | ![](screenshots/home-tablet.webp) | [скриншот](screenshots/home-desktop.webp) |
| Каталог стран | ![](screenshots/countries-mobile.webp) | ![](screenshots/countries-tablet.webp) | [скриншот](screenshots/countries-desktop.webp) |
| Карточка страны | ![](screenshots/country-mobile.webp) | ![](screenshots/country-tablet.webp) | [скриншот](screenshots/country-desktop.webp) |
| Типы | ![](screenshots/powertrains-mobile.webp) | ![](screenshots/powertrains-tablet.webp) | [скриншот](screenshots/powertrains-desktop.webp) |
| Сценарии | ![](screenshots/scenarios-mobile.webp) | ![](screenshots/scenarios-tablet.webp) | [скриншот](screenshots/scenarios-desktop.webp) |
| Сравнение | ![](screenshots/compare-mobile.webp) | ![](screenshots/compare-tablet.webp) | [скриншот](screenshots/compare-desktop.webp) |
| О данных | ![](screenshots/about-mobile.webp) | ![](screenshots/about-tablet.webp) | [скриншот](screenshots/about-desktop.webp) |

Порядок и заголовки секций берутся из реальных страниц сайта скриптом `build.py` (`python3 mockups/build.py`). Скриншоты сделаны в Chromium (Playwright) по кадру устройства.
