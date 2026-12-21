import "@fontsource-variable/golos-text";
import "@fontsource-variable/sofia-sans-semi-condensed";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Кабинет покупателя",
  description: "Учебный прототип: ход заявки, подобранные товары и счёт",
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#10262e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="antialiased">
      <body>{children}</body>
    </html>
  );
}
