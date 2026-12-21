import type { CSSProperties } from "react";
import type { Step, StepState } from "@/domain/buyer-view";

const stateLabel: Record<StepState, string> = {
  done: "Пройдено",
  current: "Сейчас",
  upcoming: "Впереди",
};

export function StagePipe({ steps }: { steps: Step[] }) {
  return (
    <section aria-labelledby="progress" className="self-end">
      <h2 id="progress" className="text-2xl font-bold">
        Ход заявки
      </h2>
      <ol className="mt-5 xl:grid xl:grid-cols-5">
        {steps.map((step) => (
          <li
            key={step.id}
            className="pipe-step"
            data-state={step.state}
            aria-current={step.state === "current" ? "step" : undefined}
          >
            <span aria-hidden className="pipe">
              <span className="pipe-fill" style={{ "--progress": step.progress } as CSSProperties} />
            </span>
            <p
              className={`text-sm ${step.state === "current" ? "font-semibold text-ochre" : "text-muted"}`}
            >
              {stateLabel[step.state]}
            </p>
            <p className={step.state === "upcoming" ? "text-muted" : "font-semibold"}>{step.title}</p>
            <p className="text-sm text-muted">{step.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
