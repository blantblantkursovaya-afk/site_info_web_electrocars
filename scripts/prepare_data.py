# -*- coding: utf-8 -*-
"""
Подготовка данных для сайта «Рынок электромобилей» (Google Colab).
Источник: EV Data Explorer 2025.xlsx, лист GEVO_EV_2025 (МЭА, Global EV Outlook 2025).
Результат: data/countries.json, data/sales.json, data/world.json, data/scenarios.json
Каждый шаг печатает контрольные цифры, чтобы их можно было сверить с требованиями (раздел 5.3).
"""
import json, os
import pandas as pd

PATH = ('/root/.cache/kagglehub/datasets/padmapiyush/global-electric-vehicle-dataset-2023/'
        'versions/2/EV Data Explorer 2025.xlsx')
OUT = 'data'
os.makedirs(OUT, exist_ok=True)

# ---------- Шаг 1. Загрузка и очистка ----------
d = pd.read_excel(PATH, sheet_name='GEVO_EV_2025')
print('Шаг 1. Загружено строк:', len(d))
d = d.drop_duplicates()                      # P-27: 12 полных дубликатов
d['year'] = d['year'].astype(int)
d['unit'] = d['unit'].replace({'Million barrels per day': 'Million barrels per day'})
print('        после удаления дубликатов:', len(d), '| пропусков value:', int(d['value'].isna().sum()))

# ---------- Шаг 2. Агрегаты и страны (P-26: явный список) ----------
AGG = ['World', 'EU27', 'Africa', 'Asia Pacific', 'Europe', 'Middle East and Caspian',
       'North America', 'Rest of the world', 'Central and South America']
AGG_RU = {'World': 'Мир', 'EU27': 'ЕС-27', 'Africa': 'Африка', 'Asia Pacific': 'Азиатско-Тихоокеанский регион',
          'Europe': 'Европа', 'Middle East and Caspian': 'Ближний Восток и Каспий',
          'North America': 'Северная Америка', 'Rest of the world': 'Остальной мир',
          'Central and South America': 'Центральная и Южная Америка'}

# Названия стран по-русски. Макрорегион задан вручную (в данных его нет) — проверить глазами.
C = {  # en: (ru, регион)
 'Australia': ('Австралия', 'Азия и Океания'), 'Austria': ('Австрия', 'Европа'),
 'Belgium': ('Бельгия', 'Европа'), 'Brazil': ('Бразилия', 'Америка'),
 'Bulgaria': ('Болгария', 'Европа'), 'Canada': ('Канада', 'Америка'),
 'Chile': ('Чили', 'Америка'), 'China': ('Китай', 'Азия и Океания'),
 'Colombia': ('Колумбия', 'Америка'), 'Costa Rica': ('Коста-Рика', 'Америка'),
 'Croatia': ('Хорватия', 'Европа'), 'Cyprus': ('Кипр', 'Европа'),
 'Czech Republic': ('Чехия', 'Европа'), 'Denmark': ('Дания', 'Европа'),
 'Estonia': ('Эстония', 'Европа'), 'Finland': ('Финляндия', 'Европа'),
 'France': ('Франция', 'Европа'), 'Germany': ('Германия', 'Европа'),
 'Greece': ('Греция', 'Европа'), 'Hungary': ('Венгрия', 'Европа'),
 'Iceland': ('Исландия', 'Европа'), 'India': ('Индия', 'Азия и Океания'),
 'Indonesia': ('Индонезия', 'Азия и Океания'), 'Ireland': ('Ирландия', 'Европа'),
 'Israel': ('Израиль', 'Ближний Восток'), 'Italy': ('Италия', 'Европа'),
 'Japan': ('Япония', 'Азия и Океания'), 'Jordan': ('Иордания', 'Ближний Восток'),
 'Korea': ('Республика Корея', 'Азия и Океания'), 'Latvia': ('Латвия', 'Европа'),
 'Lithuania': ('Литва', 'Европа'), 'Luxembourg': ('Люксембург', 'Европа'),
 'Malaysia': ('Малайзия', 'Азия и Океания'), 'Mexico': ('Мексика', 'Америка'),
 'Netherlands': ('Нидерланды', 'Европа'), 'New Zealand': ('Новая Зеландия', 'Азия и Океания'),
 'Norway': ('Норвегия', 'Европа'), 'Poland': ('Польша', 'Европа'),
 'Portugal': ('Португалия', 'Европа'), 'Romania': ('Румыния', 'Европа'),
 'Russia': ('Россия', 'Европа'), 'Seychelles': ('Сейшелы', 'Африка'),
 'Slovakia': ('Словакия', 'Европа'), 'Slovenia': ('Словения', 'Европа'),
 'South Africa': ('ЮАР', 'Африка'), 'Spain': ('Испания', 'Европа'),
 'Sweden': ('Швеция', 'Европа'), 'Switzerland': ('Швейцария', 'Европа'),
 'Thailand': ('Таиланд', 'Азия и Океания'), 'Turkiye': ('Турция', 'Европа'),
 'USA': ('США', 'Америка'), 'United Kingdom': ('Великобритания', 'Европа'),
 'Uzbekistan': ('Узбекистан', 'Азия и Океания'), 'Viet Nam': ('Вьетнам', 'Азия и Океания'),
}
all_regions = set(d['region_country'])
countries_all = sorted(all_regions - set(AGG))
print('Шаг 2. Регионов:', len(all_regions), '| агрегатов:', len(AGG), '| стран:', len(countries_all))
miss = [c for c in countries_all if c not in C]
if miss:
    print('        !!! нет русского названия для:', miss)

