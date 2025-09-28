// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/components/actions/auth-context'; // <-- Corrigido aqui

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: "PCAN",
  description: "CORREIO AÉREO NACIONAL",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <AuthProvider>
          <div className="App">
            <main className="AppBody">{children}</main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
