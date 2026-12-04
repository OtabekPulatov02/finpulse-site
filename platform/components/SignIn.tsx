export function SignIn({ children }: { children: React.ReactNode }) {
  return (
    <main className="signin">
      <div className="wrap">
        <img className="logo" src="/assets/finpulse_logo_primary.svg" alt="FinPulse" width={180} height={44} />
        <div className="box">{children}</div>
      </div>
    </main>
  );
}
export const IconUser = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
export const IconKey = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
