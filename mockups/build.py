"""Генератор макетов-каркасов: заголовки и порядок секций берутся из реальных страниц сайта.
Запуск из корня репозитория: python3 mockups/build.py"""
import os, re
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'mockups')
PAGES = [('index', 'Главная'), ('countries', 'Каталог стран'), ('country', 'Карточка страны'),
         ('powertrains', 'Типы'), ('scenarios', 'Сценарии'), ('compare', 'Сравнение'), ('about', 'О данных')]
NAV = [('Главная', 'index'), ('Страны', 'countries'), ('Типы', 'powertrains'),
       ('Сценарии', 'scenarios'), ('Сравнение', 'compare'), ('О данных', 'about')]
DEVICES = [('mobile', 'Телефон', '360 px'), ('tablet', 'Планшет', '768 px'), ('desktop', 'ПК', '1280 px')]


def fname(p):
    return 'home.html' if p == 'index' else p + '.html'


def title_of(el):
    return re.sub(r'\s+', ' ', el.get_text(' ', strip=True)).replace(' :', ':')


def load(page):
    soup = BeautifulSoup(open(os.path.join(ROOT, page + '.html'), encoding='utf-8').read(), 'html.parser')
    secs = []
    for sec in soup.main.find_all('section', recursive=False):
        h = sec.find(['h1', 'h2'])
        secs.append({'title': title_of(h), 'data': sec.has_attr('data-data-section'), 'h1': h.name == 'h1'})
    return secs


# ---- компоненты ----
def lines(n=3):
    return '<div class="wf-lines">' + ''.join('<div class="wf-line"></div>' for _ in range(n - 1)) + '<div class="wf-line wf-line--short"></div></div>'

def img(label, banner=False):
    return f'<div class="wf-img{" wf-img--banner" if banner else ""}">Изображение: {label}</div>'

def btn(text, primary=False):
    return f'<span class="wf-btn{" wf-btn--primary" if primary else ""}">{text}</span>'

def field(label, value='Выбрать…'):
    return f'<div class="wf-field"><label>{label}</label><div>{value}</div></div>'

def fields(*items):
    return '<div class="wf-fields">' + ''.join(field(*i) if isinstance(i, tuple) else field(i) for i in items) + '</div>'

def card(title='Название', n=2, extra=''):
    return f'<div class="wf-box"><h3>{title}</h3>{lines(n)}{extra}</div>'

def cards(n, cls='wf-grid--3', title='Карточка', extra_fn=None):
    return f'<div class="wf-grid {cls}">' + ''.join(card(f'{title} {i + 1}', 2, extra_fn(i) if extra_fn else '') for i in range(n)) + '</div>'

def stats():
    return '<div class="wf-grid wf-grid--3">' + ''.join(f'<div class="wf-box wf-stat"><b>00,0</b>{lines(2)}</div>' for _ in range(3)) + '</div>'

def chart(caption, line=False, bars=12):
    heights = [30, 38, 36, 48, 55, 52, 66, 72, 70, 82, 90, 96]
    plot = ''.join(f'<i style="height:{heights[i % 12]}%"></i>' for i in range(bars))
    return (f'<figure class="wf-chart{" wf-chart--line" if line else ""}" style="margin:0 0 12px">'
            f'<div class="wf-chart__plot">{plot}</div><figcaption>{caption}</figcaption>'
            f'<div class="wf-lines" style="margin-top:8px"><div class="wf-line"></div><div class="wf-line"></div><div class="wf-line wf-line--short"></div></div></figure>')

def faq(items):
    return ''.join(f'<div class="wf-faq">▸ {t}</div>' for t in items)

def cta(btn_text):
    return f'<div class="wf-cta">{lines(2)}{btn(btn_text, True)}</div>'

def pagination():
    return '<div class="wf-pagination"><span class="is-current">1</span><span>2</span><span>3</span><span>4</span><span>…</span></div>'

def split(text_html, image_label):
    return f'<div class="wf-split"><div>{text_html}</div>{img(image_label)}</div>'

def compare_table():
    rows = ['Регион', 'Продажи легковых', 'Доля в продажах', 'Парк электромобилей', 'BEV', 'PHEV', 'FCEV']
    body = ''.join(f'<tr><th scope="row">{r}</th><td data-label="Страна A">значение (год)</td><td data-label="Страна B">значение (год)</td></tr>' for r in rows)
    return ('<table class="wf-table"><thead><tr><th>Показатель</th><th>Страна A</th><th>Страна B</th></tr></thead>'
            f'<tbody>{body}</tbody></table>')

def glossary(n=8):
    return '<dl class="wf-dl wf-dl--wide">' + ''.join(f'<dt>Термин {i + 1}</dt><dd>{lines(2)}</dd>' for i in range(n)) + '</dl>'

