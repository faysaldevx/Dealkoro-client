export const PageTitle = ({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-3xl font-bold">{title}</h1>
      {text && <p className="text-muted">{text}</p>}
    </div>
    {action}
  </div>
);
