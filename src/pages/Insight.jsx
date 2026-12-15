import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  Award,
  BookOpen,
  Heart,
  Smartphone,
  Sprout,
  UserRound,
  Compass,
} from 'lucide-react'
import { Note } from '../components/ui.jsx'
import Mascot from '../components/Mascot.jsx'
import { MOODS } from '../data/demo.js'
import { dayKey, rd } from '../lib/util.js'
import CHALLENGES from '../data/challenges.js'

function Metric({ icon: Icon, label, value, description }) {
  return (
    <article className="min-w-0 rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.5rem] sm:p-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-light text-forest">
        <Icon size={20} />
      </div>
      <p className="mt-4 break-words font-display text-3xl text-forest sm:mt-5 sm:text-4xl">{value}</p>
      <h3 className="mt-1 text-sm font-bold text-forest">{label}</h3>
      {description && (
        <p className="mt-1 text-xs leading-relaxed text-sage">{description}</p>
      )}
    </article>
  )
}

function dateRange(length) {
  return Array.from({ length }, (_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (length - 1 - index))

    return {
      key: dayKey(date),
      day: date.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
      }),
    }
  })
}

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function countValues(entries, field) {
  const counts = {}

  entries.forEach((entry) => {
    const value = entry?.[field]
    if (typeof value !== 'string' || !value.trim()) return
    counts[value] = (counts[value] || 0) + 1
  })

  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
}

