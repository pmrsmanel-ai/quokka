export const dayKey = (d = new Date()) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)

const ACCOUNT_DATA_KEYS = {
  'quokka:profile': 'profile',
  'quokka:baseline': 'baseline',
  'quokka:diary': 'diary',
  'quokka:moods': 'moods',
  'quokka:fomo': 'fomo',
  'quokka:challenge': 'challenge',
  'quokka:mindful': 'mindful',
  'quokka:pet': 'pet',
  'quokka:notif': 'notif',
}

export const getGuestId = () => {
  try {
    const session = JSON.parse(localStorage.getItem('quokka:session') || 'null')
    return session?.type === 'guest' && typeof session.guestId === 'string'
      ? session.guestId
      : null
  } catch {
    return null
  }
}

export const isGuestSession = () => Boolean(getGuestId())

export const getCurrentEmail = () => {
  try {
    const raw = localStorage.getItem('quokka:session')
    if (!raw) return null

    try {
      const parsed = JSON.parse(raw)
      if (parsed?.type === 'guest') return null
      return typeof parsed === 'string'
        ? parsed.trim().toLowerCase()
        : raw.trim().toLowerCase()
    } catch {
      return raw.trim().toLowerCase()
    }
  } catch {
    return null
  }
}

export const getCurrentAccountId = () => {
  if (isGuestSession()) return null

  const email = getCurrentEmail()
  if (!email) return null

  try {
    const users = JSON.parse(localStorage.getItem('quokka:users') || '{}')
    const matchedKey = Object.keys(users).find(
      (key) => key.trim().toLowerCase() === email
    )
    if (!matchedKey) return null

    const account = users[matchedKey]
    if (!account || typeof account !== 'object') return null

    if (!account.id) {
      account.id = crypto.randomUUID()
      users[matchedKey] = account
      localStorage.setItem('quokka:users', JSON.stringify(users))
    }

    return account.id
  } catch {
    return null
  }
}

export const getStorageKey = (key) => {
  const suffix = ACCOUNT_DATA_KEYS[key]
  if (!suffix) return key

  const guestId = getGuestId()
  if (guestId) return `quokka:guest:${guestId}:${suffix}`

  const accountId = getCurrentAccountId()
  return accountId
    ? `quokka:user:${accountId}:${suffix}`
    : `quokka:unassigned:${suffix}`
}

export const rd = (k, f) => {
  try {
    const v = JSON.parse(localStorage.getItem(getStorageKey(k)))
    return v ?? f
  } catch {
    return f
  }
}

export const wr = (k, v) =>
  localStorage.setItem(getStorageKey(k), JSON.stringify(v))

export const hash = async (s) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, '0')).join('')
