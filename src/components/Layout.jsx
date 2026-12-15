import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import Icon from './Icon.jsx'
import Mascot from './Mascot.jsx'
import { NAV } from '../data/demo.js'
import { dayKey, rd, wr } from '../lib/util.js'

const primaryNav = NAV.filter((item) => item.main)
const secondaryNav = NAV.filter((item) => !item.main)

const mobileLabels = {
  '/dashboard': 'Beranda',
  '/diary': 'Diary',
  '/mood': 'Mood',
  '/challenge': 'Tantangan',
  '/profile': 'Profil',
}

function ReminderService() {
  useEffect(() => {
    const checkReminder = () => {
      try {
        if (!('Notification' in window)) return
        if (Notification.permission !== 'granted') return

        const settings = rd('quokka:notif', null)
        if (!settings || typeof settings !== 'object' || !settings.enabled) return
        if (!settings.time || !/^\d{2}:\d{2}$/.test(settings.time)) return

        const now = new Date()
        const today = dayKey(now)
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

        if (currentTime < settings.time || settings.lastSentDate === today) return

        new Notification('Waktunya jeda bersama QUOKKA 🌿', {
          body: 'Luangkan beberapa menit untuk mengenali perasaanmu dan melakukan refleksi hari ini.',
          tag: `quokka-reminder-${today}`,
        })

        wr('quokka:notif', { ...settings, lastSentDate: today })
      } catch (error) {
        console.error('Reminder error:', error)
      }
    }

    checkReminder()
    const timer = window.setInterval(checkReminder, 15000)
    return () => window.clearInterval(timer)
  }, [])

  return null
}

function Brand() {
  return (
    <NavLink
      to="/dashboard"
      className="flex shrink-0 items-center gap-2"
      aria-label="QUOKKA Beranda"
    >
      <Mascot size={38} className="!animate-none" />
      <span className="text-xl font-extrabold tracking-tight text-forest">
        QUOKKA<span className="text-coral">.</span>
      </span>
    </NavLink>
  )
}

function NavigationLink({ item, mobile = false }) {
  return (
    <NavLink
      to={item.to}
      aria-label={item.label}
      title={item.label}
      className={({ isActive }) =>
        mobile
          ? `flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 text-[10px] font-bold transition-colors focus-visible:outline-offset-[-2px] ${
              isActive
                ? 'bg-sage-light text-forest'
                : 'text-forest-light hover:bg-sage-soft'
            }`
          : `flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold transition-colors ${
              isActive
                ? 'bg-sage-light text-forest'
                : 'text-forest-light hover:bg-sage-soft hover:text-forest'
            }`
      }
    >
      <Icon name={item.icon} size={mobile ? 19 : 16} />
      <span className={mobile ? 'max-w-full truncate leading-tight' : ''}>
        {mobile ? mobileLabels[item.to] || item.label : item.label}
      </span>
    </NavLink>
  )
}

function MoreFeatures({ mobile = false }) {
  if (!secondaryNav.length) return null

  return (
    <details className={`relative ${mobile ? 'lg:hidden' : 'hidden lg:block'}`}>
      <summary
        className={`flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-full font-bold text-forest-light transition-colors hover:bg-sage-soft hover:text-forest [&::-webkit-details-marker]:hidden ${
          mobile ? 'w-11 rounded-xl' : 'px-3 text-xs'
        }`}
        aria-label="Buka fitur lainnya"
        title="Fitur lainnya"
      >
        {mobile ? (
          <span className="flex flex-col items-center gap-0.5">
            <Icon name="Menu" size={20} />
            <span className="text-[9px] leading-tight">Lainnya</span>
          </span>
        ) : (
          <>
            Fitur lainnya
            <Icon name="ChevronDown" size={15} />
          </>
        )}
      </summary>

      <div className="absolute right-0 top-full z-50 mt-2 w-56 max-w-[calc(100vw-2rem)] rounded-2xl border border-sand bg-white p-2 shadow-xl">
        {secondaryNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-sage-light text-forest'
                  : 'text-forest-light hover:bg-sage-soft'
              }`
            }
          >
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </details>
  )
}

export default function Layout() {
  return (
    <div className="min-h-screen min-h-dvh overflow-x-clip bg-ivory text-forest">
      <ReminderService />

      <header className="sticky top-0 z-40 border-b border-sand/70 bg-ivory/95 backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:min-h-[72px] sm:px-6 lg:px-10">
          <Brand />

          <nav
            className="hidden min-w-0 items-center gap-1 lg:flex"
            aria-label="Navigasi utama"
          >
            {primaryNav.map((item) => (
              <NavigationLink key={item.to} item={item} />
            ))}
            <MoreFeatures />
          </nav>

          <MoreFeatures mobile />
        </div>
      </header>

      <main className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-10 lg:pb-12 lg:pt-8">
        <Outlet />
      </main>

      <footer className="border-t border-sand/70 px-4 py-6 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 text-xs leading-relaxed text-sage sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} QUOKKA. Digital Wellbeing.</span>
          <span>QUOKKA bukan pengganti psikolog atau tenaga profesional.</span>
        </div>
      </footer>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t border-sand/80 bg-ivory/95 px-1 pt-1.5 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
        aria-label="Navigasi utama mobile"
      >
        <div className="mx-auto flex w-full max-w-lg items-stretch justify-between gap-1">
          {primaryNav.map((item) => (
            <NavigationLink key={item.to} item={item} mobile />
          ))}
        </div>
      </nav>
    </div>
  )
}