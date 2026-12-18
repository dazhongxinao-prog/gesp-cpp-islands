import { useId } from 'preact/hooks'

// The contours use a 256-unit artboard. Each instance owns its paint servers so
// the same character can appear in the map, the fight and an overlay together.
const common = {
  gold: ['#fff7a1', '#ffbd28', '#fa7714', '#bc3e18'],
  brass: ['#ffe688', '#e58b28', '#963130'],
  pearl: ['#fff', '#fff9dd', '#ffcc88'],
  aqua: ['#c5ffff', '#27eeff', '#0093e6', '#0d308d'],
  berry: ['#ffd2e4', '#ff52a5', '#f10c65', '#730f61'],
  tooth: ['#fff', '#fff', '#f7ddff'],
  mouth: ['#481437', '#992048', '#ed4671'],
  eye: ['#ceb7e4', '#fff6f0', '#fffdf9'],
}
const palettes = [
  {
    shell: ['#ffba54', '#ff5822', '#f42537', '#b31945'],
    leg: ['#ff7736', '#fa3136', '#b71540', '#691245'],
    belly: ['#ffffb2', '#ffdc84', '#ff8a46'],
    leaf: ['#ebff6a', '#73e536', '#03ba77', '#007674'],
    iris: ['#2b1447', '#711448', '#ed3b47', '#ffb525'],
  },
  {
    basalt: ['#877196', '#554667', '#322943', '#201931'],
    stone: ['#aa8295', '#634560', '#302839', '#160f26'],
    fire: ['#f2283b', '#ff5416', '#ff9916', '#ffdf39'],
    ember: ['#ffff9c', '#ffd02c', '#ff4c06', '#c10939'],
    iris: ['#2a0e33', '#862345', '#f94011', '#ffbe26'],
    eye: ['#ff7c0c', '#ffe647', '#fffeb2'],
  },
  {
    coat: ['#fff', '#f8feff', '#b2e9ff', '#6da9ed'],
    fluff: ['#ecffff', '#adebff', '#64aced', '#4871c5'],
    skin: ['#75efff', '#2ec9ef', '#1292ce', '#2362a5'],
    horn: ['#a5fffe', '#2ae1e3', '#218fd4', '#31408e'],
    scarf: ['#ff9d71', '#ff434a', '#d51046', '#851344'],
    velvet: ['#858dff', '#5a47db', '#3827a4', '#201d6d'],
    iris: ['#131354', '#153b8e', '#00b9df', '#57ffe3'],
  },
  {
    wing: ['#ffc1ef', '#f458d2', '#af2caf', '#4f2086'],
    night: ['#7550cf', '#483094', '#311f68', '#1a144d'],
    fur: ['#c588ff', '#874bde', '#5525b0', '#362678'],
    ruff: ['#fff8ff', '#ffcefd', '#cb8afc', '#8a55d7'],
    iris: ['#220b51', '#291985', '#177ee4', '#43fff0'],
    sky: ['#9c82ff', '#6070ff', '#5534c9', '#341775'],
  },
]
const inks = ['#59152d', '#241328', '#173868', '#261342']

function Paint({ id, w }) {
  return (
    <defs>
      {Object.entries({ ...common, ...palettes[w] }).map(([k, colors]) => (
        <linearGradient key={k} id={id + k} x1="38%" y1="0%" x2="61%" y2="100%">
          {colors.map((c, i) => (
            <stop key={c + i} offset={i / (colors.length - 1)} stop-color={c} />
          ))}
        </linearGradient>
      ))}
    </defs>
  )
}

function Glint({ x, y, r = 6, c = '#fff' }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r / 10})`}
      stroke="none"
      fill={c}
      d="M0-12Q1-2 9 0Q1 2 0 12Q-1 2-9 0Q-1-2 0-12Z"
    />
  )
}

function Jewel({ p, x, y, size = 1, color = 'aqua', angle = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`} stroke-width="2.3">
      <path d="M0-17 13-2 8 10 0 17-10 9-13-3Z" fill={p('gold')} />
      <path d="M0-12 9-2 5 7 0 12-7 6-9-3Z" fill={p(color)} stroke="none" />
      <path d="M0-12-4-1-9-3ZM-4-1 0 12-7 6Z" fill="white" opacity=".73" stroke="none" />
      <path d="M0-12 4-1 9-2 5 7 0 12 4-1Z" fill="#280970" opacity=".33" stroke="none" />
      <path d="M-6-4 0-9" stroke="white" stroke-width="1.8" />
    </g>
  )
}

function Crown({ p, x, y, size = 1, angle = 0, color = 'aqua' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path d="M-33 4 -46-38Q-32-36-18-23L0-54 18-23Q33-36 46-38L33 5Q0-8-33 4Z" fill={p('gold')} />
      <path d="M-36-30-29-9-12-12ZM38-31 28-9 12-12ZM-14-16 0-45 1-16Z" fill="#fff793" stroke="none" />
      <path d="M-30-12-39-32-29-21ZM22-13 37-30 29-11ZM0-45 16-19 10-13Z" fill="#cf541a" stroke="none" />
      <path d="M-34-6Q-4-16 34-6Q41-5 36 6Q0-3-36 6Q-41-4-34-6Z" fill={p('gold')} stroke-width="2.5" />
      <path d="M-32-3Q-20-7-9-7M11-7Q24-6 31-3" stroke="#fffbd1" stroke-width="2" />
      {[-1, 1].map((s) => (
        <g key={s} transform={'scale(' + s + ' 1)'} stroke-width="2">
          <circle cx="45" cy="-38" r="5" fill={p('gold')} />
          <circle cx="22" cy="-5" r="4.5" fill={p('berry')} />
        </g>
      ))}
      <circle cy="-53" r="6.5" fill={p('gold')} stroke-width="2.4" />
      <Jewel p={p} x="0" y="-12" size="1.12" color={color} />
      <Glint x="-3" y="-55" r="7" />
    </g>
  )
}

