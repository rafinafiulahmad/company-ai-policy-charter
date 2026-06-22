import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import AuthModal from '@/components/AuthModal';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Compliance Autopilot — Enterprise AI Governance Platform',
  description: 'Analyze AI policies for compliance gaps, risks, and recommendations powered by GPT-4.',
  keywords: 'AI governance, compliance, EU AI Act, ISO 42001, NIST AI RMF',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-950 text-white antialiased`}>
        <AuthProvider>
          {children}
          {/* Global login modal — rendered outside page hierarchy so it overlays anything */}
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}
