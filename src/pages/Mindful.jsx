import { useEffect, useRef, useState } from 'react'
import {
  Wind,
  Flower2,
  Sprout,
  Smartphone,
  Palette,
  NotebookPen,
  ArrowRight,
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Pause,
  Play,
  Check,
} from 'lucide-react'

import { Title } from '../components/ui.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { dayKey } from '../lib/util.js'

const ACTS = [
  {
    id: 'napas',
    title: 'Latihan pernapasan',
    description: 'Berhenti sejenak dan atur napas dengan perlahan.',
    duration: '1-3 menit',
    icon: Wind,
    breath: true,
    steps: [],
  },
  {
    id: 'relaks',
    title: 'Relaksasi sederhana',
    description: 'Lepaskan ketegangan kecil yang mungkin kamu rasakan.',
    duration: '2 menit',
    icon: Flower2,
    steps: [
      'Duduk nyaman dan turunkan bahumu.',
      'Kencangkan kepalan tangan selama 5 detik, lalu lepaskan.',
      'Kendurkan rahang dan dahi.',
      'Tarik napas pelan tiga kali.',
    ],
  },
  {
    id: 'grounding',
    title: 'Grounding 5-4-3-2-1',
    description: 'Kembali memperhatikan hal-hal di sekitarmu.',
    duration: '3 menit',
    icon: Sprout,
    steps: [
      'Sebutkan 5 benda yang kamu lihat.',
      'Sentuh 4 benda dan rasakan teksturnya.',
      'Dengarkan 3 suara di sekitarmu.',
      'Cari 2 aroma di sekitarmu.',
      'Rasakan 1 hal di mulutmu, lalu tarik napas.',
    ],
  },
  {
    id: 'jeda',
    title: 'Jeda dari media sosial',
    description: 'Berikan perhatianmu kesempatan untuk beristirahat.',
    duration: '5 menit',
    icon: Smartphone,
    steps: [
      'Letakkan ponsel di tempat yang tidak terjangkau.',
      'Minum segelas air.',
      'Lihat ke luar jendela selama 2 menit.',
      'Kembali menggunakan ponsel hanya jika kamu memang ingin.',
    ],
  },
  {
    id: 'kreatif',
    title: 'Aktivitas kreatif',
    description: 'Lakukan sesuatu tanpa perlu menilai hasilnya.',
    duration: '3 menit',
    icon: Palette,
    steps: [
      'Ambil kertas dan pena.',
      'Gambar apa pun selama 3 menit tanpa menilainya.',
      'Beri judul pada gambarmu.',
    ],
  },
  {
    id: 'refleksi',
    title: 'Refleksi singkat',
    description: 'Luangkan waktu untuk mendengarkan dirimu sendiri.',
    duration: '2 menit',
    icon: NotebookPen,
    steps: [
      'Apa yang kamu rasakan sekarang?',
      'Apa satu hal kecil yang membuatmu lega hari ini?',
      'Apa yang ingin kamu berikan pada dirimu sendiri?',
    ],
  },
]

const PHASES = [
  { label: 'Tarik napas', duration: 4, scale: 1.25 },
  { label: 'Tahan', duration: 4, scale: 1.25 },
  { label: 'Hembuskan', duration: 6, scale: 0.85 },
]

function ActivityCard({ activity, onSelect }) {
  const Icon = activity.icon

  return (
    <button
      type="button"
      onClick={() => onSelect(activity)}
      className="group flex h-full min-w-0 flex-col rounded-3xl border border-sand bg-white p-4 text-left sm:p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sage hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sage-light sm:h-16 sm:w-16 text-forest">
          <Icon size={32} strokeWidth={1.7} />
        </span>

        <span className="rounded-full bg-ivory px-3 py-1 text-xs font-semibold text-ink-soft">
          {activity.duration}
        </span>
      </div>

      <h3 className="mt-4 font-heading text-lg font-bold text-forest sm:mt-5 sm:text-xl">
        {activity.title}
      </h3>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
        {activity.description}
      </p>

      <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-sage transition group-hover:text-forest">
        Mulai aktivitas
        <ArrowRight size={16} />
      </span>
    </button>
  )
}