// Asymmetric, left-looking eyes. The rear lid is foreshortened to turn the
// head towards the player. Each pupil stays behind its sloping upper lid.
function Eyes({ p, id, ink, x, y, s = 1, tilt = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} stroke-width="3.3">
      {[-1, 1].map((side) => {
        const d = 'M-21-1Q-10-3 4-11Q17-19 23-18C24-3 19 17 0 18Q-19 18-21-1Z'
        const eye = id + (side === 1 ? 'near' : 'far')
        const u = side === 1 ? -5 : 5
        return (
          <g key={side} transform={side === 1 ? 'translate(27 0)' : 'translate(-25 -2) scale(-.75 .95)'}>
            <clipPath id={eye}>
              <path d={d} />
            </clipPath>
            <path d={d} fill={p('eye')} />
            <g clip-path={'url(#' + eye + ')'} stroke="none">
              <ellipse cx={u} cy="2" rx="14" ry="17" fill={p('iris')} stroke={ink} stroke-width="1.6" />
              <ellipse cx={u - side * 2.8} cy="1" rx="8.5" ry="12" fill="#241433" />
              <ellipse cx={u - side * 5.3} cy="-1.5" rx="4.4" ry="4.2" fill="white" />
              <circle cx={u + side * 5.5} cy="7" r="2" fill="white" />
              <path d={`M${u - 6} 14q6 4 12-1`} fill="none" stroke="white" opacity=".5" stroke-width="1.3" />
            </g>
            <path d="M-23-4C-13 0 11-24 30-20L23-16Q25-13 22-10C12-17-10 3-20 2Z" fill={ink} stroke="none" />
          </g>
        )
      })}
    </g>
  )
}

function Grin({ p, x, y, s = 1, tilt = 0, fangs = false }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke-width="3">
      <path d="M-24-6Q-3 2 24-10Q17 14-1 14Q-17 14-24-6Z" fill={p('mouth')} />
      <path d="M-15 5Q-6-2 6 5Q10 3 14 4Q0 21-15 5Z" fill="#ff758d" stroke="none" />
      <path
        d={
          fangs
            ? 'M-22-5-10-3Q-10 5-13 10Q-20 5-22-5ZM7-5 21-8Q20 3 12 10Q8 5 7-5Z'
            : 'M-21-5-12-3Q-13 3-16 5Q-20 1-21-5ZM8-5 20-8Q19-1 14 4Q10 1 8-5Z'
        }
        fill={p('tooth')}
        stroke-width="1.5"
      />
      <path d="M-25-6Q-3 2 25-10" fill="none" />
    </g>
  )
}

function Pincer({ p, elite, transform }) {
  return (
    <g transform={transform}>
      <path
        d="M-9 27C-37 21-51-13-36-41Q-29-53-21-55C-19-36-17-30-10-23L-5-31Q3-24 6-13Q14-21 14-32L21-26Q26-44 14-65C49-57 56-13 42 7Q26 30 8 29Z"
        fill={p('shell')}
      />
      <path
        d="M-39-27Q-41 8-10 5Q11 3 11-15L20-23 19-15Q33-20 37-39Q56 5 9 24C-20 30-43 7-39-27Z"
        fill="#ac1646"
        opacity=".42"
        stroke="none"
      />
      <path d="M-34-35Q-30-45-24-47M24-55Q38-46 39-29" stroke="#ffe3a1" stroke-width="5" fill="none" />
      <path d="M15-10Q17-16 28-24M-33-18Q-31-6-25-2" stroke="#ffab53" stroke-width="3" fill="none" />
      <ellipse cx="34" cy="-15" rx="4" ry="7" fill="#ff9546" stroke="none" />
      <ellipse cx="25" cy="-3" rx="3" ry="4" fill="#ff9546" stroke="none" />
      <path d="M-18 19Q0 28 22 16L23 31Q9 45-16 33Z" fill={p(elite ? 'gold' : 'leg')} />
      {elite && (
        <>
          <path d="M-42-8-28-2-18-8 5 4 25-1 32-12 47-18Q48 11 23 23Q-30 40-42-8Z" fill={p('gold')} />
          <path d="M-33 1-20 2-11 12-20 10ZM18 10 31-1 40-8 34 6Z" fill="#fff7ad" stroke="none" />
          <Jewel p={p} x="5" y="13" size=".88" angle="-10" />
        </>
      )}
    </g>
  )
}

