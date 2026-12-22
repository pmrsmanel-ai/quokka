import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Mascot from '../components/Mascot.jsx'
import { Btn, Input } from '../components/ui.jsx'
import { hash, rd, wr } from '../lib/util.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
function Shell({ title, children, foot }) {
  return (
    <div className="grid min-h-screen min-h-dvh place-items-center bg-ivory px-4 py-6 sm:py-10">
      <div className="w-full max-w-md rounded-[1.5rem] border border-sand/70 bg-white p-5 shadow-sm sm:rounded-[2rem] sm:p-7">
        <div className="flex justify-center"><Mascot size={90} mood="wave" /></div>
        <h1 className="mb-4 text-center font-display text-2xl font-bold text-forest sm:text-3xl">{title}</h1>
        {children}
        <p className="mt-4 text-center text-sm font-semibold text-ink-soft">{foot}</p>
      </div>
    </div>
  )
}
function useForm(init, validate, submit) {
  const [v, setV] = useState(init), [err, setErr] = useState({}), [msg, setMsg] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const go = async (e) => {
    e.preventDefault()
    const er = validate(v); setErr(er)
    if (Object.keys(er).length) return
    const m = await submit(v); if (m) setMsg(m)
  }
  return { v, err, set, go, msg }
}
const pwRule = (v, er) => { if (v.password.length < 6) er.password = 'Kata sandi minimal 6 karakter.' }

export function Register() {
  const nav = useNavigate()
  const enterGuest = () => {
    const guestId = crypto.randomUUID()
    localStorage.setItem('quokka:session', JSON.stringify({
      type: 'guest',
      guestId,
    }))
    nav('/dashboard', { replace: true })
  }
  const f = useForm({ email: '', password: '', confirm: '' }, (v) => {
    const er = {}
    if (!EMAIL.test(v.email)) er.email = 'Format email belum benar.'
    pwRule(v, er)
    if (v.confirm !== v.password) er.confirm = 'Kata sandi tidak sama.'
    return er
  }, async (v) => {
    const users = rd('quokka:users', {}), em = v.email.trim().toLowerCase()
    if (users[em]) return 'Email ini sudah terdaftar. Coba masuk.'
    users[em] = { id: crypto.randomUUID(), hash: await hash(v.password) }
    wr('quokka:users', users); wr('quokka:session', em); nav('/onboarding')
  })
  return (
    <Shell title="Buat akun" foot={<>Sudah punya akun? <Link to="/login" className="font-bold text-forest underline underline-offset-4">Masuk</Link></>}>
      <form onSubmit={f.go} className="grid gap-3" noValidate>
        <Input label="Email" type="email" value={f.v.email} onChange={f.set('email')} error={f.err.email} />
        <Input label="Kata sandi" type="password" value={f.v.password} onChange={f.set('password')} error={f.err.password} />
        <Input label="Ulangi kata sandi" type="password" value={f.v.confirm} onChange={f.set('confirm')} error={f.err.confirm} />
        {f.msg && <p role="alert" className="text-sm font-semibold text-red-700">{f.msg}</p>}
        <Btn type="submit">Daftar</Btn>
      </form>
    </Shell>
  )
}

export function Login() {
  const nav = useNavigate()
  const enterGuest = () => {
    const guestId = crypto.randomUUID()
    localStorage.setItem('quokka:session', JSON.stringify({
      type: 'guest',
      guestId,
    }))
    nav('/dashboard', { replace: true })
  }
  const f = useForm({ email: '', password: '' }, (v) => {
    const er = {}
    if (!EMAIL.test(v.email)) er.email = 'Format email belum benar.'
    if (!v.password) er.password = 'Isi kata sandi.'
    return er
  }, async (v) => {
    const em = v.email.trim().toLowerCase()
    const users = rd('quokka:users', {})
    const matchedKey = Object.keys(users).find(
      (key) => key.trim().toLowerCase() === em
    )
    const u = matchedKey ? users[matchedKey] : null
    if (!u || u.hash !== (await hash(v.password))) return 'Email atau kata sandi belum cocok.'
    if (!u.id) {
      u.id = crypto.randomUUID()
      users[matchedKey] = u
      wr('quokka:users', users)
    }
    wr('quokka:session', em)
    nav(rd('quokka:profile', null) ? '/dashboard' : '/onboarding')
  })
  return (
    <Shell title="Masuk" foot={<>Belum punya akun? <Link to="/register" className="font-bold text-forest underline underline-offset-4">Daftar</Link></>}>
      <form onSubmit={f.go} className="grid gap-3" noValidate>
        <Input label="Email" type="email" value={f.v.email} onChange={f.set('email')} error={f.err.email} />
        <Input label="Kata sandi" type="password" value={f.v.password} onChange={f.set('password')} error={f.err.password} />
        {f.msg && <p role="alert" className="text-sm font-semibold text-red-700">{f.msg}</p>}
        <Btn type="submit">Masuk</Btn>
        <div className="flex items-center gap-3 py-1 text-xs text-sage">
          <span className="h-px flex-1 bg-sand" />
          ATAU
          <span className="h-px flex-1 bg-sand" />
        </div>
        <Btn type="button" onClick={enterGuest}>
          Masuk sebagai Tamu
        </Btn>
        <p className="text-center text-xs leading-relaxed text-sage">
          Coba QUOKKA tanpa membuat akun. Data demonstrasi tersimpan di browser ini.
        </p>
        <Link to="/forgot" className="text-center text-sm font-bold text-forest underline underline-offset-4">Lupa kata sandi?</Link>
      </form>
    </Shell>
  )
}

export function Forgot() {
  const f = useForm({ email: '', password: '' }, (v) => {
    const er = {}
    if (!EMAIL.test(v.email)) er.email = 'Format email belum benar.'
    pwRule(v, er)
    return er
  }, async (v) => {
    const users = rd('quokka:users', {}), em = v.email.trim().toLowerCase()
    if (!users[em]) return 'Email ini belum terdaftar di perangkat ini.'
    users[em].hash = await hash(v.password); wr('quokka:users', users)
    return 'Kata sandi diperbarui. Silakan masuk.'
  })
  return (
    <Shell title="Atur ulang kata sandi" foot={<Link to="/login" className="font-bold text-forest underline underline-offset-4">Kembali ke masuk</Link>}>
      <form onSubmit={f.go} className="grid gap-3" noValidate>
        <Input label="Email" type="email" value={f.v.email} onChange={f.set('email')} error={f.err.email} />
        <Input label="Kata sandi baru" type="password" value={f.v.password} onChange={f.set('password')} error={f.err.password} />
        {f.msg && <p role="status" className="text-sm font-semibold text-ink">{f.msg}</p>}
        <Btn type="submit">Simpan</Btn>
        <p className="text-xs leading-relaxed text-forest-light">Prototype: akun hanya tersimpan di perangkat ini.</p>
      </form>
    </Shell>
  )
}

