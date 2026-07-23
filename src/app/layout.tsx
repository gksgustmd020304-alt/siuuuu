import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Navbar } from '@/components/layout/Navbar';

export const metadata: Metadata = {
  title: '부산진구 공개공지 현장조사 및 관리 시스템',
  description: '부산진구 공개공지 지도 위치 확인, 현장조사 체크리스트 작성, Google Sheets & Drive 자동 연동 웹 시스템',
  manifest: '/manifest.json',
};

export const viewport = {
  themeColor: '#020617',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-sky-500 selection:text-slate-950">
        <Header />
        <Navbar />
        <div className="flex-1">
          {children}
        </div>
      </body>
    </html>
  );
}
