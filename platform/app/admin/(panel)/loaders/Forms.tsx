"use client";
import { useActionState } from "react";
import { uploadLoader, saveLoaderSettings } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";

export function LoaderSettings({ loaders, active, mode, canSwitch }: { loaders: { slug: string; name: string }[]; active: string; mode: string; canSwitch: boolean }) {
  const [s, act] = useActionState<FormState, FormData>(saveLoaderSettings, null);
  return (
    <form action={act} className="form">
      <div className="grid g2">
        <label className="f"><span>Активный загрузчик</span><select name="active_loader" defaultValue={active} disabled={!canSwitch}>{loaders.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}</select></label>
        <fieldset className="f" style={{ border: 0, padding: 0, margin: 0 }} disabled={!canSwitch}>
          <legend style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, padding: 0 }}>Режим</legend>
          <label className="check"><input type="radio" name="loader_mode" value="full" defaultChecked={mode === "full"} />Полный: анимация до конца, потом сайт</label>
          <label className="check"><input type="radio" name="loader_mode" value="short" defaultChecked={mode === "short"} />Короткий: пока грузится страница</label>
          <label className="check"><input type="radio" name="loader_mode" value="off" defaultChecked={mode === "off"} />Без загрузчика</label>
        </fieldset>
      </div>
      {canSwitch ? <div className="actions"><Submit>Применить на сайте</Submit><Msg s={s} /></div> : <p className="small muted">Переключать загрузчик могут владелец и администратор.</p>}
    </form>
  );
}

export function UploadLoader() {
  const [s, act] = useActionState<FormState, FormData>(uploadLoader, null);
  return (
    <form action={act} className="form">
      <div className="grid g2">
        <label className="f"><span>Название</span><input className="in" name="name" required maxLength={60} placeholder="Новогодний" /></label>
        <label className="f"><span>Код</span><input className="in" name="slug" required pattern="[a-z0-9][a-z0-9\-]{1,48}" placeholder="new-year" /></label>
      </div>
      <div className="grid g2">
        <label className="f"><span>Lottie для светлого фона</span><input className="in" type="file" name="dark" accept="application/json,.json" /><small>до 1 МБ, экспорт Bodymovin или LottieFiles</small></label>
        <label className="f"><span>Lottie для тёмного фона</span><input className="in" type="file" name="light" accept="application/json,.json" /><small>необязательно: возьмём первый файл</small></label>
      </div>
      <div className="actions"><Submit pendingText="Проверяем файл…">Загрузить</Submit><Msg s={s} /></div>
    </form>
  );
}
