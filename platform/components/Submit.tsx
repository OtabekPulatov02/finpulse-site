"use client";
import { useFormStatus } from "react-dom";
export function Submit({ children, className = "btn pri", pendingText = "Сохраняем…", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending} aria-busy={pending || undefined} {...rest}>{pending ? pendingText : children}</button>;
}
