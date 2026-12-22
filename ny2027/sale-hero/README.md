# /sale — новогодняя картинка 2027 и огненный процент

Первый экран страницы newserverlife.com/sale к Новому году: стопка серверов Dell четырёх поколений (R740, R750, R760, R770), стеклянные цифры 2027 и стеклянные ёлочки с электроникой внутри. Огоньки живые, а у заголовка «Special Offers» горит процент.

Демо: https://denswor.github.io/nsl-experiments/ny2027/sale-hero/
Секция в демо повторяет вёрстку сайта. Справа внизу есть переключатель скорости пламени и кнопка показа PNG-фоллбека.

## Что в папке

```
index.html                 демо: секция /sale + оба модуля
ny2027/                    картинка 2027 и анимация
  hero-2400.webp           рендер 2400×1350 с прозрачным фоном (196 КБ)
  hero-1400.webp           то же для телефонов (97 КБ)
  ny2027.js                скрипт, координаты огоньков и контур цифр встроены (27 КБ)
  README.txt
so-fire/                   огненный процент вместо статичного огонька
  fire-percent-light.webm  92 КБ (Chrome, Firefox, Edge)
  fire-percent-light.mp4   144 КБ (Safari, iOS)
  fire-percent.png         34 КБ: фоллбек и постер
  so-fire.css, so-fire.js
  snippet.html             разметка
nsl-sale-ny2027-1.0.1.zip  обе папки одним архивом
```

## Картинка 2027 (`ny2027/`)

Вёрстку менять не нужно. На сайте картинка /sale задана фоном у пустого `div.home-hero_picture-so-v2`. Скрипт находит этот блок, убирает старый фон (`sale-hero-v2.jpeg` и белые градиенты) и кладёт внутрь рендер и SVG-слой эффектов.

1. Папку `ny2027` загрузить, например, в `/local/templates/nsl/images/ny2027/`.
2. Добавить в шаблон /sale одну строку:

```html
<script src="/local/templates/nsl/images/ny2027/ny2027.js" defer></script>
```

Картинки скрипт берёт из своей же папки. Чтобы откатить, достаточно убрать строку.

**Поведение**
- Курсор далеко: огоньки медленно мерцают, импульсы по дорожкам пробегают редко.
- Курсор приближается к 2027: всё плавно ускоряется и становится ярче.
- Курсор на цифрах (по точному контуру): внутри стекла загорается тёплое свечение, и по дорожкам цифр проходит волна импульсов.
- Телефоны: средняя «энергия», нажатие на 2027 подсвечивает цифры на 2,5 с.
- Вне экрана анимация на паузе. При `prefers-reduced-motion` она не запускается.

**Раскладка**
- 1680 и шире: как в Figma (`image 554`, 1152×648).
- Уже: главная часть (морды серверов, 2027, ёлочки) остаётся в кадре и не заезжает под текст, а бок стопки и тень уходят за правый край. На средних ширинах картинка может уменьшиться до 60%.
- Телефоны: главная часть во всю ширину экрана с отступом 12 px.

Настройки в начале `ny2027.js` (`CFG`): `box` (положение в блоке), `rateIdle` и `rateActive` (скорость), `reach` (радиус «пробуждения»), `focus` (что обязательно в кадре), `margin`, `minScale`, `textSelector`.

Координаты огоньков выгружены скриптом из Blender (`NSL_Sale_NewYear_2027.blend`). Если поменять расстановку или камеру, координаты и рендер нужно выгрузить заново.

## Огненный процент (`so-fire/`)

Заменяет inline `<svg>` с огоньком в `div.home-hero_text-title`. Сам `<h1>` не меняется.

```html
<!-- в <head> -->
<link rel="stylesheet" href="/local/templates/nsl/images/so-fire/so-fire.css">
<script src="/local/templates/nsl/images/so-fire/so-fire.js" defer></script>

<!-- вместо <svg> в .home-hero_text-title -->
<span class="so-fire" data-rate="1.5" aria-hidden="true">
  <video class="so-fire__video" muted autoplay loop playsinline preload="auto" disablepictureinpicture
         poster="/local/templates/nsl/images/so-fire/fire-percent.png">
    <source src="/local/templates/nsl/images/so-fire/fire-percent-light.webm" type="video/webm">
    <source src="/local/templates/nsl/images/so-fire/fire-percent-light.mp4" type="video/mp4">
  </video>
  <img class="so-fire__img" src="/local/templates/nsl/images/so-fire/fire-percent.png" alt="" width="256" height="256">
</span>
```

- Видео снято на белом фоне. `mix-blend-mode: multiply` убирает белое на светлой странице. С PNG то же самое.
- PNG показывается вместо видео, если включён `prefers-reduced-motion`, браузер не дал запустить видео (iOS в режиме энергосбережения) или видео не загрузилось.
- Скорость задаёт `data-rate` (1 — исходная, по умолчанию 1.5).
- Размер: 64 px на десктопе, 44 px с 1249 px, 38 px с 1023 px, 36 px на телефонах.
- Вариант только для светлого фона.

Видео собрано из `OfferFlameWhite.mp4` (1440×1440): кадр обрезан с запасом сверху, фон дотянут до белого, размер 256×256.

## Изменения

- **1.0.1.** Режимы наложения (`screen` у огоньков, `multiply` у процента) изолированы внутри своих блоков: `isolation: isolate`, `contain`, собственный слой. Раньше вся страница становилась одной группой смешивания, и фиксированные виджеты (чат HubSpot) мерцали в такт импульсам. Внешний вид не изменился.
- **1.0.0.** Первая версия.
