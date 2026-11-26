/**
 * AppLayout — unified shell for all authenticated pages.
 *
 * ALL screen sizes: TopBar at top + BottomNav fixed at bottom.
 * No sidebar on any screen size — navigation is bottom-only.
 */
import { useUiStore } from '@/store'
import { TopBar } from './TopBar'
import { BottomNav } from './BottomNav'

interface AppLayoutProps {
  children: React.ReactNode
  showBack?: boolean
  title?: string
}

export function AppLayout({ children, showBack, title }: AppLayoutProps) {
  const isDarkMode = useUiStore(s => s.isDarkMode)

  return (
    <div className={`min-h-screen flex flex-col ${isDarkMode ? 'dark' : ''}`}>
      <div className={`${isDarkMode ? 'bg-navy-950 text-white' : 'bg-surface text-gray-900'} flex flex-col flex-1`}>
        {/* Top header bar */}
        <TopBar showBack={showBack} title={title} />

        {/* Page content — pb-20 leaves room for the fixed bottom nav */}
        <main className={`flex-1 overflow-y-auto pb-20 ${isDarkMode ? 'bg-navy-950' : 'bg-surface'}`}>
          {children}
        </main>
      </div>

      {/* Bottom navigation — fixed, all screen sizes */}
      <BottomNav />
    </div>
  )
}
