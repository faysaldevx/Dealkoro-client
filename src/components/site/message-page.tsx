export function MessagePage({ tag, title, text, children }: { tag: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="container-page grid justify-items-center py-24 text-center">
      <span className="price-tag text-4xl">{tag}</span>
      <h1 className="mt-6 text-4xl font-bold sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-md text-lg text-muted">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
