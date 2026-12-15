export const Btn = ({ as: C = 'button', className = '', type, ...p }) => (
  <C
    type={C === 'button' ? (type || 'button') : type}
    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-coral px-5 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-coral/90 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...p}
  />
)

export const Ghost = ({ className = '', type = 'button', ...p }) => (
  <button
    type={type}
    className={`inline-flex min-h-11 items-center justify-center rounded-full bg-white px-4 py-2.5 text-center text-sm font-bold text-forest ring-1 ring-sand transition-colors hover:bg-sage-soft focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...p}
  />
)

export const Input = ({ label, error, className = '', ...p }) => (
  <label className="block min-w-0 text-sm font-semibold text-forest">
    {label}
    <input
      {...p}
      aria-invalid={error ? 'true' : p['aria-invalid']}
      className={`mt-1.5 min-h-12 w-full min-w-0 rounded-2xl border border-sand bg-white px-4 py-3 text-base text-forest outline-none transition placeholder:text-sage/70 focus:border-sage focus:ring-2 focus:ring-sage/20 ${className}`}
    />
    {error && (
      <span role="alert" className="mt-1 block text-xs font-medium text-red-700">
        {error}
      </span>
    )}
  </label>
)

export const Area = ({ label, className = '', ...p }) => (
  <label className="block min-w-0 text-sm font-semibold text-forest">
    {label}
    <textarea
      rows={3}
      maxLength={500}
      {...p}
      className={`mt-1.5 min-h-24 w-full min-w-0 resize-y rounded-2xl border border-sand bg-white px-4 py-3 text-base text-forest outline-none transition placeholder:text-sage/70 focus:border-sage focus:ring-2 focus:ring-sage/20 ${className}`}
    />
  </label>
)

export const Chips = ({ options, value, onChange }) => (
  <div className="mt-2 flex flex-wrap gap-2">
    {options.map((o) => (
      <button
        type="button"
        key={o}
        onClick={() => onChange(o)}
        aria-pressed={value === o}
        className={`inline-flex min-h-10 items-center justify-center rounded-full px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-forest ${
          value === o
            ? 'bg-forest text-white'
            : 'bg-sage-soft text-forest hover:bg-sage-light'
        }`}
      >
        {o}
      </button>
    ))}
  </div>
)

export const Title = ({ children, sub }) => (
  <header className="mb-6 min-w-0">
    <h1 className="break-words text-2xl font-bold leading-tight text-forest sm:text-3xl">
      {children}
    </h1>
    {sub && (
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-forest-light sm:text-base">
        {sub}
      </p>
    )}
  </header>
)

export const Note = () => (
  <p className="mt-5 text-xs leading-relaxed text-forest-light">
    QUOKKA adalah alat refleksi, bukan diagnosis dan bukan pengganti psikolog atau tenaga profesional.
  </p>
)