def modal_note(names):
    return f'<div class="wf-modal-note">Кнопки открывают модальные окна: {names}. Закрытие: Esc, клик на фон, кнопка «Закрыть»; фокус возвращается на кнопку.</div>'


# ---- содержимое секций по страницам (порядок и заголовки совпадают с реальными страницами) ----
def body_for(page, i, dev):
    P = {
        'index': [
            lambda: split(lines(3) + f'<div class="wf-box">Вводный текст о мировых продажах за последний год</div>', 'городская улица, hero-city'),
            lambda: stats(),
            lambda: split(lines(6), 'зарядка электромобиля, home-charging'),
            lambda: img('ряд электромобилей, home-fleet', banner=True) + cards(3, title='Лидер по доле', extra_fn=lambda k: f'<p>№{k + 1} · 00,0 %</p>{btn("Подробнее")}'),
            lambda: faq(['BEV: чисто электрический автомобиль', 'PHEV: подключаемый гибрид', 'FCEV: электромобиль на водороде']),
            lambda: cta('Перейти к каталогу стран'),
        ],
        'countries': [
            lambda: split(lines(2) + fields(('Поиск по названию страны', 'Введите название…')), 'карта мира, countries-map'),
            lambda: fields('Регион', 'Сортировка'),
            lambda: cards(12 if dev == 'desktop' else 6, cls='wf-grid--cat', title='Страна', extra_fn=lambda k: '<p>Доля 00,0 % · продажи 0 000</p>' + btn('Открыть')) + pagination(),
            lambda: lines(5),
            lambda: cta('Сравнить две страны'),
        ],
        'country': [
            lambda: '<dl class="wf-dl wf-dl--wide"><dt>Регион</dt><dd>значение</dd><dt>Продажи за последний год</dt><dd>значение</dd><dt>Доля в продажах</dt><dd>значение</dd></dl>' + lines(2),
            lambda: chart('Продажи по годам, BEV / PHEV / FCEV (с накоплением)') + chart('Доля электромобилей в продажах, по годам', line=True),
            lambda: split(lines(6) + btn('Что означают показатели'), 'загородное шоссе, country-road') + modal_note('показатели'),
            lambda: cards(3, title='Похожая страна', extra_fn=lambda k: btn('Открыть')) + btn('В избранное (до 5)') + btn('Сравнить с другой страной'),
            lambda: cta('Узнать о типах электромобилей'),
        ],
        'powertrains': [
            lambda: split(lines(4) + btn('Что такое BEV, PHEV, FCEV'), 'три электромобиля, powertrains-hero'),
            lambda: fields('Регион') + chart('Структура продаж легковых по типам (с накоплением)') + chart('Продажи по видам транспорта (шкала логарифмическая)', bars=6),
            lambda: lines(4) + btn('Единицы и определения') + modal_note('типы электромобилей'),
            lambda: cards(3, title='Что стоит за цифрами'),
            lambda: cta('Перейти к сценариям МЭА'),
        ],
        'scenarios': [
            lambda: split(lines(4) + btn('Как читать график'), 'дорога и зарядные станции, scenarios-horizon'),
            lambda: fields('Регион', 'Показатель') + chart('История (сплошная линия) и сценарий STEPS на 2030 (пунктир)', line=True) + '<p class="wf-chart__cap">Подпись на графике: «сценарий МЭА, не прогноз»</p>',
            lambda: lines(4) + modal_note('история и сценарий'),
            lambda: cards(3, title='Как читать'),
            lambda: cta('Сравнить две страны'),
        ],
        'compare': [
            lambda: split(lines(3), 'весы, compare-balance'),
            lambda: fields('Первая страна', 'Вторая страна') + compare_table() + '<div style="height:12px"></div>' + lines(4) + btn('Карточка страны A') + btn('Карточка страны B'),
            lambda: chart('Доля электромобилей в продажах: две страны (разные маркеры)', line=True),
            lambda: lines(6) + btn('Что означают показатели') + btn('Типы электромобилей'),
            lambda: faq(['Почему у страны «нет данных»?', 'Можно ли сравнивать страны с регионами?', 'Это прогноз развития рынков?']),
            lambda: cta('Перейти к описанию данных'),
        ],
        'about': [
            lambda: split(lines(3), 'схема подготовки данных, about-data'),
            lambda: lines(6) + btn('Источник и лицензия'),
            lambda: '<ol style="margin:0 0 12px;padding-left:20px"><li>' + '</li><li>'.join(['Удаление дубликатов', 'Отделение агрегатов от стран', 'Отбор 52 стран', 'Файлы JSON', 'Пропуски → «нет данных»']) + '</li></ol>' + lines(2),
            lambda: lines(5) + btn('Как читать историю и сценарий'),
            lambda: glossary(8),
            lambda: lines(4),
            lambda: cta('На главную'),
        ],
    }
    return P[page][i]()


