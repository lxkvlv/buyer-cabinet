import Link from "next/link";
import { STAGE_TITLES, stagePath, STAGES, TRANSITIONS, type Stage } from "@/domain/stages";

/** Панель проверяющего. Не часть кабинета, поэтому отделена цветом и подписана. */
export function DemoBar({ stage }: { stage: Stage }) {
  const index = STAGES.indexOf(stage);
  const previous = STAGES[index - 1];
  const next = STAGES[index + 1];
  const triggers = TRANSITIONS[stage].map(({ to, trigger }) => `«${STAGE_TITLES[to]}», когда ${trigger}`);

  return (
    <nav aria-label="Демонстрация этапов" className="bg-ink text-sm text-white">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-8">
        <div className="hidden items-center gap-x-1 xl:flex">
          <span className="mr-3 text-white/75">Демо, посмотреть этап:</span>
          {STAGES.map((item) => (
            <Link
              key={item}
              href={stagePath(item)}
              aria-current={item === stage ? "page" : undefined}
              className="rounded px-3 py-1.5 hover:bg-white/15 aria-[current]:bg-white aria-[current]:font-medium aria-[current]:text-ink"
            >
              {STAGE_TITLES[item]}
            </Link>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 xl:hidden">
          <StepLink stage={previous} label="Предыдущий этап" sign="‹" />
          <span className="text-center">
            <span className="block text-xs text-white/75">
              Демо, этап {index + 1} из {STAGES.length}
            </span>
            {STAGE_TITLES[stage]}
          </span>
          <StepLink stage={next} label="Следующий этап" sign="›" />
        </div>

        <p className="mt-2 hidden text-xs text-white/75 xl:block">
          {triggers.length > 0
            ? `Дальше: ${triggers.join("; ")}.`
            : "Последний этап, переходов дальше нет."}
        </p>
      </div>
    </nav>
  );
}

function StepLink({ stage, label, sign }: { stage?: Stage; label: string; sign: string }) {
  const className = "grid size-11 shrink-0 place-items-center rounded border border-white/40 text-xl";
  if (!stage) {
    return (
      <span aria-hidden className={`${className} opacity-30`}>
        {sign}
      </span>
    );
  }
  return (
    <Link href={stagePath(stage)} aria-label={`${label}: ${STAGE_TITLES[stage]}`} className={className}>
      {sign}
    </Link>
  );
}
