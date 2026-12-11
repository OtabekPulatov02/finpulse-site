-- Services restructure: 8 short-named directions with icons and links; shorter relocation steps; inner pages content; sample testimonial drafts (unpublished)
alter table public.services add column if not exists icon text;
alter table public.services add column if not exists link text;

update public.services set sort=1, slug='automation', icon='automation', link=null,
  title='{"ru":"Автоматизация и CRM","uz":"Avtomatlashtirish va CRM","en":"Automation & CRM"}',
  summary='{"ru":"CRM, боты и интеграции вместо ручной работы.","uz":"Qo‘lda ish o‘rniga CRM, botlar va integratsiyalar.","en":"CRM, bots and integrations instead of manual work."}' where id='d761a51f-4753-4b20-872c-49931fbaf83e';
update public.services set sort=2, icon='analytics', link=null,
  title='{"ru":"Дата-аналитика","uz":"Data-tahlil","en":"Data analytics"}',
  summary='{"ru":"Дашборды из 1С, CRM и банков, обновляются сами.","uz":"1C, CRM va banklardan o‘zi yangilanadigan dashbordlar.","en":"Self-updating dashboards from 1C, CRM and banks."}' where id='26a3553f-d8b1-4272-9f00-8013ad504723';
update public.services set sort=3, slug='accounting', icon='accounting', link='/accounting', is_featured=true,
  title='{"ru":"Бухгалтерия и отчётность","uz":"Buxgalteriya va hisobot","en":"Accounting & reporting"}',
  summary='{"ru":"Учёт, налоги, зарплата и отчёты под ключ.","uz":"Hisob, soliqlar, ish haqi va hisobotlar to‘liq bizda.","en":"Bookkeeping, taxes, payroll and reports, done for you."}' where id='82cd8f71-4ccc-42f4-b64a-a8ba711c7042';
update public.services set sort=6, icon='fintech', link=null,
  title='{"ru":"Финтех-решения","uz":"Fintex yechimlar","en":"Fintech solutions"}',
  summary='{"ru":"Платежи, API банков, клиентские порталы.","uz":"To‘lovlar, bank API, mijoz portallari.","en":"Payments, bank APIs, client portals."}' where id='050c162c-6d09-402f-bd84-2100e493253c';
update public.services set sort=7, slug='startup-finance', icon='startup', link=null,
  title='{"ru":"Финконсалтинг для стартапов","uz":"Startaplar uchun moliyaviy maslahat","en":"Finance advisory for startups"}',
  summary='{"ru":"Финмодель, бюджет, налоги, подготовка к инвесторам.","uz":"Moliyaviy model, byudjet, soliqlar, investorlarga tayyorgarlik.","en":"Financial model, budget, taxes, investor readiness."}' where id='3286095d-7d8e-4459-aa97-be4683e36ac2';
insert into public.services (slug, category, sort, is_visible, icon, link, title, summary) values
 ('ved','main',4,true,'ved',null,'{"ru":"ВЭД: экспорт и импорт","uz":"TIF: eksport va import","en":"Export & import"}','{"ru":"Контракты, операции, учёт и отчётность.","uz":"Shartnomalar, operatsiyalar, hisob va hisobot.","en":"Contracts, operations, accounting and reporting."}'),
 ('currency','main',5,true,'currency',null,'{"ru":"Валютные операции и SWIFT","uz":"Valyuta operatsiyalari va SWIFT","en":"Currency & SWIFT"}','{"ru":"Переводы, валютный контроль, учёт и отчёты.","uz":"O‘tkazmalar, valyuta nazorati, hisob va hisobotlar.","en":"Transfers, currency control, accounting, reports."}'),
 ('registration','main',8,true,'registration','#relocation','{"ru":"Регистрация бизнеса","uz":"Biznesni ro‘yxatdan o‘tkazish","en":"Business registration"}','{"ru":"Компания, ИП, IT Park и IT Card.","uz":"Kompaniya, YaTT, IT Park va IT Card.","en":"Company, sole proprietor, IT Park, IT Card."}')
on conflict do nothing;