# ---------- Шаг 3. Продажи легковых (история): BEV + PHEV + FCEV (P-28) ----------
PT = ['BEV', 'PHEV', 'FCEV']
hist = d[d.category == 'Historical']
cars_sales = hist[(hist.parameter == 'EV sales') & (hist['mode'] == 'Cars') & (hist.powertrain.isin(PT))]
piv = cars_sales.pivot_table(index=['region_country', 'year'], columns='powertrain',
                             values='value', aggfunc='sum')
piv = piv.reindex(columns=PT)
piv['total'] = piv[PT].sum(axis=1, min_count=1)   # NaN, если нет ни одного значения
piv = piv.reset_index()

# Доля EV в продажах легковых (powertrain = EV), %
share = hist[(hist.parameter == 'EV sales share') & (hist['mode'] == 'Cars') & (hist.powertrain == 'EV')]
share = share.groupby(['region_country', 'year'])['value'].sum().rename('share').reset_index()

# Парк легковых: берём EV, если есть; иначе сумма BEV+PHEV+FCEV
stock_src = hist[(hist.parameter == 'EV stock') & (hist['mode'] == 'Cars')]
print('Шаг 3. Парк легковых, powertrain:', sorted(stock_src.powertrain.unique()))
if 'EV' in set(stock_src.powertrain):
    stock = stock_src[stock_src.powertrain == 'EV']
else:
    stock = stock_src[stock_src.powertrain.isin(PT)]
stock = stock.groupby(['region_country', 'year'])['value'].sum().rename('stock').reset_index()

# ---------- Шаг 4. Каталог стран: >= 5 лет продаж ----------
yrs = piv[piv.region_country.isin(countries_all) & piv.total.notna()].groupby('region_country')['year'].nunique()
catalog = sorted(yrs[yrs >= 5].index)
print('Шаг 4. Стран с продажами:', len(yrs), '| в каталоге (>=5 лет):', len(catalog))
print('        не прошли порог:', yrs[yrs < 5].to_dict(),
      '| без продаж:', sorted(set(countries_all) - set(yrs.index)))
YEARS = list(range(2010, 2025))

def series(df, region, col):
    s = df[df.region_country == region].set_index('year')[col]
    return [None if (y not in s.index or pd.isna(s[y])) else float(s[y]) for y in YEARS]

def last(df, region, col):
    s = df[(df.region_country == region)].dropna(subset=[col]).sort_values('year')
    return (int(s.iloc[-1].year), float(s.iloc[-1][col])) if len(s) else (None, None)