def header(current):
    nav = ''.join(f'<li{" class=is-current" if p == current else ""}>{t}</li>' for t, p in NAV)
    return (f'<header class="wf-header"><div class="wf-logo">EV Data Hub</div>'
            f'<div class="wf-burger" aria-hidden="true">☰</div><ul class="wf-nav">{nav}</ul></header>')

def footer():
    return ('<footer class="wf-footer"><p>Данные: Международное энергетическое агентство, Global EV Data Explorer.</p>'
            '<p>Набор на Kaggle: Global Electric Vehicle Dataset (лицензия набора: MIT). Условия первоисточника указаны на странице МЭА.</p></footer>')

def frame(page, dev, label, size, secs):
    cur = {'country': None}.get(page, page)
    cur = page if page in dict((p, 1) for _, p in NAV) else None
    out = [f'<div class="wf-frame wf-frame--{dev}">', header(cur)]
    for i, s in enumerate(secs):
        tag = f'<p class="wf-tag">Секция {i + 1}{" · <b>данные (fetch JSON)</b>" if s["data"] else ""}{" · первый экран" if i == 0 else ""}{" · переход к следующему разделу" if i == len(secs) - 1 else ""}</p>'
        head = f'<h1>{s["title"]}</h1>' if s['h1'] else f'<h2>{s["title"]}</h2>'
        if page == 'country' and s['h1']:
            head = '<h1>Электромобили: [название страны]</h1>'
        if i == len(secs) - 1:
            head = ''  # заголовок CTA внутри блока ниже
            inner = f'<div class="wf-cta"><h2>{s["title"]}</h2>{lines(2)}{btn("Кнопка перехода", True)}</div>'
        else:
            inner = body_for(page, i, dev)
        # заголовок первого экрана на макете стоит над содержимым
        out.append(f'<section class="wf-section{" wf-section--alt" if i % 2 else ""}">{tag}{head}{inner}</section>')
    out.append(footer()); out.append('</div>')
    return '\n'.join(out)


def page_html(page, label):
    secs = load(page)
    pages = ''.join(f'<li><a href="{fname(p)}"{" aria-current=page" if p == page else ""}>{t}</a></li>' for p, t in PAGES)
    tabs = ''.join(f'<label class="wf-tab" for="dev-{d}">{n} · {w}</label>' for d, n, w in DEVICES)
    radios = ''.join(f'<input class="wf-switch" type="radio" name="dev" id="dev-{d}"{" checked" if d == "mobile" else ""}>' for d, _, _ in DEVICES)
    frames = ''.join(frame(page, d, n, w, secs) for d, n, w in DEVICES)
    return f'''<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Макет: {label} | EV Data Hub</title>
  <link rel="stylesheet" href="wireframe.css">
</head>
<body>
  <div class="wf-top">
    <h1>Макет страницы: {label}</h1>
    <p>Каркас (wireframe) для трёх устройств. Серые блоки — заглушки текста и изображений; секции на данных отмечены «данные (fetch JSON)».</p>
    <ul class="wf-pages"><li><a href="index.html">Все макеты</a></li>{pages}</ul>
  </div>
  {radios}
  <div class="wf-tabs" role="group" aria-label="Устройство">{tabs}</div>
  <div class="wf-stage">{frames}</div>
  <div class="wf-legend"><p>Макет показывает расположение блоков, а не итоговый дизайн: палитра, шрифты и изображения заданы в CSS сайта. Страница сайта: <a href="../{page}.html{"?name=Norway" if page == "country" else ""}">{page}.html</a>.</p></div>
</body>
</html>
'''


def index_html():
    cards = ''.join(f'<li class="wf-box"><h3>{t}</h3><p>{p}.html</p><a class="wf-btn" href="{fname(p)}">Открыть макет</a></li>' for p, t in PAGES)
    return f'''<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Макеты страниц | EV Data Hub</title>
  <link rel="stylesheet" href="wireframe.css">
</head>
<body>
  <div class="wf-top">
    <h1>Макеты страниц EV Data Hub</h1>
    <p>Семь страниц сайта, каждая в трёх вариантах: телефон (360 px), планшет (768 px), ПК (1280 px). Каркасы в серой гамме показывают структуру секций и расположение блоков.</p>
  </div>
  <div class="wf-stage">
    <ul class="wf-grid wf-grid--cat" style="max-width:960px;margin:0 auto;padding:0;list-style:none">{cards}</ul>
  </div>
  <div class="wf-legend"><p>Переключатель устройства на каждой странице работает без JavaScript. Навигация на телефоне и планшете — бургер, на ПК — полное меню, как на сайте. Генератор: <code>mockups/build.py</code>.</p></div>
</body>
</html>
'''


if __name__ == '__main__':
    for p, t in PAGES:
        open(os.path.join(OUT, fname(p)), 'w', encoding='utf-8').write(page_html(p, t))
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(index_html())
    print('готово: макеты в', OUT)
