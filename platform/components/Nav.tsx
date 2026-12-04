"use client";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { I } from "@/components/icons";

export type NavItem = { href: string; label: string; icon: keyof typeof I; group?: string };
export function Nav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  let last = "";
  return (
    <nav aria-label="Разделы">
      {items.map((it) => {
        const Icon = I[it.icon];
        const on = it.href === "/admin" ? path === "/admin" : path === it.href || path.startsWith(it.href + "/");
        const grp = it.group && it.group !== last ? <div className="grp" key={"g" + it.group}>{it.group}</div> : null;
        if (it.group) last = it.group;
        return [grp, <Link key={it.href} href={it.href} aria-current={on ? "page" : undefined}><Icon />{it.label}<Pending /></Link>];
      })}
    </nav>
  );
}

// immediate feedback on click, before the next page arrives
function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <span className="nav-pending" aria-hidden="true" /> : null;
}
