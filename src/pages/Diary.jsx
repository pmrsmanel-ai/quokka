import { useState } from 'react'
import { Trash2, BookOpen, UserRound, Smartphone, Save } from 'lucide-react'
import { Area, Btn, Note, Input } from '../components/ui.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { dayKey } from '../lib/util.js'

const EMPTY = {
  act: '',
  after: '',
  left: '',
  pos: '',
  grat: '',
}

const QUESTIONS = [
  {
    key: 'act',
    title: 'Aktivitas digital',
    description: 'Apa yang paling banyak saya lakukan di media sosial hari ini?',
  },
  {
    key: 'after',
    title: 'Perasaan setelah online',
    description: 'Setelah membuka media sosial, saya merasa...',
    options: ['Senang', 'Biasa saja', 'Tertekan'],
  },
  {
    key: 'left',
    title: 'Pengalaman FoMO',
    description: 'Saya merasa tertinggal saat melihat aktivitas orang lain.',
    options: ['Tidak', 'Sedikit', 'Ya'],
  },
  {
    key: 'pos',
    title: 'Hal positif',
    description: 'Hal positif yang saya lakukan hari ini.',
  },
  {
    key: 'grat',
    title: 'Rasa syukur',
    description: 'Hal yang saya syukuri hari ini.',
  },
]

const PLATFORMS = [
  'Instagram', 'TikTok', 'YouTube', 'WhatsApp',
  'Facebook', 'X', 'Telegram', 'Lainnya',
]

const HABITS = [
  'Membuka HP setelah bangun tidur',
  'Membuka media sosial sebelum tidur',
  'Membuka HP saat merasa bosan',
  'Membuka media sosial saat belajar',
  'Sering memeriksa notifikasi',
  'Menggunakan media sosial saat makan',
]

const DURATIONS = [
  'Kurang dari 1 jam',
  '1–2 jam',
  '3–4 jam',
  '5–6 jam',
  'Lebih dari 6 jam',
]

const DEFAULT_PROFILE = {
  name: '',
  age: '',
  gender: '',
  level: '',
  hobbies: [],
  habits: [],
}