function BreathExercise({ onComplete }) {
  const [running, setRunning] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    if (!running) return undefined

    const timer = window.setInterval(() => {
      setElapsed(value => value + 1)
    }, 1000)

    return () => window.clearInterval(timer)
  }, [running])

  const position = elapsed % 14

  let phaseIndex = 0
  if (position >= 4 && position < 8) phaseIndex = 1
  if (position >= 8) phaseIndex = 2

  const phase = PHASES[phaseIndex]

  const phaseElapsed =
    phaseIndex === 0 ? position :
    phaseIndex === 1 ? position - 4 :
    position - 8

  const remaining = phase.duration - phaseElapsed
  const cycles = Math.floor(elapsed / 14)

  const toggleSound = async () => {
    if (soundEnabled) {
      setSoundEnabled(false)
      return
    }

    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext

      if (!AudioContextClass) {
        alert('Browser tidak mendukung pemutaran suara.')
        return
      }

      if (!audioRef.current) {
        const context = new AudioContextClass()
        const buffer = context.createBuffer(
          1,
          context.sampleRate * 2,
          context.sampleRate
        )

        const channel = buffer.getChannelData(0)

        for (let i = 0; i < channel.length; i++) {
          channel[i] = (Math.random() * 2 - 1) * 0.7
        }

        const source = context.createBufferSource()
        const filter = context.createBiquadFilter()
        const gain = context.createGain()

        source.buffer = buffer
        source.loop = true

        filter.type = 'lowpass'
        filter.frequency.value = 450

        gain.gain.value = 0

        source.connect(filter)
        filter.connect(gain)
        gain.connect(context.destination)

        source.start()

        audioRef.current = { context, source, filter, gain }
      }

      await audioRef.current.context.resume()
      setSoundEnabled(true)
    } catch (error) {
      console.error(error)
      alert('Suara belum dapat diputar. Silakan coba kembali.')
    }
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const now = audio.context.currentTime
    const shouldPlay = soundEnabled && running && phaseIndex !== 1

    audio.gain.gain.cancelScheduledValues(now)
    audio.gain.gain.setTargetAtTime(
      shouldPlay ? 0.035 : 0,
      now,
      0.7
    )

    audio.filter.frequency.setTargetAtTime(
      phaseIndex === 0 ? 650 : 380,
      now,
      0.7
    )
  }, [soundEnabled, running, phaseIndex])

  useEffect(() => {
    return () => {
      const audio = audioRef.current

      if (audio) {
        try {
          audio.source.stop()
          audio.context.close()
        } catch {
          // Audio sudah dihentikan.
        }

        audioRef.current = null
      }
    }
  }, [])

  const reset = () => {
    setElapsed(0)
    setRunning(true)
  }

  return (
    <div className="text-center">
      <p className="text-sm font-semibold text-ink-soft">
        Ikuti ritme yang terasa nyaman. Tidak perlu memaksakan napas.
      </p>

      <div className="relative mx-auto my-8 grid h-48 w-48 place-items-center sm:my-10 sm:h-56 sm:w-56">
        <div
          className="absolute inset-0 rounded-full bg-sage-light opacity-60 transition-transform duration-1000 ease-in-out"
          style={{ transform: `scale(${phase.scale})` }}
        />

        <div className="relative grid h-36 w-36 place-items-center rounded-full bg-forest sm:h-40 sm:w-40 text-white shadow-lg">
          <div>
            <p className="text-3xl font-bold tabular-nums">
              {remaining}
            </p>
            <p className="mt-1 text-sm font-semibold">
              {phase.label}
            </p>
          </div>
        </div>
      </div>

      <p className="text-sm text-ink-soft">
        Putaran selesai:{' '}
        <strong className="text-forest">{cycles}</strong>
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => setRunning(value => !value)}
          className="inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-bold text-white transition hover:bg-forest-dark"
        >
          {running ? <Pause size={16} /> : <Play size={16} />}
          {running ? 'Jeda latihan' : 'Lanjutkan'}
        </button>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full border border-sand-dark bg-white px-6 py-3 text-sm font-bold text-forest transition hover:bg-ivory"
        >
          <RotateCcw size={16} />
          Ulangi
        </button>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-white transition hover:bg-forest-dark"
      >
        <Check size={17} />
        Selesaikan sesi
      </button>
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundEnabled}
        className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full bg-sage-light px-6 py-3 text-sm font-bold text-forest transition hover:bg-sage/20"
      >
        {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        {soundEnabled ? 'Suara napas aktif' : 'Aktifkan suara napas'}
      </button>

      <p className="mt-3 text-xs text-ink-soft">
        Suara mengikuti tarikan dan hembusan napas. Saat menahan napas, suara berhenti.
      </p>

      <p className="mt-5 text-xs leading-relaxed text-ink-soft">
        Jika merasa tidak nyaman atau pusing, hentikan latihan dan bernapaslah seperti biasa.
      </p>
    </div>
  )
}