# ---------- Шаг 5. sales.json ----------
sales = {'years': YEARS, 'unit_sales': 'Vehicles', 'unit_share': 'percent', 'countries': {}}
for c in catalog:
    sales['countries'][c] = {
        'BEV': series(piv, c, 'BEV'), 'PHEV': series(piv, c, 'PHEV'),
        'FCEV': series(piv, c, 'FCEV'), 'total': series(piv, c, 'total'),
        'share': series(share, c, 'share'),
    }

# ---------- Шаг 6. countries.json ----------
countries = []
for c in catalog:
    y_s, v_s = last(piv, c, 'total')
    y_h, v_h = last(share, c, 'share')
    y_k, v_k = last(stock, c, 'stock')
    countries.append({'name_en': c, 'name_ru': C[c][0], 'region': C[c][1],
                      'sales_year': y_s, 'sales': v_s,
                      'share_year': y_h, 'share': v_h,
                      'stock_year': y_k, 'stock': v_k})

# ---------- Шаг 7. world.json: мир и агрегаты, все виды транспорта ----------
ev_sales = hist[(hist.parameter == 'EV sales') & (hist.powertrain.isin(PT)) & (hist.region_country.isin(AGG))]
world = {'years': YEARS, 'unit': 'Vehicles', 'regions': {}}
for r in AGG:
    world['regions'][r] = {'name_ru': AGG_RU[r], 'by_mode': {}}
    for m in sorted(ev_sales['mode'].unique()):
        sub = ev_sales[(ev_sales.region_country == r) & (ev_sales['mode'] == m)]
        if sub.empty:
            continue
        p = sub.pivot_table(index='year', columns='powertrain', values='value', aggfunc='sum').reindex(columns=PT)
        world['regions'][r]['by_mode'][m] = {
            pt: [None if (y not in p.index or pd.isna(p.loc[y, pt])) else float(p.loc[y, pt]) for y in YEARS]
            for pt in PT}
# доля EV в продажах легковых для агрегатов
for r in AGG:
    world['regions'][r]['share_cars'] = series(share, r, 'share')

# ---------- Шаг 8. scenarios.json: история + STEPS-точка 2030 ----------
steps = d[d.category == 'Projection-STEPS']
SC = sorted(steps.region_country.unique())
print('Шаг 8. Регионы со сценарием STEPS:', SC)
scen = {'scenario': 'STEPS', 'note': 'сценарий МЭА, не прогноз', 'years_history': YEARS,
        'scenario_year': 2030, 'regions': {}}
for r in SC:
    st = steps[(steps.region_country == r) & (steps.parameter == 'EV sales') &
               (steps['mode'] == 'Cars') & (steps.powertrain.isin(PT)) & (steps.year == 2030)]
    sh30 = steps[(steps.region_country == r) & (steps.parameter == 'EV sales share') &
                 (steps['mode'] == 'Cars') & (steps.year == 2030)]
    scen['regions'][r] = {
        'name_ru': AGG_RU.get(r, C.get(r, (r,))[0]),
        'history_sales_cars': series(piv, r, 'total'),
        'history_share_cars': series(share, r, 'share'),
        'steps_2030_sales_cars': float(st['value'].sum()) if len(st) else None,
        'steps_2030_share_cars': float(sh30['value'].sum()) if len(sh30) else None,
    }

# ---------- Шаг 9. Запись и контроль размера ----------
def dump(name, obj):
    p = os.path.join(OUT, name)
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    print('  ', name, round(os.path.getsize(p) / 1024, 1), 'КБ')

print('Шаг 9. Файлы:')
dump('countries.json', countries)
dump('sales.json', sales)
dump('world.json', world)
dump('scenarios.json', scen)

# ---------- Контрольный отчёт для вставки в ПЗ / требования ----------
print('\nКОНТРОЛЬ')
print('стран в каталоге:', len(countries))
top = sorted([c for c in countries if c['share'] is not None], key=lambda x: -x['share'])[:5]
print('топ-5 по доле:', [(c['name_ru'], c['share_year'], round(c['share'], 1)) for c in top])
print('мир, продажи легковых 2024:', series(piv, 'World', 'total')[-1])
print('нет данных за 2024 (продажи):', [c['name_en'] for c in countries if c['sales_year'] != 2024])
print('страны без FCEV вообще:', sum(1 for c in catalog if all(v is None for v in sales['countries'][c]['FCEV'])))