update public.pricing_plans set period = '{"ru":"в месяц","uz":"oyiga","en":"per month"}'::jsonb where period->>'ru' = 'сум в месяц';
update public.pricing_plans set is_highlighted = true where name->>'ru' = 'Тариф для УСН' and not exists (select 1 from public.pricing_plans where is_highlighted);
insert into public.loaders (slug, name, is_enabled) values ('silk', 'FinPulse Silk', true), ('bars', 'Пять столбиков', true) on conflict (slug) do nothing;
-- lead_events.lead_id -> leads.id on delete cascade (constraint recreated)
