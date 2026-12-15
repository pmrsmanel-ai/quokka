import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis } from 'recharts'
import Mascot from '../components/Mascot.jsx'
import Icon from '../components/Icon.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { MOODS, NAV } from '../data/demo.js'
import { dayKey as todayKey } from '../lib/util.js'
import CHALLENGES from '../data/challenges.js'

function greeting() {
  const h = new Date().getHours()
  if (h < 11) return 'Selamat pagi'
  if (h < 15) return 'Selamat siang'
  if (h < 19) return 'Selamat sore'
  return 'Selamat malam'
}

function SectionLabel({ children }) {
  return (
    <p className="text-xs font-bold uppercase tracking-[0.16em] text-sage">
      {children}
    </p>
  )
}

function Progress({ value, total }) {
  const percentage = total > 0
    ? Math.min((value / total) * 100, 100)
    : 0

  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-sand"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <div
        className="h-full rounded-full bg-sage transition-all duration-500"
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}

export default function Dashboard() {
  const [profile] = useLocalStorage('quokka:profile', { name: '' })

  const [moods, setMoods] = useLocalStorage('quokka:moods', {})
  const [diary] = useLocalStorage('quokka:diary', [])
  const [challenge] = useLocalStorage(
    'quokka:challenge',
    { active: null, history: [], points: 0 }
  )

  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const today = todayKey()
  const current = moods[today]

  const currentMood = MOODS.find(
    (m) => m.id === current?.id
  )

  const saveMood = (id) => {
    if (note.length > 200) {
      setError('Catatan maksimal 200 karakter.')
      return
    }

    setError('')

    setMoods({
      ...moods,
      [today]: {
        id,
        note: note.trim(),
      },
    })

    setNote('')
  }

  const diaryStats = useMemo(() => {
    const start = new Date()
    start.setDate(start.getDate() - 6)

    const startKey = todayKey(start)

    const days = new Set(
      diary
        .filter((item) => item.date >= startKey && item.date <= today)
        .map((item) => item.date)
    )

    return { done: days.size, total: 7 }
  }, [diary, today])

  const week = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))

      const key = todayKey(date)
      const mood = moods[key]
      const moodInfo = MOODS.find((m) => m.id === mood?.id)

      return {
        date: key,
        day: key === today
          ? 'Hari ini'
          : date.toLocaleDateString('id-ID', { weekday: 'short' }),
        score: moodInfo?.score ?? 0,
      }
    })
  }, [moods, today])

  const activeChallenge = challenge?.active

  const challengeInfo = CHALLENGES.find(
    (item) => item.id === activeChallenge?.id
  )

  const challengeDone = Array.isArray(activeChallenge?.checks)
    ? [...new Set(activeChallenge.checks)].length
    : 0

  const challengeTotal = challengeInfo?.days ?? 0
  const challengePaused = activeChallenge?.status === 'paused'
  const lastCompletedExperiment = Array.isArray(challenge?.history)
    ? challenge.history[0]
    : null
  const challengePoints = Number(challenge?.points) || 0
  const name = profile.name || 'Teman'

  const exploreNav = NAV.filter((n) => n.to !== '/dashboard')

  return (
    <div className="min-w-0 space-y-8 sm:space-y-12">

      {/* PERSONAL GREETING */}
      <section className="relative min-w-0 overflow-hidden rounded-[1.5rem] bg-sage-soft px-4 py-5 sm:rounded-[1.75rem] sm:px-8 sm:py-7">
        <div className="relative z-10 flex min-w-0 items-center gap-2 sm:gap-6">
          <div className="min-w-0 flex-1">
            <SectionLabel>YOUR PERSONAL SPACE</SectionLabel>

            <h1 className="mt-2 break-words font-display text-[1.7rem] leading-tight text-forest sm:text-4xl lg:text-[2.75rem]">
              {greeting()},
              <span className="block">{name}.</span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-forest-light sm:text-base">
              {currentMood
                ? `Hari ini kamu mencatat perasaan ${currentMood.label.toLowerCase()}. Terima kasih sudah memberi ruang untuk dirimu sendiri.`
                : 'Bagaimana hubunganmu dengan dunia digital hari ini? Tidak perlu terburu-buru menjawab.'}
            </p>
          </div>

          <div className="shrink-0">
            <Mascot
              size={76}
              mood="happy"
              className="!h-[76px] !w-[76px] sm:!h-[120px] sm:!w-[120px]"
            />
          </div>
        </div>

        <div className="absolute -bottom-12 -right-12 h-36 w-36 rounded-full bg-sage/10 sm:h-44 sm:w-44" />
      </section>

      {/* DAILY REFLECTION */}
      <section className="grid gap-5 border-b border-sand pb-8 sm:pb-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
        <div>
          <SectionLabel>A MOMENT TO REFLECT</SectionLabel>

          <h2 className="mt-3 max-w-3xl font-display text-2xl leading-snug text-forest sm:text-3xl lg:text-4xl">
            Apakah kamu membuka media sosial karena ingin, atau karena takut tertinggal?
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-forest-light">
            Terkadang kita perlu berhenti sejenak untuk memahami alasan
            di balik kebiasaan digital kita.
          </p>

          <Link
            to="/diary"
            className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-bold text-forest transition hover:text-sage"
          >
            Mulai refleksi
            <Icon name="ArrowUpRight" size={17} />
          </Link>
        </div>

        <div className="border-l-2 border-sage/40 pl-5 lg:ml-4">
          <p className="font-display text-xl italic leading-relaxed text-forest">
            "Take a little pause."
          </p>
          <p className="mt-2 text-sm leading-relaxed text-forest-light">
            Tidak harus selalu online untuk tetap terhubung.
          </p>
        </div>
      </section>
      {/* MOOD CHECK-IN */}
      <section className="border-y border-sand py-8 sm:py-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel>DAILY CHECK-IN</SectionLabel>
            <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
              Check in with yourself.
            </h2>
            <p className="mt-2 text-sm text-forest-light">
              Bagaimana perasaanmu hari ini?
            </p>
          </div>

          <Link
            to="/mood"
            className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-sage hover:text-forest"
          >
            Riwayat mood
            <Icon name="ArrowUpRight" size={16} />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
          {MOODS.map((m) => {
            const selected = current?.id === m.id

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => saveMood(m.id)}
                aria-pressed={selected}
                className={`flex min-h-[88px] min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border px-1.5 py-3 transition hover:-translate-y-1 sm:min-h-[100px] sm:p-3 ${
                  selected
                    ? 'border-forest bg-sage-light ring-2 ring-sage'
                    : 'border-sand bg-white hover:bg-sage-soft'
                }`}
              >
                <span className="text-3xl" aria-hidden="true">
                  {m.emoji}
                </span>
                <span className="text-center text-xs font-bold text-forest sm:text-sm">
                  {m.label}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-5">
          <label
            htmlFor="mood-note"
            className="text-sm font-semibold text-forest"
          >
            Catatan singkat <span className="font-normal text-sage">(opsional)</span>
          </label>

          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="mood-note"
              value={note}
              maxLength={201}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Apa yang ingin kamu ceritakan hari ini?"
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-sand bg-white px-4 py-3 text-base text-forest outline-none transition placeholder:text-sage/70 focus:border-sage focus:ring-2 focus:ring-sage/20"
            />

            <span className="self-end text-xs text-sage sm:self-center">
              {note.length}/200
            </span>
          </div>

          {error && (
            <p role="alert" className="mt-2 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}

          {current?.note && (
            <p className="mt-3 rounded-xl bg-sage-soft px-4 py-3 text-sm leading-relaxed text-forest-light">
              Catatan hari ini: &ldquo;{current.note}&rdquo;</p>
          )}

          <p className="mt-2 text-xs text-sage">
            Pilih perasaan untuk menyimpannya. Catatan dapat ditambahkan
            bersamaan dengan pilihan mood.
          </p>
        </div>
      </section>

      {/* YOUR DIGITAL JOURNEY */}
      <section>
        <div className="mb-6">
          <SectionLabel>YOUR DIGITAL JOURNEY</SectionLabel>
          <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
            Small steps matter.
          </h2>
          <p className="mt-2 text-sm text-forest-light">
            Setiap refleksi adalah langkah untuk mengenal dirimu.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {/* DIARY */}
          <article className="rounded-[1.75rem] border border-sand bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-light text-forest">
                <Icon name="BookOpen" size={22} />
              </div>
              <span className="text-xs font-semibold text-sage">
                LAST 7 DAYS
              </span>
            </div>

            <h3 className="mt-5 font-display text-2xl text-forest">
              Your journal
            </h3>

            <p className="mt-2 text-sm text-forest-light">
              Kamu sudah menulis jurnal pada {diaryStats.done} dari 7 hari terakhir.
            </p>

            <div className="mt-5">
              <div className="mb-2 flex justify-between text-xs font-bold text-forest">
                <span>Reflection days</span>
                <span>{diaryStats.done}/7</span>
              </div>
              <Progress value={diaryStats.done} total={7} />
            </div>

            <Link
              to="/diary"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-forest hover:text-sage"
            >
              Buka Digital Diary
              <Icon name="ArrowUpRight" size={16} />
            </Link>
          </article>

          {/* CHALLENGE */}
          <article className="rounded-[1.75rem] border border-sand bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral-light text-forest">
                <Icon name="Sprout" size={22} />
              </div>
              <span className="text-xs font-semibold text-sage">
                YOUR EXPERIMENT
              </span>
            </div>

            <h3 className="mt-5 font-display text-2xl text-forest">
              Digital experiment
            </h3>

            {challengeInfo ? (
              <>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-sm leading-relaxed text-forest-light">
                    {challengeInfo.title}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    challengePaused
                      ? 'bg-sand text-ink-soft'
                      : 'bg-sage-light text-forest'
                  }`}>
                    {challengePaused ? 'DIJEDA' : 'BERLANGSUNG'}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs font-bold text-forest">
                    <span>Progress</span>
                    <span>{challengeDone}/{challengeTotal} hari</span>
                  </div>
                  <Progress value={challengeDone} total={challengeTotal} />
                </div>

                <p className="mt-3 text-xs text-sage">
                  {challengePaused
                    ? 'Eksperimenmu sedang dijeda. Kamu bisa melanjutkannya kapan saja.'
                    : 'Pelan-pelan saja. Setiap langkah tetap berarti.'}
                </p>
              </>
            ) : (
              <div className="mt-2">
                {lastCompletedExperiment ? (
                  <>
                    <p className="text-sm font-bold text-forest">
                      Eksperimen terakhir selesai
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-forest-light">
                      {lastCompletedExperiment.title}
                    </p>
                    <p className="mt-2 text-xs text-sage">
                      Total {challengePoints} poin telah terkumpul.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm leading-relaxed text-forest-light">
                      Belum ada eksperimen aktif. Mulai dari satu kebiasaan
                      digital kecil yang ingin kamu coba.
                    </p>
                    <p className="mt-2 text-xs text-sage">
                      {challengePoints} poin terkumpul sejauh ini.
                    </p>
                  </>
                )}
              </div>
            )}

            <p className="mt-4 text-xs font-semibold text-sage">
              {challengePoints} poin terkumpul dari eksperimenmu.
            </p>

            <Link
              to="/challenge"
              className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-forest hover:text-sage"
            >
              {challengeInfo
                ? challengePaused ? 'Lanjutkan eksperimen' : 'Lihat eksperimen'
                : 'Jelajahi eksperimen'}
              <Icon name="ArrowUpRight" size={16} />
            </Link>
          </article>
        </div>
      </section>

      {/* MOOD CHART */}
      <section className="min-w-0 overflow-hidden rounded-[1.5rem] bg-sage-soft p-4 sm:rounded-[1.75rem] sm:p-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel>YOUR EMOTIONAL NOTES</SectionLabel>
            <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
              Mood over time.
            </h2>
            <p className="mt-2 text-sm text-forest-light">
              Catatan mood selama tujuh hari terakhir.
            </p>
          </div>

          <Link
            to="/mood"
            className="inline-flex items-center gap-1 text-sm font-bold text-forest hover:text-sage"
          >
            Lihat detail
            <Icon name="ArrowUpRight" size={16} />
          </Link>
        </div>

        <div className="mt-5 h-44 w-full min-w-0 sm:h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={week}
              margin={{ top: 10, right: 5, left: -25, bottom: 0 }}
            >
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                interval={0}
                tick={{
                  fontSize: 10,
                  fill: '#668B76',
                }}
              />

              <Bar
                dataKey="score"
                radius={[7, 7, 0, 0]}
                maxBarSize={34}
              >
                {week.map((d) => (
                  <Cell
                    key={d.date}
                    fill={d.score ? '#668B76' : '#D8E5D9'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-sage">
          Grafik berdasarkan catatan mood yang kamu simpan.
          Hari tanpa catatan ditampilkan tanpa nilai.
        </p>
      </section>



    </div>
  )
}

