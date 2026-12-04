export function AuthArt({ title, text }: { title: string; text: string }) {
  return (
    <div className="art">
      <img src="/assets/finpulse_logo_light.svg" alt="FinPulse" width={150} height={32} />
      <svg className="pulse" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70h220l18-46 22 86 20-62 14 22h306" fill="none" stroke="#F8051F" strokeWidth="2.5" /></svg>
      <div><h2>{title}</h2><p>{text}</p></div>
    </div>
  );
}
