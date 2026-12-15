import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Mascot from '../components/Mascot.jsx'
import { Btn, Chips, Ghost, Input } from '../components/ui.jsx'
import { wr } from '../lib/util.js'

const SLIDES = [
  { t: 'Halo, aku QUOKKA!', d: 'Aku akan menemanimu mengenali perasaan saat bermedia sosial. Kamu tidak perlu berhenti memakainya.' },
  { t: 'Apa yang bisa kamu lakukan?', d: 'Menulis jurnal, mencatat mood, mencoba FoMO Check, mengikuti tantangan kecil, dan beristirahat sejenak lewat Mindful Break.' },
]
export default function Onboarding() {
  const [s, setS] = useState(0), [name, setName] = useState(''), [level, setLevel] = useState(''), [err, setErr] = useState('')
  const nav = useNavigate()
  const finish = () => {
    if (name.trim().length < 2) return setErr('Nama minimal 2 karakter.')
    if (!level) return setErr('Pilih jenjang sekolahmu.')
    wr('quokka:profile', { name: name.trim(), level }); nav('/dashboard')
  }
  return (
    <div className="grid min-h-screen min-h-dvh place-items-center bg-ivory px-4 py-6 sm:py-10">
      <div className="grid w-full max-w-lg gap-4 rounded-[1.5rem] border border-sand/70 bg-white p-5 text-center shadow-sm sm:gap-5 sm:rounded-[2rem] sm:p-8">
        <div className="flex justify-center">
          <Mascot size={76} mood={s === 0 ? 'calm' : 'happy'} />
        </div>
        {s < 2 ? (<><h1 className="text-2xl font-black">{SLIDES[s].t}</h1><p className="leading-relaxed text-forest-light">{SLIDES[s].d}</p></>) : (
          <div className="grid gap-3 text-left">
            <h1 className="text-2xl font-black text-center">Kenalan dulu, yuk</h1>
            <Input label="Nama panggilanmu" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
            <div className="text-sm font-semibold text-forest">Jenjang<Chips options={['SMP', 'SMA']} value={level} onChange={setLevel} /></div>
            {err && <p role="alert" className="text-sm font-semibold text-red-700">{err}</p>}
          </div>
        )}
        <div className="flex gap-3 [&>button]:min-w-0 [&>button]:flex-1">
          <Ghost disabled={s === 0} onClick={() => setS(s - 1)}>Kembali</Ghost>
          {s < 2 ? <Btn onClick={() => setS(s + 1)}>Lanjut</Btn> : <Btn onClick={finish}>Mulai</Btn>}
        </div>
      </div>
    </div>
  )
}
