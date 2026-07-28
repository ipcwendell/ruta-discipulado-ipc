import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ruta de Discipulado IPC",
  description: "Diagnostico pastoral para descubrir el proximo paso dentro de la Ruta de Discipulado IPC.",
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