function Crab({ p, id, ink, elite }) {
  return (
    <>
      <path d="M167 147C192 121 220 127 216 76L239 78Q264 155 193 175Z" fill={p('leg')} />
      <Pincer p={p} elite={elite} transform="translate(209 77) rotate(-16) scale(.94)" />
      <path d="M54 121Q23 147 51 172L85 164Z" fill={p('leg')} />
      <Pincer p={p} elite={elite} transform="translate(45 111) rotate(-21) scale(.83)" />
      {/* Three pairs of articulated walking legs. */}
      {[
        'M86 177Q43 146 17 175Q10 187 10 206Q26 188 41 190L69 208Z',
        'M175 168Q216 134 240 166Q247 176 248 196Q235 181 221 182L195 207Z',
        'M84 180Q20 165 19 228Q20 237 28 227Q41 208 49 213L80 225Z',
        'M179 183Q247 146 237 224Q235 233 229 225Q214 201 204 210L183 224Z',
        'M106 198Q49 177 49 243Q49 256 59 247C85 216 93 246 110 223Z',
        'M138 208Q195 167 199 240Q199 255 188 247C171 230 144 246 138 208Z',
      ].map((d) => (
        <path key={d} d={d} fill={p('leg')} />
      ))}
      <path
        d="M58 233Q60 214 74 211M29 212Q30 201 37 198M186 230Q182 217 174 215M223 198Q219 194 215 195M236 165 240 171"
        fill="none"
        stroke="#ff9c59"
        stroke-width="4"
      />
      <path
        d="M43 143Q46 78 105 71Q176 61 202 123L216 123 210 143 224 151 211 161Q216 191 186 210C157 230 83 233 54 199Q44 187 44 173L31 166 40 158 31 143Z"
        fill={p('shell')}
      />
      <path d="M68 108C80 81 133 72 156 87Q116 83 93 105Z" fill="#ffcf74" stroke="none" />
      <path
        d="M57 96Q83 66 113 68L102 56Q128 52 136 68Q162 64 174 90Q146 81 141 99Q112 86 101 106Q89 88 57 108Z"
        fill={p('shell')}
        stroke="none"
      />
      <path
        d="M49 161Q94 185 170 157Q185 146 193 129L197 150 210 147 203 160 214 165Q198 227 105 222Q48 214 49 161Z"
        fill="#ac1247"
        stroke="none"
        opacity=".5"
      />
      <path
        d="M48 173Q92 144 155 174Q177 184 194 174Q183 226 111 222Q56 222 48 173Z"
        fill={p('belly')}
        stroke="#951634"
        stroke-width="2.4"
      />
      <path d="M181 185Q135 224 65 203Q95 231 151 215Q176 208 181 185Z" fill="#ff9240" stroke="none" />
      <path d="M69 200Q91 210 125 205" fill="none" stroke="#ffa557" stroke-width="2.3" />
      <g transform={elite ? 'translate(139 58) rotate(18) scale(.79) translate(-111 -60)' : undefined}>
        <path d="M96 72Q94 51 79 45Q97 42 108 53Q109 31 136 24Q134 52 112 65L111 72" fill="#65c641" stroke={ink} />
        <path d="M94 64Q65 74 53 53Q45 38 55 23Q73 44 86 34Q109 36 107 65Z" fill={p('leaf')} />
        <path d="M103 60Q92 32 113 16Q136 6 158 16Q144 20 141 36Q132 61 103 60Z" fill={p('leaf')} />
        <path d="M63 43Q77 58 99 58M108 54Q117 31 139 23" stroke="#e3ff71" fill="none" stroke-width="4" />
        <path d="M80 41 83 51M118 29 117 37 130 39" stroke="#e3ff71" fill="none" stroke-width="2.5" />
      </g>
      <path d="M46 133Q46 96 69 78Q90 62 123 68Q143 67 171 86" fill={p('shell')} />
      <path d="M66 105C79 84 102 79 123 81" fill="none" stroke="#ffd684" stroke-width="5" />
      <ellipse cx="135" cy="84" rx="6" ry="3.5" fill="#ffedbe" stroke="none" />
      <path d="M59 121Q61 105 81 114M110 111Q142 89 155 107" fill="none" stroke="#bb2351" stroke-width="5" />
      <Eyes p={p} id={id} ink={ink} x="101" y="139" s="1.12" tilt="-3" />
      <Grin p={p} x="97" y="177" s="1.03" tilt="-4" />
      <g stroke="none" fill="#ff9093">
        <ellipse cx="55" cy="160" rx="8" ry="5" />
        <ellipse cx="151" cy="156" rx="14" ry="6.7" transform="rotate(-12 151 156)" />
        <circle cx="173" cy="143" r="4" fill="#ffbb67" />
        <circle cx="179" cy="154" r="2.6" fill="#ffbb67" />
      </g>
      <g transform="translate(176 105) rotate(21)">
        <path
          d="M-6-8C-7-35 4-33 8-9C34-15 37-6 14 4C29 26 18 30 3 13C-12 32-24 29-14 5C-35 1-33-11-6-8Z"
          fill={p('gold')}
          stroke-width="3"
        />
        <path d="M0-17-1-5-14-2M6-3 15-4" stroke="#fffba5" stroke-width="3" fill="none" />
        {elite ? (
          <Jewel p={p} x="0" y="1" size=".71" />
        ) : (
          <g fill="#d45216" stroke="none">
            <circle r="3.5" />
            <circle cx="-7" cy="10" r="2.3" />
            <circle cx="9" cy="9" r="2" />
          </g>
        )}
      </g>
      {elite && (
        <>
          <Crown p={p} x="107" y="77" size="1.08" angle="-8" />
          <Glint x="29" y="112" r="8" />
          <Glint x="231" y="81" r="6" />
        </>
      )}
    </>
  )
}

