const EXPRESSIONS = {
  happy: {
    eyes: 'open',
    mouth: 'M78 108 Q100 132 122 108',
    brow: false,
  },
  calm: {
    eyes: 'closed',
    mouth: 'M82 112 Q100 120 118 112',
    brow: false,
  },
  thinking: {
    eyes: 'think',
    mouth: 'M88 115 Q100 108 112 115',
    brow: true,
  },
  confused: {
    eyes: 'open',
    mouth: 'M88 116 Q100 108 112 116',
    brow: true,
  },
  sad: {
    eyes: 'sad',
    mouth: 'M80 124 Q100 105 120 124',
    brow: true,
  },
  celebrate: {
    eyes: 'happy',
    mouth: 'M76 105 Q100 140 124 105',
    brow: false,
  },
  wave: {
    eyes: 'open',
    mouth: 'M78 108 Q100 132 122 108',
    brow: false,
  },
  anxious: {
    eyes: 'anxious',
    mouth: 'M88 120 Q100 111 112 120',
    brow: true,
  },
}

export default function Mascot({
  size = 160,
  mood = 'happy',
  className = '',
  accessories = [],
}) {
  const expression = EXPRESSIONS[mood] || EXPRESSIONS.happy

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={`Maskot QUOKKA - ${mood}`}
      className={`mascot-bob ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse
        cx="100"
        cy="188"
        rx="48"
        ry="7"
        fill="#3A3350"
        opacity=".12"
      />

      {/* Ears */}
      <circle cx="46" cy="56" r="22" fill="#D98A4E" />
      <circle cx="154" cy="56" r="22" fill="#D98A4E" />
      <circle cx="46" cy="58" r="11" fill="#FFC9A0" />
      <circle cx="154" cy="58" r="11" fill="#FFC9A0" />

      {/* Face */}
      <ellipse cx="100" cy="120" rx="68" ry="62" fill="#E8A066" />
      <ellipse cx="100" cy="132" rx="46" ry="38" fill="#FFE3CC" />

      {/* Eyebrows */}
      {expression.brow && (
        <>
          {mood === 'sad' || mood === 'anxious' ? (
            <>
              <path
                d="M65 84 Q75 78 84 88"
                fill="none"
                stroke="#3A3350"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M116 88 Q125 78 135 84"
                fill="none"
                stroke="#3A3350"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </>
          ) : (
            <path
              d="M116 84 Q128 77 137 84"
              fill="none"
              stroke="#3A3350"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
        </>
      )}

      {/* Eyes */}
      {expression.eyes === 'closed' ? (
        <>
          <path
            d="M65 99 Q74 108 83 99"
            fill="none"
            stroke="#3A3350"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M117 99 Q126 108 135 99"
            fill="none"
            stroke="#3A3350"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      ) : expression.eyes === 'happy' ? (
        <>
          <path
            d="M64 100 Q74 87 84 100"
            fill="none"
            stroke="#3A3350"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M116 100 Q126 87 136 100"
            fill="none"
            stroke="#3A3350"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      ) : expression.eyes === 'sad' ? (
        <>
          <ellipse cx="74" cy="100" rx="6" ry="8" fill="#3A3350" />
          <ellipse cx="126" cy="100" rx="6" ry="8" fill="#3A3350" />
          <path
            d="M61 105 Q55 114 60 120"
            fill="#8CC5E8"
            opacity=".9"
          />
          <path
            d="M139 105 Q145 114 140 120"
            fill="#8CC5E8"
            opacity=".9"
          />
        </>
      ) : expression.eyes === 'think' ? (
        <>
          <ellipse cx="74" cy="99" rx="6" ry="8" fill="#3A3350" />
          <ellipse cx="126" cy="95" rx="6" ry="8" fill="#3A3350" />
          <circle cx="76" cy="96" r="2" fill="white" />
          <circle cx="128" cy="92" r="2" fill="white" />
        </>
      ) : expression.eyes === 'anxious' ? (
        <>
          <ellipse cx="74" cy="99" rx="8" ry="10" fill="#3A3350" />
          <ellipse cx="126" cy="99" rx="8" ry="10" fill="#3A3350" />
          <circle cx="76" cy="96" r="2.5" fill="white" />
          <circle cx="128" cy="96" r="2.5" fill="white" />
        </>
      ) : (
        <>
          <ellipse cx="74" cy="98" rx="7" ry="9" fill="#3A3350" />
          <ellipse cx="126" cy="98" rx="7" ry="9" fill="#3A3350" />
          <circle cx="76" cy="95" r="2.5" fill="white" />
          <circle cx="128" cy="95" r="2.5" fill="white" />
        </>
      )}

      {/* Cheeks */}
      <circle cx="58" cy="116" r="9" fill="#FF9F5A" opacity=".45" />
      <circle cx="142" cy="116" r="9" fill="#FF9F5A" opacity=".45" />

      {/* Nose */}
      <ellipse cx="100" cy="108" rx="9" ry="6" fill="#3A3350" />

      {/* Mouth */}
      <path
        d={expression.mouth}
        fill="none"
        stroke="#3A3350"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Celebrate decorations */}
      {mood === 'celebrate' && (
        <g fill="#E9B94F">
          <path d="M40 90 L45 78 L50 90 L62 95 L50 100 L45 112 L40 100 L28 95 Z" />
          <path d="M150 90 L154 80 L158 90 L168 94 L158 98 L154 108 L150 98 L140 94 Z" />
        </g>
      )}

      {/* Thinking bubble */}
      {mood === 'thinking' && (
        <g fill="#FFFFFF" stroke="#D98A4E" strokeWidth="2">
          <circle cx="158" cy="48" r="13" />
          <circle cx="145" cy="65" r="5" />
          <circle cx="136" cy="73" r="3" />
          <circle cx="158" cy="48" r="2" fill="#3A3350" stroke="none" />
        </g>
      )}

      {/* Confused question mark */}
      {mood === 'confused' && (
        <text
          x="155"
          y="48"
          fontSize="27"
          fontWeight="bold"
          fill="#3A3350"
        >
          ?
        </text>
      )}

      {/* Waving paw */}
      {mood === 'wave' && (
        <g transform="rotate(-25 155 143)">
          <ellipse cx="160" cy="144" rx="12" ry="17" fill="#E8A066" />
          <path
            d="M154 133 Q146 124 149 117 M160 130 Q158 119 163 115 M166 133 Q170 124 176 125"
            fill="none"
            stroke="#E8A066"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Anxious sweat */}
      {mood === 'anxious' && (
        <path
          d="M151 76 Q141 90 151 94 Q161 90 151 76"
          fill="#8CC5E8"
        />
      )}
    
      {/* Pet accessories */}
      {accessories.includes('backpack') && (
        <g aria-label="Tas mini">
          <path d="M145 126 Q165 120 170 139 L168 164 Q157 174 143 163 Z"
            fill="#668B76" stroke="#3A5B49" strokeWidth="3" />
          <path d="M149 137 Q157 130 165 138 L165 151 L148 151 Z"
            fill="#A8C5A8" />
          <path d="M151 154 L163 154" stroke="#3A5B49" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {accessories.includes('hat') && (
        <g aria-label="Topi hijau">
          <path d="M59 57 Q62 22 100 22 Q138 22 141 57 Z"
            fill="#668B76" stroke="#3A5B49" strokeWidth="3" />
          <path d="M58 55 Q100 48 145 58 Q126 73 91 66 Q69 64 58 55 Z"
            fill="#8EAF91" stroke="#3A5B49" strokeWidth="3" />
          <path d="M84 31 Q100 25 116 31" fill="none"
            stroke="#DCE9D9" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {accessories.includes('crown') && (
        <g aria-label="Mahkota bintang">
          <path d="M65 55 L69 27 L86 43 L100 19 L114 43 L132 27 L136 57 Z"
            fill="#E9B94F" stroke="#A87923" strokeWidth="3" strokeLinejoin="round" />
          <path d="M68 57 L134 57 L130 66 L72 66 Z"
            fill="#F5D77E" stroke="#A87923" strokeWidth="2" />
          <circle cx="100" cy="37" r="4" fill="#FFF4C2" />
        </g>
      )}

      {accessories.includes('flower') && (
        <g aria-label="Bunga ceria" transform="translate(139 54)">
          <g fill="#F4C96B" stroke="#C48B3D" strokeWidth="1.5">
            <ellipse cx="0" cy="-10" rx="6" ry="9" />
            <ellipse cx="9" cy="-3" rx="6" ry="9" transform="rotate(60 9 -3)" />
            <ellipse cx="6" cy="8" rx="6" ry="9" transform="rotate(120 6 8)" />
            <ellipse cx="-6" cy="8" rx="6" ry="9" transform="rotate(240 -6 8)" />
            <ellipse cx="-9" cy="-3" rx="6" ry="9" transform="rotate(300 -9 -3)" />
          </g>
          <circle r="5" fill="#8C6435" />
        </g>
      )}

      {accessories.includes('glasses') && (
        <g aria-label="Kacamata">
          <circle cx="74" cy="99" r="14" fill="#DCE9D9" fillOpacity=".28"
            stroke="#3A5B49" strokeWidth="4" />
          <circle cx="126" cy="99" r="14" fill="#DCE9D9" fillOpacity=".28"
            stroke="#3A5B49" strokeWidth="4" />
          <path d="M88 98 Q100 91 112 98" fill="none"
            stroke="#3A5B49" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 96 L53 92 M140 96 L147 92" fill="none"
            stroke="#3A5B49" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {accessories.includes('scarf') && (
        <g aria-label="Syal sage">
          <path d="M61 145 Q100 161 139 145 L135 157 Q100 174 65 157 Z"
            fill="#8EAF91" stroke="#3A5B49" strokeWidth="2.5" />
          <path d="M119 155 Q135 151 132 172 L119 180 L113 176 L120 165 Z"
            fill="#668B76" stroke="#3A5B49" strokeWidth="2.5" />
          <path d="M124 165 L128 168 M121 170 L125 173"
            stroke="#DCE9D9" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}</svg>
  )
}