const DEFAULT_BASELINE = {
  platforms: [],
  dailyDuration: '',
  otherPlatform: '',
  recordedAt: '',
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function ToggleList({ options, values, onChange }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((option) => {
        const active = values.includes(option)
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(
              active
                ? values.filter((item) => item !== option)
                : [...values, option]
            )}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              active
                ? 'bg-forest text-white'
                : 'border border-sand bg-white text-forest hover:bg-sage-soft'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

export default function Diary() {
  const [items, setItems] = useLocalStorage('quokka:diary', [])
  const [profile, setProfile] = useLocalStorage(
    'quokka:profile',
    DEFAULT_PROFILE
  )
  const [baseline, setBaseline] = useLocalStorage(
    'quokka:baseline',
    DEFAULT_BASELINE
  )

  const safeProfile = {
    ...DEFAULT_PROFILE,
    ...(profile && typeof profile === 'object' ? profile : {}),
    hobbies: Array.isArray(profile?.hobbies) ? profile.hobbies : [],
    habits: Array.isArray(profile?.habits) ? profile.habits : [],
  }

  const safeBaseline = {
    ...DEFAULT_BASELINE,
    ...(baseline && typeof baseline === 'object' ? baseline : {}),
    platforms: Array.isArray(baseline?.platforms)
      ? baseline.platforms
      : [],
  }

  const [hobbiesText, setHobbiesText] = useState(
    safeProfile.hobbies.join(', ')
  )
  const [otherHabit, setOtherHabit] = useState('')
  const [profileMsg, setProfileMsg] = useState('')
  const [baselineMsg, setBaselineMsg] = useState('')

  const [f, setF] = useState(EMPTY)
  const [err, setErr] = useState('')

  const updateProfile = (key, value) => {
    setProfile((previous) => ({
      ...DEFAULT_PROFILE,
      ...(previous || {}),
      [key]: value,
    }))
  }

  const saveProfile = (e) => {
    e.preventDefault()

    const age = Number(safeProfile.age)
    if (!safeProfile.name.trim() || safeProfile.name.trim().length < 2) {
      setProfileMsg('Isi nama panggilan minimal 2 karakter.')
      return
    }

    if (!Number.isInteger(age) || age < 13 || age > 18) {
      setProfileMsg('Usia yang dapat diisi adalah 13–18 tahun.')
      return
    }

    const hobbies = hobbiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    setProfile({
      ...safeProfile,
      name: safeProfile.name.trim(),
      age,
      hobbies,
    })

    setProfileMsg('Profil dan minat berhasil disimpan.')
  }

  const saveBaseline = (e) => {
    e.preventDefault()

    if (safeBaseline.platforms.length === 0) {
      setBaselineMsg('Pilih minimal satu platform yang kamu gunakan.')
      return
    }

    if (!safeBaseline.dailyDuration) {
      setBaselineMsg('Pilih perkiraan durasi penggunaan harian.')
      return
    }

    setBaseline({
      ...safeBaseline,
      recordedAt: safeBaseline.recordedAt || dayKey(),
    })

    setBaselineMsg('Kebiasaan digital awal berhasil disimpan.')
  }

  const set = (key) => (value) => {
    setF((previous) => ({
      ...previous,
      [key]: value?.target ? value.target.value : value,
    }))
    setErr('')
  }

  const save = (e) => {
    e.preventDefault()

    if (!Object.values(f).some((value) => value.trim())) {
      setErr('Isi minimal satu pertanyaan dulu, ya.')
      return
    }

    setItems([
      {
        id: Date.now(),
        date: dayKey(),
        ...f,
      },
      ...items,
    ])

    setF(EMPTY)
    setErr('')
  }

  const remove = (id) => {
    if (!window.confirm('Yakin ingin menghapus jurnal ini?')) return
    setItems(items.filter((item) => item.id !== id))
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-4xl space-y-8 sm:space-y-12">

      <header className="space-y-4">
        <div className="flex items-center gap-2 text-sage">
          <BookOpen size={17} />
          <span className="text-xs font-bold uppercase tracking-[0.16em]">
            YOUR PRIVATE SPACE
          </span>
        </div>

        <h1 className="break-words font-display text-[2.5rem] leading-tight text-forest sm:text-5xl lg:text-6xl">
          Dear, me.
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-forest-light sm:text-base">
          Kenali dirimu, pahami kebiasaan digitalmu, dan berikan ruang
          untuk merefleksikan pengalaman sehari-hari.
        </p>
      </header>

      {/* PROFILE AND PERSONAL INTERESTS */}
      <section className="rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.75rem] sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-soft text-forest">
            <UserRound size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              GET TO KNOW YOURSELF
            </p>
            <h2 className="mt-1 font-display text-2xl text-forest">
              Tentang diriku.
            </h2>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-forest-light">
          Ceritakan sedikit tentang dirimu. Informasi ini membantu QUOKKA
          memahami minat dan menyusun tantangan yang lebih relevan.
        </p>

        <form onSubmit={saveProfile} className="mt-6 grid gap-5">
          <Input
            label="Nama panggilan"
            value={safeProfile.name}
            maxLength={30}
            onChange={(e) => updateProfile('name', e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Usia"
              type="number"
              min="13"
              max="18"
              value={safeProfile.age}
              onChange={(e) => updateProfile('age', e.target.value)}
              placeholder="Usia 13–18 tahun"
            />

            <div>
              <p className="text-sm font-semibold text-forest-light">
                Jenis kelamin (opsional)
              </p>
              <ToggleList
                options={['Laki-laki', 'Perempuan', 'Tidak ingin menyebutkan']}
                values={safeProfile.gender ? [safeProfile.gender] : []}
                onChange={(values) =>
                  updateProfile('gender', values.at(-1) || '')
                }
              />
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-forest-light">
              Jenjang pendidikan
            </p>
            <ToggleList
              options={['SMP', 'SMA']}
              values={safeProfile.level ? [safeProfile.level] : []}
              onChange={(values) =>
                updateProfile('level', values.at(-1) || '')
              }
            />
          </div>

          <Input
            label="Hobi dan minat"
            value={hobbiesText}
            onChange={(e) => setHobbiesText(e.target.value)}
            placeholder="Contoh: menggambar, membaca, olahraga, musik"
          />
          <p className="-mt-4 text-xs text-sage">
            Pisahkan beberapa hobi dengan tanda koma. Hobi ini akan digunakan
            sebagai referensi tantangan.
          </p>

          <div>
            <p className="text-sm font-semibold text-forest-light">
              Kebiasaan sehari-hari
            </p>
            <ToggleList
              options={HABITS}
              values={safeProfile.habits}
              onChange={(values) => updateProfile('habits', values)}
            />
          </div>

          <Input
            label="Kebiasaan lainnya (opsional)"
            value={otherHabit}
            onChange={(e) => setOtherHabit(e.target.value)}
            placeholder="Tuliskan kebiasaan lain"
          />

          {profileMsg && (
            <p role="status" className="text-sm font-semibold text-forest">
              {profileMsg}
            </p>
          )}

          <Btn type="submit" className="justify-self-start">
            <Save size={16} className="mr-1 inline" />
            Simpan profil
          </Btn>
        </form>
      </section>

      {/* DIGITAL BASELINE */}
      <section className="rounded-2xl bg-sage-soft p-4 sm:rounded-[1.75rem] sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-forest">
            <Smartphone size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              YOUR DIGITAL BASELINE
            </p>
            <h2 className="mt-1 font-display text-2xl text-forest">
              Sebelum menggunakan QUOKKA.
            </h2>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-forest-light">
          Catat perkiraan kebiasaan penggunaan media sosialmu sebelum
          menggunakan QUOKKA. Data ini menjadi titik awal untuk refleksi,
          bukan hasil pelacakan otomatis.
        </p>

        <form onSubmit={saveBaseline} className="mt-6 grid gap-5">
          <div>
            <p className="text-sm font-semibold text-forest-light">
              Platform yang biasa kamu gunakan
            </p>
            <ToggleList
              options={PLATFORMS}
              values={safeBaseline.platforms}
              onChange={(values) =>
                setBaseline((previous) => ({
                  ...DEFAULT_BASELINE,
                  ...(previous || {}),
                  platforms: values,
                }))
              }
            />
          </div>

          <Input
            label="Platform lainnya (opsional)"
            value={safeBaseline.otherPlatform}
            onChange={(e) =>
              setBaseline((previous) => ({
                ...DEFAULT_BASELINE,
                ...(previous || {}),
                otherPlatform: e.target.value,
              }))
            }
            placeholder="Tuliskan nama platform"
          />

          <div>
            <p className="text-sm font-semibold text-forest-light">
              Berapa lama rata-rata menggunakan media sosial setiap hari?
            </p>
            <ToggleList
              options={DURATIONS}
              values={safeBaseline.dailyDuration
                ? [safeBaseline.dailyDuration]
                : []}
              onChange={(values) =>
                setBaseline((previous) => ({
                  ...DEFAULT_BASELINE,
                  ...(previous || {}),
                  dailyDuration: values.at(-1) || '',
                }))
              }
            />
          </div>

          {baselineMsg && (
            <p role="status" className="text-sm font-semibold text-forest">
              {baselineMsg}
            </p>
          )}

          <Btn type="submit" className="justify-self-start !bg-forest hover:!bg-forest-light">
            Simpan kebiasaan digital
          </Btn>

          {safeBaseline.recordedAt && (
            <p className="text-xs text-sage">
              Data awal tersimpan pada {formatDate(safeBaseline.recordedAt)}.
            </p>
          )}
        </form>
      </section>

      {/* DAILY REFLECTION */}
      <header className="rounded-2xl bg-sand/70 p-4 sm:rounded-[1.75rem] sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
          TODAY'S REFLECTION
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-2xl leading-snug text-forest sm:text-3xl">
          Apa pengalaman digital yang paling membekas hari ini?
        </h2>
        <p className="mt-3 text-sm text-forest-light">
          Mulailah dari hal sederhana. Tidak perlu mencari kata-kata sempurna.
        </p>
      </header>

      <section>
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
            TAKE YOUR TIME
          </p>
          <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
            Your reflections.
          </h2>
          <p className="mt-2 text-sm text-forest-light">
            Jawab seperlunya. Kamu boleh melewati pertanyaan yang belum ingin dijawab.
          </p>
        </div>

        <form
          onSubmit={save}
          className="min-w-0 space-y-6 rounded-2xl border border-sand bg-white p-4 sm:space-y-7 sm:rounded-[1.75rem] sm:p-7 lg:p-8"
        >
          {QUESTIONS.map((question, index) => (
            <div key={question.key} className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-light text-xs font-bold text-forest">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-forest">{question.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-forest-light">
                    {question.description}
                  </p>
                </div>
              </div>

              {question.options ? (
                <div className="pl-0 sm:pl-11">
                  <ToggleList
                    options={question.options}
                    values={f[question.key] ? [f[question.key]] : []}
                    onChange={(values) => set(question.key)(values.at(-1) || '')}
                  />
                </div>
              ) : (
                <div className="pl-0 sm:pl-11">
                  <Area
                    label=""
                    value={f[question.key]}
                    onChange={set(question.key)}
                  />
                </div>
              )}
            </div>
          ))}

          {err && (
            <p role="alert" className="rounded-xl bg-coral-light px-4 py-3 text-sm font-semibold text-forest">
              {err}
            </p>
          )}

          <div className="border-t border-sand pt-5">
            <p className="mb-4 text-xs leading-relaxed text-sage">
              Jurnal ini tersimpan di perangkatmu. Isi minimal satu pertanyaan
              untuk menyimpan refleksi.
            </p>
            <Btn type="submit">Simpan jurnal</Btn>
          </div>
        </form>
      </section>

      {/* JOURNAL HISTORY */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              YOUR PERSONAL ARCHIVE
            </p>
            <h2 className="mt-2 font-display text-2xl text-forest sm:text-3xl">
              Journal entries.
            </h2>
          </div>
          <span className="shrink-0 text-xs font-semibold text-sage">
            {items.length} catatan
          </span>
        </div>

        {items.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-sand bg-white/60 px-5 py-12 text-center">
            <BookOpen size={32} className="mx-auto text-sage" />
            <h3 className="mt-4 font-display text-xl text-forest">
              Your story starts here.
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-forest-light">
              Belum ada jurnal tersimpan. Kamu bisa mulai kapan pun merasa siap.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="min-w-0 rounded-2xl border border-sand bg-white p-4 sm:rounded-[1.5rem] sm:p-6"
              >
                <div className="flex items-start justify-between gap-3 border-b border-sand pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-sage">
                      JOURNAL ENTRY
                    </p>
                    <h3 className="mt-1 font-semibold text-forest">
                      {formatDate(item.date)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label="Hapus jurnal"
                    title="Hapus jurnal"
                    onClick={() => remove(item.id)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sage transition-colors hover:bg-coral-light hover:text-forest focus-visible:outline-2 focus-visible:outline-sage"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-sm leading-relaxed">
                  {[
                    ['Aktivitas digital', item.act],
                    ['Perasaan setelah online', item.after],
                    ['Merasa tertinggal', item.left],
                    ['Hal positif', item.pos],
                    ['Rasa syukur', item.grat],
                  ].filter(([, value]) => value).map(([label, value]) => (
                    <div key={label}>
                      <p className="text-xs font-bold text-sage">{label}</p>
                      <p className="mt-1 whitespace-pre-wrap text-forest">{value}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="rounded-2xl bg-sage-soft p-5">
        <p className="text-sm leading-relaxed text-forest-light">
          Setiap orang punya cerita dan perjalanan yang berbeda.
          Kamu tidak harus membandingkan prosesmu dengan orang lain.
        </p>
      </div>

      <Note />
    </div>
  )
}
