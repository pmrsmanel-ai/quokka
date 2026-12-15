import { useState } from 'react'
import {
  Coins,
  ShoppingBag,
  Check,
  LockKeyhole,
  Sparkles,
  Shirt,
  RotateCcw,
} from 'lucide-react'
import Mascot from '../components/Mascot.jsx'
import { Btn, Ghost, Title } from '../components/ui.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'

const ACCESSORIES = [
  {
    id: 'hat',
    name: 'Topi Hijau',
    category: 'Kepala',
    slot: 'head',
    emoji: 'Ã°Å¸Â§Â¢',
    price: 30,
    description: 'Topi santai untuk menemani petualanganmu.',
  },
  {
    id: 'glasses',
    name: 'Kacamata',
    category: 'Wajah',
    slot: 'face',
    emoji: 'Ã°Å¸Â¤â€œ',
    price: 40,
    description: 'Tampilan cerdas dan penuh rasa ingin tahu.',
  },
  {
    id: 'scarf',
    name: 'Syal Sage',
    category: 'Leher',
    slot: 'neck',
    emoji: 'Ã°Å¸Â§Â£',
    price: 50,
    description: 'Syal hangat dengan nuansa alam.',
  },
  {
    id: 'crown',
    name: 'Mahkota Bintang',
    category: 'Kepala',
    slot: 'head',
    emoji: 'Ã°Å¸â€˜â€˜',
    price: 80,
    description: 'Untuk merayakan setiap langkah kecil.',
  },
  {
    id: 'backpack',
    name: 'Tas Mini',
    category: 'Aksesori',
    slot: 'back',
    emoji: 'Ã°Å¸Å½â€™',
    price: 60,
    description: 'Tas kecil untuk perjalanan barumu.',
  },
  {
    id: 'flower',
    name: 'Bunga Ceria',
    category: 'Kepala',
    slot: 'head',
    emoji: 'Ã°Å¸Å’Â¼',
    price: 25,
    description: 'Sentuhan ceria untuk pet kesayangan.',
  },
]

const DEFAULT_PET = {
  owned: [],
  equipped: {},
}

