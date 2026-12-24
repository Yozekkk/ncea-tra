# Исследование рынка и цены NCEA

Данные собраны 24 декабря 2026 года, с 21:21 до 21:42 UTC (в Москве уже 25 декабря). Каждая цена взята с открытой страницы студии. Полный набор предложений лежит в [offers.json](market-research/offers.json).

## Главное

- Изучены 22 студии и команды: 7 русскоязычных и 15 зарубежных. У одной нет открытых цен на заказ, ещё у двух цены не вошли в расчёт.
- Из 44 карточек NCEA цену получили 29. Ещё 15 показывают «Цена по согласованию», потому что сопоставимых предложений не хватило.
- Цены NCEA ниже базы сравнения на 9.5–14.7%.
- Зарубежные студии в основном дороже русскоязычных в несколько раз. Их цены приведены для ориентира и в расчёт не вошли.

## Как считались цены

1. **Рынок сравнения.** Сайт NCEA на русском, цены в рублях, поэтому основой стали русскоязычные студии. Зарубежные цены пересчитаны по курсу Банка России на 25.12.2026: 82,0458 ₽ за доллар и 87,6085 ₽ за евро ([источник](https://www.cbr.ru/scripts/XML_daily.asp?date_req=25/12/2026)). Цена DevRoom «30 USD/EUR/GBP» взята в долларах.
2. **Одинаковый объём.** Сравниваются стартовые цены на небольшой заказ. Системы плагинов, игровые режимы и проекты под ключ за десятки тысяч рублей не смешиваются с простыми работами.
3. **Работы на заказ.** База равна средней цене русскоязычных студий. Медиана здесь хуже: две из трёх студий часто ставят одинаковую минимальную цену, и медиана совпадает с самым дешёвым предложением.
4. **Готовые товары.** Если другая студия продаёт товар с тем же названием и версией, база равна его цене со скидкой, действовавшей в день сбора. Остальные похожие товары показывают разброс.
5. **Достаточность.** Для работы на заказ нужны минимум три предложения, из них два русскоязычных. Для готового товара нужны три предложения от двух студий. Иначе стоит «Цена по согласованию».
6. **Скидка.** Цена ниже базы примерно на 10–15% с округлением. Для работ на заказ стоит «от».

Обычные хостинги, биржи фриланса и форумы с перепродажей сборок не учитывались. Millida, Black-Minecraft и mcdev.su не открыли страницы товаров при проверке, поэтому цены из поисковой выдачи не использованы.

## Конкуренты

| Студия              | Официальный сайт                                                            | Страница с ценами                                                      | Услуги                                                                           | Ценовой сегмент      | Условия и сроки                                                                      |
| ------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------ |
| N1ceStudio          | [n1cestudio.ru](https://n1cestudio.ru/)                                     | [цены](https://n1cestudio.ru/shop)                                     | создание серверов, плагины, спавны, оформление, ролики, обучение, готовые сборки | нижний и средний, ₽  | У сборок бесплатная гарантия 30 дней; сроки в прайсе не указаны                      |
| FelleusDev          | [felleusdev.com](https://felleusdev.com/)                                   | [цены](https://felleusdev.com/services/plugins)                        | плагины, моды, карты, настройка и сборка серверов, сайты, боты, модели           | нижний и средний, ₽  | Сроки согласуются при заказе; после начала работ возврат не предусмотрен             |
| BestraXStudio       | [bestrax.ru](https://bestrax.ru/)                                           | [цены](https://bestrax.ru/catalog)                                     | плагины, моды, сайты, форумы, боты, сборки, дизайн, реклама, готовые плагины     | нижний, ₽            | Плагин и мод 3 дня, сборка 1 неделя, постройка 2 недели, сайт 1 месяц                |
| MK STUDIO           | [mkstudio.tb.ru](https://mkstudio.tb.ru/)                                   | [цены](https://mkstudio.tb.ru/)                                        | плагины, моды, мини-игры, сайты, лаунчеры                                        | нижний, ₽            | Итог после ТЗ. Часть цен в карточках не показана                                     |
| FrameDev            | [framedev.ru](https://framedev.ru/)                                         | [цены](https://framedev.ru/shop/plugins)                               | готовые сборки и плагины, проекты под ключ                                       | средний и высокий, ₽ | Готовая сборка от 3 000 ₽, запуск за 2 часа; проект под ключ от 50 000 ₽             |
| AinsStudio          | [ainsstudio.ru](https://ainsstudio.ru/)                                     | [цены](https://ainsstudio.ru/catalog)                                  | готовые сборки, лобби, прокси, плагины                                           | средний, ₽           | Поддержка сборок 30 дней                                                             |
| PenguinStudios      | [penguinstudios.eu](https://penguinstudios.eu/)                             | [цены](https://penguinstudios.eu/pricing)                              | плагины, серверы, карты, 3D, сайты, боты, видео                                  | высокий, €           | Письменная фиксированная цена; плагин от нескольких дней, сервер 3–4 недели и дольше |
| Ignited Studios     | [ignitedstudios.dev](https://ignitedstudios.dev/)                           | [цены](https://ignitedstudios.dev/custom-plugins)                      | плагины, серверы, карты, графика, 3D, оптимизация                                | высокий, $           | Плагин 2–7 дней, карта 1–3 недели, сервер 3–6 недель                                 |
| JExcellence         | [jexcellence.de](https://jexcellence.de/en)                                 | [цены](https://jexcellence.de/en/gaming)                               | плагины и серверные системы                                                      | премиальный, €       | €95 в час или пакет от €5 490. В расчёт не вошла: другой объём работ                 |
| Chunkwright         | [chunkwright.com](https://chunkwright.com/)                                 | [цены](https://chunkwright.com/services)                               | спавны, лобби, карты мини-игр, готовые паки                                      | средний, $           | Фиксированная цена, 2–7 дней, оплата после согласования макета                       |
| DevRoom             | [www.devroomteam.com](https://www.devroomteam.com/)                         | [цены](https://www.devroomteam.com/)                                   | плагины, настройка, карты, дизайн, 3D                                            | средний, $/€/£       | Итоговая цена по запросу в Discord; сроки не указаны                                 |
| Rex Micky Studio    | [studio.rexmicky.dev](https://studio.rexmicky.dev/)                         | [цены](https://studio.rexmicky.dev/minecraft-plugin-price)             | плагины, моды, датапаки                                                          | средний, $           | Фиксированная цена до оплаты                                                         |
| Sofdev Studio       | [sofdev-block-studio.lovable.app](https://sofdev-block-studio.lovable.app/) | [цены](https://sofdev-block-studio.lovable.app/)                       | плагины, моды, модели, анимация, серверы                                         | средний и высокий, $ | Старт 2–4 дня, средний пакет 1–2 недели, 14 дней исправлений                         |
| Legion              | [legionnetwork.org](https://legionnetwork.org/)                             | [цены](https://legionnetwork.org/services/)                            | плагины, серверы, сайты, графика, Discord-боты                                   | средний, $           | Плагин 3–5 рабочих дней, бот 7–10 дней, графика около 3 дней                         |
| C2lyn Studios       | [c2lyn.com](https://c2lyn.com/)                                             | [цены](https://c2lyn.com/commission.html)                              | постройки, спавны, готовые карты                                                 | средний, $           | До $500 полная оплата заранее, от $500 аванс 50%                                     |
| aerune1 Development | [aerune1.dev](https://aerune1.dev/)                                         | [цены](https://aerune1.dev/)                                           | серверы, плагины, боты, сайты                                                    | нижний и средний, $  | Плагин около 7 дней, бот 3 дня, сервер 30 дней                                       |
| CityMoon            | [www.citymoon.org](https://www.citymoon.org/)                               | [цены](https://www.citymoon.org/en/pricing)                            | серверы, боты, сайты, античит                                                    | нижний, $            | Цена подтверждается в тикете до оплаты                                               |
| lyki.dev            | [lyki.dev](https://lyki.dev/)                                               | [цены](https://lyki.dev/minecraft-plugin-development)                  | моды, плагины, Discord-боты; один разработчик                                    | средний, $           | Цена фиксируется до начала работы                                                    |
| Vortex Studio       | [andrejko1231231.github.io](https://andrejko1231231.github.io/)             | [цены](https://andrejko1231231.github.io/)                             | настройка, серверы, плагины                                                      | нижний, $            | Сроки не указаны                                                                     |
| TWG Studio          | [twg-studio.netlify.app](https://twg-studio.netlify.app/)                   | [цены](https://twg-studio.netlify.app/minecraft-mods)                  | моды, скины                                                                      | нижний, $            | Сложные механики по запросу                                                          |
| Created Minecraft   | [createdminecraft.orgs.biz](https://createdminecraft.orgs.biz/)             | [цены](https://createdminecraft.orgs.biz/)                             | сборки, плагины, спавны, сайты                                                   | самый низкий, ₽      | В расчёт не вошла: каталог выглядит заброшенным, сборки для версий 1.8–1.14          |
| Shulker.studio      | [shulker.studio](https://shulker.studio/)                                   | цен на заказ нет, [страница заявки](https://shulker.studio/commission) | плагины на заказ                                                                 | не определён         | Цена заказа не опубликована, только расчёт по заявке                                 |

Дата получения данных у всех строк одна: 24.12.2026 UTC. Если срок не назван, студия его не публикует или он не найден на проверенных страницах. ShaaarmDev и MeLovE.dev не открылись, zcraftstudios.com запретил доступ к прайсу, поэтому в таблицу они не вошли.

## Цены рынка и NCEA

Минимум, среднее и медиана посчитаны по русскоязычным предложениям. Разница указана с базой: для работ на заказ это средняя цена, для готовых товаров цена такого же товара.

| Услуга                       | Минимальная цена | Максимальная цена | Средняя цена | Медиана | Предложений |    База |       Цена NCEA | Разница с базой | Разница с медианой |
| ---------------------------- | ---------------: | ----------------: | -----------: | ------: | ----------: | ------: | --------------: | --------------: | -----------------: |
| Разработка плагина           |            200 ₽ |           1 000 ₽ |        672 ₽ |   745 ₽ |           4 |   672 ₽ |    **от 600 ₽** |          −10,8% |             −19,5% |
| Разработка мода              |            500 ₽ |             990 ₽ |        663 ₽ |   500 ₽ |           3 |   663 ₽ |    **от 600 ₽** |           −9,5% |             +20,0% |
| Постройка спавна на заказ    |            500 ₽ |           1 200 ₽ |        733 ₽ |   500 ₽ |           3 |   733 ₽ |    **от 650 ₽** |          −11,4% |             +30,0% |
| Сборка под ключ              |            800 ₽ |           3 500 ₽ |      1 933 ₽ | 1 500 ₽ |           3 | 1 933 ₽ |  **от 1 700 ₽** |          −12,1% |             +13,3% |
| Создание сервера Minecraft   |            800 ₽ |           3 500 ₽ |      1 933 ₽ | 1 500 ₽ |           3 | 1 933 ₽ |  **от 1 700 ₽** |          −12,1% |             +13,3% |
| Сайт под ключ                |          2 000 ₽ |           3 000 ₽ |      2 500 ₽ | 2 500 ₽ |           2 | 2 500 ₽ |  **от 2 200 ₽** |          −12,0% |             −12,0% |
| Бот на заказ                 |            300 ₽ |           1 000 ₽ |        650 ₽ |   650 ₽ |           2 |   650 ₽ |    **от 570 ₽** |          −12,3% |             −12,3% |
| Дизайн под ключ              |            300 ₽ |             800 ₽ |        567 ₽ |   600 ₽ |           3 |   567 ₽ |    **от 500 ₽** |          −11,8% |             −16,7% |
| Оформление группы            |            300 ₽ |             800 ₽ |        567 ₽ |   600 ₽ |           3 |   567 ₽ |    **от 500 ₽** |          −11,8% |             −16,7% |
| Установка сервера            |            200 ₽ |             300 ₽ |        250 ₽ |   250 ₽ |           2 |   250 ₽ |    **от 220 ₽** |          −12,0% |             −12,0% |
| BestAirChest                 |            290 ₽ |             790 ₽ |        570 ₽ |   590 ₽ |           5 |   590 ₽ |       **520 ₽** |          −11,9% |             −11,9% |
| BestGift                     |            290 ₽ |             790 ₽ |        570 ₽ |   590 ₽ |           5 |   290 ₽ |       **250 ₽** |          −13,8% |             −57,6% |
| BestAlchemist                |            290 ₽ |             290 ₽ |        290 ₽ |   290 ₽ |           3 |   290 ₽ |       **250 ₽** |          −13,8% |             −13,8% |
| BestStacker                  |            290 ₽ |             290 ₽ |        290 ₽ |   290 ₽ |           3 |   290 ₽ |       **250 ₽** |          −13,8% |             −13,8% |
| NCEA Cutter                  |            189 ₽ |             590 ₽ |        356 ₽ |   290 ₽ |           3 |   189 ₽ |       **170 ₽** |          −10,1% |             −41,4% |
| NCEA Casino                  |            290 ₽ |             990 ₽ |        690 ₽ |   790 ₽ |           5 |   290 ₽ |       **250 ₽** |          −13,8% |             −68,4% |
| NCEA StPvP                   |            219 ₽ |             590 ₽ |        422 ₽ |   440 ₽ |           4 |   219 ₽ |       **190 ₽** |          −13,2% |             −56,8% |
| Proxy Default                |            119 ₽ |           1 590 ₽ |        936 ₽ |   990 ₽ |           5 |   790 ₽ |       **690 ₽** |          −12,7% |             −30,3% |
| Proxy Auth                   |            119 ₽ |           1 590 ₽ |        936 ₽ |   990 ₽ |           5 |   990 ₽ |       **850 ₽** |          −14,1% |             −14,1% |
| Proxy Auth 2FA               |            119 ₽ |           1 590 ₽ |        936 ₽ |   990 ₽ |           5 | 1 190 ₽ |     **1 050 ₽** |          −11,8% |              +6,1% |
| Сборка Funtime               |            990 ₽ |           3 000 ₽ |      2 327 ₽ | 2 990 ₽ |           3 | 2 327 ₽ |     **2 000 ₽** |          −14,0% |             −33,1% |
| Premium Anarchy V2           |            290 ₽ |           2 990 ₽ |      1 734 ₽ | 1 290 ₽ |           7 | 1 290 ₽ |     **1 100 ₽** |          −14,7% |             −14,7% |
| V4 Ultimate Anarchy          |            290 ₽ |           2 990 ₽ |      1 734 ₽ | 1 290 ₽ |           7 | 2 790 ₽ |     **2 400 ₽** |          −14,0% |             +86,0% |
| Anarchy TNTLand 1.12.2       |            290 ₽ |           2 990 ₽ |      1 734 ₽ | 1 290 ₽ |           7 |   290 ₽ |       **250 ₽** |          −13,8% |             −80,6% |
| Anarchy TNTLand 1.16.5       |            290 ₽ |           2 990 ₽ |      1 734 ₽ | 1 290 ₽ |           7 |   890 ₽ |       **790 ₽** |          −11,2% |             −38,8% |
| BlazeAnarchy                 |            290 ₽ |           2 990 ₽ |      1 734 ₽ | 1 290 ₽ |           7 | 1 190 ₽ |     **1 050 ₽** |          −11,8% |             −18,6% |
| Vanilla+                     |            649 ₽ |           2 990 ₽ |      2 030 ₽ | 2 240 ₽ |           4 | 2 490 ₽ |     **2 190 ₽** |          −12,0% |              −2,2% |
| Vanilla+ V2                  |            649 ₽ |           2 990 ₽ |      2 030 ₽ | 2 240 ₽ |           4 | 2 990 ₽ |     **2 590 ₽** |          −13,4% |             +15,6% |
| OneBlock                     |            649 ₽ |           2 990 ₽ |      2 030 ₽ | 2 240 ₽ |           4 | 1 990 ₽ |     **1 750 ₽** |          −12,1% |             −21,9% |
| BestKassa                    |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Форум под ключ               |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Ландшафт на заказ            |                  |                   |              |         |           2 |         | по согласованию |                 |                    |
| Перевод плагина              |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Инструкция VDS/VPS           |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Копирайтинг                  |                  |                   |              |         |           0 |         | по согласованию |                 |                    |
| Таргетированная реклама      |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Создание проекта под копирку |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Промо ролик для рекламы      |                  |                   |              |         |           2 |         | по согласованию |                 |                    |
| Обучение по настройке        |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Настройка автодоната         |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Сборка ReallyWorld           |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Сборка HolyWorld             |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Сборка BedWars               |                  |                   |              |         |           1 |         | по согласованию |                 |                    |
| Сборка мини-игр              |                  |                   |              |         |           2 |         | по согласованию |                 |                    |

Некоторые цены работ на заказ выше медианы. Так получается, когда две студии называют одну и ту же минимальную цену, а третья просит заметно больше за полноценную работу.

![Стартовые цены работ на заказ](market-research/services.svg)

![Цены готовых товаров](market-research/products.svg)

## Зарубежный рынок для сравнения

| Услуга                                 | Предложений | Минимум |  Среднее |  Медиана | Максимум | Средняя цена русскоязычных студий |
| -------------------------------------- | ----------: | ------: | -------: | -------: | -------: | --------------------------------: |
| Разработка плагина                     |           8 |   820 ₽ |  4 144 ₽ |  3 282 ₽ | 12 307 ₽ |                             672 ₽ |
| Разработка мода                        |           3 | 1 641 ₽ |  4 075 ₽ |  4 102 ₽ |  6 482 ₽ |                             663 ₽ |
| Спавн или локация                      |           5 | 2 051 ₽ | 12 178 ₽ |  9 845 ₽ | 35 043 ₽ |                             733 ₽ |
| Сервер под ключ                        |           5 | 1 641 ₽ | 34 468 ₽ | 39 424 ₽ | 65 637 ₽ |                           1 933 ₽ |
| Сайт                                   |           4 | 1 231 ₽ | 10 878 ₽ |  7 999 ₽ | 26 283 ₽ |                           2 500 ₽ |
| Бот                                    |           5 |   491 ₽ |  5 279 ₽ |  4 102 ₽ | 12 307 ₽ |                             650 ₽ |
| Графический дизайн                     |           3 | 1 641 ₽ |  2 461 ₽ |  2 461 ₽ |  3 282 ₽ |                             567 ₽ |
| Установка и точечная настройка сервера |           4 |   410 ₽ |  2 612 ₽ |  2 872 ₽ |  4 293 ₽ |                             250 ₽ |

## Обоснование каждой цены

### Работы на заказ

**Разработка плагина: от 600 ₽.** Четыре студии начинают с 200–1 000 ₽. За эту сумму делают небольшой плагин с одной задачей, поэтому стоит «от».

- Русскоязычные: [N1ceStudio: от 1 000 ₽](https://n1cestudio.ru/), [FelleusDev: от 500 ₽](https://felleusdev.com/services/plugins), [MK STUDIO: от 990 ₽](https://mkstudio.tb.ru/), [BestraXStudio: от 200 ₽](https://bestrax.ru/product?id=plugin)
- Зарубежные: [PenguinStudios: от 60 €](https://penguinstudios.eu/pricing/minecraft-plugins), [Ignited Studios: от 150 $](https://ignitedstudios.dev/custom-plugins), [DevRoom: от 30 $](https://www.devroomteam.com/), [Rex Micky Studio: от 25 $](https://studio.rexmicky.dev/minecraft-plugin-price), [Legion: 50 $](https://legionnetwork.org/services/), [aerune1 Development: от 25 $](https://aerune1.dev/), [lyki.dev: от 50 $](https://lyki.dev/minecraft-plugin-development), [Vortex Studio: от 10 $](https://andrejko1231231.github.io/)

**Разработка мода: от 600 ₽.** Три студии начинают с 500–990 ₽. Цена равна плагину: у FelleusDev и MK STUDIO обе работы тоже стоят одинаково.

- Русскоязычные: [FelleusDev: от 500 ₽](https://felleusdev.com/services/mods), [MK STUDIO: от 990 ₽](https://mkstudio.tb.ru/), [BestraXStudio: от 500 ₽](https://bestrax.ru/product?id=mod)
- Зарубежные: [Rex Micky Studio: от 79 $](https://studio.rexmicky.dev/minecraft-plugin-price), [lyki.dev: от 50 $](https://lyki.dev/minecraft-mod-development), [TWG Studio: от 20 $](https://twg-studio.netlify.app/minecraft-mods)

**Постройка спавна на заказ: от 650 ₽.** Небольшая постройка стоит от 500 ₽, полноценный спавн у N1ceStudio от 1 200 ₽.

- Русскоязычные: [N1ceStudio: от 1 200 ₽](https://n1cestudio.ru/), [FelleusDev: от 500 ₽](https://felleusdev.com/services/maps), [BestraXStudio: от 500 ₽](https://bestrax.ru/product?id=building)
- Зарубежные: [Chunkwright: от 120 $](https://chunkwright.com/services), [Ignited Studios: от 120 $](https://ignitedstudios.dev/custom-plugins), [DevRoom: от 50 $](https://www.devroomteam.com/), [C2lyn Studios: от 25 $](https://c2lyn.com/commission.html), [PenguinStudios: от 400 €](https://penguinstudios.eu/pricing/builds-and-3d)

**Сборка под ключ, Создание сервера Minecraft: от 1 700 ₽.** Базовая сборка из готовых плагинов. Проекты с нуля от 50 000 ₽ в расчёт не вошли.

- Русскоязычные: [N1ceStudio: от 1 500 ₽](https://n1cestudio.ru/), [FelleusDev: от 3 500 ₽](https://felleusdev.com/services/server-build), [BestraXStudio: от 800 ₽](https://bestrax.ru/product?id=server)
- Зарубежные: [PenguinStudios: от 450 €](https://penguinstudios.eu/pricing/minecraft-servers), [Ignited Studios: от 800 $](https://ignitedstudios.dev/custom-plugins), [aerune1 Development: от 50 $](https://aerune1.dev/), [Vortex Studio: от 20 $](https://andrejko1231231.github.io/), [Sofdev Studio: от 750 $](https://sofdev-block-studio.lovable.app/)

**Сайт под ключ: от 2 200 ₽.** Одностраничный сайт. Личный кабинет, магазин и новые страницы считаются отдельно. Русскоязычных цен всего две, поэтому расчёт стоит обновить первым.

- Русскоязычные: [FelleusDev: от 3 000 ₽](https://felleusdev.com/services/websites), [BestraXStudio: от 2 000 ₽](https://bestrax.ru/product?id=website)
- Зарубежные: [PenguinStudios: от 300 €](https://penguinstudios.eu/pricing/websites), [Legion: от 175 $](https://legionnetwork.org/services/), [aerune1 Development: от 20 $](https://aerune1.dev/), [CityMoon: 15 $](https://www.citymoon.org/en/pricing)

**Бот на заказ: от 570 ₽.** Бот с несколькими командами. Базы данных и интеграции увеличивают цену. Русскоязычных цен две.

- Русскоязычные: [FelleusDev: от 1 000 ₽](https://felleusdev.com/), [BestraXStudio: от 300 ₽](https://bestrax.ru/product?id=bot)
- Зарубежные: [PenguinStudios: от 99 €](https://penguinstudios.eu/pricing/small-jobs), [Legion: 150 $](https://legionnetwork.org/services/), [aerune1 Development: от 10 $](https://aerune1.dev/), [CityMoon: от 5,99 $](https://www.citymoon.org/en/pricing), [lyki.dev: от 50 $](https://lyki.dev/discord-bot-development)

**Дизайн под ключ, Оформление группы: от 500 ₽.** Один комплект: аватар, баннер, обложка группы. Полный фирменный стиль дороже.

- Русскоязычные: [N1ceStudio: от 800 ₽](https://n1cestudio.ru/), [FelleusDev: от 600 ₽](https://felleusdev.com/), [BestraXStudio: от 300 ₽](https://bestrax.ru/product?id=design)
- Зарубежные: [Ignited Studios: от 40 $](https://ignitedstudios.dev/custom-plugins), [DevRoom: от 30 $](https://www.devroomteam.com/), [Legion: 20 $](https://legionnetwork.org/services/)

**Установка сервера: от 220 ₽.** Установка готового сервера без разработки. Русскоязычных цен две.

- Русскоязычные: [BestraXStudio: 200 ₽](https://bestrax.ru/product?id=server_download), [FelleusDev: от 300 ₽](https://felleusdev.com/services/server-setup)
- Зарубежные: [PenguinStudios: от 49 €](https://penguinstudios.eu/pricing/small-jobs), [Legion: 40 $](https://legionnetwork.org/services/), [DevRoom: от 30 $](https://www.devroomteam.com/), [Vortex Studio: от 5 $](https://andrejko1231231.github.io/)

**Сборка Funtime: 2 000 ₽.** Три сборки в том же стиле. Разброс от 990 до 3 000 ₽ объясняется возрастом версии и числом собственных плагинов. Для FrameDev взята его общая цена «от 3 000 ₽».

- Русскоязычные: [N1ceStudio: 990 ₽](https://n1cestudio.ru/shop), [BestraXStudio: 2 990 ₽](https://bestrax.ru/product?id=funtimeparody), [FrameDev: 3 000 ₽](https://framedev.ru/)

### Готовые товары

| Карточка NCEA          | Такой же товар                                                                     | Похожие предложения                                                                                                                                                                                                                                                                                                                                                                                                                                           | Цена NCEA |
| ---------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------: |
| BestAirChest           | [BestAirChest, BestraXStudio](https://bestrax.ru/product?id=bestairchest): 590 ₽   | [BestGift, BestraXStudio](https://bestrax.ru/product?id=bestgift): 290 ₽; [FrameTalisman, ивент на талисман, FrameDev](https://framedev.ru/shop/plugins): 790 ₽; [FrameScrooge, ивент, FrameDev](https://framedev.ru/shop/plugins): 590 ₽; [FrameEvents, состязания, FrameDev](https://framedev.ru/shop/plugins): 590 ₽                                                                                                                                       |     520 ₽ |
| BestGift               | [BestGift, BestraXStudio](https://bestrax.ru/product?id=bestgift): 290 ₽           | [BestAirChest, BestraXStudio](https://bestrax.ru/product?id=bestairchest): 590 ₽; [FrameTalisman, ивент на талисман, FrameDev](https://framedev.ru/shop/plugins): 790 ₽; [FrameScrooge, ивент, FrameDev](https://framedev.ru/shop/plugins): 590 ₽; [FrameEvents, состязания, FrameDev](https://framedev.ru/shop/plugins): 590 ₽                                                                                                                               |     250 ₽ |
| BestAlchemist          | [BestAlchemist, BestraXStudio](https://bestrax.ru/product?id=bestalchemist): 290 ₽ | [BestStacker, BestraXStudio](https://bestrax.ru/product?id=beststacker): 290 ₽; [FrameAnvil, скрещивание предметов, FrameDev](https://framedev.ru/shop/plugins): 290 ₽                                                                                                                                                                                                                                                                                        |     250 ₽ |
| BestStacker            | [BestStacker, BestraXStudio](https://bestrax.ru/product?id=beststacker): 290 ₽     | [BestAlchemist, BestraXStudio](https://bestrax.ru/product?id=bestalchemist): 290 ₽; [FrameAnvil, скрещивание предметов, FrameDev](https://framedev.ru/shop/plugins): 290 ₽                                                                                                                                                                                                                                                                                    |     250 ₽ |
| NCEA Cutter            | [N1ceCutter, N1ceStudio](https://n1cestudio.ru/shop): 189 ₽                        | [FrameMines, автошахта, FrameDev](https://framedev.ru/shop/plugins): 290 ₽; [FrameJobs, все работы, FrameDev](https://framedev.ru/shop/plugins): 590 ₽                                                                                                                                                                                                                                                                                                        |     170 ₽ |
| NCEA Casino            | [N1ceCasino, N1ceStudio](https://n1cestudio.ru/shop): 290 ₽                        | [FrameFTCasino, FrameDev](https://framedev.ru/shop/plugins): 990 ₽; [FrameCasino, FrameDev](https://framedev.ru/shop/plugins): 590 ₽; [FrameRoulette, FrameDev](https://framedev.ru/shop/plugins): 790 ₽; [FrameJackPot, FrameDev](https://framedev.ru/shop/plugins): 790 ₽                                                                                                                                                                                   |     250 ₽ |
| NCEA StPvP             | [N1ceSTPvP, N1ceStudio](https://n1cestudio.ru/shop): 219 ₽                         | [FramePvP, FrameDev](https://framedev.ru/shop/plugins): 390 ₽; [FrameDeathArena, FrameDev](https://framedev.ru/shop/plugins): 490 ₽; [FrameColiseum, FrameDev](https://framedev.ru/shop/plugins): 590 ₽                                                                                                                                                                                                                                                       |     190 ₽ |
| Proxy Default          | [N1ceProxy Default, N1ceStudio](https://n1cestudio.ru/shop): 790 ₽                 | [N1ceProxy Auth, N1ceStudio](https://n1cestudio.ru/shop): 990 ₽; [N1ceProxy Ultimate, 2FA, N1ceStudio](https://n1cestudio.ru/shop): 1 190 ₽; [NullCordX, настройки и ядро, FrameDev](https://framedev.ru/shop/plugins): 1 590 ₽; [Velocity V.2.5, AinsStudio](https://ainsstudio.ru/catalog): 119 ₽                                                                                                                                                           |     690 ₽ |
| Proxy Auth             | [N1ceProxy Auth, N1ceStudio](https://n1cestudio.ru/shop): 990 ₽                    | [N1ceProxy Default, N1ceStudio](https://n1cestudio.ru/shop): 790 ₽; [N1ceProxy Ultimate, 2FA, N1ceStudio](https://n1cestudio.ru/shop): 1 190 ₽; [NullCordX, настройки и ядро, FrameDev](https://framedev.ru/shop/plugins): 1 590 ₽; [Velocity V.2.5, AinsStudio](https://ainsstudio.ru/catalog): 119 ₽                                                                                                                                                        |     850 ₽ |
| Proxy Auth 2FA         | [N1ceProxy Ultimate, 2FA, N1ceStudio](https://n1cestudio.ru/shop): 1 190 ₽         | [N1ceProxy Default, N1ceStudio](https://n1cestudio.ru/shop): 790 ₽; [N1ceProxy Auth, N1ceStudio](https://n1cestudio.ru/shop): 990 ₽; [NullCordX, настройки и ядро, FrameDev](https://framedev.ru/shop/plugins): 1 590 ₽; [Velocity V.2.5, AinsStudio](https://ainsstudio.ru/catalog): 119 ₽                                                                                                                                                                   |   1 050 ₽ |
| Premium Anarchy V2     | [Анархия 1.16.5 Premium v2, N1ceStudio](https://n1cestudio.ru/shop): 1 290 ₽       | [V4 Ultimate 1.21.4, N1ceStudio](https://n1cestudio.ru/shop): 2 790 ₽; [Копия TNTLAND 1.12.2, N1ceStudio](https://n1cestudio.ru/shop): 290 ₽; [Копия TNTLAND 1.16.5, N1ceStudio](https://n1cestudio.ru/shop): 890 ₽; [BlazeAnarchy 1.19.4, N1ceStudio](https://n1cestudio.ru/shop): 1 190 ₽; [Anarchy V.3.0, AinsStudio](https://ainsstudio.ru/catalog): 2 699 ₽; [FunTimeParody, BestraXStudio](https://bestrax.ru/product?id=funtimeparody): 2 990 ₽        |   1 100 ₽ |
| V4 Ultimate Anarchy    | [V4 Ultimate 1.21.4, N1ceStudio](https://n1cestudio.ru/shop): 2 790 ₽              | [Анархия 1.16.5 Premium v2, N1ceStudio](https://n1cestudio.ru/shop): 1 290 ₽; [Копия TNTLAND 1.12.2, N1ceStudio](https://n1cestudio.ru/shop): 290 ₽; [Копия TNTLAND 1.16.5, N1ceStudio](https://n1cestudio.ru/shop): 890 ₽; [BlazeAnarchy 1.19.4, N1ceStudio](https://n1cestudio.ru/shop): 1 190 ₽; [Anarchy V.3.0, AinsStudio](https://ainsstudio.ru/catalog): 2 699 ₽; [FunTimeParody, BestraXStudio](https://bestrax.ru/product?id=funtimeparody): 2 990 ₽ |   2 400 ₽ |
| Anarchy TNTLand 1.12.2 | [Копия TNTLAND 1.12.2, N1ceStudio](https://n1cestudio.ru/shop): 290 ₽              | [Анархия 1.16.5 Premium v2, N1ceStudio](https://n1cestudio.ru/shop): 1 290 ₽; [V4 Ultimate 1.21.4, N1ceStudio](https://n1cestudio.ru/shop): 2 790 ₽; [Копия TNTLAND 1.16.5, N1ceStudio](https://n1cestudio.ru/shop): 890 ₽; [BlazeAnarchy 1.19.4, N1ceStudio](https://n1cestudio.ru/shop): 1 190 ₽; [Anarchy V.3.0, AinsStudio](https://ainsstudio.ru/catalog): 2 699 ₽; [FunTimeParody, BestraXStudio](https://bestrax.ru/product?id=funtimeparody): 2 990 ₽ |     250 ₽ |
| Anarchy TNTLand 1.16.5 | [Копия TNTLAND 1.16.5, N1ceStudio](https://n1cestudio.ru/shop): 890 ₽              | [Анархия 1.16.5 Premium v2, N1ceStudio](https://n1cestudio.ru/shop): 1 290 ₽; [V4 Ultimate 1.21.4, N1ceStudio](https://n1cestudio.ru/shop): 2 790 ₽; [Копия TNTLAND 1.12.2, N1ceStudio](https://n1cestudio.ru/shop): 290 ₽; [BlazeAnarchy 1.19.4, N1ceStudio](https://n1cestudio.ru/shop): 1 190 ₽; [Anarchy V.3.0, AinsStudio](https://ainsstudio.ru/catalog): 2 699 ₽; [FunTimeParody, BestraXStudio](https://bestrax.ru/product?id=funtimeparody): 2 990 ₽ |     790 ₽ |
| BlazeAnarchy           | [BlazeAnarchy 1.19.4, N1ceStudio](https://n1cestudio.ru/shop): 1 190 ₽             | [Анархия 1.16.5 Premium v2, N1ceStudio](https://n1cestudio.ru/shop): 1 290 ₽; [V4 Ultimate 1.21.4, N1ceStudio](https://n1cestudio.ru/shop): 2 790 ₽; [Копия TNTLAND 1.12.2, N1ceStudio](https://n1cestudio.ru/shop): 290 ₽; [Копия TNTLAND 1.16.5, N1ceStudio](https://n1cestudio.ru/shop): 890 ₽; [Anarchy V.3.0, AinsStudio](https://ainsstudio.ru/catalog): 2 699 ₽; [FunTimeParody, BestraXStudio](https://bestrax.ru/product?id=funtimeparody): 2 990 ₽  |   1 050 ₽ |
| Vanilla+               | [Vanilla+ 1.21.4, N1ceStudio](https://n1cestudio.ru/shop): 2 490 ₽                 | [Vanilla+ V2 1.21.11, N1ceStudio](https://n1cestudio.ru/shop): 2 990 ₽; [OneBlock 1.20.1, N1ceStudio](https://n1cestudio.ru/shop): 1 990 ₽; [Vanilla v.2.0, AinsStudio](https://ainsstudio.ru/catalog): 649 ₽                                                                                                                                                                                                                                                 |   2 190 ₽ |
| Vanilla+ V2            | [Vanilla+ V2 1.21.11, N1ceStudio](https://n1cestudio.ru/shop): 2 990 ₽             | [Vanilla+ 1.21.4, N1ceStudio](https://n1cestudio.ru/shop): 2 490 ₽; [OneBlock 1.20.1, N1ceStudio](https://n1cestudio.ru/shop): 1 990 ₽; [Vanilla v.2.0, AinsStudio](https://ainsstudio.ru/catalog): 649 ₽                                                                                                                                                                                                                                                     |   2 590 ₽ |
| OneBlock               | [OneBlock 1.20.1, N1ceStudio](https://n1cestudio.ru/shop): 1 990 ₽                 | [Vanilla+ 1.21.4, N1ceStudio](https://n1cestudio.ru/shop): 2 490 ₽; [Vanilla+ V2 1.21.11, N1ceStudio](https://n1cestudio.ru/shop): 2 990 ₽; [Vanilla v.2.0, AinsStudio](https://ainsstudio.ru/catalog): 649 ₽                                                                                                                                                                                                                                                 |   1 750 ₽ |

## Карточки с ценой по согласованию

| Карточка                     | Подтверждённых предложений | Что нашлось                                                                                                                                                                                                                       |
| ---------------------------- | -------------------------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BestKassa                    |                          1 | Тот же плагин у BestraXStudio стоит [1 290 ₽](https://bestrax.ru/product?id=bestkassa). Других плагинов оплаты внутри игры с открытой ценой не нашлось.                                                                           |
| Форум под ключ               |                          1 | BestraXStudio: [от 500 ₽](https://bestrax.ru/product?id=forum) за установку готового шаблона.                                                                                                                                     |
| Ландшафт на заказ            |                          2 | Только зарубежные: PenguinStudios [от €70](https://penguinstudios.eu/pricing/builds-and-3d), Chunkwright [от $40](https://chunkwright.com/services). BestraXStudio считает [по запросу](https://bestrax.ru/product?id=landscape). |
| Перевод плагина              |                          1 | BestraXStudio: [от 40 ₽](https://bestrax.ru/product?id=plugin_translate). Стоимость зависит от объёма текста.                                                                                                                     |
| Инструкция VDS/VPS           |                          1 | BestraXStudio: [290 ₽](https://bestrax.ru/product?id=vds_instruction).                                                                                                                                                            |
| Копирайтинг                  |                          0 | BestraXStudio предлагает услугу [по запросу](https://bestrax.ru/product?id=copywriting), открытой цены нет.                                                                                                                       |
| Таргетированная реклама      |                          1 | BestraXStudio: [от 12 000 ₽](https://bestrax.ru/product?id=target). Не указано, входит ли рекламный бюджет.                                                                                                                       |
| Создание проекта под копирку |                          1 | N1ceStudio: [от 3 500 ₽](https://n1cestudio.ru/). Объём зависит от выбранного проекта.                                                                                                                                            |
| Промо ролик для рекламы      |                          2 | N1ceStudio: [от 1 500 ₽](https://n1cestudio.ru/), PenguinStudios: [€30–50](https://penguinstudios.eu/shop/video-editing) за короткий ролик.                                                                                       |
| Обучение по настройке        |                          1 | N1ceStudio: [от 1 000 ₽](https://n1cestudio.ru/), длительность занятия не указана.                                                                                                                                                |
| Настройка автодоната         |                          1 | N1ceStudio: [от 200 ₽](https://n1cestudio.ru/), но только для собственного сервиса студии.                                                                                                                                        |
| Сборка ReallyWorld           |                          1 | У FrameDev [есть такая сборка](https://framedev.ru/shop/servers), отдельная цена на странице не показана.                                                                                                                         |
| Сборка HolyWorld             |                          1 | У FrameDev [есть такая сборка](https://framedev.ru/shop/servers), отдельная цена на странице не показана.                                                                                                                         |
| Сборка BedWars               |                          1 | AinsStudio: [499 ₽](https://ainsstudio.ru/catalog).                                                                                                                                                                               |
| Сборка мини-игр              |                          2 | AinsStudio: [BedWars 499 ₽ и Duels 850 ₽](https://ainsstudio.ru/catalog). Это отдельные режимы, а не набор.                                                                                                                       |

## Услуги без отдельной карточки

| Услуга              | Что нашлось                                                                                                                                                                                                                                                                                                                                              | Вывод                                                                     |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 3D-моделирование    | [FelleusDev](https://felleusdev.com/services/skins) от 300 ₽ (модели, текстуры, скины), [DevRoom](https://www.devroomteam.com/) от $30, [Ignited Studios](https://ignitedstudios.dev/custom-plugins) от $60, [PenguinStudios](https://penguinstudios.eu/pricing/builds-and-3d) от €300, [MTL Studio](https://mitlim.github.io/) от $6 за простой предмет | Русскоязычная цена одна. Для карточки нужно сначала описать состав работы |
| Оптимизация сервера | [FelleusDev](https://felleusdev.com/services/server-setup) от 300 ₽ за точечную настройку, [Ignited Studios](https://ignitedstudios.dev/custom-plugins) от $100, [Legion](https://legionnetwork.org/services/) $350 за аудит и настройку                                                                                                                 | Объёмы разные, общую цену считать нельзя                                  |
| Сборки модов        | Студий с открытой ценой на сборку модов не нашлось                                                                                                                                                                                                                                                                                                       | Оставить расчёт по заявке                                                 |

## Позиционирование NCEA

NCEA занимает место между дешёвым BestraXStudio и более дорогими FelleusDev и FrameDev. Стартовая цена остаётся доступной, но не самой низкой на рынке: плагин у NCEA стоит от 600 ₽, а минимум рынка 200 ₽.

Самые конкурентные услуги:

- **Сборка сервера под ключ.** От 1 700 ₽ против 3 500 ₽ у FelleusDev за базовую сборку.
- **Сайт.** От 2 200 ₽ против 3 000 ₽ у FelleusDev. Зарубежные студии в основном просят намного больше.
- **Свежие сборки.** V4 Ultimate, Vanilla+ и Vanilla+ V2 вместе с прокси закрывают запуск сервера целиком.

## Рекомендации

1. Описать на карточках, что входит в стартовую цену: число команд плагина, размер спавна, число страниц сайта. Это снизит споры о цене.
2. Указать сроки. BestraXStudio, Ignited Studios и Legion публикуют их рядом с ценой.
3. Для сборок назвать срок поддержки. У N1ceStudio и AinsStudio это 30 дней.
4. Добавить пакет «сборка, прокси и установка» с одной ценой.
5. Для форума, перевода, автодоната и обучения определить свою себестоимость и состав, тогда цену можно поставить без опоры на рынок.
6. Обновлять исследование раз в квартал. Многие цены конкурентов указаны со скидкой и могут вырасти.

## Ограничения

- Русскоязычная выборка мала: от двух до семи предложений на услугу.
- Опубликованные цены показывают стартовую стоимость, а не суммы реальных заказов.
- Себестоимость работ NCEA неизвестна. Стартовые цены стоит сверить с тем, сколько часов уходит на небольшой заказ.

## Где меняются цены

Цены лежат в `src/features/marketplace/pricing.ts`. Если у объявления в базе указана своя цена, показывается она. Объявления пользователей таблица не затрагивает. Тест `tests/marketplace-pricing.test.ts` сверяет цены с набором предложений.

## Результаты тестирования

Проверки Playwright прошли дважды: на локальной сборке и на https://www.ncea-studio.com после публикации.

| Браузер  | Проверок | Ошибок |
| -------- | -------: | -----: |
| Chromium |      194 |      0 |
| Firefox  |      114 |      0 |
| WebKit   |      114 |      0 |

- Размеры экрана: 320×568, 390×844, 768×1024, 1280×720, 1920×1080, 2560×1440.
- На каждом размере сверены цены всех 44 карточек. Цена с суммой занимает одну строку и не задевает кнопку.
- Порядок First и Second, картинки, поиск, фильтры, категории и переходы работают как раньше. Ошибок в консоли и сети нет.
- В Chromium сверены цены на страницах всех 44 объявлений и в разметке schema.org. Стартовая цена передаётся как `minPrice`, у карточек по согласованию цены в разметке нет.
- Проверка доступности axe на маркетплейсе и странице объявления нарушений не нашла.
- Модульные тесты: 25 из 25. Проверка типов, ESLint и проверка сайта перед сборкой пройдены без ошибок.

## Публикация

- Коммит с ценами: [ec19130](https://github.com/Yozekkk/ncea-tra/commit/ec191301315b0062b12f3ac2fed8c64abb55a8b8)
- Vercel: развёртывание `dpl_4yZRZzLjmNcxsgEVPPXTCWz7vniD` в production, статус READY
- Рабочий маркетплейс: https://www.ncea-studio.com/marketplace