function Flame({ p, transform }) {
  return (
    <g transform={transform}>
      <path
        d="M-36 0Q-55-14-42-46L-32-34C-42-74 4-63-6-100Q27-82 15-53Q31-55 34-76Q58-52 40-27L51-36Q61-14 37 2Z"
        fill={p('fire')}
        stroke="#88202b"
        stroke-width="3.4"
      />
      <path
        d="M-25 1Q-41-17-29-30L-21-20Q-29-42-11-52Q1-60 1-73Q12-56 3-34Q25-38 33-53Q38-29 24-18L43-25Q43-6 24 6Z"
        fill="#ffcc27"
        stroke="none"
      />
      <path d="M-16-2C-23-22 3-24-5-44Q17-33 11-18L25-28Q26-8 12-3Z" fill="#fff794" stroke="none" />
    </g>
  )
}

function Fist({ p, elite, transform }) {
  return (
    <g transform={transform}>
      <path d="M-33 17-39-18-23-39 11-41 33-24 38 13 20 33-16 35Z" fill={p('basalt')} />
      <path d="M-35 9-33-17-17-34 13-34 27-24 32 9 15 20-12 18Z" stroke="none" fill={p('ember')} />
      {[-1, 0, 1].map((i) => (
        <g key={i} transform={`translate(${i * 21} ${Math.abs(i) * 6}) rotate(${i * 10})`} stroke-width="2.7">
          <path d="M-9-23-3-31 8-27 10-6 2 8-10 4Z" fill={p('stone')} />
          <path d="M-8-22-3-29 6-25 8-16-6-14Z" fill="#a08290" stroke="none" />
          <path d="M-8-20-3-28 4-25" fill="none" stroke="#e7b6a4" stroke-width="2" />
        </g>
      ))}
      <path d="M-15 13-32 15-42 3-39-14-27-20-14-11-17-4-11 4Z" fill={p('basalt')} />
      <path d="M-39-11-28-18-19-12-24-6-35-4Z" fill="#c29da6" stroke="none" />
      <path d="M0 28 1 16 17 11 24 0 31 1 24 5 20 15 8 19Z" fill="#ff7117" stroke="none" />
      {elite && (
        <>
          <path d="M-19 24-8 17 9 23 34 11 39-6 42 25 20 41-12 39Z" fill={p('gold')} />
          <Jewel p={p} x="15" y="29" size=".72" color="berry" angle="15" />
        </>
      )}
    </g>
  )
}