function AccessoryPreview({ id }) {
  return (
    <svg viewBox="0 0 180 150" className="h-28 w-full" role="img" aria-label={`Ilustrasi ${id}`}>
      {id === 'hat' && (
        <g>
          <path d="M45 87 Q48 35 90 35 Q132 35 135 87 Z" fill="#668B76" stroke="#3A5B49" strokeWidth="4" />
          <path d="M40 85 Q88 72 143 88 Q124 111 83 101 Q54 98 40 85 Z" fill="#8EAF91" stroke="#3A5B49" strokeWidth="4" />
          <path d="M75 47 Q90 41 105 47" fill="none" stroke="#DCE9D9" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {id === 'glasses' && (
        <g fill="#DCE9D9" fillOpacity=".6" stroke="#3A5B49" strokeWidth="5">
          <circle cx="55" cy="75" r="28" />
          <circle cx="125" cy="75" r="28" />
          <path d="M83 73 Q90 66 97 73 M27 69 L15 62 M153 69 L165 62" fill="none" strokeLinecap="round" />
        </g>
      )}
      {id === 'scarf' && (
        <g>
          <path d="M34 55 Q90 83 146 55 L139 88 Q90 111 41 88 Z" fill="#8EAF91" stroke="#3A5B49" strokeWidth="4" />
          <path d="M112 82 Q145 77 137 126 L116 137 L105 128 L117 101 Z" fill="#668B76" stroke="#3A5B49" strokeWidth="4" />
          <path d="M120 107 L132 111 M117 116 L129 120" stroke="#DCE9D9" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {id === 'crown' && (
        <g>
          <path d="M28 104 L39 35 L72 76 L90 20 L110 76 L143 35 L152 104 Z" fill="#E9B94F" stroke="#A87923" strokeWidth="4" strokeLinejoin="round" />
          <path d="M33 106 L147 106 L140 124 L40 124 Z" fill="#F5D77E" stroke="#A87923" strokeWidth="3" />
          <circle cx="90" cy="57" r="7" fill="#FFF4C2" />
        </g>
      )}
      {id === 'backpack' && (
        <g>
          <rect x="45" y="32" width="90" height="100" rx="25" fill="#668B76" stroke="#3A5B49" strokeWidth="4" />
          <path d="M58 68 Q90 48 122 68 L122 105 L58 105 Z" fill="#A8C5A8" stroke="#3A5B49" strokeWidth="4" />
          <path d="M80 105 L100 105" stroke="#3A5B49" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {id === 'flower' && (
        <g transform="translate(90 75)">
          <g fill="#F4C96B" stroke="#C48B3D" strokeWidth="3">
            <ellipse cy="-34" rx="17" ry="25" />
            <ellipse cx="32" cy="-10" rx="17" ry="25" transform="rotate(60 32 -10)" />
            <ellipse cx="20" cy="27" rx="17" ry="25" transform="rotate(120 20 27)" />
            <ellipse cx="-20" cy="27" rx="17" ry="25" transform="rotate(240 -20 27)" />
            <ellipse cx="-32" cy="-10" rx="17" ry="25" transform="rotate(300 -32 -10)" />
          </g>
          <circle r="14" fill="#8C6435" />
        </g>
      )}
    </svg>
  )
}

export default function Pet() {
  const [challenge, setChallenge] = useLocalStorage('quokka:challenge', {})
  const [pet, setPet] = useLocalStorage('quokka:pet', DEFAULT_PET)
  const [message, setMessage] = useState('')

  const safePet = {
    ...DEFAULT_PET,
    ...(pet && typeof pet === 'object' ? pet : {}),
    owned: Array.isArray(pet?.owned) ? pet.owned : [],
    equipped: pet?.equipped && typeof pet.equipped === 'object'
      ? pet.equipped
      : {},
  }

  const coins = Math.max(
    0,
    Number(challenge?.coins ?? challenge?.points) || 0
  )

  const owned = safePet.owned
  const equipped = safePet.equipped

  const equippedItems = Object.values(equipped)
    .map((id) => ACCESSORIES.find((item) => item.id === id))
    .filter(Boolean)

  const buy = (item) => {
    if (owned.includes(item.id)) {
      setMessage('Aksesori ini sudah kamu miliki.')
      return
    }

    if (coins < item.price) {
      setMessage(`Koin belum cukup. Kamu membutuhkan ${item.price} koin.`)
      return
    }

    setChallenge((previous) => {
      const currentCoins = Math.max(
        0,
        Number(previous?.coins ?? previous?.points) || 0
      )

      if (currentCoins < item.price) return previous

      return {
        ...(previous || {}),
        coins: currentCoins - item.price,
      }
    })

    setPet((previous) => ({
      ...DEFAULT_PET,
      ...(previous || {}),
      owned: [
        ...new Set([
          ...(Array.isArray(previous?.owned) ? previous.owned : []),
          item.id,
        ]),
      ],
    }))

    setMessage(`${item.name} berhasil dibeli! Sekarang aksesori menjadi milikmu.`)
  }

  const equip = (item) => {
    if (!owned.includes(item.id)) return

    setPet((previous) => ({
      ...DEFAULT_PET,
      ...(previous || {}),
      equipped: {
        ...(previous?.equipped || {}),
        [item.slot]: item.id,
      },
    }))

    setMessage(`${item.name} berhasil dipasang pada pet.`)
  }

  const unequip = (slot) => {
    setPet((previous) => {
      const nextEquipped = { ...(previous?.equipped || {}) }
      delete nextEquipped[slot]

      return {
        ...DEFAULT_PET,
        ...(previous || {}),
        equipped: nextEquipped,
      }
    })

    setMessage('Aksesori dilepas.')
  }

  const resetPet = () => {
    setPet((previous) => ({
      ...DEFAULT_PET,
      ...(previous || {}),
      equipped: {},
    }))
    setMessage('Semua aksesori berhasil dilepas.')
  }

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-4xl gap-6 sm:gap-8">
      <Title sub="Teman kecil yang menemani perjalananmu membangun kebiasaan digital yang lebih sehat.">
        My QUOKKA Pet
      </Title>

      {/* PET COMPANION */}
      <section className="min-w-0 overflow-hidden rounded-2xl bg-sage-soft p-4 sm:rounded-[2rem] sm:p-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-sage">
            YOUR LITTLE COMPANION
          </p>

          <div className="mx-auto mt-5 flex h-56 w-56 max-w-full items-center justify-center rounded-full bg-white/70 sm:h-64 sm:w-64">
            <div className="relative h-[180px] w-[180px] sm:h-[200px] sm:w-[200px]">
              <Mascot size={180} mood="happy" className="!animate-none sm:!w-[200px] sm:!h-[200px]" accessories={equippedItems.map((item) => item.id)} />


            </div>
          </div>

          <h2 className="mt-5 break-words font-display text-2xl leading-snug text-forest">
            Quokka, teman kecilmu!
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-forest-light">
            Rawat perjalananmu dengan melakukan kegiatan yang kamu sukai.
            Kumpulkan koin dan berikan aksesori untuk pet-mu.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {equippedItems.length === 0 ? (
            <span className="rounded-full bg-white px-4 py-2 text-xs text-sage">
              Belum memakai aksesori
            </span>
          ) : (
            equippedItems.map((item) => (
              <span
                key={item.id}
                className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-forest"
              >
                {item.emoji} {item.name}
              </span>
            ))
          )}
        </div>

        {equippedItems.length > 0 && (
          <div className="mt-5 flex justify-center">
            <Ghost onClick={resetPet}>
              <RotateCcw size={15} /> Lepas semua aksesori
            </Ghost>
          </div>
        )}
      </section>

      {/* WALLET */}
      <section className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-white p-4 sm:gap-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-soft text-forest">
            <Coins size={23} />
          </div>
          <div>
            <p className="text-xs text-sage">Saldo koin tersedia</p>
            <p className="text-2xl font-extrabold text-forest">{coins} koin</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-sage">Koleksi aksesori</p>
          <p className="text-xl font-bold text-forest">
            {owned.length}/{ACCESSORIES.length}
          </p>
        </div>
      </section>

      {/* EQUIPMENT */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
            PET CUSTOMIZATION
          </p>
          <h2 className="mt-2 font-display text-2xl text-forest">
            Atur penampilan pet.
          </h2>
        </div>

        <div className="grid min-w-0 gap-2 sm:grid-cols-2 sm:gap-3">
          {[
            { slot: 'head', label: 'Kepala' },
            { slot: 'face', label: 'Wajah' },
            { slot: 'neck', label: 'Leher' },
            { slot: 'back', label: 'Aksesori tambahan' },
          ].map((slot) => {
            const item = ACCESSORIES.find(
              (accessory) => accessory.id === equipped[slot.slot]
            )

            return (
              <div
                key={slot.slot}
                className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-sand bg-white p-3 sm:p-4"
              >
                <div>
                  <p className="text-xs text-sage">{slot.label}</p>
                  <p className="mt-1 min-w-0 break-words text-sm font-bold text-forest">
                    {item ? `${item.emoji} ${item.name}` : 'Belum dipakai'}
                  </p>
                </div>

                {item && (
                  <button
                    type="button"
                    onClick={() => unequip(slot.slot)}
                    className="text-xs font-bold text-sage underline"
                  >
                    Lepas
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* SHOP */}
      <section>
        <div className="mb-5 flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-soft text-forest">
            <ShoppingBag size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage">
              QUOKKA PET SHOP
            </p>
            <h2 className="break-words font-display text-xl leading-snug text-forest sm:text-2xl">
              Pilih aksesori favorit.
            </h2>
          </div>
        </div>

        {message && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 rounded-xl bg-sage-soft p-3 text-sm font-semibold text-forest"
          >
            {message}
          </div>
        )}

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
          {ACCESSORIES.map((item) => {
            const isOwned = owned.includes(item.id)
            const isEquipped = equipped[item.slot] === item.id
            const canAfford = coins >= item.price

            return (
              <article
                key={item.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-sand bg-white p-3 sm:p-4"
              >
                <div className="flex aspect-square min-w-0 items-center justify-center overflow-hidden rounded-xl bg-sage-soft">
                  <AccessoryPreview id={item.id} />
                </div>

                <p className="mt-3 text-[10px] font-bold uppercase tracking-wide text-sage">
                  {item.category}
                </p>
                <h3 className="mt-1 break-words text-sm font-bold leading-snug text-forest">
                  {item.name}
                </h3>
                <p className="mt-1 min-h-10 break-words text-xs leading-relaxed text-forest-light">
                  {item.description}
                </p>

                <div className="mt-3 flex items-center gap-1 text-sm font-bold text-forest">
                  <Coins size={15} />
                  {item.price}
                </div>

                <div className="mt-3">
                  {isEquipped ? (
                    <span className="flex items-center justify-center gap-1 rounded-full bg-sage-soft px-2 py-2 text-xs font-bold text-forest">
                      <Check size={14} /> Dipakai
                    </span>
                  ) : isOwned ? (
                    <Btn
                      onClick={() => equip(item)}
                      className="w-full !px-2 text-xs"
                    >
                      Pakai
                    </Btn>
                  ) : (
                    <Btn
                      onClick={() => buy(item)}
                      disabled={!canAfford}
                      className="w-full !px-2 text-xs"
                    >
                      {canAfford ? 'Beli' : (
                        <>
                          <LockKeyhole size={13} /> Koin kurang
                        </>
                      )}
                    </Btn>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* INVENTORY */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-sand bg-white p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Shirt size={20} className="text-sage" />
          <h2 className="font-bold text-forest">Koleksi milikmu</h2>
        </div>

        {owned.length === 0 ? (
          <p className="mt-3 text-sm leading-relaxed text-forest-light">
            Kamu belum memiliki aksesori. Selesaikan Self Challenge untuk
            mendapatkan koin dan mulai mengoleksi aksesori.
          </p>
        ) : (
          <div className="mt-4 flex min-w-0 flex-wrap gap-2">
            {ACCESSORIES.filter((item) => owned.includes(item.id)).map((item) => (
              <span
                key={item.id}
                className="rounded-full bg-sage-soft px-3 py-2 text-sm font-semibold text-forest"
              >
                {item.emoji} {item.name}
              </span>
            ))}
          </div>
        )}
      </section>

      <p className="border-t border-sand pt-5 text-xs leading-relaxed text-sage">
        Koin diperoleh melalui penyelesaian Self Challenge. Membeli aksesori
        tidak mengurangi progres tantangan atau menghapus koleksi yang sudah dimiliki.
      </p>
    </div>
  )
}