function PatternList({ title, items, emptyText }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-forest">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 rounded-xl bg-sage-soft p-4 text-sm text-forest-light">
          {emptyText}
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {items.slice(0, 5).map((item) => (
            <div key={item.label}>
              <div className="mb-1 flex min-w-0 flex-wrap items-start justify-between gap-2 text-sm">
                <span className="font-medium text-forest">{item.label}</span>
                <span className="shrink-0 text-xs text-sage">
                  {item.count} catatan
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-sand">
                <div
                  className="h-full rounded-full bg-sage"
                  style={{
                    width: `${(item.count / items[0].count) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const DURATIONS = [
  'Kurang dari 1 jam',
  '1–2 jam',
  '3–4 jam',
  '5–6 jam',
  'Lebih dari 6 jam',
]

export default function Insight() {
  const diary = rd('quokka:diary', [])
  const moods = rd('quokka:moods', {})
  const profile = rd('quokka:profile', {}) || {}
  const baseline = rd('quokka:baseline', {}) || {}
  const challenge = rd('quokka:challenge', {})

  const today = dayKey()
  const week = useMemo(() => dateRange(7), [today])
  const month = useMemo(() => dateRange(30), [today])

  const weekKeys = week.map((item) => item.key)
  const monthKeys = month.map((item) => item.key)

  const safeDiary = Array.isArray(diary) ? diary : []
  const safeMoods = moods && typeof moods === 'object' ? moods : {}

  const weeklyDiary = safeDiary.filter((item) => weekKeys.includes(item.date))
  const monthlyDiary = safeDiary.filter((item) => monthKeys.includes(item.date))

  const weeklyMoodEntries = weekKeys
    .map((key) => safeMoods[key])
    .filter(Boolean)

  const monthlyMoodEntries = monthKeys
    .map((key) => safeMoods[key])
    .filter(Boolean)

  const moodValues = weeklyMoodEntries
    .map((entry) => MOODS.find((mood) => mood.id === entry.id))
    .filter(Boolean)

  const averageMood = moodValues.length
    ? (
        moodValues.reduce((total, mood) => total + mood.score, 0) /
        moodValues.length
      ).toFixed(1)
    : null

  const reflectionDays = new Set(weeklyDiary.map((item) => item.date)).size
  const monthlyReflectionDays = new Set(monthlyDiary.map((item) => item.date)).size

  const pressured = weeklyDiary.filter((item) => item.after === 'Tertekan').length
  const leftBehind = weeklyDiary.filter(
    (item) => item.left === 'Ya' || item.left === 'Sedikit'
  ).length

  const chartData = week.map((item) => ({
    day: item.day,
    count: weeklyDiary.filter((entry) => entry.date === item.key).length,
    date: item.key,
  }))

  const moodDistribution = MOODS.map((mood) => ({
    id: mood.id,
    label: mood.label,
    count: monthlyMoodEntries.filter((entry) => entry.id === mood.id).length,
    color: mood.color,
  })).filter((item) => item.count > 0)

  const digitalEntries = monthlyMoodEntries.filter((entry) =>
    entry.activity || entry.platform || entry.afterSocialMood || entry.reason
  )

  const activities = countValues(digitalEntries, 'activity')
  const platforms = countValues(digitalEntries, 'platform')
  const afterSocialPatterns = countValues(digitalEntries, 'afterSocialMood')
  const triggers = countValues(digitalEntries, 'reason')

  const history = Array.isArray(challenge?.history) ? challenge.history : []
  const activeChallenge = challenge?.active
  const activeChallengeInfo = CHALLENGES.find(
    (item) => item.id === activeChallenge?.id
  )
  const challengePoints = Number(challenge?.points) || 0

  const hasProfile = Boolean(
    profile.name || profile.age || profile.hobbies?.length || profile.habits?.length
  )
  const hasBaseline = Boolean(
    baseline.dailyDuration || baseline.platforms?.length || baseline.otherPlatform
  )

  const hasData =
    weeklyDiary.length > 0 ||
    weeklyMoodEntries.length > 0 ||
    monthlyDiary.length > 0 ||
    monthlyMoodEntries.length > 0 ||
    history.length > 0 ||
    Boolean(activeChallenge) ||
    hasProfile ||
    hasBaseline

  const selectedDuration = DURATIONS.includes(baseline.dailyDuration)
    ? baseline.dailyDuration
    : baseline.dailyDuration

  return (
    <div className="mx-auto w-full min-w-0 max-w-4xl space-y-8 sm:space-y-12">
      <header className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sage">
          PERSONAL DIGITAL PATTERNS
        </p>
        <h1 className="break-words font-display text-[2.4rem] leading-tight text-forest sm:text-5xl lg:text-6xl">
          Little things you notice.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-forest-light sm:text-base">
          Kenali kebiasaan digital dan perasaanmu melalui catatan yang kamu buat.
          Tidak perlu membandingkan perjalananmu dengan siapa pun.
        </p>
      </header>

      <section className="min-w-0 overflow-hidden rounded-2xl bg-sage-soft p-4 sm:rounded-[1.75rem] sm:p-8">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Mascot size={64} mood="calm" className="shrink-0 sm:!w-[75px] sm:!h-[75px]" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-sage">
              YOUR REFLECTION JOURNEY
            </p>
            <h2 className="mt-2 min-w-0 break-words font-display text-xl leading-snug text-forest sm:text-3xl">
              Setiap catatan memberimu kesempatan untuk mengenal diri sendiri.
            </h2>
          </div>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-forest-light">
          Rangkuman ini dibuat dari profil, kebiasaan digital awal, jurnal,
          dan catatan mood yang kamu simpan. QUOKKA tidak melacak aktivitas
          media sosialmu secara otomatis.
        </p>
      </section>

      {!hasData ? (
        <section className="rounded-[1.75rem] border border-dashed border-sand bg-white p-7 text-center sm:p-10">
          <BookOpen size={35} className="mx-auto text-sage" />
          <h2 className="mt-4 font-display text-2xl text-forest">
            Your story is still unfolding.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-forest-light">
            Belum ada catatan yang bisa dirangkum. Mulailah dengan melengkapi
            profil, mencatat kebiasaan digital, menulis jurnal, atau mencatat mood.
          </p>
        </section>
      ) : (
        <>
          {/* PERSONAL PROFILE */}
          <section>
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
                YOUR PERSONAL PROFILE
              </p>
              <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
                Tentang dirimu.
              </h2>
            </div>

            <div className="min-w-0 overflow-hidden rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.75rem] sm:p-7">
              <div className="flex items-center gap-3">
                <UserRound size={22} className="text-sage" />
                <p className="font-bold text-forest">
                  {profile.name || 'Profil pengguna'}
                </p>
              </div>

              <div className="mt-4 grid min-w-0 grid-cols-2 gap-2 sm:gap-3">
                <div className="rounded-xl bg-sage-soft p-4">
                  <p className="text-xs text-sage">Usia</p>
                  <p className="mt-1 font-semibold text-forest">
                    {profile.age ? `${profile.age} tahun` : 'Belum diisi'}
                  </p>
                </div>
                <div className="rounded-xl bg-sage-soft p-4">
                  <p className="text-xs text-sage">Jenjang</p>
                  <p className="mt-1 font-semibold text-forest">
                    {profile.level || 'Belum diisi'}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs font-bold text-sage">HOBI DAN MINAT</p>
                  {Array.isArray(profile.hobbies) && profile.hobbies.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {profile.hobbies.map((item) => (
                        <span key={item} className="rounded-full bg-sand px-3 py-2 text-sm text-forest">
                          {item}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-sm text-forest-light">Belum ada hobi yang dicatat.</p>
                  )}
                </div>

                <div>
                  <p className="text-xs font-bold text-sage">KEBIASAAN SEHARI-HARI</p>
                  {Array.isArray(profile.habits) && profile.habits.length > 0 ? (
                    <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-forest-light">
                      {profile.habits.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  ) : (
                    <p className="mt-1 text-sm text-forest-light">Belum ada kebiasaan yang dicatat.</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* DIGITAL BASELINE */}
          <section className="min-w-0 overflow-hidden rounded-2xl bg-sage-soft p-4 sm:rounded-[1.75rem] sm:p-7">
            <div className="flex items-center gap-3">
              <Smartphone size={23} className="text-forest" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
                  YOUR DIGITAL BASELINE
                </p>
                <h2 className="mt-1 font-display text-2xl text-forest">
                  Titik awal kebiasaan digital.
                </h2>
              </div>
            </div>

            {hasBaseline ? (
              <>
                <div className="mt-5 rounded-2xl bg-white p-5">
                  <p className="text-xs text-sage">Perkiraan durasi penggunaan sebelum QUOKKA</p>
                  <p className="mt-2 font-display text-3xl text-forest">
                    {selectedDuration || 'Belum dicatat'}
                  </p>
                  {baseline.recordedAt && (
                    <p className="mt-2 text-xs text-sage">
                      Dicatat pada {formatDate(baseline.recordedAt)}.
                    </p>
                  )}
                </div>

                <div className="mt-5">
                  <p className="text-sm font-bold text-forest">Platform yang biasa digunakan</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(Array.isArray(baseline.platforms) ? baseline.platforms : [])
                      .concat(baseline.otherPlatform ? [baseline.otherPlatform] : [])
                      .map((item) => (
                        <span key={item} className="rounded-full border border-sage/20 bg-white px-3 py-2 text-sm text-forest">
                          {item}
                        </span>
                      ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-forest-light">
                Belum ada data kebiasaan digital awal. Kamu bisa mengisinya melalui Digital Diary.
              </p>
            )}

            <p className="mt-4 text-xs leading-relaxed text-sage">
              Data ini merupakan perkiraan yang kamu isi sendiri sebelum menggunakan QUOKKA,
              bukan hasil pengukuran atau pelacakan perangkat.
            </p>
          </section>

          {/* WEEKLY OVERVIEW */}
          <section>
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
                YOUR WEEKLY OVERVIEW
              </p>
              <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
                Your reflections, at a glance.
              </h2>
              <p className="mt-2 text-sm text-forest-light">
                Ringkasan tujuh hari terakhir.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Metric
                icon={BookOpen}
                label="Hari berefleksi"
                value={`${reflectionDays}/7`}
                description="Hari dengan jurnal tersimpan."
              />
              <Metric
                icon={Heart}
                label="Rata-rata mood"
                value={averageMood ?? '—'}
                description="Skala catatan mood 1–5."
              />
              <Metric
                icon={Activity}
                label="Jurnal terasa tertekan"
                value={pressured}
                description="Catatan dengan pilihan Tertekan."
              />
              <Metric
                icon={Compass}
                label="Merasa tertinggal"
                value={leftBehind}
                description="Catatan dengan jawaban Ya atau Sedikit."
              />
            </div>
          </section>

          {/* 30 DAYS */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.75rem] sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              YOUR LAST 30 DAYS
            </p>
            <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
              A wider perspective.
            </h2>
            <p className="mt-2 text-sm text-forest-light">
              Gambaran aktivitas refleksimu selama tiga puluh hari terakhir.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-sage-soft p-4">
                <p className="text-xs text-sage">Hari menulis jurnal</p>
                <p className="mt-2 font-display text-3xl text-forest">
                  {monthlyReflectionDays}
                </p>
              </div>
              <div className="rounded-2xl bg-sage-soft p-4">
                <p className="text-xs text-sage">Catatan mood</p>
                <p className="mt-2 font-display text-3xl text-forest">
                  {monthlyMoodEntries.length}
                </p>
              </div>
            </div>
          </section>

          {/* JOURNAL ACTIVITY */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.75rem] sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              JOURNAL ACTIVITY
            </p>
            <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
              Your writing rhythm.
            </h2>
            <p className="mt-2 text-sm text-forest-light">
              Jumlah jurnal yang kamu tulis setiap hari.
            </p>

            <div className="mt-5 h-48 w-full min-w-0 sm:h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#668B76' }}
                  />
                  <YAxis hide allowDecimals={false} domain={[0, 'auto']} />
                  <Tooltip
                    formatter={(value) => [`${value} jurnal`, 'Jumlah']}
                    labelFormatter={(label) => `Hari ${label}`}
                  />
                  <Bar dataKey="count" radius={[7, 7, 0, 0]} maxBarSize={38}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.date}
                        fill={entry.count > 0 ? '#668B76' : '#D8E5D9'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-sage">
              Grafik menunjukkan jumlah jurnal, bukan ukuran kualitas atau konsistensi dirimu.
            </p>
          </section>

          {/* MOOD DISTRIBUTION */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.75rem] sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              MOOD NOTES
            </p>
            <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
              Feelings in your records.
            </h2>
            <p className="mt-2 text-sm text-forest-light">
              Sebaran catatan mood selama tiga puluh hari terakhir.
            </p>

            {moodDistribution.length === 0 ? (
              <p className="mt-5 rounded-2xl bg-sage-soft p-4 text-sm text-forest-light">
                Belum ada catatan mood dalam periode ini.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {moodDistribution.map((item) => (
                  <div key={item.id}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="font-semibold text-forest">{item.label}</span>
                      <span className="text-sage">{item.count} catatan</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-sand">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(item.count / monthlyMoodEntries.length) * 100}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-5 text-xs leading-relaxed text-sage">
              Sebaran ini tidak menentukan apakah suatu perasaan baik atau buruk.
              Semua perasaan layak dikenali.
            </p>
          </section>

          {/* DIGITAL ACTIVITY PATTERNS */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.75rem] sm:p-7">
            <div className="flex items-center gap-3">
              <Activity size={23} className="text-sage" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
                  DIGITAL ACTIVITY PATTERNS
                </p>
                <h2 className="mt-1 font-display text-2xl text-forest">
                  Kebiasaan yang tercatat.
                </h2>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-forest-light">
              Berikut rangkuman aktivitas digital yang kamu catat melalui Mood Tracker
              selama tiga puluh hari terakhir.
            </p>

            {digitalEntries.length === 0 ? (
              <p className="mt-5 rounded-xl bg-sage-soft p-4 text-sm text-forest-light">
                Belum ada refleksi aktivitas digital yang cukup untuk ditampilkan.
                Catat aktivitas, platform, dan perasaanmu melalui Mood Tracker.
              </p>
            ) : (
              <div className="mt-6 grid gap-7 sm:grid-cols-2">
                <PatternList
                  title="Aktivitas digital"
                  items={activities}
                  emptyText="Belum ada aktivitas yang dicatat."
                />
                <PatternList
                  title="Platform yang digunakan"
                  items={platforms}
                  emptyText="Belum ada platform yang dicatat."
                />
              </div>
            )}
          </section>

          {/* EMOTIONAL TRIGGERS */}
          <section className="min-w-0 overflow-hidden rounded-2xl bg-sand/70 p-4 sm:rounded-[1.75rem] sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              EMOTIONAL REFLECTION
            </p>
            <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
              Perasaan dan pengalaman digital.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-forest-light">
              Hal-hal yang paling sering kamu pilih ketika mencatat perasaan
              setelah membuka media sosial.
            </p>

            <div className="mt-6 grid gap-7 sm:grid-cols-2">
              <PatternList
                title="Perasaan setelah membuka media sosial"
                items={afterSocialPatterns}
                emptyText="Belum ada perasaan yang dicatat."
              />
              <PatternList
                title="Hal yang berkaitan dengan perasaan"
                items={triggers}
                emptyText="Belum ada alasan yang dicatat."
              />
            </div>

            <p className="mt-5 border-t border-sand pt-4 text-xs leading-relaxed text-sage">
              Pola ini menunjukkan pengalaman yang kamu laporkan sendiri.
              Pola tersebut tidak membuktikan bahwa aktivitas digital menjadi
              penyebab suatu perasaan.
            </p>
          </section>

          {/* CHALLENGES */}
          <section className="min-w-0 overflow-hidden rounded-2xl bg-sage-soft p-4 sm:rounded-[1.75rem] sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-forest">
                <Sprout size={22} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
                  DIGITAL EXPERIMENTS
                </p>
                <h2 className="mt-1 font-display text-2xl text-forest">
                  Small steps, meaningful progress.
                </h2>
              </div>
            </div>

            <div className="mt-5 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4">
              <div>
                <p className="text-xs text-sage">Total poin eksperimen</p>
                <p className="mt-1 text-2xl font-extrabold text-forest">
                  {challengePoints} poin
                </p>
              </div>
              <Award size={27} className="text-sage" />
            </div>

            {activeChallengeInfo ? (
              <div className="mt-4 rounded-2xl bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-sage">
                  {activeChallenge.status === 'paused' ? 'Eksperimen dijeda' : 'Eksperimen berlangsung'}
                </p>
                <p className="mt-2 font-bold text-forest">
                  {activeChallengeInfo.title}
                </p>
                <p className="mt-1 text-sm text-forest-light">
                  {Array.isArray(activeChallenge.checks)
                    ? [...new Set(activeChallenge.checks)].length
                    : 0} dari {activeChallengeInfo.days} hari tercatat.
                </p>
              </div>
            ) : history.length > 0 ? (
              <div className="mt-4 rounded-2xl bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-sage">
                  Eksperimen terakhir selesai
                </p>
                <p className="mt-2 font-bold text-forest">{history[0].title}</p>
                <p className="mt-1 text-sm text-forest-light">
                  Selesai {formatDate(history[0].completedAt || history[0].date)}.
                </p>
              </div>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-forest-light">
                Belum ada eksperimen yang dimulai. Kamu bisa memilih langkah kecil kapan pun siap.
              </p>
            )}
          </section>

          {/* PERSONAL REFLECTION */}
          <section className="min-w-0 overflow-hidden rounded-2xl bg-sand/70 p-4 sm:rounded-[1.75rem] sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              A NOTE FOR YOURSELF
            </p>
            <h2 className="mt-3 font-display text-2xl leading-snug text-forest sm:text-3xl">
              Your experiences deserve to be understood.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-forest-light">
              Dalam tujuh hari terakhir kamu menyimpan {weeklyDiary.length} jurnal
              dan {weeklyMoodEntries.length} catatan mood.
              {averageMood
                ? ` Rata-rata skor dari catatan mood tersebut adalah ${averageMood} dari 5.`
                : ' Belum cukup catatan mood untuk menghitung rata-rata.'}
              {' '}Angka-angka ini hanya menggambarkan apa yang tercatat,
              bukan menjelaskan penyebab perasaanmu.
            </p>
          </section>
        </>
      )}

      <div className="border-t border-sand pt-5">
        <p className="text-sm leading-relaxed text-forest-light">
          Insight ini dibuat dari catatan yang kamu simpan. Ini bukan penilaian
          psikologis atau diagnosis. Kamu tetap yang paling memahami pengalamanmu sendiri.
        </p>
      </div>

      <Note />
    </div>
  )
}