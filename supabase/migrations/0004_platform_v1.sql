-- platform v1: prices on services, staff login, forced password change, owner setup code (hash only)
alter table public.services add column if not exists price numeric(14,0);
alter table public.services add column if not exists price_prefix jsonb not null default '{"ru":"от","uz":"","en":"from"}';
alter table public.services add column if not exists price_unit jsonb not null default '{}';
alter table public.services add column if not exists price_note jsonb not null default '{}';
alter table public.profiles add column if not exists login text;
alter table public.profiles add column if not exists must_change_password boolean not null default false;
alter table public.profiles add column if not exists last_seen_at timestamptz;
create unique index if not exists profiles_login_key on public.profiles (lower(login));
alter table public.profiles drop constraint if exists profiles_login_format;
alter table public.profiles add constraint profiles_login_format check (login is null or login ~ '^[a-z0-9][a-z0-9._-]{2,31}$');

create table if not exists private.setup (id smallint primary key default 1 check (id = 1), code_hash text not null, used_at timestamptz);
insert into private.setup (id, code_hash) values (1, '30fea457d11d656d6678ca4e44d6a8b6a9c3572039f2847e464527864db92581') on conflict (id) do update set code_hash = excluded.code_hash, used_at = null;
revoke all on private.setup from public, anon, authenticated;

-- self-service: a user may clear their own must_change_password flag only (role/is_active locked by existing policy)
create or replace function public.mark_password_changed() returns void language sql security definer set search_path = '' as $$
  update public.profiles set must_change_password = false, updated_at = now() where id = auth.uid();
$$;
revoke all on function public.mark_password_changed() from public, anon;
grant execute on function public.mark_password_changed() to authenticated;

create or replace function public.touch_last_seen() returns void language sql security definer set search_path = '' as $$
  update public.profiles set last_seen_at = now() where id = auth.uid();
$$;
revoke all on function public.touch_last_seen() from public, anon;
grant execute on function public.touch_last_seen() to authenticated;

