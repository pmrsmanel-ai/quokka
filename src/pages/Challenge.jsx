import { useState } from 'react'
import {
  Award,
  CalendarDays,
  CheckCircle2,
  Coins,
  Pause,
  Play,
  Sprout,
  Heart,
} from 'lucide-react'
import { Btn, Ghost, Title } from '../components/ui.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { dayKey } from '../lib/util.js'
import CHALLENGES from '../data/challenges.js'

const DEFAULT_STATE = {
  active: null,
  history: [],
  points: 0,
  coins: 0,
}

const DURATIONS = [
  { days: 3, label: '3 hari', reward: 30 },
  { days: 5, label: '5 hari', reward: 60 },
  { days: 7, label: '7 hari', reward: 100 },
]

const BADGES = [
  {
    title: 'Langkah pertama',
    description: 'Selesaikan eksperimen pertamamu.',
    unlocked: (history) => history.length >= 1,
  },
  {
    title: 'Konsisten',
    description: 'Selesaikan tiga eksperimen.',
    unlocked: (history) => history.length >= 3,
  },
  {
    title: 'Pengumpul 100 koin',
    description: 'Kumpulkan minimal 100 koin.',
    unlocked: (_, points, coins) => coins >= 100,
  },
]

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
}

function Progress({ value, total }) {
  const percentage = total > 0 ? Math.min((value / total) * 100, 100) : 0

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

function makeDescription(hobby) {
  return `Luangkan waktu setidaknya 20 menit untuk ${hobby} setiap hari. Nikmati kegiatan tersebut tanpa perlu membagikannya ke media sosial.`
}

function makeChallenges(hobbies) {
  const normalized = [...new Set(
    hobbies
      .filter((item) => typeof item === 'string' && item.trim())
      .map((item) => item.trim())
  )]

  if (normalized.length === 0) {
    return [{
      id: 'personal-discovery',
      hobby: 'aktivitas pilihanmu',
      title: 'Temukan kegiatan yang kamu sukai',
      description: 'Pilih satu kegiatan yang kamu nikmati. Luangkan waktu untuk melakukannya tanpa tergesa-gesa membuka media sosial.',
    }]
  }

  return normalized.map((hobby, index) => ({
    id: `hobby-${index}`,
    hobby,
    title: `Waktu untuk ${hobby}`,
    description: makeDescription(hobby),
  }))
}

export default function Challenge() {
  const [s, setS] = useLocalStorage('quokka:challenge', DEFAULT_STATE)
  const [duration, setDuration] = useState(3)

  const state = {
    ...DEFAULT_STATE,
    ...(s && typeof s === 'object' ? s : {}),
    history: Array.isArray(s?.history) ? s.history : [],
  }

  const active = state.active
  const legacyInfo = CHALLENGES.find((item) => item.id === active?.id)

  // Tantangan baru menyimpan judul dan durasinya sendiri.
  // Tantangan lama tetap dikenali melalui challenges.js.
  const activeInfo = active?.title
    ? active
    : legacyInfo

  const checks = Array.isArray(active?.checks)
    ? [...new Set(active.checks)]
    : []

  const isPaused = active?.status === 'paused'
  const today = dayKey()
  const checkedToday = checks.includes(today)

  const points = Number(state.points) || 0
  const coins = Number(state.coins ?? state.points) || 0

  const [profile] = useLocalStorage('quokka:profile', {})
  const hobbies = Array.isArray(profile?.hobbies) ? profile.hobbies : []
  const personalChallenges = makeChallenges(hobbies)

  const start = (item) => {
    const selectedDuration = DURATIONS.find(
      (option) => option.days === duration
    )

    if (!selectedDuration || active) return

    setS((previous) => ({
      ...DEFAULT_STATE,
      ...(previous || {}),
      coins: Number(previous?.coins ?? previous?.points) || 0,
      active: {
        id: item.id,
        title: item.title,
        description: item.description,
        hobby: item.hobby,
        days: selectedDuration.days,
        rewardCoins: selectedDuration.reward,
        checks: [],
        status: 'active',
        startedAt: today,
      },
    }))
  }

  const pause = () => {
    if (!active) return

    setS((previous) => ({
      ...previous,
      active: { ...previous.active, status: 'paused' },
    }))
  }

  const resume = () => {
    if (!active) return

    setS((previous) => ({
      ...previous,
      active: { ...previous.active, status: 'active' },
    }))
  }

  const recordProgress = () => {
    if (!active || !activeInfo || isPaused || checkedToday) return

    const nextChecks = [...checks, today]
    const totalDays = Number(activeInfo.days) || 1

    if (nextChecks.length >= totalDays) {
      const reward = Number(
        active.rewardCoins ?? active.pts ?? activeInfo.pts
      ) || 0

      const completed = {
        id: active.id,
        title: activeInfo.title,
        hobby: active.hobby || '',
        days: totalDays,
        pts: reward,
        rewardCoins: reward,
        checks: nextChecks,
        startedAt: active.startedAt || nextChecks[0],
        completedAt: today,
      }

      setS((previous) => {
        const previousPoints = Number(previous?.points) || 0
        const previousCoins = Number(
          previous?.coins ?? previous?.points
        ) || 0

        return {
          ...DEFAULT_STATE,
          ...(previous || {}),
          active: null,
          points: previousPoints + reward,
          coins: previousCoins + reward,
          history: [
            completed,
            ...(Array.isArray(previous?.history) ? previous.history : []),
          ],
        }
      })

      return
    }

    setS((previous) => ({
      ...previous,
      active: {
        ...previous.active,
        checks: nextChecks,
      },
    }))
  }

  const progress = activeInfo
    ? Math.min(checks.length, Number(activeInfo.days) || 1)
    : 0

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-4xl gap-7 sm:gap-8">
      <Title sub="Tantangan kecil yang disesuaikan dengan minatmu. Bangun kebiasaan digital yang lebih sadar, satu langkah setiap hari.">
        Self Challenge
      </Title>

      {/* COIN WALLET */}
      <section className="min-w-0 overflow-hidden rounded-2xl bg-sage-soft p-4 sm:rounded-[1.75rem] sm:p-7">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-forest">
              <Coins size={26} />
            </div>
            <div>
              <p className="text-sm text-forest-light">Saldo koinmu</p>
              <p className="font-display text-3xl font-bold text-forest">
                {coins} koin
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white/80 px-4 py-3 text-right">
            <p className="text-xs text-sage">Eksperimen selesai</p>
            <p className="text-xl font-bold text-forest">
              {state.history.length}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-forest-light">
          Selesaikan tantangan untuk mendapatkan koin. Koin dapat digunakan
          untuk membeli aksesori pet ketika Pet Shop tersedia.
        </p>
      </section>

      {/* ACHIEVEMENTS */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
            YOUR ACHIEVEMENTS
          </p>
          <h2 className="mt-2 font-display text-2xl text-forest">
            Setiap langkah berarti.
          </h2>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
          {BADGES.map((badge) => {
            const unlocked = badge.unlocked(
              state.history,
              points,
              coins
            )

            return (
              <article
                key={badge.title}
                className={`min-w-0 rounded-2xl border p-3 sm:p-4 ${
                  unlocked
                    ? 'border-sage/30 bg-sage-soft'
                    : 'border-sand bg-white opacity-70'
                }`}
              >
                <Award size={21} className="text-sage" />
                <h3 className="mt-3 text-sm font-bold text-forest">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-forest-light">
                  {badge.description}
                </p>
                <p className="mt-3 text-xs font-bold text-sage">
                  {unlocked ? 'Tercapai' : 'Belum tercapai'}
                </p>
              </article>
            )
          })}
        </div>
      </section>

      {/* ACTIVE CHALLENGE */}
      {active && activeInfo && (
        <section className="min-w-0 rounded-2xl border border-sage/30 bg-white p-4 sm:rounded-[1.75rem] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-sage">
              {isPaused ? 'TANTANGAN DIJEDA' : 'TANTANGAN BERLANGSUNG'}
            </span>
            <span className="rounded-full bg-sage-soft px-3 py-2 text-xs font-bold text-forest">
              +{active.rewardCoins ?? active.pts ?? activeInfo.pts ?? 0} koin
            </span>
          </div>

          <h2 className="mt-4 break-words font-display text-2xl leading-snug text-forest">
            {activeInfo.title}
          </h2>

          {active.description && (
            <p className="mt-2 text-sm leading-relaxed text-forest-light">
              {active.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-3 text-xs text-sage">
            <span className="flex items-center gap-1">
              <CalendarDays size={15} />
              {activeInfo.days} hari
            </span>
            {active.hobby && (
              <span className="flex items-center gap-1">
                <Heart size={15} />
                Hobi: {active.hobby}
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-2">
            <p className="text-sm font-semibold text-forest">
              {progress} dari {activeInfo.days} hari
            </p>
            <p className="text-xs font-bold text-sage">
              {Math.round((progress / activeInfo.days) * 100)}%
            </p>
          </div>

          <div className="mt-3">
            <Progress value={progress} total={activeInfo.days} />
          </div>

          {isPaused ? (
            <p className="mt-4 text-sm text-forest-light">
              Tantangan sedang dijeda. Progres sebelumnya tetap tersimpan.
            </p>
          ) : checkedToday ? (
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-forest">
              <CheckCircle2 size={17} />
              Progres hari ini sudah dicatat.
            </p>
          ) : (
            <p className="mt-4 text-sm text-forest-light">
              Sudah melakukan kegiatanmu hari ini? Catat progres di sini.
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {isPaused ? (
              <Btn onClick={resume}>
                <Play size={16} /> Lanjutkan
              </Btn>
            ) : (
              <Btn
                onClick={recordProgress}
                disabled={checkedToday}
                className="!bg-forest !text-white hover:!bg-forest-light"
              >
                <CheckCircle2 size={16} />
                {checkedToday ? 'Sudah dicatat hari ini' : 'Catat progres hari ini'}
              </Btn>
            )}

            {!isPaused && (
              <Ghost onClick={pause}>
                <Pause size={16} /> Jeda
              </Ghost>
            )}
          </div>
        </section>
      )}

      {active && !activeInfo && (
        <section className="rounded-2xl border border-coral/30 bg-coral-light p-4 text-sm text-forest">
          Tantangan aktif lama tidak ditemukan dalam daftar. Data progres dan
          riwayat tetap disimpan.
        </section>
      )}

      {/* PERSONAL CHALLENGES */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
            CHALLENGES FOR YOUR INTERESTS
          </p>
          <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
            Pilih kegiatan yang kamu sukai.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-forest-light">
            Tantangan dibuat berdasarkan hobi yang kamu simpan di Digital Diary.
          </p>
        </div>

        <div className="mb-5 rounded-2xl border border-sand bg-white p-4">
          <label className="block text-sm font-semibold text-forest" htmlFor="challenge-duration">
            Tentukan durasi tantangan
          </label>
          <select
            id="challenge-duration"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            disabled={Boolean(active)}
            className="mt-2 min-h-12 w-full min-w-0 rounded-xl border border-sand bg-white px-4 py-3 text-base text-forest outline-none focus:border-sage focus:ring-2 focus:ring-sage/20 disabled:opacity-60"
          >
            {DURATIONS.map((option) => (
              <option key={option.days} value={option.days}>
                {option.label} — hadiah {option.reward} koin
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-sage">
            Semakin panjang durasi yang kamu pilih, semakin besar hadiah koinnya.
          </p>
        </div>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {personalChallenges.map((item) => {
            const isCurrent = active?.id === item.id

            return (
              <article
                key={item.id}
                className={`flex min-w-0 flex-col gap-3 rounded-2xl border p-4 sm:rounded-3xl sm:p-5 ${
                  isCurrent
                    ? 'border-sage bg-sage-soft'
                    : 'border-sand bg-white'
                }`}
              >
                <div className="flex items-center gap-2 text-sage">
                  <Heart size={17} />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {item.hobby}
                  </span>
                </div>

                <h3 className="break-words font-display text-xl leading-snug text-forest">
                  {item.title}
                </h3>

                <p className="text-sm leading-relaxed text-forest-light">
                  {item.description}
                </p>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-sand pt-3 text-sm">
                  <span className="flex items-center gap-2 text-forest-light">
                    <CalendarDays size={16} />
                    {duration} hari
                  </span>
                  <span className="font-bold text-forest">
                    +{DURATIONS.find((option) => option.days === duration)?.reward} koin
                  </span>
                </div>

                <Btn
                  disabled={Boolean(active)}
                  onClick={() => start(item)}
                  className="mt-1"
                >
                  {isCurrent ? 'Sedang dipilih' : 'Mulai tantangan'}
                </Btn>
              </article>
            )
          })}
        </div>
      </section>

      {/* HISTORY */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
            YOUR JOURNEY
          </p>
          <h2 className="mt-2 font-display text-2xl text-forest">
            Riwayat tantangan.
          </h2>
          <p className="mt-1 text-sm text-forest-light">
            Setiap tantangan yang selesai menjadi bagian dari perjalananmu.
          </p>
        </div>

        {state.history.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sand p-6 text-center">
            <Sprout size={28} className="mx-auto text-sage" />
            <p className="mt-3 font-semibold text-forest">
              Belum ada tantangan selesai.
            </p>
            <p className="mt-1 text-sm text-forest-light">
              Mulai dari satu langkah kecil hari ini.
            </p>
          </div>
        ) : (
          <div className="min-w-0 divide-y divide-sand overflow-hidden rounded-2xl border border-sand bg-white px-3 sm:px-4">
            {state.history.map((item, index) => (
              <article
                key={`${item.id}-${item.completedAt || item.date}-${index}`}
                className="flex min-w-0 flex-wrap items-start gap-3 py-4"
              >
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-light">
                  <CheckCircle2 size={19} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-forest">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-forest-light">
                    {item.days || '-'} hari · Selesai {formatDate(item.completedAt || item.date)}
                  </p>
                  {item.startedAt && (
                    <p className="mt-1 text-xs text-forest-light">
                      Dimulai {formatDate(item.startedAt)}
                    </p>
                  )}
                </div>
                <span className="flex shrink-0 items-center gap-1 text-sm font-extrabold text-forest">
                  <Coins size={15} />
                  +{item.rewardCoins ?? item.pts ?? 0}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="border-t border-sand pt-5 text-xs leading-relaxed text-sage">
        Tantangan bukan perlombaan. Kamu boleh memilih langkah yang sesuai
        dengan kemampuan dan waktumu. Jika terlewat satu hari, kamu tetap
        bisa melanjutkan perjalanan.
      </p>
    </div>
  )
}