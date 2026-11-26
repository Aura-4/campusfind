/**
 * BottomNav — fixed bottom navigation on ALL screen sizes.
 * Mobile: compact. Desktop: same bar, wider spacing, slightly larger touch targets.
 * Contains: Home | Search | Report (centre) | Claims | Profile
 */
import { NavLink, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store'
import React from 'react'

function HomeIcon({ active }: { active: boolean }) {
  const c = active ? '#112240' : '#9ca3af'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 12L12 3l9 9" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M5 10v11h5v-6h4v6h5V10" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function SearchIcon({ active }: { active: boolean }) {
  const c = active ? '#112240' : '#9ca3af'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke={c} strokeWidth="2"/>
      <path d="M21 21l-4.35-4.35" stroke={c} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
      <circle cx="22" cy="22" r="22" fill="#112240"/>
      <path d="M22 13v18M13 22h18" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  )
}

function ClipboardIcon({ active }: { active: boolean }) {
  const c = active ? '#112240' : '#9ca3af'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="8" y="2" width="8" height="4" rx="1" stroke={c} strokeWidth="2"/>
      <path d="M5 4h2a2 2 0 002 2h6a2 2 0 002-2h2a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" stroke={c} strokeWidth="2"/>
    </svg>
  )
}

function UserIcon({ active }: { active: boolean }) {
  const c = active ? '#112240' : '#9ca3af'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke={c} strokeWidth="2"/>
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={c} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

export function BottomNav() {
  const user = useAuthStore(s => s.user)
  const location = useLocation()
  const base = user?.role === 'admin' ? '/admin' : '/student'

  const isActive = (path: string) => location.pathname === `${base}${path}`

  const navItem = (
    to: string,
    label: string,
    Icon: (p: { active: boolean }) => React.ReactElement
  ) => (
    <NavLink
      to={`${base}${to}`}
      className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-2 min-w-0 transition-colors ${
        isActive(to) ? 'text-navy-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
      }`}
    >
      {({ isActive: _ }) => (
        <>
          <Icon active={isActive(to)} />
          <span className={`text-[10px] sm:text-xs font-medium truncate leading-tight`}>
            {label}
          </span>
        </>
      )}
    </NavLink>
  )

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-navy-900 border-t border-gray-100 dark:border-navy-800
                 flex items-center max-w-screen-2xl mx-auto h-20"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {navItem('/dashboard', 'Home', HomeIcon)}
      {navItem('/items', 'Search', SearchIcon)}

      {/* Centre Report button — elevated circle */}
      <NavLink
        to={`${base}/report/lost`}
        className="flex flex-col items-center justify-center gap-0.5 flex-1 py-1"
        aria-label="Report item"
      >
        {({ isActive: _ }) => (
          <>
            <PlusIcon />
            <span className="text-[10px] sm:text-xs font-semibold text-navy-900 leading-tight mt-0.5">
              Report
            </span>
          </>
        )}
      </NavLink>

      {navItem('/claims', 'Claims', ClipboardIcon)}
      {navItem('/profile', 'Profile', UserIcon)}
    </nav>
  )
}