function Golem({ p, id, ink, elite }) {
  return (
    <>
      {/* Feet and the plates protecting the molten core. */}
      {[79, 163].map((x, i) => (
        <g key={x} transform={`translate(${x} 219) scale(${i ? 1.1 : 1} 1)`}>
          <path d="M-21-22 21-22 25 15-24 19Z" fill={p('fire')} />
          <path d="M-36 24-35 11-18-1-16-10 12-13 28 2 32 20 23 30-28 30Z" fill={p('basalt')} />
          <path d="M-34 11-17 0 12-7 18 1-11 8-21 17Z" fill="#96788b" stroke="none" />
          <path d="M-13 29-13 14-5 8 2 14 4 29M-22 17-24 28" fill="none" />
          <path d="M11-6 16 4 9 10 20 19 15 9 21 5Z" fill="#ff881d" stroke="none" />
        </g>
      ))}
      <path d="M59 155 186 129 179 197 159 218 84 216 55 191Z" fill={p('fire')} />
      <path d="M61 146 178 136 157 174 143 177 155 189 122 211 84 208 61 194 54 170Z" fill={p('basalt')} />
      <path d="M65 178 97 192 99 211 105 188 145 166 102 179Z" stroke="none" fill="#ff6611" />
      <Fist p={p} elite={elite} transform="translate(45 175) rotate(-20) scale(.92)" />
      <Flame p={p} transform="translate(198 147) rotate(25) scale(.78)" />
      <path d="M151 161 166 118 204 101 233 114 246 147 227 181 186 185Z" fill={p('basalt')} />
      <path d="M181 126 205 107 227 118 237 144 222 136 216 123Z" fill="#aa8295" stroke="none" />
      <path d="M180 147 207 134 206 145 236 141 202 155 199 143Z" fill="#ff8d15" stroke="none" />
      <Flame p={p} transform="translate(114 94) rotate(11) scale(1.23 .9)" />
      <path
        d="M43 117 35 90 52 62 81 52 109 61 133 54 172 63 194 90 191 128 176 153 149 171 110 180 78 169 57 163 43 138Z"
        fill={p('basalt')}
      />
      <path d="M37 92 55 63 83 53 103 62 74 67 67 82Z" fill="#a48293" stroke="none" />
      <path d="M82 75 109 62 134 56 168 66 152 83 123 79Z" fill="#77617f" stroke="none" />
      <path d="M173 72 190 91 186 111 163 86Z" fill="#ab7e8b" stroke="none" />
      <path d="M55 66 82 56 92 60M136 58 163 66" fill="none" stroke="#f4b59c" stroke-width="3" />
      <path
        d="M43 116 53 97 48 83 66 97 94 107 139 89 166 88 161 112 145 144 112 151 61 136Z"
        fill="#25142f"
        stroke="none"
      />
      <path d="M161 118 151 153 111 177 147 169 177 148 191 118 169 128Z" fill="#211a31" stroke="none" />
      <g fill={p('ember')} stroke="none">
        <path d="M85 54 96 62 82 71 102 90 94 73 116 61 105 62Z" />
        <path d="M182 78 161 93 171 115 155 125 175 121 170 143 191 108 179 114 172 95Z" />
        <path d="M115 161 138 154 147 129 149 147 165 141 141 158 130 159 121 174Z" />
        <path d="M38 95 48 105 38 131 51 143 59 161 55 137 46 128 53 105Z" />
      </g>
      <path d="M175 117 165 94 178 83M92 60 104 63 91 72" stroke="#fff777" stroke-width="2.5" fill="none" />
      <path
        d="M44 92 55 79 83 91 92 106 71 102ZM101 105 108 86 155 71 173 83 138 93Z"
        fill={p('stone')}
        stroke-width="3"
      />
      <path d="M112 90 152 77M52 85 73 91" fill="none" stroke="#bd939f" stroke-width="3" />
      <Eyes p={p} id={id} ink={ink} x="94" y="112" s="1.13" tilt="-3" />
      <g transform="translate(95 146) rotate(-6)" stroke-width="2.5">
        <path d="M-25-5Q-6 1 27-8Q19 12 2 14Q-21 15-25-5Z" fill={p('mouth')} />
        <path d="M-12 8Q-3 1 10 8Q2 16-12 8Z" fill="#fa5865" stroke="none" />
        <path d="M-23-4Q-2 0 25-7L17 2 6 3 2 0-1 4-18 3Z" fill={p('pearl')} stroke-width="1.5" />
        <path d="M-21 6-16-2-10 10ZM9 10 13-3 20 4Z" fill={p('tooth')} stroke-width="1.7" />
      </g>
      <Jewel p={p} x="105" y="189" size="1.17" color="ember" />
      <Fist p={p} elite={elite} transform="translate(198 183) rotate(-11) scale(1.11)" />
      {elite && (
        <>
          {[-1, 1].map((s) => (
            <g key={s} transform={s === 1 ? 'translate(160 72)' : 'translate(64 65) scale(-.83 .9)'}>
              <path d="M-8 1C21-21 38-17 46-59Q64-32 49-2Q39 15 11 22Z" fill={p('gold')} />
              <path d="M-2 3Q35-9 46-51Q45-10 8 11Z" fill="#fff7a3" stroke="none" />
              <path d="M32-24 53-20M20-14 39 7" stroke="#af421c" stroke-width="3" />
              <path d="M-14 2 1-8 25 14 9 25Z" fill={p('stone')} />
              <path d="M-6 2 10 18" stroke="#ff971b" />
            </g>
          ))}
          <path d="M69 60 93 64 111 38 131 61 160 58 119 83 104 101 90 79Z" fill={p('gold')} />
          <Jewel p={p} x="108" y="65" angle="6" size="1.28" color="berry" />
          <Glint x="178" y="64" r="8" />
        </>
      )}
    </>
  )
}

function Ice({ p, transform }) {
  return (
    <g transform={transform} stroke-width="3.2">
      <path d="M-12 0-16-34 0-56 15-35 10-3 0 8Z" fill={p('aqua')} />
      <path d="M0-53-6-31-13-35ZM-13-33-5-29 0 4-10-2Z" stroke="none" fill="#f5ffff" />
      <path d="M0-51 4-30 12-34ZM4-30 12-33 9-4 0 4Z" stroke="none" fill="#1655bb" opacity=".6" />
      <path d="M-6-31 3-30 0 4Z" stroke="none" fill="#58eefa" />
      <path d="M-6-22 4-28" stroke="white" stroke-width="3" />
    </g>
  )
}

