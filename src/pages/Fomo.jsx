import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, RefreshCw } from 'lucide-react'
import { Note, Btn } from '../components/ui.jsx'
import Mascot from '../components/Mascot.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { dayKey } from '../lib/util.js'

const Q = [
  [
    'Aku khawatir ketinggalan kabar terbaru kalau tidak membuka media sosial.',
    'Mengenali pemicu: catat kapan dorongan untuk mengecek muncul.',
  ],
  [
    'Aku sering mengecek notifikasi, bahkan saat sedang melakukan hal lain.',
    'Mengurangi cek notifikasi: matikan notifikasi yang tidak penting selama 1 jam.',
  ],
  [
    'Aku merasa gelisah saat beberapa waktu tidak membuka media sosial.',
    'Jeda singkat: coba latihan pernapasan di Mindful Break.',
  ],
  [
    'Aku sering membandingkan hidupku dengan unggahan orang lain.',
    'Melatih penerimaan diri: tulis tiga hal yang kamu syukuri.',
  ],
  [
    'Aku sulit menikmati kegiatan tanpa mengecek ponsel.',
    'Aktivitas tanpa ponsel: coba tantangan makan tanpa ponsel.',
  ],
  [
    'Aku merasa harus membagikan momen agar terasa berarti.',
    'Menikmati momen untuk dirimu sendiri tanpa membagikannya.',
  ],
]

const OPT = ['Tidak pernah', 'Kadang', 'Sering', 'Selalu']

const band = (score) => {
  if (score <= 6) {
    return {
      title: 'Rasa takut tertinggalmu tampak ringan saat ini.',
      description: 'Kamu tampaknya cukup nyaman dengan kebiasaan digitalmu saat ini. Tetap kenali perasaanmu dari waktu ke waktu.',
    }
  }

  if (score <= 12) {
    return {
      title: 'Rasa takut tertinggal kadang muncul untukmu.',
      description: 'Ada beberapa situasi digital yang mungkin membuatmu ingin terus terhubung. Kamu bisa mulai mengenali pemicunya secara perlahan.',
    }
  }

  return {
    title: 'Rasa takut tertinggal cukup sering terasa untukmu.',
    description: 'Beberapa pengalaman digital tampaknya cukup sering memengaruhi perasaanmu. Tidak perlu menyalahkan diri sendiri. Mulailah dari langkah kecil yang terasa nyaman.',
  }
}

