"""Собирает портфолио и 6 страниц кейсов Target Design из общих частей главной."""
import re, sys, os, html

ROOT = sys.argv[1]
home = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

def cut(start, end):
    i = home.index(start)
    j = home.index(end, i) + len(end)
    return home[i:j]

cursor = cut('  <!-- Курсор-прицел', '<span class="cursor__dot"></span>\n  </div>\n')
topbar = cut('  <!-- Хедер при прокрутке', '</header>\n')
footer = cut('  <!-- ============ ФУТЕР', '</footer>\n')
mmenu = cut('  <!-- Мобильное меню', '<!-- /Мобильное меню -->\n')
modal_start = home.index('  <!-- ============ ОКНО «ОБСУДИТЬ ПРОЕКТ»')
modal_end = home.index('\n  <script', modal_start)
modal = home[modal_start:modal_end].rstrip() + '\n'

def fix_links(s):
    return (s.replace('href="#top"', 'href="/"')
             .replace('href="#services"', 'href="/#services"')
             .replace('href="#about"', 'href="/#about"'))

topbar_inner = fix_links(topbar)
topbar_inner = topbar_inner.replace('<header class="topbar" data-topbar>', '<header class="topbar is-shown" data-topbar>')
topbar_inner = topbar_inner.replace('<!-- Хедер при прокрутке: появляется ниже первого экрана при скролле вверх -->',
                                    '<!-- Хедер: виден сверху, прячется при скролле вниз и возвращается при скролле вверх -->')
topbar_inner = topbar_inner.replace('aria-label="Target Design — наверх"', 'aria-label="Target Design — на главную"')
topbar_inner = topbar_inner.replace('aria-label="Меню при прокрутке"', 'aria-label="Основное меню"')
topbar_inner = topbar_inner.replace('<a href="/portfolio/"><span data-scramble>Портфолио</span></a>',
                                    '<a class="is-active" href="/portfolio/" aria-current="page"><span data-scramble>Портфолио</span></a>')
assert 'is-active' in topbar_inner
footer_inner = fix_links(footer)
mmenu_inner = fix_links(mmenu).replace('<a class="mmenu__link" href="/portfolio/"', '<a class="mmenu__link is-active" aria-current="page" href="/portfolio/"')
assert 'mmenu__link is-active' in mmenu_inner

ARROW = '<svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
ARROW_UP = '<svg width="{s}" height="{s}" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 11.5l7-7m0 0H5.5m6 0v6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
ARROW_BACK = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8H3m0 0l4.5-4.5M3 8l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
CHECK = '<svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 8.5l2.6 2.5L12 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'

BG = '''      <div class="v2__bg" aria-hidden="true">
        <span class="v2__grid"></span>
        <span class="v2__grid v2__grid--lit"></span>
        <span class="page-glow"></span>
        <span class="v2__glow"></span>
        <span class="v2__grain"></span>
      </div>'''

def page(title, desc, body):
    return f'''<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{html.escape(desc, quote=True)}">
  <meta name="theme-color" content="#0A0D16">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Unbounded:wght@200..900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/style.css?v=21">
  <link rel="stylesheet" href="/css/inner.css?v=6">
  <script>document.documentElement.classList.add('js')</script>
</head>
<body>
  <a class="skip" href="#content">Перейти к содержимому</a>

{cursor}
{topbar_inner}{mmenu_inner}
  <main id="content">
{body}  </main>

{footer_inner}
{modal}
  <script src="/js/main.js?v=19" defer></script>
</body>
</html>
'''

