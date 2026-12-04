// Re-mounts on every navigation inside the panel, so each page fades in.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