-- theme-specific defaults: banner per theme
update public.themes set settings = coalesce(settings,'{}'::jsonb) || jsonb_build_object('banner', jsonb_build_object('enabled', false, 'text', jsonb_build_object('ru','','uz','','en',''), 'link', '#pricing'), 'show_pricing', true, 'show_relocation', true) where not (coalesce(settings,'{}'::jsonb) ? 'banner');
insert into public.translations(key,ru,uz,en,context) values
('nav.solutions','Решения','Yechimlar','Solutions','nav'),
('nav.cases','Кейсы','Keyslar','Cases','nav'),
('nav.clients','Клиенты','Mijozlar','Clients','nav'),
('nav.faq','Вопросы','Savollar','FAQ','nav'),
('nav.insights','Insights','Insights','Insights','nav'),
('nav.contacts','Контакты','Aloqa','Contacts','nav'),
('nav.process','Как работаем','Qanday ishlaymiz','How we work','nav'),
('cta.request','Отправить заявку','Ariza yuborish','Send a request','cta'),
('cta.solutions','Смотреть решения','Yechimlarni ko‘rish','See solutions','cta'),
('dir.1','Данные и дата-аналитика','Ma’lumotlar va data-tahlil','Data and analytics','dir'),
('dir.2','Автоматизация бизнес-процессов','Biznes-jarayonlarni avtomatlashtirish','Business process automation','dir'),
('dir.3','Финтех-решения','Fintex yechimlar','Fintech solutions','dir'),
('dir.4','Финансы и бухгалтерия','Moliya va buxgalteriya','Finance and accounting','dir'),
('dir.5','Консалтинг и исследования','Konsalting va tadqiqotlar','Consulting and research','dir'),
('sec.cases','Кейсы и проекты','Keyslar va loyihalar','Cases and projects','sec'),
('sec.trust','Нам доверяют','Bizga ishonishadi','Trusted by','sec'),
('foot.tag','Данные в пульсе бизнеса','Ma’lumotlar biznes pulsida','Data at the pulse of business','foot'),
('ui.menu','Меню','Menyu','Menu','ui'),
('nav.reg','Регистрация','Ro‘yxatdan o‘tish','Registration','nav'),
('nav.reg2','Регистрация бизнеса в Узбекистане','O‘zbekistonda biznesni ro‘yxatdan o‘tkazish','Business registration in Uzbekistan','nav'),
('reg.title','Бизнес в Узбекистане под ключ','O‘zbekistonda biznes: kalit topshirish','Business in Uzbekistan, turnkey','reg'),
('ui.top','Наверх','Yuqoriga','Back to top','ui'),
('a.hero','Данные в пульсе бизнеса','Ma’lumotlar biznes pulsida','Data at the pulse of business','a'),
('a.lede','Аналитика, автоматизация и финтех с финансовой экспертизой внутри.','Tahlil, avtomatlashtirish va fintex, ichida moliyaviy ekspertiza bilan.','Analytics, automation and fintech, with finance expertise built in.','a'),
('a.sol','Пять направлений. Данные в основе.','Besh yo‘nalish. Asosida ma’lumotlar.','Five practices. Data comes first.','a'),
('a.cta','Ваш бизнес. Наш пульс.','Sizning biznesingiz. Bizning pulsimiz.','Your business. Our pulse.','a'),
('c.hero','Решения, которые начинаются с данных','Ma’lumotlardan boshlanadigan yechimlar','Decisions that start with data','c'),
('c.lede','Аналитика, автоматизация и финтех для компаний Узбекистана: от аудита до запуска.','O‘zbekiston kompaniyalari uchun tahlil, avtomatlashtirish va fintex: auditdan ishga tushirishgacha.','Analytics, automation and fintech for companies in Uzbekistan, from audit to launch.','c'),
('c.sol','Направления','Yo‘nalishlar','Practices','c'),
('c.port','Портфолио','Portfolio','Portfolio','c'),
('c.cta','Начнём с разговора','Suhbatdan boshlaymiz','Let’s start with a conversation','c'),
('d.hero','Ваш бизнес. Наш пульс.','Sizning biznesingiz. Bizning pulsimiz.','Your business. Our pulse.','d'),
('d.lede','Данные, автоматизация и финтех-продукты. Одна заявка, вся команда.','Ma’lumotlar, avtomatlashtirish va fintex mahsulotlar. Bitta ariza, butun jamoa.','Data, automation and fintech products. One request, the whole team.','d'),
('d.sol','Что мы делаем','Biz nima qilamiz','What we do','d'),
('d.cta','Расскажите о задаче','Vazifangiz haqida aytib bering','Tell us about the task','d'),
('e.hero','Таблицы превращаем в решения','Jadvallarni yechimlarga aylantiramiz','We turn spreadsheets into decisions','e'),
('e.lede','Из 1С, CRM и выгрузок в дашборд, который обновляется сам.','1C, CRM va eksportlardan o‘zi yangilanadigan dashbordga.','From 1C, CRM and exports to a dashboard that updates itself.','e'),
('e.sol','Ведомость направлений','Yo‘nalishlar jadvali','Our practices','e'),
('e.cta','Пришлите задачу, вернём план','Vazifani yuboring, reja qaytaramiz','Send the task, get a plan back','e'),
('f.hero','Бизнес, у которого есть пульс','Pulsi bor biznes','A business with a pulse','f'),
('f.lede','Данные, автоматизация и финтех: от первой выгрузки до готового продукта.','Ma’lumotlar, avtomatlashtirish va fintex: birinchi eksportdan tayyor mahsulotgacha.','Data, automation and fintech: from the first export to a finished product.','f'),
('f.sol','Пять направлений в одном ритме','Bir ritmda besh yo‘nalish','Five practices, one rhythm','f'),
('f.cta','Ваш бизнес. Наш пульс.','Sizning biznesingiz. Bizning pulsimiz.','Your business. Our pulse.','f'),
('g.tail','в пульсе бизнеса','biznes pulsida','at the pulse of business','g'),
('g.lede','Пять направлений, одна команда: от аналитики до финтех-продукта.','Besh yo‘nalish, bitta jamoa: tahlildan fintex mahsulotgacha.','Five practices, one team: from analytics to a fintech product.','g'),
('g.sol','Направления','Yo‘nalishlar','Practices','g'),
('g.cta','Расскажите о задаче','Vazifangiz haqida aytib bering','Tell us about the task','g'),
('h.hero','Всё о бизнесе в одном окне','Biznes haqida hammasi bitta oynada','Your whole business in one window','h'),
('h.lede','Данные, процессы, платежи и учёт собираем в понятные панели.','Ma’lumotlar, jarayonlar, to‘lovlar va hisobni tushunarli panellarga yig‘amiz.','We bring data, processes, payments and accounting into clear panels.','h'),
('h.sol','Пять направлений, пять панелей','Besh yo‘nalish, besh panel','Five practices, five panels','h'),
('h.cta','Соберём ваше окно','Oynangizni yig‘amiz','Let’s build your window','h')
on conflict (key) do nothing;
insert into public.translations(key,ru,uz,en,context) values
('nav.pricing','Тарифы','Tariflar','Pricing','nav'),
('pricing.title','Тарифы на бухгалтерское сопровождение','Buxgalteriya xizmati tariflari','Accounting support plans','pricing'),
('pricing.lede','Цена за месяц. Точная сумма зависит от оборота и числа операций.','Oylik narx. Aniq summa aylanma va operatsiyalar soniga bog‘liq.','Monthly price. The exact amount depends on turnover and transaction volume.','pricing'),
('pricing.extra','Дополнительные услуги','Qo‘shimcha xizmatlar','Additional services','pricing'),
('pricing.reloc','Регистрация бизнеса','Biznesni ro‘yxatdan o‘tkazish','Business registration','pricing'),
('pricing.on_request','по запросу','so‘rov bo‘yicha','on request','pricing'),
('pricing.choose','Выбрать тариф','Tarifni tanlash','Choose plan','pricing'),
('lead.title','Заявка','Ariza','Request','lead'),
('lead.name','Имя','Ism','Name','lead'),
('lead.phone','Телефон или Telegram','Telefon yoki Telegram','Phone or Telegram','lead'),
('lead.service','Услуга','Xizmat','Service','lead'),
('lead.message','Коротко о задаче','Vazifa haqida qisqacha','Briefly about the task','lead'),
('lead.send','Отправить заявку','Ariza yuborish','Send request','lead'),
('lead.ok','Заявка №{n} принята. Свяжемся в рабочее время.','№{n} ariza qabul qilindi. Ish vaqtida bog‘lanamiz.','Request #{n} received. We will reply during business hours.','lead'),
('lead.err','Не удалось отправить. Позвоните нам или попробуйте ещё раз.','Yuborib bo‘lmadi. Qo‘ng‘iroq qiling yoki qayta urinib ko‘ring.','Could not send. Call us or try again.','lead'),
('lead.rate','Слишком много заявок подряд. Попробуйте через 10 минут.','Juda ko‘p ariza. 10 daqiqadan so‘ng urinib ko‘ring.','Too many requests. Try again in 10 minutes.','lead'),
('lead.close','Закрыть','Yopish','Close','lead')
on conflict (key) do nothing;

-- column-level lock: staff can only touch these profile columns through RLS; login/flags are set by the admin-users function (service role)
revoke update on public.profiles from authenticated, anon;
grant update (full_name, telegram_username, role, is_active, updated_at) on public.profiles to authenticated;