# ---------------- Данные кейсов (тексты с target-design.uz) ----------------
CASES = [
    dict(slug='radius-web', name='Radius Web', rows=['Radius Web'], cat='web',
         thumb='/img/radius-web.jpg', tags=['e-commerce', 'web'],
         card='Мы полностью переосмыслили дизайн сайта интернет-магазина Radius, сохранив его суть, но сделав удобнее и современнее.',
         cover='radius-1.jpg', gallery=['radius-2.jpg'],
         hash=['#ВебДизайн', '#Редизайн', '#Radius'],
         body='''            <p class="cs-quote">Мы полностью переосмыслили дизайн сайта интернет-магазина Radius, сохранив его суть, но сделав <em>удобнее и современнее.</em></p>
            <h3 class="cs-h">Что изменили</h3>
            <ul class="cs-list">
              <li><span><b>Современный интерфейс</b> — чистый дизайн с акцентом на товары</span></li>
              <li><span><b>Улучшенная навигация</b> — быстрый поиск и удобные фильтры</span></li>
              <li><span><b>Адаптивность</b> — идеальное отображение на всех устройствах</span></li>
            </ul>
            <h3 class="cs-h">Результат</h3>
            <ul class="cs-checks">
              <li>Увеличение конверсии</li>
              <li>Рост времени пребывания на сайте</li>
              <li>Улучшение пользовательского опыта</li>
            </ul>
'''),
    dict(slug='mfaktor', name='Mfaktor Business Club', rows=['Mfaktor', 'Business Club'], cat='brand',
         thumb='/img/mfaktor.jpg', tags=['business-club', 'logotype & branding'],
         card='Создать брендинг, который отражает мощь и технологичность компании.',
         cover='mfaktor-01.jpg', gallery=['mfaktor-02.jpg', 'mfaktor-03.jpg', 'mfaktor-04.jpg', 'mfaktor-05.jpg'],
         hash=['#Брендинг', '#Логотип', '#Айдентика'],
         body='''            <p class="cs-quote">«Mfaktor — брендинг для тех, кто <em>меняет правила игры</em>»</p>
            <p class="cs-p">Мы создали запоминающийся визуальный образ для компании, которая помогает предпринимателям выйти из операционки и масштабировать бизнес. В основе стиля — динамичный логотип с метафорой роста и трансформации, который идеально отражает суть Mfaktor.</p>
            <p class="cs-p">Энергичный красный цвет стал ключевым акцентом — он символизирует действие, решимость и готовность к изменениям. Мы разработали строгую, но современную систему, которая одинаково эффектно работает как в digital, так и в оффлайн-носителях: от презентаций и документов до мерча и соцсетей.</p>
            <p class="cs-p">Этот дизайн не просто красив — он усиливает экспертность компании и помогает привлекать новых клиентов.</p>
'''),
    dict(slug='radius-app', name='Radius Application', rows=['Radius', 'Application'], cat='app',
         thumb='/img/radius-app.jpg', tags=['e-commerce', 'application', 'design'],
         card='Каким должно быть идеальное приложение для магазина техники?',
         cover='radius-app-01.jpg', gallery=['radius-app-02.jpg', 'radius-app-03.jpg'],
         hash=['#UXдизайн', '#Кейсы', '#Radius'],
         body='''            <p class="cs-quote">«Каким должно быть <em>идеальное приложение</em> для магазина техники?»</p>
            <p class="cs-p">Для Radius мы разработали мобильное приложение с нуля и учли все важное:</p>
            <ul class="cs-list">
              <li><span><b>Простота</b> — даже сложные товары легко найти</span></li>
              <li><span><b>Скорость</b> — корзина, поиск и оплата за пару тапов</span></li>
              <li><span><b>Стиль</b> — дизайн, который подчеркивает технологичность бренда</span></li>
            </ul>
            <p class="cs-p cs-p--after">А что для вас главное в подобных приложениях? Делитесь в комментариях!</p>
'''),
    dict(slug='davrbank', name='DavrBank', rows=['DavrBank'], cat='web app',
         thumb='/img/davrbank.jpg', tags=['finance', 'application', 'web'],
         card='Как мы упростили онлайн-банкинг для DavrBank',
         cover='davrbank-01.jpg', gallery=['davrbank-02.jpg', 'davrbank-03.jpg', 'davrbank-04.jpg'],
         hash=['#Финансы', '#UIUX', '#Banking'],
         body='''            <h3 class="cs-h cs-h--first">Задача</h3>
            <p class="cs-quote">Превратить рутинные платежи в <em>простой процесс.</em></p>
            <h3 class="cs-h">Что сделали</h3>
            <ul class="cs-list">
              <li><span><b>Единый личный кабинет</b> — все услуги в одном месте</span></li>
              <li><span><b>Умные шаблоны</b> — для частых платежей</span></li>
              <li><span><b>Минималистичный интерфейс</b> — ничего лишнего, только нужные функции</span></li>
            </ul>
            <h3 class="cs-h">Результат</h3>
            <p class="cs-quote">Клиенты тратят на оплату <em>в 2 раза меньше</em> времени.</p>
            <p class="cs-p cs-p--after">Этот дизайн не просто красив — он усиливает экспертность компании и помогает привлекать новых клиентов.</p>
'''),
    dict(slug='itsgroup', name='ITS Group', rows=['ITS Group'], cat='brand',
         thumb='/img/cases/itsgroup-thumbnail.jpg', tags=['industry', 'logotype & branding'],
         card='Создать брендинг, который отражает мощь и технологичность компании.',
         cover='itsgroup-01.jpg', gallery=['itsgroup-02.jpg', 'itsgroup-03.jpg', 'itsgroup-04.jpg'],
         hash=['#Брендинг', '#Промышленность', '#ДизайнКейсы'],
         body='''            <p class="cs-quote">Какой образ ассоциируется у вас <em>с промышленностью?</em></p>
            <p class="cs-p">Для ITS Group мы выбрали:</p>
            <ul class="cs-list">
              <li><span><b>Лаконичность</b> — ничего лишнего</span></li>
              <li><span><b>Технологичность</b> — современные решения</span></li>
              <li><span><b>Энергию</b> — динамику развития</span></li>
            </ul>
'''),
    dict(slug='megaplaza', name='Mega Plaza Management', rows=['Mega Plaza'], cat='brand',
         thumb='/img/cases/megaplaza-card-thumbnail.jpg', tags=['developer company', 'logotype & branding'],
         card='Мы создали логотип и фирменные цвета, которые отражают надежность и современность девелоперской компании.',
         cover='megaplaza-01.jpg', gallery=['megaplaza-02.jpg', 'megaplaza-03.jpg'],
         hash=['#Logotype', '#BrandDesign', '#TargetDesign'],
         body='''            <p class="cs-quote">Мы создали логотип и фирменные цвета, которые отражают <em>надежность и современность</em> девелоперской компании.</p>
            <p class="cs-p">Чистые линии, сдержанная палитра и динамичная форма — всё работает на имидж бренда.</p>
            <ul class="cs-list">
              <li><span>Минимализм с акцентом на силу</span></li>
              <li><span>Цвета, которые вызывают доверие</span></li>
              <li><span>Готовы к масштабированию</span></li>
            </ul>
'''),
]
H1 = {'megaplaza': 'Mega Plaza'}  # на живом сайте заголовок страницы короче названия карточки

