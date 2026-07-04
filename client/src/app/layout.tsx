import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Laboratorio Dental WM | Wilson Muñoz",
  description: "Laboratorio dental de prótesis fijas y removibles con tecnología CAD-CAM. Alta estética y precisión por Wilson Muñoz en Ibarra, Ecuador.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className={`${plusJakarta.className} min-h-full flex flex-col`}>
        {children}
        <Toaster 
          richColors 
          position="top-center" 
          theme="light"
          toastOptions={{
            style: {
              border: '1px solid rgba(14, 165, 233, 0.2)',
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)',
            },
            classNames: {
              success: 'bg-gradient-to-r from-sky-500 to-blue-500 text-white border-sky-400',
              error: 'bg-gradient-to-r from-red-500 to-rose-500 text-white border-red-400',
              info: 'bg-gradient-to-r from-sky-400 to-blue-400 text-white border-sky-300',
            }
          }}
        />
      </body>
    </html>
  );
}