function Yeti({ p, id, ink, elite }) {
  const scarf = p(elite ? 'velvet' : 'scarf')
  return (
    <>
      <path d="M146 173C207 185 199 134 229 127L223 137 248 146Q235 196 156 192Z" fill={scarf} />
      <path d="M197 183Q213 172 244 183L227 192 238 203Q188 212 169 183Z" fill={scarf} />
      <path
        d="M223 142 234 158M214 151 224 166M209 184 208 201"
        stroke={elite ? '#ffcb27' : '#fff1cb'}
        fill="none"
        stroke-width="5"
      />
      <g transform="translate(-3 23)">
        <path d="M84 174Q47 189 32 155C21 132 50 115 67 137L97 152Z" fill={p('fluff')} />
        <path
          d="M57 179 56 194Q41 190 33 176Q18 175 11 163L18 162Q2 146 12 128C18 119 27 118 32 121C35 105 51 104 56 114Q71 113 70 132Q82 135 73 153Z"
          fill={p('coat')}
        />
        <path
          d="M14 151Q27 165 39 161L41 168Q56 169 64 153L61 172 51 185Q43 181 37 174L21 169Z"
          fill="#76b9f0"
          stroke="none"
        />
        <path d="M27 143Q33 136 44 142Q58 152 49 157L26 158Q16 153 27 143Z" fill={p('skin')} stroke-width="2.5" />
        <g fill={p('horn')} stroke-width="2">
          <ellipse cx="22" cy="133" rx="5" ry="6" transform="rotate(-27 22 133)" />
          <ellipse cx="35" cy="129" rx="5" ry="5.5" />
          <ellipse cx="49" cy="134" rx="4.8" ry="5" />
        </g>
      </g>
      <path
        d="M75 162Q53 189 57 212L49 222Q57 225 65 221L63 231Q84 238 97 233Q122 247 146 234Q180 245 201 218L193 216Q214 194 186 154Z"
        fill={p('fluff')}
      />
      <path
        d="M85 179Q57 219 92 228L95 224 109 234 120 228Q155 235 152 199L156 192Q129 170 85 179Z"
        fill={p('coat')}
        stroke="none"
      />
      <path d="M67 169Q86 204 162 196L175 180Z" stroke="none" fill="#1951a3" opacity=".5" />
      {[63, 151].map((x, i) => (
        <g key={x} transform={`translate(${x} 236)`}>
          <path d="M-29 8Q-36-8-17-15Q-7-28 10-18Q27-19 27 1L32 3Q18 21-25 11Z" fill={p('coat')} />
          <path d="M-18 2Q-27 8-25 14Q-8 16-9 4ZM2 3Q-6 9-3 14Q12 14 10 6Z" fill={p('horn')} stroke-width="2.4" />
          <path d="M-20-7Q-8-17 0-10" fill="none" stroke="#fff" stroke-width="5" />
        </g>
      ))}
      <path d="M60 133Q39 174 78 181Q113 194 181 170L202 145Q202 125 169 120Z" fill={scarf} />
      <path d="M64 164Q104 184 174 155" stroke={elite ? '#ffcb27' : '#ffe8ad'} stroke-width="6" fill="none" />
      {/* Curled ram horns tucked into the white hood. */}
      {[-1, 1].map((s) => (
        <g key={s} transform={s === 1 ? 'translate(179 82) rotate(-9)' : 'translate(69 73) scale(-.91 .9)'}>
          <path d="M-17-8C10-79 74-71 63-17Q60-1 35-5Q60-37 24-31L16 7Z" fill={p('horn')} />
          <path d="M1-28Q20-56 41-51M48-47Q56-42 56-32" fill="none" stroke="#dffff6" stroke-width="4" />
          <path d="M13-45 24-32M35-54 42-34M61-29 46-24" fill="none" stroke="#165699" stroke-width="2.7" />
        </g>
      ))}
      <path
        d="M38 98 27 96Q33 82 47 76L38 68Q55 51 75 48Q79 29 106 23L103 39Q119 11 154 9Q140 25 144 31Q159 20 176 30L165 41Q196 46 208 73L196 71Q214 86 216 100L206 100Q216 123 199 137L204 142Q186 157 160 155Q128 176 93 164L83 168 74 158Q40 158 31 134L41 135Q26 121 38 98Z"
        fill={p('coat')}
      />
      <path
        d="M35 115Q42 129 55 131L43 139Q61 144 74 139Q80 163 105 157L101 151Q138 161 163 139L163 146Q192 134 196 115L201 116Q201 91 181 71L197 81Q206 88 211 97L200 96Q214 118 193 137L198 142 162 152 167 145Q144 168 95 160L86 164 77 153Q48 156 38 138L47 138Z"
        stroke="none"
        fill="#85c4fa"
      />
      <path
        d="M43 94Q53 62 79 57L73 68Q92 47 120 49M119 40Q124 29 138 21M160 50Q176 50 186 60"
        fill="none"
        stroke="white"
        stroke-width="8"
      />
      <path
        d="M53 107Q62 67 91 78Q104 86 116 78C169 55 194 113 159 135Q145 145 123 145Q84 160 61 138Q49 128 53 107Z"
        fill={p('skin')}
        stroke-width="3.4"
      />
      <path d="M64 94Q78 73 97 89L113 88Q134 74 151 85" fill="none" stroke="#74fcff" stroke-width="5" />
      <path d="M80 121Q109 108 138 125Q155 137 134 148Q99 161 75 146Q62 134 80 121Z" fill={p('coat')} stroke="none" />
      <Eyes p={p} id={id} ink={ink} x="102" y="105" s=".93" tilt="-3" />
      <Grin p={p} x="102" y="137" s=".87" tilt="-3" />
      <path d="M91 122Q101 117 110 122Q106 131 100 130Q94 130 91 122Z" fill="#1b2c56" stroke-width="2" />
      <ellipse cx="97" cy="123" rx="3.5" ry="1.4" fill="#b9f8ff" stroke="none" />
      <g fill="#ff9bb9" stroke="none">
        <ellipse cx="63" cy="126" rx="6" ry="4" />
        <ellipse cx="151" cy="125" rx="9" ry="4.5" />
      </g>
      <path
        d="M160 200Q151 184 174 164Q196 142 211 162L222 156 225 170Q236 175 238 190L233 189Q236 209 218 219Q199 228 185 218Q166 222 160 209Z"
        fill={p('coat')}
      />
      <path
        d="M163 196Q170 175 183 180Q196 182 190 199M183 208Q185 216 193 219M209 210Q215 215 216 219"
        fill="none"
        stroke="#3678b3"
        stroke-width="3"
      />
      {!elite ? (
        <>
          <path d="M178 162C176 139 138 146 141 170Q145 192 170 184Q181 179 178 162Z" fill={scarf} />
          <path
            d="M158 156 162 178M149 164 172 171M152 175 168 159"
            fill="none"
            stroke="#ffebbd"
            stroke-width="3.6"
          />
        </>
      ) : (
        <>
          <Ice p={p} transform="translate(164 65) rotate(43) scale(.87)" />
          <Ice p={p} transform="translate(146 58) rotate(17) scale(.95)" />
          <Ice p={p} transform="translate(122 56) rotate(-6) scale(.94)" />
          <Ice p={p} transform="translate(99 60) rotate(-28) scale(.81)" />
          <path d="M68 35 105 51 124 41 143 50 190 33 168 66 130 69 113 78 91 65Z" fill={p('gold')} />
          <Jewel p={p} x="121" y="60" size="1.23" />
          <Glint x="125" y="22" r="8" />
          <Ice p={p} transform="translate(212 165) rotate(41) scale(.86)" />
          <Ice p={p} transform="translate(190 165) rotate(20) scale(.8)" />
          <path d="M162 163Q190 129 232 162L238 183 209 174 185 181Z" fill={p('horn')} />
          <path d="M175 161Q201 147 226 162M188 175 207 169 232 177" stroke="#ffdc68" fill="none" />
          <Jewel p={p} x="157" y="168" size="1.33" color="berry" />
        </>
      )}
    </>
  )
}

