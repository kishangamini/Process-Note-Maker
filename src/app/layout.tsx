import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Layout/Sidebar';

export const metadata: Metadata = {
  title: 'Process Note Maker — Internal Audit',
  description: 'Professional process documentation for Internal Audit functions',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="flex min-h-screen bg-audit-bg">
          <Sidebar />
          <main className="flex-1 ml-64 min-h-screen overflow-x-hidden">
            {children}
          </main>
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { fontFamily: 'Inter, sans-serif', fontSize: '13px' },
          }}
        />
      </body>
    </html>
  );
}
