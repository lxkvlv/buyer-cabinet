import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-4xl font-bold">Такой страницы нет</h1>
      <p className="mt-4 text-muted">Возможно, в адресе ошибка. Заявка на месте.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-petrol underline underline-offset-4">
        Открыть заявку
      </Link>
    </main>
  );
}
