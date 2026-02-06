'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const isLoginPage = pathname === '/login'

    if (isLoginPage) {
        return <>{children}</>
    }

    return (
        <div className="flex h-screen bg-white dark:bg-slate-950 transition-colors overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-auto flex flex-col relative text-slate-900 dark:text-slate-100">
                {children}
            </main>
        </div>
    )
}