export default function Fomo() {
  const [answers, setAnswers] = useState(Array(Q.length).fill(-1))
  const [step, setStep] = useState(0)
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [hist, setHist] = useLocalStorage('quokka:fomo', [])

  const progress = ((step + 1) / Q.length) * 100

  const selectAnswer = (value) => {
    setAnswers((previous) =>
      previous.map((answer, index) =>
        index === step ? value : answer
      )
    )
    setErr('')
  }

  const next = () => {
    if (answers[step] === -1) {
      setErr('Pilih jawaban yang paling sesuai dengan pengalamanmu.')
      return
    }

    setErr('')

    if (step < Q.length - 1) {
      setStep((previous) => previous + 1)
      return
    }

    const score = answers.reduce((total, value) => total + value, 0)

    const top = answers
      .map((value, index) => [value, index])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 2)
      .filter((item) => item[0] > 0)
      .map((item) => Q[item[1]][1])

    setRes({ score, top })

    setHist((previous) => [
      {
        date: dayKey(),
        score,
        answers: [...answers],
        triggers: [...top],
      },
      ...(Array.isArray(previous) ? previous : []),
    ].slice(0, 20))
  }

  const previous = () => {
    if (step > 0) {
      setStep((value) => value - 1)
      setErr('')
    }
  }

  const restart = () => {
    setAnswers(Array(Q.length).fill(-1))
    setStep(0)
    setRes(null)
    setErr('')
  }

  // RESULT PAGE
  if (res) {
    const result = band(res.score)

    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-7 sm:space-y-10">

        <header className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-sage">
            YOUR REFLECTION SUMMARY
          </p>

          <h1 className="break-words font-display text-[2.4rem] leading-tight text-forest sm:text-5xl">
            A moment to understand.
          </h1>

          <p className="text-sm leading-relaxed text-forest-light">
            Terima kasih sudah meluangkan waktu untuk mengenali
            pengalaman digitalmu.
          </p>
        </header>

        <section className="min-w-0 rounded-2xl bg-sage-soft p-4 sm:rounded-[1.75rem] sm:p-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Mascot size={85} mood="thinking" className="shrink-0" />

            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-sage">
                YOUR REFLECTION
              </p>

              <h2 className="mt-2 font-display text-2xl leading-snug text-forest sm:text-3xl">
                {result.title}
              </h2>
            </div>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-forest-light">
            {result.description}
          </p>

          <div className="mt-6 border-t border-sage/20 pt-5">
            <p className="text-xs font-bold uppercase tracking-wide text-sage">
              HASIL JAWABANMU
            </p>

            <p className="mt-2 font-display text-4xl text-forest">
              {res.score}
              <span className="ml-2 text-base text-sage">/ 18</span>
            </p>
          </div>
        </section>

        <section>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
            SMALL STEPS YOU CAN TRY
          </p>

          <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
            Yang bisa kamu coba.
          </h2>

          <p className="mt-2 text-sm text-forest-light">
            Pilih langkah yang terasa nyaman. Tidak perlu melakukan
            semuanya sekaligus.
          </p>

          <div className="mt-5 space-y-3">
            {(res.top.length
              ? res.top
              : ['Pertahankan kebiasaan baikmu dan tetap kenali perasaanmu lewat jurnal.']
            ).map((suggestion, index) => (
              <div
                key={suggestion}
                className="flex items-start gap-3 rounded-2xl border border-sand bg-white p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-light text-forest">
                  <Check size={17} />
                </span>

                <div>
                  <p className="text-xs font-bold text-sage">
                    STEP {index + 1}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-forest">
                    {suggestion}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-2xl border border-sand p-5">
          <p className="text-sm leading-relaxed text-forest-light">
            Hasil ini hanya gambaran berdasarkan jawaban refleksimu,
            bukan alat ukur klinis, penilaian psikologis, atau diagnosis.
            Perasaan dan pengalaman setiap orang dapat berubah.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Btn onClick={restart}>
            <span className="inline-flex items-center gap-2">
              <RefreshCw size={16} />
              Ulangi refleksi
            </span>
          </Btn>

          <a
            href="#history"
            className="inline-flex items-center justify-center rounded-full border border-sand px-5 py-3 text-sm font-bold text-forest transition hover:bg-sage-soft"
          >
            Lihat riwayat
          </a>
        </div>

        <History hist={hist} />

        <Note />
      </div>
    )
  }

  // QUESTION PAGE
  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-7 sm:space-y-10">

      {/* INTRO */}
      <header className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sage">
          DIGITAL SELF-REFLECTION
        </p>

        <h1 className="break-words font-display text-[2.4rem] leading-tight text-forest sm:text-5xl">
          Understand your digital feelings.
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-forest-light sm:text-base">
          Mari kenali bagaimana kebiasaan digital memengaruhi
          pengalamanmu sehari-hari. Jawab berdasarkan apa yang
          benar-benar kamu rasakan.
        </p>
      </header>

      {/* QUESTION CARD */}
      <section className="min-w-0 rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.75rem] sm:p-8">

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-wide text-sage">
            QUESTION {String(step + 1).padStart(2, '0')} / 06
          </p>

          <p className="text-xs font-semibold text-sage">
            {Math.round(progress)}% selesai
          </p>
        </div>

        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-sand"
          role="progressbar"
          aria-valuenow={step + 1}
          aria-valuemin={0}
          aria-valuemax={Q.length}
        >
          <div
            className="h-full rounded-full bg-sage transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="my-6 flex items-center gap-3 sm:my-8">
          <Mascot size={65} mood="calm" className="shrink-0" />

          <p className="text-xs leading-relaxed text-forest-light">
            Tidak ada jawaban benar atau salah.
            Pilih yang paling sesuai dengan pengalamanmu.
          </p>
        </div>

        <div className="min-h-0 sm:min-h-36">
          <h2 className="font-display text-2xl leading-snug text-forest sm:text-3xl">
            {Q[step][0]}
          </h2>
        </div>

        <div className="mt-6 space-y-3 sm:mt-7">
          {OPT.map((option, index) => {
            const active = answers[step] === index

            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => selectAnswer(index)}
                className={`flex min-h-14 w-full touch-manipulation items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition sm:rounded-2xl ${
                  active
                    ? 'border-forest bg-sage-light text-forest ring-1 ring-sage'
                    : 'border-sand bg-white text-forest-light hover:bg-sage-soft'
                }`}
              >
                <span>{option}</span>

                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    active
                      ? 'border-forest bg-forest text-white'
                      : 'border-sage'
                  }`}
                >
                  {active && <Check size={13} />}
                </span>
              </button>
            )
          })}
        </div>

        {err && (
          <p role="alert" className="mt-4 text-sm font-semibold text-red-700">
            {err}
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-2 border-t border-sand pt-5 sm:flex-row sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={previous}
            disabled={step === 0}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-forest transition hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowLeft size={16} />
            Kembali
          </button>

          <Btn onClick={next}>
            <span className="inline-flex items-center gap-2">
              {step === Q.length - 1 ? 'Lihat refleksi' : 'Selanjutnya'}
              <ArrowRight size={16} />
            </span>
          </Btn>
        </div>
      </section>

      {/* HISTORY */}
      <History hist={hist} />

      <Note />
    </div>
  )
}

function History({ hist }) {
  return (
    <section id="history" className="border-t border-sand pt-7">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
        YOUR PAST REFLECTIONS
      </p>

      <h2 className="mt-2 font-display text-2xl text-forest">
        Reflection history.
      </h2>

      {hist.length === 0 ? (
        <p className="mt-3 text-sm text-forest-light">
          Belum ada refleksi tersimpan. Kamu bisa memulai kapan pun.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-sand border-y border-sand">
          {hist.map((item, index) => (
            <div
              key={`${item.date}-${index}`}
              className="flex min-w-0 items-start justify-between gap-3 py-4"
            >
              <div>
                <p className="text-sm font-semibold text-forest">
                  {item.date}
                </p>
                <p className="mt-1 text-xs text-sage">
                  Refleksi digital
                </p>
                {Array.isArray(item.triggers) && item.triggers.length > 0 && (
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-forest-light">
                    Fokus refleksi: {item.triggers.join(' • ')}
                  </p>
                )}
              </div>

              <span className="rounded-full bg-sage-light px-3 py-1.5 text-xs font-bold text-forest">
                {item.score}/18
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}