def dims(f):
    if f.startswith('radius-1'): return (1600, 1401)
    if f.startswith('radius-2'): return (1600, 1051)
    if f.startswith(('mfaktor', 'davrbank')): return (1600, 1401)
    return (1600, 1133)

def tags_html(tags):
    return '<span class="pill-tags">' + ''.join(f'<i>{html.escape(t)}</i>' for t in tags) + '</span>'

# ---------------- Портфолио ----------------
cards = []
for i, c in enumerate(CASES, 1):
    cards.append(f'''          <a class="pcard" href="/portfolio/{c['slug']}/" data-cat="{c['cat']}" data-cursor="card" data-inview>
            <span class="pcard__media"><img src="{c['thumb']}" alt="{html.escape(c['name'])}" width="1300" height="800" loading="lazy"></span>
            <div class="pcard__body">
              <div class="pcard__row"><span class="pcard__num">{i:02d}</span><h2 class="pcard__title">{html.escape(c['name'])}</h2><span class="pcard__go" aria-hidden="true">{ARROW_UP.format(s=20)}</span></div>
              <p class="pcard__desc">{html.escape(c['card'])}</p>
              {tags_html(c['tags'])}
            </div>
          </a>
''')
count = lambda f: sum(1 for c in CASES if f in c['cat'].split())
portfolio_body = f'''    <section class="ph" data-prox data-load aria-labelledby="page-title">
{BG}
      <div class="wrap">
        <p class="crumbs ph-fade" style="--d:.2s"><a href="/">Главная</a><i aria-hidden="true"></i><span>Портфолио</span></p>
        <h1 class="ph__title" id="page-title" data-split><span class="v2__row">Наши работы<b class="v2__dot">.</b></span></h1>
        <div class="ph__meta ph-fade" style="--d:.6s">
          <p class="ph__count"><b>{len(CASES):02d}</b> кейсов — сайты, приложения и брендинг</p>
          <div class="filters" role="group" aria-label="Фильтр кейсов">
            <span class="filters__thumb" aria-hidden="true"></span>
            <button class="filter is-active" type="button" data-filter="all" aria-pressed="true">Все <sup>{len(CASES):02d}</sup></button>
            <button class="filter" type="button" data-filter="web" aria-pressed="false">Сайты <sup>{count('web'):02d}</sup></button>
            <button class="filter" type="button" data-filter="app" aria-pressed="false">Приложения <sup>{count('app'):02d}</sup></button>
            <button class="filter" type="button" data-filter="brand" aria-pressed="false">Брендинг <sup>{count('brand'):02d}</sup></button>
          </div>
        </div>
      </div>
    </section>

    <div class="below">
      <section class="pgrid-sec" aria-label="Кейсы">
        <div class="wrap pgrid">
{''.join(cards)}        </div>
      </section>

      <!-- ============ О СТУДИИ ============ -->
      <section class="sec pinfo" data-inview aria-labelledby="about-studio">
        <div class="wrap">
          <p class="sec-eyebrow"><i aria-hidden="true"></i>О студии</p>
          <h2 class="pinfo__title" id="about-studio"><span class="ln"><span>Target — креативная</span></span><span class="ln"><span>дизайн-студия в Ташкенте</span></span></h2>
          <div class="pinfo__grid">
            <p class="pinfo__kicker">От логотипов до сложных digital-продуктов</p>
            <div class="pinfo__text">
              <p>Мы создаем дизайн, который работает на ваш бизнес — будь то интернет-магазин, мобильное приложение, запоминающийся логотип или комплексный брендинг.</p>
              <p>Наша миссия — помогать компаниям из Ташкента и Узбекистана выделяться на рынке через мощный визуал и продуманную стратегию.</p>
            </div>
            <div class="pinfo__dirs">
              <p class="footer__label">Наши ключевые направления</p>
              <ul>
                <li>Веб-дизайн</li>
                <li>Мобильные приложения</li>
                <li>Логотипы и айдентика</li>
              </ul>
            </div>
          </div>
        </div>
        <div class="wrap why" data-inview>
          <h3 class="why__title">Почему выбирают нашу дизайн-студию в Ташкенте?</h3>
          <ul class="why__grid">
            <li style="--k:0"><span class="why__check">{CHECK}</span><b>Опыт 8+ лет</b><span>знаем все тонкости рынка Узбекистана</span></li>
            <li style="--k:1"><span class="why__check">{CHECK}</span><b>Комплексный подход</b><span>от логотипа до digital-стратегии</span></li>
            <li style="--k:2"><span class="why__check">{CHECK}</span><b>Прозрачность</b><span>фиксированные сроки и бюджет</span></li>
            <li style="--k:3"><span class="why__check">{CHECK}</span><b>Под ключ</b><span>сопровождаем проект до результата</span></li>
          </ul>
        </div>
      </section>

      <!-- ============ БЕСПЛАТНЫЙ АУДИТ ============ -->
      <section class="audit-sec" data-inview aria-label="Бесплатный аудит">
        <div class="wrap">
          <a class="audit" href="#contact" data-modal>
            <span class="audit__text">Разберем ваш текущий дизайн и дадим рекомендации.</span>
            <span class="audit__title">Бесплатный аудит</span>
            <span class="audit__go">{ARROW_UP.format(s=44)}</span>
          </a>
        </div>
      </section>
    </div>
'''
os.makedirs(os.path.join(ROOT, 'portfolio'), exist_ok=True)
open(os.path.join(ROOT, 'portfolio', 'index.html'), 'w', encoding='utf-8').write(
    page('Портфолио — Target Design', 'Кейсы дизайн-студии Target Design: сайты, приложения, логотипы и брендинг.', portfolio_body))