function Wing({ p, elite, transform }) {
  return (
    <g transform={transform}>
      <path
        d="M4 86C0 24 39-5 94-17L81 2C114 15 112 52 103 77Q91 62 74 63Q82 83 68 101Q53 81 34 86L25 112Z"
        fill={p('night')}
      />
      <path
        d="M10 78Q15 23 73 5Q103 18 100 64Q88 51 69 55Q78 72 65 90Q51 73 33 80Z"
        fill={p(elite ? 'sky' : 'wing')}
      />
      <path
        d="M71 5Q46 27 36 83L24 84Q41 24 71 5ZM72 5Q61 24 75 58L64 56Q55 24 72 5Z"
        fill="#482083"
        stroke-width="2"
      />
      <path
        d="M22 37Q45 4 80-7M87 13Q100 25 102 39"
        fill="none"
        stroke={elite ? '#ffb848' : '#a975f5'}
        stroke-width="4"
      />
      <path
        d="M42 60Q46 42 56 31M80 19Q90 24 94 39"
        fill="none"
        stroke={elite ? '#8ba7ff' : '#ff91e9'}
        stroke-width="3"
      />
      <Glint x="55" y="61" r="6" c="#ffdaff" />
      <Glint x="83" y="38" r="4" c="#ffe485" />
      {elite && (
        <>
          <path d="M49 7 70-3 91-25 89-5 100 4 79 8 71 23Z" fill={p('gold')} />
          <Jewel p={p} x="72" y="4" size=".9" color="berry" angle="24" />
          <path d="M72 54 80 53 72 63 66 57Z" fill="#ffdc50" stroke-width="1.6" />
          <Glint x="64" y="1" r="7" />
        </>
      )}
    </g>
  )
}

