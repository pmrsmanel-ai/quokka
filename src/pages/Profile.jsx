import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Btn, Chips, Ghost, Input, Title } from '../components/ui.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { getCurrentAccountId, getCurrentEmail, getGuestId, isGuestSession, rd, wr } from '../lib/util.js'

const EXPORT_KEYS = [
  'quokka:profile',
  'quokka:baseline',
  'quokka:diary',
  'quokka:moods',
  'quokka:fomo',
  'quokka:challenge',
  'quokka:notif',
]

const DEFAULT_REMINDER = { enabled: false, time: '20:00', lastSentDate: null }

export default function Profile() {
  const nav = useNavigate()

  const [p, setP] = useLocalStorage('quokka:profile', { name: '', level: '' })
  const [notif, setNotif] = useLocalStorage('quokka:notif', DEFAULT_REMINDER)

  const reminder = notif && typeof notif === 'object'
    ? { ...DEFAULT_REMINDER, ...notif }
    : DEFAULT_REMINDER

  const [name, setName] = useState(p.name)
  const [msg, setMsg] = useState('')
  const [permissionStatus, setPermissionStatus] = useState(
    () => ('Notification' in window ? Notification.permission : 'unsupported')
  )

  const save = () => {
    if (name.trim().length < 2) {
      setMsg('Nama minimal 2 karakter.')
      return
    }
    setP({ ...p, name: name.trim() })
    setMsg('Profil berhasil disimpan.')
  }

  const toggleReminder = async (enabled) => {
    if (enabled) {
      if (!('Notification' in window)) {
        setMsg('Browser ini belum mendukung notifikasi.')
        return
      }

      let permission = Notification.permission
      if (permission === 'default') {
        permission = await Notification.requestPermission()
      }

      setPermissionStatus(permission)

      if (permission !== 'granted') {
        setMsg('Izin notifikasi belum diberikan. Periksa pengaturan browser.')
        return
      }
    }

    setNotif({ ...reminder, enabled })
    setMsg(enabled ? 'Pengingat harian berhasil diaktifkan.' : 'Pengingat harian dinonaktifkan.')
  }

  const testNotification = async () => {
    try {
      if (!('Notification' in window)) {
        setPermissionStatus('unsupported')
        setMsg('Browser ini tidak mendukung notifikasi.')
        return
      }

      let permission = Notification.permission

      if (permission === 'default') {
        permission = await Notification.requestPermission()
      }

      setPermissionStatus(permission)

      if (permission !== 'granted') {
        setMsg('Notifikasi belum diizinkan oleh browser.')
        return
      }

      const notification = new Notification('QUOKKA berhasil! ðŸŒ¿', {
        body: 'Ini adalah notifikasi uji. Pengaturan notifikasi browser berfungsi.',
        tag: 'quokka-test-notification',
      })

      notification.onclick = () => window.focus()
      setMsg('Notifikasi uji berhasil dikirim. Periksa area notifikasi perangkat.')
    } catch (error) {
      console.error('Test notification error:', error)
      setMsg(`Gagal mengirim notifikasi: ${error.message}`)
    }
  }

  const changeReminderTime = (time) => {
    setNotif({ ...reminder, time })
    setMsg('Jam pengingat diperbarui.')
  }

  const exportData = () => {
    try {
      const all = {}
      EXPORT_KEYS.forEach((key) => { all[key] = rd(key, null) })

      const blob = new Blob([JSON.stringify(all, null, 2)], {
        type: 'application/json;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'data-quokka.json'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setMsg('Data berhasil diekspor.')
    } catch (error) {
      console.error('Export error:', error)
      setMsg('Gagal mengekspor data. Silakan coba kembali.')
    }
  }

  const wipe = () => {
    const confirmed = window.confirm(
      'Hapus semua data QUOKKA dari perangkat ini? Ini tidak bisa dibatalkan.'
    )
    if (!confirmed) return

    const accountId = getCurrentAccountId()
    const email = getCurrentEmail()

    if (guestId) {
      const prefix = `quokka:guest:${guestId}:`
      Object.keys(localStorage)
        .filter((key) => key.startsWith(prefix))
        .forEach((key) => localStorage.removeItem(key))
    }

    if (accountId) {
      const prefix = `quokka:user:${accountId}:`
      Object.keys(localStorage)
        .filter((key) => key.startsWith(prefix))
        .forEach((key) => localStorage.removeItem(key))
    }

    if (email) {
      const users = rd('quokka:users', {})
      const matchedKey = Object.keys(users).find(
        (key) => key.trim().toLowerCase() === email
      )
      if (matchedKey) delete users[matchedKey]
      wr('quokka:users', users)
    }

    localStorage.removeItem('quokka:session')
    nav('/')
  }

  const logout = () => {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin keluar dari akun QUOKKA? Data yang tersimpan tidak akan dihapus.'
    )

    if (!confirmed) return

    localStorage.removeItem('quokka:session')
    nav('/', { replace: true })
  }

  return (
    <div className="grid w-full min-w-0 max-w-xl gap-4 sm:gap-5">
      <Title>Profil dan Pengaturan</Title>
      {isGuestSession() && <div className="rounded-xl border border-sage/30 bg-sage-light p-3 text-sm text-forest"><strong>Mode Tamu</strong><p className="mt-1">Kamu sedang mencoba QUOKKA sebagai tamu. Data demonstrasi tersimpan terpisah dari akun pengguna.</p></div>}

      <section className="grid min-w-0 gap-3 rounded-2xl bg-white p-4 shadow-sm sm:rounded-3xl sm:p-5">
        <Input
          label="Nama panggilan"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
        />

        <div className="text-sm font-semibold text-ink-soft">
          Jenjang
          <Chips
            options={['SMP', 'SMA']}
            value={p.level}
            onChange={(v) => setP({ ...p, level: v })}
          />
        </div>

        <Btn onClick={save} className="justify-self-start">Simpan</Btn>

        <div className="my-2 border-t border-sand" />

        <div className="grid gap-3">
          <div>
            <h2 className="font-extrabold">Pengingat harian</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Atur waktu untuk mendapatkan pengingat refleksi dari QUOKKA.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={Boolean(reminder.enabled)}
              onChange={(e) => toggleReminder(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
            Aktifkan notifikasi harian
          </label>

          <div className="rounded-xl bg-ivory p-3 text-sm">
            <p className="font-semibold">Status izin browser</p>
            <p className="mt-1 text-ink-soft">
              {permissionStatus === 'granted' && 'Diizinkan'}
              {permissionStatus === 'denied' && 'Diblokir oleh browser'}
              {permissionStatus === 'default' && 'Belum diminta'}
              {permissionStatus === 'unsupported' && 'Tidak didukung browser'}
            </p>
          </div>

          <Btn onClick={testNotification} className="justify-self-start">
            Kirim Notifikasi Uji
          </Btn>

          <div className="grid gap-1">
            <label htmlFor="reminder-time" className="text-sm font-semibold">
              Waktu pengingat
            </label>
            <input
              id="reminder-time"
              type="time"
              value={reminder.time || '20:00'}
              onChange={(e) => changeReminderTime(e.target.value)}
              disabled={!reminder.enabled}
              className="w-full rounded-xl border border-sand bg-ivory px-3 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <p className="text-xs leading-relaxed text-sage">
            Pengingat hanya muncul saat QUOKKA terbuka di browser. Pastikan izin
            notifikasi browser telah diberikan.
          </p>
        </div>

        {msg && (
          <p role="status" aria-live="polite" className="text-sm font-semibold text-forest">
            {msg}
          </p>
        )}
      </section>

      <section className="grid min-w-0 gap-2 rounded-2xl bg-sky-soft p-4 text-sm sm:rounded-3xl sm:p-5">
        <h2 className="text-base font-extrabold">Privasi</h2>
        <p>
          Jurnal dan mood hanya tersimpan di perangkat ini dan tidak dilihat
          pengguna lain. QUOKKA menyimpan profil, minat, kebiasaan digital, jurnal, dan mood pada penyimpanan akun di perangkat ini.
          Aplikasi ini alat refleksi, bukan diagnosis dan bukan pengganti
          psikolog atau tenaga profesional.
        </p>

        <div className="flex min-w-0 flex-wrap gap-2">
          <Ghost onClick={exportData}>Unduh data saya</Ghost>
          <Ghost onClick={wipe}>Hapus semua data</Ghost>
        </div>
      </section>

      <Btn onClick={logout} className="justify-self-start">Keluar</Btn>
    </div>
  )
}




