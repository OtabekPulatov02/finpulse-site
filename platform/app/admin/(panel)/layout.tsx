import Link from "next/link";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireStaff, can, ROLE_LABEL } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { themeUi } from "@/lib/theme-ui";
import { Nav, type NavItem } from "@/components/Nav";
import { I } from "@/components/icons";
import { LoaderWarm } from "@/components/AdminLoader";
import { logout, setUi } from "@/app/admin/actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const sb = await supabaseServer();
  const [me, { data: st }, h, ck] = await Promise.all([
    requireStaff(),
    sb.from("site_settings").select("active_theme").eq("id", 1).single(),
    headers(), cookies(),
  ]);
  const path = h.get("x-path") ?? "";
  if (me.must_change_password && path !== "/admin/password") redirect("/admin/password?r=first");
  const slug = st?.active_theme ?? "a";
  const t = themeUi(slug);
  const ui = ck.get("fp_ui")?.value === "dark" ? "dark" : "light";
  const items: NavItem[] = [
    { href: "/admin", label: "Обзор", icon: "home" },
    ...(can(me, "leads") ? [{ href: "/admin/leads", label: "Заявки", icon: "leads", group: "Работа" } as NavItem] : []),
    ...(can(me, "support") ? [{ href: "/admin/support", label: "Поддержка", icon: "support", group: "Работа" } as NavItem] : []),
    ...(can(me, "content") ? [
      { href: "/admin/pricing", label: "Тарифы", icon: "pricing", group: "Контент" },
      { href: "/admin/services", label: "Услуги и цены", icon: "services", group: "Контент" },
      { href: "/admin/cases", label: "Проекты", icon: "cases", group: "Контент" },
      { href: "/admin/testimonials", label: "Отзывы", icon: "quote", group: "Контент" },
      { href: "/admin/clients", label: "Клиенты и партнёры", icon: "clients", group: "Контент" },
      { href: "/admin/faq", label: "Вопросы", icon: "faq", group: "Контент" },
      { href: "/admin/translations", label: "Тексты и переводы", icon: "i18n", group: "Контент" },
      { href: "/admin/contacts", label: "Контакты", icon: "contacts", group: "Контент" },
    ] as NavItem[] : []),
    ...(can(me, "content") ? [
      { href: "/admin/themes", label: "Шаблоны", icon: "themes", group: "Сайт" },
      { href: "/admin/loaders", label: "Загрузчик", icon: "loader", group: "Сайт" },
    ] as NavItem[] : []),
    ...(can(me, "site") ? [{ href: "/admin/settings", label: "SEO и настройки", icon: "settings", group: "Сайт" } as NavItem] : []),
    ...(can(me, "team") ? [
      { href: "/admin/team", label: "Команда и роли", icon: "team", group: "Доступ" },
      { href: "/admin/bot", label: "Telegram-бот", icon: "bot", group: "Доступ" },
      { href: "/admin/audit", label: "Журнал действий", icon: "audit", group: "Доступ" },
    ] as NavItem[] : []),
  ];
  const logo = ui === "dark" ? "/assets/finpulse_logo_light.svg" : "/assets/finpulse_logo_primary.svg";
  return (
    <div data-ui={ui}>
      <LoaderWarm />
      <div className="shell">
        <aside className="side">
          <Link className="brand" href="/admin" aria-label="FinPulse, обзор"><img src={logo} alt="FinPulse" width={120} height={26} /></Link>
          <Nav items={items} />
          <div className="me">
            <div><b>{me.full_name || me.login}</b><br /><small>{ROLE_LABEL[me.role]}</small></div>
            <Link className="small" href="/admin/password">Сменить пароль</Link>
            <form action={logout}><button type="submit">Выйти</button></form>
          </div>
        </aside>
        <div className="main">
          <header className="top">
            <div className="sp" />
            <form action={setUi} className="ui-toggle" aria-label="Оформление панели">
              <button name="ui" value="light" aria-pressed={ui === "light"}>Светлая</button>
              <button name="ui" value="dark" aria-pressed={ui === "dark"}>Тёмная</button>
            </form>
            <Link className="chip-theme" href="/admin/themes" title="Шаблон, который сейчас видят посетители"><b>{slug.toUpperCase()}</b>На сайте: «{t.name}»</Link>
            <a className="btn sm ghost" href="/" target="_blank" rel="noopener"><I.ext />Сайт</a>
            <form action={logout} className="me-m"><button className="btn sm" type="submit">Выйти</button></form>
          </header>
          <main className="content" id="main">{children}</main>
        </div>
      </div>
    </div>
  );
}
