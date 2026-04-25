const PageHeader = ({ eyebrow, title, description, action }) => (
  <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold text-white">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm text-slate-400">{description}</p>
    </div>
    {action}
  </div>
);

export default PageHeader;
