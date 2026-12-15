import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { rd } from './lib/util.js'

const Landing = lazy(() => import('./pages/Landing.jsx'))

// Auth.jsx menggunakan named exports, bukan default export.
const Login = lazy(() =>
  import('./pages/Auth.jsx').then((module) => ({ default: module.Login }))
)
const Register = lazy(() =>
  import('./pages/Auth.jsx').then((module) => ({ default: module.Register }))
)
const Forgot = lazy(() =>
  import('./pages/Auth.jsx').then((module) => ({ default: module.Forgot }))
)

const Onboarding = lazy(() => import('./pages/Onboarding.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Diary = lazy(() => import('./pages/Diary.jsx'))
const Mood = lazy(() => import('./pages/Mood.jsx'))
const Fomo = lazy(() => import('./pages/Fomo.jsx'))
const Insight = lazy(() => import('./pages/Insight.jsx'))
const Challenge = lazy(() => import('./pages/Challenge.jsx'))
const Pet = lazy(() => import('./pages/Pet.jsx'))
const Mindful = lazy(() => import('./pages/Mindful.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))

const Guard = ({ children }) => (
  rd('quokka:session', null) ? children : <Navigate to="/login" replace />
)

function LoadingPage() {
  return (
    <div className="grid min-h-[45vh] place-items-center px-4 text-center">
      <div>
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-sage-light border-t-forest" />
        <p className="mt-4 text-sm font-semibold text-forest-light">
          Menyiapkan QUOKKA...
        </p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/onboarding" element={<Guard><Onboarding /></Guard>} />

        <Route element={<Guard><Layout /></Guard>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/diary" element={<Diary />} />
          <Route path="/mood" element={<Mood />} />
          <Route path="/fomo-check" element={<Fomo />} />
          <Route path="/insight" element={<Insight />} />
          <Route path="/challenge" element={<Challenge />} />
          <Route path="/pet" element={<Pet />} />
          <Route path="/mindful" element={<Mindful />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}