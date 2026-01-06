import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "LocalTipsHK - Tipy a doporučení v Hradci Králové",
  description: "Komunita místních tipů v Hradci Králové. Objevte nejlepší místa pro jídlo, zábavu, sport a kulturu od místních obyvatel.",
  keywords: "Hradec Králové, tipy, doporučení, restaurace, kavárny, zábava, sport, kultura",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs">
      <body>
        <Header />
        <main>{children}</main>
        <footer style={{
          padding: '40px 20px',
          textAlign: 'center',
          borderTop: '1px solid var(--color-border)',
          marginTop: '60px',
          color: 'var(--color-text-muted)'
        }}>
          <p>© 2024 LocalTipsHK - Komunita místních tipů v Hradci Králové</p>
        </footer>
      </body>
    </html>
  );
}