function Bat({ p, id, ink, elite }) {
  return (
    <>
      <Wing p={p} elite={elite} transform="translate(79 111) scale(-.68 .87)" />
      <Wing p={p} elite={elite} transform="translate(149 92) scale(.94 1.11)" />
      <path d="M137 211Q173 211 192 195L184 186 222 178 209 213 204 204Q184 228 151 226Z" fill={p('fur')} />
      <path d="M194 188 214 182 207 197 206 190 201 193Z" fill="#dc8aff" stroke="none" />
      <path
        d="M79 152Q45 180 73 219L65 224 84 229Q110 245 141 230L160 231 157 221Q185 207 165 162Z"
        fill={p('fur')}
      />
      <path
        d="M71 178Q67 219 100 227Q137 234 152 215L152 224Q167 211 169 192L153 182Z"
        fill={p('night')}
        stroke="none"
      />
      <path d="M85 171Q66 193 85 214Q100 229 121 222Q144 211 136 180Z" fill={p('ruff')} stroke="none" />
      {[68, 143].map((x) => (
        <g key={x} transform={'translate(' + x + ' 235)'}>
          <path d="M-22 10Q-26-10-4-13Q10-20 22-7Q32 11 16 14Q-7 18-22 10Z" fill={p('night')} />
          <path d="M-19-2Q-31 2-28 11L-15 9ZM-4 3Q-16 4-12 14L0 11Z" fill={p('pearl')} stroke-width="2.5" />
          <path d="M1-7Q9-11 16-3" fill="none" stroke="#a765eb" stroke-width="4" />
        </g>
      ))}
      <path d="M67 148C39 137 27 149 38 155Q20 166 34 173L24 182Q34 194 47 187Q55 190 73 172Z" fill={p('fur')} />
      <path d="M36 171 47 167M40 155 49 155" fill="none" stroke="#352361" stroke-width="3" />
      <path
        d="M49 133 55 155 48 159 68 172 62 181Q72 187 86 184L82 192 105 191 114 203 129 188Q146 193 158 183L153 180Q173 178 175 166L165 163 178 134Z"
        fill={p('ruff')}
      />
      <path
        d="M60 146Q111 174 158 140L158 160 146 173 142 168 120 185 116 178 101 187 106 177 81 179 86 173Z"
        fill="#ad61e8"
        stroke="none"
      />
      {/* Tall pointed ears with a pink inner rim and small tufts. */}
      {[-1, 1].map((s) => (
        <g
          key={s}
          transform={s === 1 ? 'translate(153 79) rotate(8)' : 'translate(72 75) scale(-.91 .87) rotate(13)'}
        >
          <path d="M-36-5Q-22-41 42-76Q56-61 56-36Q63-7 32 21Z" fill={p('night')} />
          <path d="M-16-6Q-7-32 37-59Q56-20 26 8Z" fill={p('wing')} stroke-width="3" />
          <path d="M-8-8Q6-30 32-47Q16-28 20-16L33-20 18 7Z" fill="#bd38ae" stroke="none" />
          <path d="M-15-23Q6-49 37-66M44-58Q51-36 46-29" fill="none" stroke="#aa71f5" stroke-width="3.4" />
          <path d="M14-1 29-18 29-8 43-16 35 8 25 17Z" fill={p('fur')} stroke="none" />
        </g>
      ))}
      <path
        d="M41 99Q36 74 61 56Q69 46 91 45L80 32Q97 28 110 36Q114 21 135 15L130 35Q146 25 156 35L148 45Q184 54 185 92L198 86 188 111 199 108Q193 128 175 135L178 143Q167 158 145 155Q114 175 77 157Q54 157 43 142L51 139Q29 132 24 115L34 116 26 93Z"
        fill={p('fur')}
      />
      <path
        d="M34 116 55 126 49 132 75 141Q133 151 162 119L162 127 185 109 181 117 193 112Q184 133 166 133L172 142 142 151 142 146Q105 170 76 152L57 149 59 138Z"
        fill="#39217b"
        stroke="none"
      />
      <path d="M56 75Q70 56 94 55M120 40 125 29M150 57 166 65" stroke="#dca4fe" fill="none" stroke-width="5" />
      <path
        d="M44 100Q42 75 62 73Q74 71 94 84Q122 61 144 70Q177 83 153 120L161 124 146 130Q135 155 104 152Q64 160 52 128Q36 124 35 111L45 115Z"
        fill={p('night')}
        stroke="none"
      />
      <Eyes p={p} id={id} ink={ink} x="94" y="101" s="1.05" tilt="-5" />
      <Grin p={p} x="94" y="136" s="1.09" tilt="-5" fangs />
      <path d="M85 121Q91 116 100 120L93 125Z" fill="#ffa7d9" stroke-width="1.2" />
      <g fill="#ff74c7" stroke="none">
        <ellipse cx="49" cy="122" rx="8" ry="4" transform="rotate(11 49 122)" />
        <ellipse cx="146" cy="117" rx="12" ry="4.6" transform="rotate(-12 146 117)" />
      </g>
      <path d="M81 181Q103 193 131 177" fill="none" stroke="#4a2450" stroke-width="8" />
      <path d="M81 181Q103 193 131 177" fill="none" stroke="#ffba1c" stroke-width="4" />
      <Jewel p={p} x="105" y="189" size="1.06" color={elite ? 'berry' : 'aqua'} />
      <path
        d="M174 153Q204 158 183 191L173 187Q154 211 138 197L129 203 123 189Q110 186 116 171Q125 150 148 162L156 154 160 163Z"
        fill={p('fur')}
      />
      <path d="M124 187 131 179M138 197 143 188M151 196 154 190" fill="none" stroke="#2d1d62" stroke-width="3" />
      <path d="M124 171Q135 162 145 169" fill="none" stroke="#d698ff" stroke-width="4" />
      <path
        d="M168 178Q188 166 180 155L175 158Q179 165 163 170L145 171 153 185Z"
        fill={p('gold')}
        stroke-width="2.7"
      />
      <path d="M177 81Q204 93 192 113Q181 129 165 111Q190 112 177 81Z" fill={p('gold')} stroke-width="3" />
      <Glint x="192" y="105" r="6" />
      {elite ? (
        <>
          <Crown p={p} x="107" y="65" size=".98" angle="-4" color="berry" />
          <path
            d="M147 154 145 142 163 149 185 136 186 148 204 142 189 168 168 174Z"
            fill={p('gold')}
            stroke-width="3"
          />
          <Jewel p={p} x="173" y="157" size=".88" color="berry" angle="19" />
          <Glint x="43" y="48" r="8" />
        </>
      ) : (
        <>
          <path
            d="M116 49C88 37 73 71 103 76Q113 76 120 66Q98 72 102 54Q105 48 116 49Z"
            fill={p('gold')}
            stroke-width="2.4"
          />
          <Glint x="114" y="58" r="7" c="#fff68c" />
        </>
      )}
    </>
  )
}

export function Monster({ w = 0, elite = false }) {
  const id = 'creature-' + useId() + '-'
  const p = (name) => 'url(#' + id + name + ')'
  const ink = inks[w]
  const Art = [Crab, Golem, Yeti, Bat][w]
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      stroke={ink}
      stroke-width="4.1"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <Paint id={id} w={w} />
      <Art {...{ p, id, ink, elite }} />
    </svg>
  )
}
