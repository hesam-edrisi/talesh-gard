import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import './globals.css'

const vazirmatn = localFont({ src: '../../public/fonts/vazirmatn.ttf', display: 'swap', variable: '--font-vazirmatn' })

export const metadata: Metadata = {
  title: 'تالش‌گرد | راهنمای سفر به تالش',
  description: 'راهنمای گردشگری تالش، از ییلاقات و میراث تاریخی تا اقامتگاه‌ها و فرصت‌های سرمایه‌گذاری',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl" className={vazirmatn.variable}>
    <body><AntdRegistry>{children}</AntdRegistry></body>
  </html>
}