update public.services set icon='id', title='{"ru":"ПИНФЛ","uz":"JShShIR","en":"PINFL"}', summary='{"ru":"Личный номер","uz":"Shaxsiy raqam","en":"Personal number"}' where id='77a2f6e7-7b51-4449-bc84-71e2b27ff257';
update public.services set icon='gov', title='{"ru":"id.egov.uz","uz":"id.egov.uz","en":"id.egov.uz"}', summary='{"ru":"Доступ к госуслугам","uz":"Davlat xizmatlari","en":"Public services"}' where id='4ad6b4fd-b1d9-48dd-be90-b10ca8af3711';
update public.services set icon='registration', title='{"ru":"Компания","uz":"Kompaniya","en":"Company"}', summary='{"ru":"Устав, регистрация, счёт","uz":"Ustav, ro‘yxat, hisob","en":"Charter, filing, bank"}' where id='76c4ebcf-ae79-450a-8387-665860caa919';
update public.services set icon='park', title='{"ru":"IT Park","uz":"IT Park","en":"IT Park"}', summary='{"ru":"Статус резидента","uz":"Rezident maqomi","en":"Resident status"}' where id='01ce7ec2-9568-49ea-ad0b-15820f117436';
update public.services set icon='card', title='{"ru":"IT Card","uz":"IT Card","en":"IT Card"}', summary='{"ru":"Для вас и семьи","uz":"Siz va oilangiz uchun","en":"For you and family"}' where id='627fd68a-e11d-43c5-af9d-275800dd6aa7';

insert into public.sections (key, sort, is_visible, data) values
('page_accounting', 20, true, '{
 "title":{"ru":"Бухгалтерия под ключ","uz":"Buxgalteriya to‘liq bizda","en":"Accounting, done for you"},
 "lede":{"ru":"Заменяем штатного бухгалтера: команда ведёт учёт и отвечает за налоговую отчётность.","uz":"Shtatdagi buxgalterni almashtiramiz: jamoa hisobni yuritadi va soliq hisobotiga javob beradi.","en":"We replace an in-house accountant: a team keeps your books and owns your tax reporting."},
 "items":[
  {"icon":"doc","title":{"ru":"Учёт и отчёты","uz":"Hisob va hisobotlar","en":"Books and reports"},"text":{"ru":"Первичка, проводки, отчёты в ГНИ.","uz":"Birlamchi hujjatlar, provodkalar, DSI hisobotlari.","en":"Source documents, entries, tax reports."}},
  {"icon":"bank","title":{"ru":"Банк-клиент","uz":"Bank-mijoz","en":"Online banking"},"text":{"ru":"Платежи и выписки без вашего участия.","uz":"To‘lovlar va ko‘chirmalar sizsiz.","en":"Payments and statements handled for you."}},
  {"icon":"team","title":{"ru":"Кадры и зарплата","uz":"Kadrlar va ish haqi","en":"HR and payroll"},"text":{"ru":"Приказы, табель, расчёт зарплаты.","uz":"Buyruqlar, tabel, ish haqi hisobi.","en":"Orders, timesheets, payroll."}},
  {"icon":"mail","title":{"ru":"Письма ГНИ","uz":"DSI xatlari","en":"Tax office letters"},"text":{"ru":"Готовим ответы на запросы налоговой.","uz":"Soliq so‘rovlariga javob tayyorlaymiz.","en":"We answer tax office requests."}},
  {"icon":"clock","title":{"ru":"Старт за 1 день","uz":"1 kunda start","en":"Start in 1 day"},"text":{"ru":"Звонок, оплата тарифа, документы.","uz":"Qo‘ng‘iroq, tarif to‘lovi, hujjatlar.","en":"Call, pay the plan, send documents."}},
  {"icon":"wallet","title":{"ru":"Без лишних трат","uz":"Ortiqcha xarajatsiz","en":"No extra costs"},"text":{"ru":"Платите только за нужные услуги.","uz":"Faqat kerakli xizmatlar uchun to‘laysiz.","en":"Pay only for what you need."}}
 ]}'::jsonb),
