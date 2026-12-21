import Link from "next/link";
import type { BuyerView } from "@/domain/buyer-view";

/** Отвечает на три вопроса: что сейчас, что нужно от меня, что дальше. */
export function StatusSummary({ view }: { view: BuyerView }) {
  return (
    <section aria-labelledby="status">
      <p className="text-muted">Заявка № {view.number}</p>
      <h1 id="status" className="mt-2 text-[2.5rem] leading-[1.05] font-extrabold sm:text-5xl xl:text-6xl">
        {view.headline}
      </h1>
      <p className="mt-4 max-w-[60ch] text-lg leading-relaxed">{view.summary}</p>

      <div
        className={`mt-6 max-w-[42rem] border-l-4 py-1 pl-4 ${view.request ? "border-ochre" : "border-line"}`}
      >
        <p className="font-semibold">
          {view.request ? "Нужно ваше действие" : "От вас сейчас ничего не нужно"}
        </p>
        {view.request && <p className="mt-1 leading-relaxed">{view.request}</p>}
        {view.actions.length > 0 && (
          <div className="mt-4 mb-2 flex flex-wrap gap-3">
            {view.actions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className={`rounded-md border-2 border-petrol px-5 py-3 font-medium ${
                  action.primary
                    ? "bg-petrol text-white hover:border-petrol-dark hover:bg-petrol-dark"
                    : "text-petrol hover:bg-paper"
                }`}
              >
                {action.label}
              </Link>
            ))}
          </div>
        )}
        <p className="mt-1 leading-relaxed text-muted">Дальше: {lowerFirst(view.next)}</p>
      </div>
    </section>
  );
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