# ---------------- Страницы кейсов ----------------
def gallery_html(c):
    imgs = c['gallery']
    rows = []
    if len(imgs) <= 2:
        groups = [[x] for x in imgs]
    else:
        groups, k, full = [], 0, True
        while k < len(imgs):
            take = 1 if full or k == len(imgs) - 1 else 2
            groups.append(imgs[k:k + take]); k += take; full = not full
    n = 2
    for g in groups:
        figs = ''
        for f in g:
            figs += f'<figure class="gal" data-inview><img src="/img/cases/{f}" alt="{html.escape(c["name"])} — изображение {n}" width="{dims(f)[0]}" height="{dims(f)[1]}" loading="lazy"></figure>'
            n += 1
        rows.append(f'        <div class="gal-row{" gal-row--2" if len(g) == 2 else ""}">{figs}</div>')
    return '\n'.join(rows)

for i, c in enumerate(CASES):
    nxt = CASES[(i + 1) % len(CASES)]
    h1 = H1.get(c['slug'], c['name'])
    rows = ''.join(f'<span class="v2__row">{html.escape(r)}</span>' for r in c['rows'])
    industry, works = c['tags'][0], ', '.join(c['tags'][1:])
    hashes = ''.join(f'<span>{html.escape(h)}</span>' for h in c['hash'])
    body = f'''    <section class="ch" data-prox data-load aria-labelledby="page-title">
{BG}
      <div class="wrap">
        <a class="back ph-fade" href="/portfolio/" style="--d:.15s"><b>{ARROW_BACK}</b>Все кейсы</a>
        <div class="ch__top ph-fade" style="--d:.3s">
          <p class="ch__num">Кейс {i + 1:02d} <span>/ {len(CASES):02d}</span></p>
          {tags_html(c['tags'])}
        </div>
        <h1 class="ch__title" id="page-title" data-split>{rows}</h1>
        <p class="ch__lead ph-fade" style="--d:.7s">{html.escape(c['card'])}</p>
      </div>
    </section>

    <div class="below">
      <figure class="wrap cover" data-load><img src="/img/cases/{c['cover']}" alt="{html.escape(c['name'])} — обложка кейса" width="{dims(c['cover'])[0]}" height="{dims(c['cover'])[1]}"></figure>

      <section class="cstory" data-inview aria-label="О проекте">
        <div class="wrap cstory__grid">
          <aside class="cstory__side">
            <p class="sec-eyebrow"><i aria-hidden="true"></i>О проекте</p>
            <dl class="cstory__facts">
              <div><dt>Клиент</dt><dd>{html.escape(c['name'])}</dd></div>
              <div><dt>Отрасль</dt><dd>{html.escape(industry)}</dd></div>
              <div><dt>Что делали</dt><dd>{html.escape(works)}</dd></div>
            </dl>
          </aside>
          <div class="cstory__body">
{c['body']}            <div class="cs-hash">{hashes}</div>
          </div>
        </div>
      </section>

      <section class="wrap gallery" aria-label="Изображения проекта">
{gallery_html(c)}
      </section>

      <!-- ============ ПРЕВРАТИМ ВАШ ПРОЕКТ В ИСТОРИЮ УСПЕХА ============ -->
      <section class="cta cta--case" data-inview aria-labelledby="cta-title">
        <div class="cta__bg" aria-hidden="true">
          <span class="cta__grid"></span>
          <span class="cta__horizon"></span>
        </div>
        <div class="wrap cta__inner">
          <div>
            <h2 class="cta__title" id="cta-title">
              <span class="ln"><span>Превратим ваш проект</span></span>
              <span class="ln"><span>в историю успеха</span></span>
            </h2>
            <p class="cta__text">Мы реализовали 50+ проектов — теперь ваша очередь. От лендинга до комплексного брендинга.</p>
          </div>
          <a class="cta__btn" href="#contact" data-modal>
            <span>Заказать дизайн{ARROW_UP.format(s=28)}</span>
          </a>
        </div>
      </section>

      <!-- ============ СЛЕДУЮЩИЙ КЕЙС ============ -->
      <section class="next" data-inview aria-labelledby="next-title">
        <div class="wrap">
          <p class="sec-eyebrow" id="next-title"><i aria-hidden="true"></i>Следующий кейс</p>
          <a class="next__link" href="/portfolio/{nxt['slug']}/">
            <span class="next__title">{html.escape(nxt['name'])}</span>
            <span class="next__go" aria-hidden="true">{ARROW_UP.format(s=40)}</span>
          </a>
          <div class="next__meta">
            {tags_html(nxt['tags'])}
            <a class="v2-outline" href="/portfolio/"><span>Все кейсы</span><i aria-hidden="true"></i></a>
          </div>
        </div>
        <div class="next__preview" aria-hidden="true"><img src="{nxt['thumb']}" alt="" width="1300" height="800" loading="lazy"></div>
      </section>
    </div>
'''
    d = os.path.join(ROOT, 'portfolio', c['slug'])
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(
        page(f'{h1} — кейс Target Design', c['card'], body))

print('ok', len(CASES) + 1, 'pages')