('page_about', 21, true, '{
 "title":{"ru":"О FinPulse","uz":"FinPulse haqida","en":"About FinPulse"},
 "lede":{"ru":"Финансовый и бизнес-консалтинг в Ташкенте для ЧП, ИП и ООО.","uz":"Toshkentda XK, YaTT va MChJ uchun moliyaviy va biznes konsalting.","en":"Finance and business consulting in Tashkent for sole proprietors and companies."},
 "items":[
  {"icon":"team","title":{"ru":"Команда бухгалтеров","uz":"Buxgalterlar jamoasi","en":"A team of accountants"},"text":{"ru":"Над учётом работает команда, а не один человек.","uz":"Hisob ustida bitta odam emas, jamoa ishlaydi.","en":"A team, not one person, works on your books."}},
  {"icon":"wallet","title":{"ru":"Только нужное","uz":"Faqat keraklisi","en":"Only what you need"},"text":{"ru":"Тариф под задачи, без лишних трат.","uz":"Vazifalarga mos tarif, ortiqcha xarajatsiz.","en":"A plan that fits, no extra costs."}},
  {"icon":"automation","title":{"ru":"Учёт и технологии","uz":"Hisob va texnologiya","en":"Accounting plus tech"},"text":{"ru":"CRM, автоматизация и аналитика поверх учёта.","uz":"Hisob ustiga CRM, avtomatlashtirish va tahlil.","en":"CRM, automation and analytics on top of the books."}},
  {"icon":"clock","title":{"ru":"Быстрый старт","uz":"Tez start","en":"Fast start"},"text":{"ru":"Подключаем за 1 день.","uz":"1 kunda ulaymiz.","en":"Onboarding in 1 day."}}
 ],
 "outro":{"ru":"Занимайтесь бизнесом, а мы держим вашу бухгалтерию на пульсе.","uz":"Siz biznes bilan shug‘ullaning, biz esa buxgalteriyangizni nazoratda tutamiz.","en":"Run your business; we keep your accounting on the pulse."}
 }'::jsonb)
on conflict (key) do nothing;

insert into public.testimonials (author, company, role, quote, consent_on_file, is_published, sort) values
 ('Образец отзыва', 'Заменить реальным клиентом', '{"ru":"Директор, розничная торговля","uz":"","en":""}', '{"ru":"ОБРАЗЕЦ. Перешли с 1С-бухгалтера на FinPulse: отчёты сдаются вовремя, вопросы решаем в Telegram.","uz":"","en":""}', false, false, 1),
 ('Образец отзыва', 'Заменить реальным клиентом', '{"ru":"Основатель, IT-компания","uz":"","en":""}', '{"ru":"ОБРАЗЕЦ. Помогли зарегистрировать компанию и получить статус IT Park, бухгалтерию ведут с первого месяца.","uz":"","en":""}', false, false, 2),
 ('Образец отзыва', 'Заменить реальным клиентом', '{"ru":"Финансовый директор, дистрибуция","uz":"","en":""}', '{"ru":"ОБРАЗЕЦ. Данные из 1С и банков теперь в одном дашборде, отчёт по продажам собирается сам.","uz":"","en":""}', false, false, 3);

insert into public.translations(key,ru,uz,en,context) values
('svc.title','Что мы делаем','Biz nima qilamiz','What we do','svc'),
('svc.more','Подробнее','Batafsil','Learn more','svc'),
('reloc.title','Бизнес в Узбекистане под ключ','O‘zbekistonda biznes: to‘liq xizmat','Business in Uzbekistan, turnkey','reloc'),
('reloc.lede','От ПИНФЛ до IT Card: документы и процедуры берём на себя.','JShShIRdan IT Cardgacha: hujjat va jarayonlar bizda.','From PINFL to IT Card: we handle the paperwork.','reloc'),
('reloc.cta','Обсудить переезд','Ko‘chishni muhokama qilish','Discuss relocation','reloc'),
('nav.about','О нас','Biz haqimizda','About','nav'),
('nav.home','Главная','Bosh sahifa','Home','nav'),
('page.cta','Оставить заявку','Ariza qoldirish','Send a request','page')
on conflict (key) do nothing;
