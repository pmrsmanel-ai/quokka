import { useMemo, useState } from 'react'
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Btn, Input } from '../components/ui.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { MOODS } from '../data/demo.js'
import { dayKey } from '../lib/util.js'

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

const DIGITAL_ACTIVITIES = [
  'Melihat postingan atau timeline',
  'Menonton video atau reels',
  'Mengobrol atau berkirim pesan',
  'Melihat cerita atau status',
  'Mencari informasi',
  'Membuat atau membagikan konten',
  'Aktivitas lainnya',
]

const AFTER_SOCIAL_MOODS = [
  'Senang',
  'Terhibur',
  'Biasa saja',
  'Lebih bersemangat',
  'Cemas',
  'Sedih',
  'Iri atau membandingkan diri',
  'Merasa tertinggal',
  'Lelah',
  'Perasaan lainnya',
]

const REASONS = [
  'Melihat pencapaian atau kehidupan orang lain',
  'Membandingkan diri dengan orang lain',
  'Melihat komentar atau respons orang lain',
  'Takut tertinggal informasi atau tren',
  'Mendapat dukungan atau interaksi positif',
  'Melihat konten yang kurang menyenangkan',
  'Tidak ada alasan tertentu',
  'Alasan lainnya',
]

function monthLabel(date) {
  return date.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  })
}

const fieldClass = 'mt-2 w-full rounded-xl border border-sand bg-white px-4 py-3 text-sm text-forest outline-none transition focus:border-sage focus:ring-2 focus:ring-sage/20'

