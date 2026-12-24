import type { Metadata } from "next";
import "./site.css";
import "./journey.css";

export const metadata: Metadata = {
  title: "Ruta de Discipulado IPC",
  description: "Descubre tu punto de partida, crece en tu fe y encuentra cómo servir en Iglesia Providencia de Cristo.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
