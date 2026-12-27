import Link from "next/link";

export function SectionHeading({ title, text, link }: { title: string; text?: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
        {text && <p className="mt-1 max-w-2xl text-lg text-muted">{text}</p>}
      </div>
      {link && <Link href={link.href} className="font-semibold text-leaf underline-offset-4 hover:underline">{link.label}</Link>}
    </div>
  );
}

export function PageHeader({ title, text }: { title: string; text?: string }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="container-page py-10">
        <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-lg text-muted">{text}</p>}
      </div>
    </header>
  );
}