export default function Mood() {
  const [moods, setMoods] = useLocalStorage('quokka:moods', {})
  const [sel, setSel] = useState('')
  const [note, setNote] = useState('')
  const [activity, setActivity] = useState('')
  const [platform, setPlatform] = useState('')
  const [afterSocialMood, setAfterSocialMood] = useState('')
  const [reason, setReason] = useState('')
  const [err, setErr] = useState('')

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const today = dayKey(now)

  const days = new Date(year, month + 1, 0).getDate()
  const offset = new Date(year, month, 1).getDay()

  const todayMood = moods[today]
  const selectedMood = MOODS.find((m) => m.id === todayMood?.id)

  const save = () => {
    if (!sel) {
      setErr('Pilih satu mood dulu, ya.')
      return
    }

    if (note.length > 200 || reason.length > 300 || platform.length > 60) {
      setErr('Catatan maksimal 200 karakter, alasan 300 karakter, dan platform 60 karakter.')
      return
    }

    setMoods((previous) => ({
      ...(previous || {}),
      [today]: {
        ...(previous?.[today] || {}),
        id: sel,
        note: note.trim(),
        activity,
        platform: platform.trim(),
        afterSocialMood,
        reason: reason.trim(),
      },
    }))

    setSel('')
    setNote('')
    setActivity('')
    setPlatform('')
    setAfterSocialMood('')
    setReason('')
    setErr('')
  }

  const calendar = useMemo(() => {
    return Array.from({ length: days }, (_, index) => {
      const date = new Date(year, month, index + 1)
      const key = dayKey(date)
      const entry = moods[key]
      const mood = MOODS.find((item) => item.id === entry?.id)

      return {
        day: index + 1,
        key,
        mood,
        note: entry?.note || '',
        isToday: key === today,
      }
    })
  }, [days, year, month, moods, today])

  const data = useMemo(() => {
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (13 - index))

      const key = dayKey(date)
      const entry = moods[key]
      const mood = MOODS.find((item) => item.id === entry?.id)

      return {
        date: key,
        day: date.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
        }),
        score: mood?.score ?? 0,
        mood,
      }
    })
  }, [moods])

  const recordedDays = Object.keys(moods).filter((key) => {
    return key.startsWith(`${year}-${String(month + 1).padStart(2, '0')}-`)
  }).length

  return (
    <div className="mx-auto w-full min-w-0 max-w-4xl space-y-8 sm:space-y-12">

      {/* INTRO */}
      <header className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sage">
          YOUR EMOTIONAL JOURNEY
        </p>

        <h1 className="break-words font-display text-[2.5rem] leading-tight text-forest sm:text-5xl lg:text-6xl">
          Feelings, not judgments.
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-forest-light sm:text-base">
          Setiap perasaan punya ruang. Kenali apa yang kamu rasakan
          tanpa perlu menghakimi dirimu sendiri.
        </p>
      </header>

      {/* DAILY CHECK-IN */}
      <section className="min-w-0 rounded-2xl bg-sage-soft p-4 sm:rounded-[1.75rem] sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
          TODAY'S CHECK-IN
        </p>

        <h2 className="mt-3 font-display text-2xl text-forest sm:text-3xl">
          Bagaimana keadaanmu hari ini?
        </h2>

        <p className="mt-2 text-sm text-forest-light">
          Tidak ada perasaan yang salah. Pilih yang paling mendekati
          keadaanmu saat ini.
        </p>

        {todayMood && selectedMood && (
          <div className="mt-5 rounded-xl border border-sage/20 bg-white/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-sage">
              MOOD TERCATAT HARI INI
            </p>

            <div className="mt-2 flex items-center gap-3">
              <span className="text-3xl">{selectedMood.emoji}</span>
              <div>
                <p className="font-bold text-forest">{selectedMood.label}</p>
                {todayMood.note && (
                  <p className="mt-1 text-sm text-forest-light">{todayMood.note}</p>
                )}
              </div>
            </div>

            {(todayMood.activity || todayMood.platform || todayMood.afterSocialMood || todayMood.reason) && (
              <div className="mt-4 space-y-2 border-t border-sand pt-3 text-sm text-forest-light">
                {todayMood.activity && <p><strong>Aktivitas:</strong> {todayMood.activity}</p>}
                {todayMood.platform && <p><strong>Platform:</strong> {todayMood.platform}</p>}
                {todayMood.afterSocialMood && <p><strong>Perasaan setelah membuka media sosial:</strong> {todayMood.afterSocialMood}</p>}
                {todayMood.reason && <p><strong>Hal yang berkaitan:</strong> {todayMood.reason}</p>}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
          {MOODS.map((mood) => {
            const active = sel === mood.id

            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => {
                  setSel(mood.id)
                  setErr('')
                }}
                aria-pressed={active}
                className={`flex min-h-[88px] min-w-0 flex-col items-center justify-center gap-2 rounded-xl border bg-white p-2 transition hover:-translate-y-1 sm:min-h-[100px] sm:rounded-2xl sm:p-3 ${
                  active ? 'border-forest ring-2 ring-sage' : 'border-sand hover:bg-sage-light'
                }`}
              >
                <span className="text-3xl" aria-hidden="true">{mood.emoji}</span>
                <span className="text-center text-xs font-bold text-forest sm:text-sm">
                  {mood.label}
                </span>
              </button>
            )
          })}
        </div>

        {/* DIGITAL ACTIVITY REFLECTION */}
        <div className="mt-8 border-t border-sage/20 pt-6">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
            DIGITAL ACTIVITY REFLECTION
          </p>

          <h3 className="mt-2 font-display text-xl text-forest sm:text-2xl">
            Apa yang kamu alami saat online?
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-forest-light">
            Ceritakan aktivitas digitalmu dan perasaan yang kamu rasakan setelah
            membuka media sosial. Tidak ada jawaban benar atau salah.
          </p>

          <div className="mt-5 space-y-5">
            <label className="block text-sm font-semibold text-forest">
              Aktivitas digital
              <select
                className={fieldClass}
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
              >
                <option value="">Pilih aktivitas (opsional)</option>
                {DIGITAL_ACTIVITIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>

            <Input
              label="Platform yang digunakan (opsional)"
              placeholder="Contoh: Instagram, TikTok, YouTube..."
              value={platform}
              onChange={(e) => {
                setPlatform(e.target.value)
                setErr('')
              }}
            />

            <label className="block text-sm font-semibold text-forest">
              Bagaimana perasaanmu setelah membuka media sosial?
              <select
                className={fieldClass}
                value={afterSocialMood}
                onChange={(e) => setAfterSocialMood(e.target.value)}
              >
                <option value="">Pilih perasaan (opsional)</option>
                {AFTER_SOCIAL_MOODS.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-semibold text-forest">
              Apa yang berkaitan dengan perasaan tersebut?
              <select
                className={fieldClass}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="">Pilih alasan (opsional)</option>
                {REASONS.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>

            <div>
              <Input
                label="Catatan tambahan (opsional)"
                placeholder="Tuliskan hal lain yang ingin kamu ceritakan..."
                value={note}
                onChange={(e) => {
                  setNote(e.target.value)
                  setErr('')
                }}
              />
              <div className="mt-1 flex justify-between text-xs text-sage">
                <span>Ceritakan sedikit tentang pengalamanmu.</span>
                <span>{note.length}/200</span>
              </div>
            </div>
          </div>
        </div>

        {err && (
          <p role="alert" className="mt-3 text-sm font-semibold text-red-700">
            {err}
          </p>
        )}

        <div className="mt-5">
          <Btn onClick={save}>Simpan refleksi hari ini</Btn>
        </div>
      </section>

      {/* MOOD CALENDAR */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              YOUR MOOD CALENDAR
            </p>
            <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
              {monthLabel(now)}.
            </h2>
            <p className="mt-2 text-sm text-forest-light">
              {recordedDays} hari dengan catatan mood bulan ini.
            </p>
          </div>
          <span className="text-xs text-sage">Setiap hari punya cerita.</span>
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-sand bg-white p-2.5 sm:rounded-[1.75rem] sm:p-6">
          <div className="grid grid-cols-7 gap-0.5 sm:gap-2">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2 text-center text-[11px] font-bold text-sage sm:text-sm">
                {day}
              </div>
            ))}

            {Array.from({ length: offset }, (_, index) => (
              <div key={`empty-${index}`} aria-hidden="true" />
            ))}

            {calendar.map((item) => (
              <div
                key={item.key}
                title={item.note || item.mood?.label || `${item.day}`}
                aria-label={`${item.day}, ${item.mood?.label || 'Belum ada catatan'}`}
                className={`flex aspect-square min-w-0 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-lg border text-xs transition sm:rounded-2xl ${
                  item.isToday ? 'border-forest ring-1 ring-forest' : 'border-transparent'
                }`}
                style={{ backgroundColor: item.mood?.color || '#F8F6EF' }}
              >
                {item.mood ? (
                  <>
                    <span className="text-base sm:text-xl">{item.mood.emoji}</span>
                    <span className="text-[10px] font-semibold text-forest sm:text-xs">{item.day}</span>
                  </>
                ) : (
                  <span className="text-xs text-forest-light">{item.day}</span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-sand pt-4">
            <p className="text-xs leading-relaxed text-sage">
              Tanggal dengan emoji menunjukkan mood yang telah kamu simpan.
              Tanggal tanpa emoji belum memiliki catatan.
            </p>
          </div>
        </div>
      </section>

      {/* MOOD HISTORY */}
      <section className="min-w-0 overflow-hidden rounded-2xl bg-sand/70 p-4 sm:rounded-[1.75rem] sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
          YOUR MOOD PATTERN
        </p>

        <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
          Mood over time.
        </h2>

        <p className="mt-2 text-sm text-forest-light">
          Perjalanan catatan mood selama 14 hari terakhir.
        </p>

        <div className="mt-5 h-48 w-full min-w-0 sm:h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 4, left: -25, bottom: 0 }}>
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                tick={{ fontSize: 10, fill: '#668B76' }}
              />
              <YAxis hide domain={[0, 5]} />
              <Bar dataKey="score" radius={[7, 7, 0, 0]} maxBarSize={30}>
                {data.map((entry) => (
                  <Cell key={entry.date} fill={entry.mood?.color || '#D8CFBC'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-sage">
          Tinggi batang mengikuti skor mood yang sudah ditetapkan.
          Hari tanpa catatan tidak memiliki nilai mood.
          Grafik ini membantu melihat catatan, bukan menilai kondisi psikologis.
        </p>
      </section>

      {/* FOOTNOTE */}
      <div className="border-t border-sand pt-5">
        <p className="text-sm leading-relaxed text-forest-light">
          Tidak perlu memaksakan diri untuk selalu merasa baik.
          Mengenali perasaan adalah bagian dari memahami diri sendiri.
        </p>
      </div>
    </div>
  )
}