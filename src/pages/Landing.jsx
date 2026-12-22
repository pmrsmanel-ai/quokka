import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Mascot from '../components/Mascot.jsx'
import { rd } from '../lib/util.js'

export default function Landing() {
  const logged = !!rd('quokka:session', null)

  return (
    <div className="min-h-screen min-h-dvh overflow-x-clip bg-ivory text-forest">

      {/* NAVIGATION */}
      <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-10">
        <nav className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <Mascot size={46} mood="happy" className="!animate-none" />
            <span className="text-2xl font-extrabold tracking-tight">
              QUOKKA<span className="text-coral">.</span>
            </span>
          </Link>

          <div className="flex items-center gap-5">
            <span className="hidden sm:block text-xs font-bold tracking-[0.18em] text-sage">
              DIGITAL WELLBEING
            </span>

            {!logged && (
              <Link
                to="/login"
                className="text-sm font-bold hover:text-sage transition-colors"
              >
                Masuk
              </Link>
            )}
          </div>
        </nav>
      </header>

      {/* HERO */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <section className="grid items-center gap-8 py-8 sm:gap-12 sm:py-12 lg:min-h-[70vh] lg:grid-cols-2 lg:gap-16 lg:py-20">

          {/* HERO COPY */}
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-sage-light px-4 py-2 text-xs font-bold tracking-wide text-forest mb-7">
              <span className="w-2 h-2 rounded-full bg-sage" />
              YOUR PERSONAL DIGITAL COMPANION
            </div>

            <h1 className="font-display text-[2.65rem] leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Your digital life deserves
              <span className="block text-sage italic">
                a little balance.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base md:text-lg leading-relaxed text-forest-light">
              Kenali kebiasaan digitalmu. Pahami apa yang kamu rasakan.
              Temukan hubungan yang lebih sehat dengan dunia digital,
              tanpa larangan dan tanpa menghakimi.
            </p>

            <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                to={logged ? '/dashboard' : '/register'}
                className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-forest px-6 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-forest/10 transition-all hover:bg-forest-dark hover:-translate-y-0.5 sm:w-auto sm:px-7 sm:py-4"
              >
                {logged ? 'Lanjutkan perjalanan' : 'Mulai perjalanan'}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>

              {!logged && (
                <>
                  <Link
                    to="/login"
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-sand-dark px-6 py-3.5 text-center text-sm font-bold text-forest transition-colors hover:bg-sand sm:w-auto sm:px-7 sm:py-4"
                  >
                    Saya sudah punya akun
                  </Link>
                  <Link
                    to="/login"
                    className="text-center text-sm font-bold text-sage underline underline-offset-4"
                  >
                    Coba sebagai tamu — tanpa daftar
                  </Link>
                </>
              )}
            </div>

            <p className="mt-8 text-xs leading-relaxed text-sage">
              Ruang aman untuk mengenal kebiasaan digitalmu,
              satu langkah kecil setiap hari.
            </p>
          </div>

          {/* MASCOT AREA */}
          <div className="relative flex min-h-[290px] items-center justify-center sm:min-h-[380px] md:min-h-[480px]">

            <div className="absolute h-[245px] w-[245px] rounded-full bg-sand/70 sm:h-[330px] sm:w-[330px] md:h-[430px] md:w-[430px]" />

            <div className="absolute top-10 right-5 md:right-12 rounded-full bg-coral-light px-5 py-3 text-sm font-semibold text-forest rotate-3">
              Take a little pause.
            </div>

            <div className="absolute bottom-3 left-1 md:bottom-12 md:left-8 rounded-full bg-sage-light px-4 py-2.5 md:px-5 md:py-3 text-xs md:text-sm font-semibold text-forest -rotate-3 z-20">
              Be present. Be yourself.
            </div>

            <div className="relative z-10">
              <Mascot
                size={220}
                mood="wave"
                className="md:!w-[300px] md:!h-[300px] md:scale-125"
              />
            </div>

            <div className="absolute top-24 left-10 w-3 h-3 rounded-full bg-ochre" />
            <div className="absolute bottom-24 right-10 w-4 h-4 rounded-full bg-coral" />
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="border-t border-sand-dark/70 py-12 md:py-16">
          <div className="grid md:grid-cols-3 gap-8">

            <div>
              <span className="text-xs font-bold tracking-[0.18em] text-sage">
                01 / NOTICE
              </span>
              <h2 className="font-display text-2xl mt-3">
                Kenali kebiasaanmu.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-light">
                Perhatikan bagaimana media sosial dan aktivitas digital
                menjadi bagian dari keseharianmu.
              </p>
            </div>

            <div>
              <span className="text-xs font-bold tracking-[0.18em] text-sage">
                02 / REFLECT
              </span>
              <h2 className="font-display text-2xl mt-3">
                Pahami perasaanmu.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-light">
                Berikan ruang untuk memahami pengalaman digital,
                termasuk perasaan takut tertinggal atau FoMO.
              </p>
            </div>

            <div>
              <span className="text-xs font-bold tracking-[0.18em] text-sage">
                03 / RECONNECT
              </span>
              <h2 className="font-display text-2xl mt-3">
                Temukan keseimbangan.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-light">
                Coba perubahan kecil yang membantumu lebih sadar
                dalam menjalani kehidupan digital.
              </p>
            </div>

          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-sand-dark/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 text-xs text-sage sm:flex-row sm:justify-between sm:px-6 lg:px-10">
          <span>Ã‚Â© {new Date().getFullYear()} QUOKKA. Digital Wellbeing.</span>
          <span>QUOKKA bukan pengganti psikolog atau tenaga profesional.</span>
        </div>
      </footer>

    </div>
  )
}
