import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NoStatusQuo - Specs Viewer",
  description: "Review and comment on specification documents",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen flex flex-col">
          {/* Header */}
          <header className="bg-nsq-navy text-white py-4 px-6 shadow-lg">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <h1 className="text-2xl font-bold">NoStatusQuo Specs Viewer</h1>
              <div className="text-sm text-gray-300">
                Specification Review & Comments
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-grow">
            {children}
          </main>

          {/* Footer */}
          <footer className="bg-gray-100 py-4 px-6 border-t border-gray-200">
            <div className="max-w-7xl mx-auto text-center text-sm text-gray-600">
              NoStatusQuo Specs Viewer &copy; {new Date().getFullYear()}
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
