import type { ReactNode } from "react";

interface PageHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ kicker, title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        {kicker ? (
          <p className="inline-flex items-center gap-2 text-sm font-medium text-terracota-oscuro">
            <span className="h-px w-5 bg-terracota" aria-hidden="true" />
            {kicker}
          </p>
        ) : null}
        <h1 className="text-display text-3xl font-semibold leading-[1.12] tracking-tight text-tinta sm:text-[2.6rem]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-[0.9375rem] leading-relaxed text-tinta-suave sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
