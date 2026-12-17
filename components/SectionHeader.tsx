export default function SectionHeader({
  index, title, sub, children,
}: { index: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="font-mono text-sm uppercase tracking-[0.16em] text-ink">
          <span className="text-cerulean">{index}</span> / {title}
        </h2>
        {sub && <p className="mt-2 text-[15px] text-[#8E96A4]">{sub}</p>}
      </div>
      {children}
    </header>
  );
}