export default function Mindful() {
  const [activity, setActivity] = useState(null)
  const [step, setStep] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [history, setHistory] = useLocalStorage('quokka:mindful', [])

  const totalSteps = activity?.steps?.length || 0
  const progress = totalSteps
    ? ((step + 1) / totalSteps) * 100
    : 0

  const openActivity = item => {
    setActivity(item)
    setStep(0)
    setCompleted(false)
  }

  const closeActivity = () => {
    setActivity(null)
    setStep(0)
    setCompleted(false)
  }
  const completeActivity = () => {
    if (!activity) return

    setHistory((previous) => [
      {
        id: Date.now(),
        activityId: activity.id,
        title: activity.title,
        date: dayKey(),
        duration: activity.duration,
      },
      ...(Array.isArray(previous) ? previous : []),
    ].slice(0, 30))

    setCompleted(true)
  }

  if (activity) {
    const Icon = activity.icon

    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl">
        <button
          type="button"
          onClick={closeActivity}
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-ink-soft transition hover:text-forest"
        >
          <ArrowLeft size={16} />
          Kembali ke Mindful Break
        </button>

        <section className="overflow-hidden overflow-hidden rounded-2xl border border-sand bg-white shadow-sm sm:rounded-[2rem]">
          <div className="bg-sage-light px-4 py-6 text-center sm:px-10 sm:py-8">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white text-forest">
              <Icon size={34} strokeWidth={1.7} />
            </div>

            <h1 className="mt-4 font-heading text-2xl font-bold text-forest sm:text-3xl">
              {activity.title}
            </h1>

            <p className="mt-2 text-sm text-ink-soft">
              {activity.description}
            </p>
          </div>

          <div className="min-w-0 p-4 sm:p-10">
            {completed ? (
              <div className="py-8 text-center">
                <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-sage-light text-forest">
                  <Check size={38} />
                </div>

                <h2 className="mt-5 font-heading text-2xl font-bold text-forest">
                  Kamu sudah meluangkan waktu untuk dirimu.
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  Terima kasih sudah memberi dirimu jeda. Satu langkah kecil juga berarti.
                </p>

                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(0)
                      setCompleted(false)
                    }}
                    className="rounded-full border border-sand-dark px-6 py-3 text-sm font-bold text-forest hover:bg-ivory"
                  >
                    Ulangi aktivitas
                  </button>

                  <button
                    type="button"
                    onClick={closeActivity}
                    className="rounded-full bg-forest px-6 py-3 text-sm font-bold text-white hover:bg-forest-dark"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : activity.breath ? (
              <BreathExercise onComplete={completeActivity} />
            ) : (
              <>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-forest">
                    Langkah {step + 1} dari {totalSteps}
                  </span>

                  <span className="text-ink-soft">
                    {Math.round(progress)}%
                  </span>
                </div>

                <div
                  className="mt-3 h-2 overflow-hidden rounded-full bg-ivory"
                  role="progressbar"
                  aria-label="Progres aktivitas"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                >
                  <div
                    className="h-full rounded-full bg-sage transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="grid min-h-52 place-items-center py-8 text-center">
                  <p className="max-w-xl font-heading text-2xl font-semibold leading-relaxed text-forest sm:text-3xl">
                    {activity.steps[step]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand pt-5 sm:gap-3">
                  <button
                    type="button"
                    disabled={step === 0}
                    onClick={() => setStep(value => Math.max(0, value - 1))}
                    className="rounded-full border border-sand-dark px-5 py-3 text-sm font-bold text-forest transition hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>

                  {step < totalSteps - 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep(value => value + 1)}
                      className="rounded-full bg-forest px-7 py-3 text-sm font-bold text-white transition hover:bg-forest-dark"
                    >
                      Lanjut
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={completeActivity}
                      className="inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-bold text-white transition hover:bg-forest-dark"
                    >
                      <Check size={17} />
                      Selesaikan aktivitas
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl">
      <Title sub="Beberapa menit untuk beristirahat, bernapas, dan kembali memperhatikan dirimu.">
        Mindful Break
      </Title>

      <section className="mb-7 mt-5 flex min-w-0 flex-col gap-4 overflow-hidden rounded-2xl bg-forest p-4 sm:mb-8 sm:mt-6 sm:gap-5 sm:rounded-[2rem] sm:p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-light">
            A little pause for you
          </p>

          <h2 className="mt-3 font-heading text-2xl font-bold leading-tight sm:text-3xl">
            Tidak harus selalu produktif. Kamu boleh berhenti sejenak.
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-white/75">
            Pilih aktivitas sederhana yang terasa cocok untukmu hari ini. Tidak ada target dan tidak ada penilaian.
          </p>
        </div>

        <div className="grid h-28 w-28 shrink-0 place-items-center self-center rounded-full bg-white/10 text-sage-light sm:h-36 sm:w-36">
          <Wind size={64} strokeWidth={1.3} />
        </div>
      </section>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-forest">
            Temukan jedamu
          </h2>

          <p className="mt-1 text-sm text-ink-soft">
            Pilih salah satu aktivitas untuk memulai.
          </p>
        </div>

        <span className="text-xs font-semibold text-ink-soft">
          {ACTS.length} aktivitas
        </span>
      </div>

      <div className="grid min-w-0 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {ACTS.map(item => (
          <ActivityCard
            key={item.id}
            activity={item}
            onSelect={openActivity}
          />
        ))}
      </div>


      {/* RIWAYAT MINDFUL BREAK */}
      <section className="mt-9">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              YOUR MINDFUL JOURNEY
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-forest">
              Riwayat jedamu.
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              Setiap sesi adalah waktu yang kamu berikan untuk dirimu sendiri.
            </p>
          </div>
          <span className="rounded-full bg-sage-light px-4 py-2 text-sm font-bold text-forest">
            {Array.isArray(history) ? history.length : 0} sesi
          </span>
        </div>

        {(!Array.isArray(history) || history.length === 0) ? (
          <div className="rounded-2xl border border-dashed border-sand-dark p-6 text-center">
            <Wind size={28} className="mx-auto text-sage" />
            <p className="mt-3 font-semibold text-forest">
              Belum ada sesi yang diselesaikan.
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              Pilih aktivitas sederhana untuk memulai jedamu.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-sand rounded-2xl border border-sand bg-white px-4">
            {history.slice(0, 10).map((item, index) => (
              <article
                key={item.id || `${item.activityId}-${item.date}-${index}`}
                className="flex items-center gap-3 py-4"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sage-light text-forest">
                  <Check size={19} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-forest">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {item.duration} · {item.date
                      ? new Date(`${item.date}T00:00:00`).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : 'Tanggal tidak tersedia'}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <div className="mt-8 rounded-3xl border border-sand bg-ivory p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-ink-soft">
          <strong className="text-forest">Ingat:</strong> Mindful Break bukan perlombaan untuk menjadi tenang. Kamu boleh memilih aktivitas lain, berhenti kapan saja, atau kembali mencobanya nanti.
        </p>
      </div>
    </div>
  )
}