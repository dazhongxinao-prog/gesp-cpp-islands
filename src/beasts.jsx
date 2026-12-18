import { useId } from 'preact/hooks'

const colors = {
  gold: ['#fffda2', '#ffba22', '#e76415'],
  red: ['#ffb358', '#ff3457', '#a70e4b'],
  green: ['#eeff80', '#73e54c', '#038478'],
  pearl: ['#fff', '#fff8cb', '#ffb866'],
  snow: ['#fff', '#d8fbff', '#69bdeb'],
  blue: ['#96ffff', '#15bde9', '#3851ba'],
  pink: ['#ffb7ea', '#ff60af', '#ac218c'],
  navy: ['#727bc1', '#334c94', '#241b5b'],
  ink: ['#795d83', '#473154', '#271337'],
  iris: ['#200f47', '#173698', '#15e4e7'],
  violet: ['#dee0ff', '#ac69ff', '#4a27a5'],
  steel: ['#f2ffff', '#93bbd2', '#516196'],
}

function Portrait({ ink, tones, children }) {
  const id = 'bestiary-' + useId() + '-'
  const p = (k) => 'url(#' + id + k + ')'
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
      viewBox="0 0 256 256"
      aria-hidden="true"
      focusable="false"
      stroke={ink}
      stroke-width="4.2"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <defs class="beast-paints">
        {Object.entries({ ...colors, ...tones }).map(([k, stops]) => (
          <linearGradient key={k} id={id + k} x1="40%" y1="0%" x2="64%" y2="100%">
            {stops.map((c, i) => (
              <stop key={i} offset={i / (stops.length - 1)} stop-color={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {children(p)}
    </svg>
  )
}

function Shine({ x, y, r = 1 }) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ') scale(' + r + ')'}
      fill="#ffffed"
      stroke="none"
      d="M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11"
    />
  )
}

function Gem({ p, x, y, r = 1, c = 'blue', rotate = 0 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + rotate + ') scale(' + r + ')'} stroke-width="3">
      <path fill={p('gold')} d="M0-21 16-5 11 10 0 21-11 10-16-5Z" />
      <path fill={p(c)} stroke="none" d="M0-15 11-4 7 8 0 15-7 8-11-4Z" />
      <path fill="white" opacity=".7" stroke="none" d="M0-15-3-3-11-4ZM-11-4-3-3 0 15-7 8Z" />
      <path fill="#350653" opacity=".4" stroke="none" d="M0-15 11-4 7 8 0 15 4-3Z" />
    </g>
  )
}

function Crown({ p, x, y, r = 1, rotate = 0, c = 'red' }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + rotate + ') scale(' + r + ')'}>
      <path fill={p('gold')} d="M-32 4-41-32-17-18 0-47 18-18 43-31 33 5Q0-6-32 4Z" />
      <path fill={p('gold')} d="M-34 0Q0-10 35 0L33 10Q0 1-32 10Z" />
      <circle cx="-41" cy="-32" r="5" fill={p('gold')} />
      <circle cx="43" cy="-31" r="5" fill={p('gold')} />
      <Gem p={p} x={0} y={-10} r={0.94} c={c} />
      <Shine x={-15} y={-8} r={0.7} />
    </g>
  )
}

function Eye({ p, x, y, r = 1, angle = 0 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + r + ')'} stroke-width="3.5">
      <ellipse rx="17" ry="22" fill="#fffcf4" />
      <ellipse cx="-3.5" cy="1" rx="12" ry="17" fill={p('iris')} stroke="none" />
      <ellipse cx="-5" cy="-1" rx="8" ry="12" fill="#170d32" stroke="none" />
      <circle cx="-9" cy="-7" r="5.5" fill="white" stroke="none" />
      <circle cx="1" cy="5" r="2.8" fill="white" stroke="none" />
    </g>
  )
}

function Grin({ x, y, r = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + r + ')'} stroke-width="3.3">
      <path d="M-17-1Q0 3 20-6Q15 15 1 14Q-9 14-17-1Z" fill="#531339" />
      <path d="M-7 8Q3 2 12 7Q2 17-7 8" fill="#ff6890" stroke="none" />
      <path d="M6-1 14-3 10 5Z" fill="white" stroke="none" />
    </g>
  )
}

// 蜜糖蜂
function Bee({ p, elite }) {
  return (
    <g>
      <g class="beast-buzz" fill={p('snow')}>
        <path d="M142 128C122 78 171 8 205 36S184 113 142 128Z" />
        <path d="M149 130C187 65 248 59 244 100S174 143 149 130Z" />
        <path stroke="#fff" stroke-width="6" fill="none" d="M169 65Q182 44 194 49M211 95 221 92" />
      </g>
      <path
        fill={p('ink')}
        d="M203 145 246 156 206 182ZM100 169Q37 224 62 226Q88 228 125 183M155 184Q184 227 159 226Q139 225 129 186"
      />
      <path fill={p('gold')} d="M95 135C138 72 225 115 227 155S149 238 95 179Z" />
      <path
        fill={p('ink')}
        d="M159 107Q195 149 164 203L184 198Q213 147 181 112ZM205 124Q223 151 204 189Q245 155 205 124Z"
      />
      <path fill="none" stroke-width="7" d="M76 81Q83 39 46 38M109 83Q120 31 147 42" />
      <circle cx="45" cy="38" r="11" fill={p('gold')} />
      <circle cx="148" cy="42" r="11" fill={p('gold')} />
      <path fill={p('ink')} d="M32 134C16 50 142 29 162 106L175 118 162 122 171 139 155 139C158 207 35 209 32 134Z" />
      <path fill={p('gold')} d="M27 132C27 92 65 74 83 105C110 70 156 104 145 147S34 203 27 132Z" />
      <Eye p={p} x={54} y={128} r={0.86} angle={-6} />
      <Eye p={p} x={110} y={126} />
      <Grin x={78} y={151} r={0.9} />
      <path stroke="#ff7850" stroke-width="7" d="M39 149 48 151M118 151 130 147" />
      <path
        fill={p('ink')}
        d="M52 178C14 162 6 188 24 195Q39 202 52 178ZM136 175C175 145 185 184 167 188Q151 195 136 175Z"
      />
      {elite && (
        <>
          <Crown p={p} x={92} y={65} rotate={6} />
          <Gem p={p} x={110} y={187} r={0.83} c="red" />
        </>
      )}
      <Shine x={193} y={67} />
      <Shine x={207} y={82} r={0.52} />
    </g>
  )
}

// 苔帽菇
function Mushroom({ p, elite }) {
  return (
    <g>
      <path fill={p('green')} d="M125 196Q166 130 243 145Q229 206 152 205M87 213Q22 225 12 173Q56 169 87 213Z" />
      <path fill={p('ink')} d="M78 201C32 232 72 247 112 221L124 210Q140 245 186 234Q199 217 164 195" />
      <ellipse fill={p('red')} cx="122" cy="117" rx="105" ry="39" />
      <ellipse fill={p('pearl')} cx="121" cy="120" rx="93" ry="28" />
      <path fill={p('pearl')} d="M70 117Q70 143 50 181C25 226 180 244 188 195Q190 179 166 119Z" />
      <path fill="#ba5334" opacity=".34" stroke="none" d="M67 136Q95 153 176 148L168 116H68Z" />
      <path
        fill={p(elite ? 'violet' : 'red')}
        d="M18 127C2 88 61 40 97 35Q184 19 227 114Q237 141 200 136C148 121 84 109 18 127Z"
      />
      <path
        fill={p('pearl')}
        stroke="none"
        d="M40 98C39 75 74 52 85 66S41 119 40 98ZM108 41Q143 31 173 58C168 80 99 69 108 41Z"
      />
      <ellipse cx="164" cy="96" rx="25" ry="19" transform="rotate(26 164 96)" fill={p('pearl')} stroke="none" />
      <circle cx="99" cy="99" r="9" fill="#fffbc2" stroke="none" />
      <path fill={p('green')} d="M174 123Q182 62 224 69Q218 102 174 123Q220 92 243 118Q221 147 174 123Z" />
      <Gem p={p} x={179} y={119} r={0.68} c="red" />
      <Eye p={p} x={80} y={165} r={0.77} />
      <Eye p={p} x={137} y={168} r={0.88} />
      <Grin x={105} y={188} r={0.72} />
      <path fill={p('pearl')} d="M56 174Q23 163 35 190Q44 202 59 190M166 184Q195 154 205 179Q203 202 172 199" />
      {elite ? (
        <Crown p={p} x={121} y={45} rotate={-9} r={0.8} c="green" />
      ) : (
        <path fill={p('green')} d="M111 43Q92 11 67 22Q73 49 111 43Q120 14 149 13Q146 39 111 43Z" />
      )}
      <Shine x={46} y={86} />
    </g>
  )
}

// 火尾蜥
function Ember({ p, elite }) {
  return (
    <g>
      <path
        class="beast-flame"
        fill={p('red')}
        d="M206 172C143 139 172 92 190 81L192 114Q231 81 205 36Q241 50 234 106L247 94Q257 152 206 172Z"
      />
      <path fill={p('gold')} stroke="none" d="M210 164Q174 155 185 125L201 139Q229 122 226 97Q248 148 210 164Z" />
      <path fill={p('red')} d="M114 124Q158 122 167 177Q201 197 207 145Q249 214 169 222L95 217Q61 178 114 124Z" />
      <path fill={p('pearl')} d="M84 150C42 233 159 238 191 216Q133 221 114 146Z" />
      <path fill={p('gold')} d="M72 90 49 38 94 56 112 22 127 62 176 46 155 88 192 90 158 122 183 143 146 157Z" />
      <path fill={p('red')} d="M47 111C42 41 160 33 163 108C180 169 61 189 22 147Q1 122 47 111Z" />
      <path fill={p('pearl')} d="M17 138Q72 159 138 132Q122 177 48 162Q22 156 17 138Z" />
      <path fill="#521632" d="M65 146Q110 143 122 137Q104 168 65 146Z" />
      <path fill="white" stroke="none" d="M93 144 103 143 101 152Z" />
      <Eye p={p} x={65} y={100} r={0.82} />
      <Eye p={p} x={119} y={101} r={1.06} />
      <path stroke-width="6" d="M49 76 75 85M102 87 137 71" />
      <path stroke-width="5" d="M34 124 36 127M50 123 51 126" />
      <path
        fill={p('red')}
        d="M123 175Q100 173 88 194Q94 214 117 203L133 188M151 204Q160 213 151 218Q112 221 124 236H168Q192 236 172 204M92 210Q56 216 66 231H102Z"
      />
      <path stroke-width="7" stroke="#ffb445" d="M143 122 150 118M165 194 170 198" />
      {elite && (
        <>
          <Crown p={p} x={101} y={54} rotate={9} c="blue" />
          <Gem p={p} x={131} y={162} c="blue" r={0.75} />
        </>
      )}
      <Shine x={227} y={130} />
    </g>
  )
}

// 齿轮兽
function Gear({ p, x, y, r = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + r + ')'}>
      <g class="beast-gear">
        <path
          fill={p('gold')}
          d="M-11-52H11L13-40 20-37 30-44 45-29 37-19 40-11 53-10V11L40 13 37 21 44 30 29 45 20 37 11 40 10 53H-11L-13 40-21 37-30 44-45 29-37 19-40 11-53 10V-11L-40-13-37-21-44-30-29-45-20-37-11-40Z"
        />
        <circle r="31" fill={p('ink')} />
        <circle r="22" fill={p('steel')} />
        <path stroke-width="7" d="M-8 8 8-8" />
      </g>
    </g>
  )
}

function Automaton({ p, elite }) {
  return (
    <g>
      <path fill={p('ink')} d="M134 109 157 29 186 36 178 119ZM187 127 203 61 226 65 220 143Z" />
      <path fill={p('steel')} d="M148 22 192 32 188 48 144 38ZM199 51 236 59 233 75 195 67Z" />
      <Gear p={p} x={191} y={141} />
      <path fill={p('ink')} d="M55 130H187V210H55Z" />
      <path fill={p('gold')} d="M53 181H104V229H31Q25 205 53 198ZM151 184H200L216 230H131Q125 207 150 203Z" />
      <path fill={p('steel')} d="M96 127H182L167 195Q138 214 83 195L64 156Z" />
      <path fill={p('ink')} d="M88 172H148L143 185H96Z" />
      <path fill={p('steel')} d="M26 114 38 67Q48 40 85 40H126Q162 41 175 80L180 134 143 158H47Q19 144 26 114Z" />
      <path fill={p('gold')} d="M27 99 29 82Q32 38 89 36H128Q171 44 174 85L178 108Z" />
      <path fill={p('ink')} d="M20 102Q21 81 43 81H122Q154 88 143 128L126 142H39Q15 136 20 102Z" />
      <path
        fill={p(elite ? 'red' : 'blue')}
        stroke="none"
        d="M33 99 70 111Q58 137 38 120ZM83 111 128 97 123 119Q100 139 83 111Z"
      />
      <path fill="none" stroke="white" stroke-width="5" d="M58 58Q68 50 82 50" />
      <Gear p={p} x={167} y={116} r={0.69} />
      <path
        fill={p('steel')}
        d="M182 149 204 142 228 162 222 193 190 204 162 188 161 163ZM24 152 46 144 66 167 53 197 21 195 12 172Z"
      />
      <path
        fill="none"
        stroke-width="4"
        d="M161 163 191 175 225 161M191 175 190 202M43 164 35 179M198 218 159 218M48 218H81"
      />
      <Gem p={p} x={80} y={80} r={0.83} c={elite ? 'red' : 'blue'} />
      {elite && <Crown p={p} x={99} y={40} r={0.72} rotate={-5} />}
      <Shine x={214} y={150} />
    </g>
  )
}

// 霜牙狼
function Wolf({ p, elite }) {
  return (
    <g>
      <path fill={p('blue')} d="M141 183Q152 137 202 138Q227 124 220 73Q257 100 238 148L250 136Q237 220 151 197Z" />
      <path
        fill={p('snow')}
        d="M200 139Q223 121 220 73Q257 100 238 148L250 136Q249 153 234 175L238 154 217 164 223 144 207 154Z"
      />
      <path fill={p('blue')} d="M96 146C148 98 218 144 209 201Q231 230 199 232H167L145 206 110 216Z" />
      <path
        fill={p('snow')}
        d="M64 159 39 188 62 187 56 201 74 202 89 220 124 203 141 208 139 190 174 189 155 165 184 155 159 133Z"
      />
      <path
        fill={p('blue')}
        d="M58 195 84 203 81 235H40Q31 216 51 214ZM112 191 143 196 159 238H105Q97 220 115 216Z"
      />
      <path
        fill={p('snow')}
        d="M50 215Q69 212 81 225V235H40Q35 221 50 215M115 217Q144 212 158 229V238H105Q99 223 115 217M164 214Q189 198 213 217Q224 233 198 233H167Z"
      />
      <path
        fill={p('blue')}
        d="M40 124Q15 30 34 21Q63 30 85 68L114 66Q134 28 181 20L169 101 195 92 173 129 187 134 147 159Q67 189 27 151Z"
      />
      <path fill={p('navy')} d="M48 96 39 44Q59 60 69 74ZM133 81 164 40 155 100Z" />
      <path
        fill={p('snow')}
        d="M36 122 24 112Q67 95 88 126Q115 85 169 113L148 120 164 127 143 133Q126 177 51 167Q1 161 17 131Z"
      />
      <Eye p={p} x={56} y={106} r={0.72} angle={-12} />
      <Eye p={p} x={119} y={105} r={0.95} angle={12} />
      <path stroke-width="7" d="M39 86 69 97M99 95 142 77" />
      <path fill={p('ink')} d="M37 128Q39 117 63 124Q67 132 50 139Q38 137 37 128Z" />
      <path fill="#5b0f3b" d="M48 139Q53 155 107 134Q99 169 57 151Z" />
      <path fill="#fff" stroke-width="2" d="M84 142 99 138 94 157Z" />
      <Gem p={p} x={84} y={75} r={0.7} c="blue" />
      {elite && (
        <>
          <Crown p={p} x={96} y={56} c="blue" />
          <Gem p={p} x={98} y={179} c="violet" r={0.96} />
        </>
      )}
      <Shine x={213} y={129} />
      <Shine x={220} y={114} r={0.6} />
    </g>
  )
}

// 滑雪企鹅
function Penguin({ p, elite }) {
  return (
    <g>
      <path
        fill={p('red')}
        d="M9 194Q11 210 46 212L224 190Q239 193 227 203L45 226Q7 227 9 194ZM18 222Q21 238 48 236L240 213Q254 217 238 228L54 249Q14 250 18 222Z"
      />
      <path fill={p('gold')} d="M69 190Q37 186 31 209L90 211 115 186ZM120 207Q91 203 88 225L160 220 163 196Z" />
      <path fill={p('red')} d="M145 109Q187 75 243 101L224 111 234 130Q206 115 165 140L152 158Z" />
      <path
        fill={p('navy')}
        d="M63 166Q2 115 17 100Q32 83 68 116C60 17 192 21 196 112Q230 183 178 205Q58 240 52 169Z"
      />
      <path
        fill={p('snow')}
        d="M51 114C40 82 68 58 89 87Q129 49 158 91Q164 105 151 127C208 189 160 221 96 206Q36 194 51 114Z"
      />
      <path fill={p('red')} d="M41 127Q101 158 178 120L188 140Q117 178 46 149Z" />
      <path fill={p('navy')} d="M181 129Q197 111 220 148Q246 205 204 181Q162 139 181 129Z" />
      <path fill={p('gold')} d="M44 117Q78 94 104 119Q80 151 44 117Z" />
      <path d="M50 118Q73 125 102 119" fill="none" stroke-width="3" />
      <Eye p={p} x={67} y={98} r={0.72} />
      <Eye p={p} x={125} y={97} r={0.86} />
      <path fill={p(elite ? 'violet' : 'red')} d="M46 74Q74-2 170 40L202 30 187 62Q201 80 198 91Z" />
      <circle fill={p('snow')} cx="203" cy="31" r="19" />
      <path fill={p('snow')} d="M43 63Q122 42 193 73Q214 83 199 103Q120 67 47 84Q30 82 43 63Z" />
      <path fill="none" stroke="#ffe170" stroke-width="5" d="M84 45 99 38M105 48 119 39M131 51 141 45" />
      <Gem p={p} x={161} y={148} r={0.78} />
      {elite && <Crown p={p} x={119} y={43} r={0.75} rotate={6} />}
      <Shine x={48} y={225} />
    </g>
  )
}

// 星灯水母
function Jelly({ p, elite }) {
  return (
    <g>
      <g class="beast-fringe">
        <path
          fill={p('blue')}
          d="M90 134C149 195 45 175 52 236C-7 192 72 187 67 133ZM139 125C106 211 225 186 205 241C270 183 161 184 176 128Z"
        />
        <path
          fill={p('pink')}
          d="M100 138C53 190 129 199 99 240C174 207 108 168 141 138ZM157 138Q161 179 209 183Q240 186 241 210C260 144 193 180 205 116Z"
        />
        <path
          fill={p('violet')}
          d="M38 123Q75 151 17 162C-12 216 111 169 77 127ZM134 120Q100 193 165 208L174 230Q203 188 156 176L168 119Z"
        />
        <Shine x={103} y={199} />
        <Shine x={57} y={208} r={0.64} />
        <Shine x={202} y={196} />
      </g>
      <path
        fill={p('blue')}
        d="M26 112Q3 167 48 156Q74 182 97 161Q132 188 158 159Q197 175 208 151Q257 148 222 108Z"
      />
      <path
        fill={p('violet')}
        d="M25 114C24 15 192-21 224 93L237 119Q241 145 202 136Q171 162 149 140Q113 162 81 140Q54 153 38 134Q10 150 25 114Z"
      />
      <path fill={p('pink')} d="M27 87C59 6 176-1 216 74C190 91 164 65 148 78Q107 98 75 82Q54 103 27 87Z" />
      <path d="M56 66Q74 45 94 44" stroke="#fff8ee" stroke-width="9" fill="none" />
      <path fill={p('gold')} d="M144 69Q144 24 190 23Q163 42 175 64Z" />
      <circle fill={p('gold')} cx="196" cy="26" r="15" />
      <Eye p={p} x={69} y={109} r={0.77} />
      <Eye p={p} x={135} y={108} r={0.96} />
      <Grin x={99} y={125} r={0.69} />
      <path stroke="#ff98e6" stroke-width="6" d="M47 126 57 125M150 126 161 124" />
      <Shine x={173} y={94} />
      <Shine x={190} y={107} r={0.6} />
      <Shine x={193} y={24} />
      {elite && (
        <>
          <Crown p={p} x={109} y={49} r={0.86} rotate={-6} />
          <Gem p={p} x={115} y={151} c="pink" r={0.79} />
        </>
      )}
    </g>
  )
}

// 虚空魔眼
function VoidEye({ p, elite }) {
  return (
    <g>
      <path
        fill={p('violet')}
        d="M81 94 32 48 38 98 9 79Q16 142 69 159M175 85 237 28Q242 62 214 107L248 85Q238 177 167 161Z"
      />
      <path
        fill={p('navy')}
        d="M65 156 8 147Q21 193 89 191L56 219Q87 229 121 198L145 242 160 201Q197 225 231 201L192 184Q232 178 246 141L187 153Z"
      />
      <circle cx="124" cy="124" r="81" fill={p('ink')} />
      <path fill={p('gold')} d="M36 117 70 97 116 41 178 91 210 114 164 158 118 202 70 156Z" />
      <path fill="#fff7f7" d="M45 119Q103 29 192 116Q121 224 45 119Z" />
      <circle cx="105" cy="120" r="45" fill={p(elite ? 'red' : 'violet')} />
      <circle cx="104" cy="119" r="34" fill={p(elite ? 'gold' : 'blue')} />
      <path fill="#1d0e3b" d="M98 86Q125 121 98 151Q73 122 98 86Z" />
      <circle cx="87" cy="101" r="11" fill="white" stroke="none" />
      <Shine x={115} y={134} />
      <path d="M36 118Q87 30 191 116" fill="none" stroke-width="8" />
      <path fill={p('violet')} d="M86 63Q54 68 56 20L86 39 116 19 150 43 194 10Q197 63 158 69L118 55Z" />
      <Gem p={p} x={116} y={54} c="pink" r={1.28} />
      <Gem p={p} x={119} y={193} c="pink" />
      <path fill="none" stroke={p('gold')} stroke-width="6" d="M33 117C-60 273 266 132 236 73Q231 64 219 69" />
      <Shine x={51} y={186} />
      <Shine x={213} y={120} />
      {elite && (
        <>
          <Gem p={p} x={25} y={168} c="red" />
          <Gem p={p} x={233} y={90} c="red" />
          <Gem p={p} x={149} y={219} c="red" r={0.7} />
        </>
      )}
    </g>
  )
}

const species = [Bee, Mushroom, Ember, Automaton, Wolf, Penguin, Jelly, VoidEye]
const inks = ['#511c35', '#572137', '#631827', '#241833', '#193567', '#172357', '#35125f', '#271341']
export function Beast({ kind = 0, elite = false }) {
  const Art = species[kind] || Bee
  return <Portrait ink={inks[kind] || inks[0]}>{(p) => <Art {...{ p, elite }} />}</Portrait>
}

// 噬光龙王：紫金、绯焰、日蚀
const dragonTones = [
  {
    scale: ['#d6acff', '#9345e7', '#4324a7', '#2a135e'],
    wing: ['#ffb1ff', '#db48da', '#6536c5'],
    crystal: ['#fcffff', '#22f3ff', '#1566e5'],
  },
  {
    scale: ['#ffacaf', '#e73466', '#98134a', '#490e46'],
    wing: ['#fff078', '#ff943a', '#e51a49'],
    crystal: ['#fffde7', '#fff330', '#f4530b'],
  },
  {
    scale: ['#9587ec', '#3a317e', '#1b174f', '#090d2c'],
    wing: ['#ffbe6e', '#fe4684', '#8314ac'],
    crystal: ['#fffcaf', '#ff3b71', '#b410ab'],
  },
]

function Dragon({ p, phase }) {
  return (
    <g class={phase > 0 ? 'dragon-awaken' : undefined}>
      {phase === 2 && (
        <g class="dragon-corona">
          <circle cx="125" cy="112" r="89" fill="none" stroke={p('gold')} stroke-width="7" />
          <circle cx="125" cy="112" r="93" fill="none" stroke="#fff4aa" stroke-width="2" />
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              transform={'rotate(' + i * 22.5 + ' 125 112)'}
              fill={p('gold')}
              stroke-width="2"
              d="M125 5 131 18 125 23 119 18Z"
            />
          ))}
        </g>
      )}
      {/* Bat wings with a separate web on each side of the spine. */}
      <path d="M88 72 12 41Q30 103 7 124Q44 109 39 162L82 170Z" fill={p('wing')} />
      <path d="M12 41Q60 51 69 72L79 96Q47 69 32 66L39 103Z" fill={p('scale')} />
      <g class="dragon-wing">
        <path fill={p('wing')} d="M138 135Q162 50 237 31Q221 68 248 91Q226 108 241 135Q206 125 205 166Z" />
        <path
          fill={p('scale')}
          d="M134 144Q143 46 239 25L223 47Q236 55 248 91L215 64Q214 96 241 135L203 80Q181 114 205 166L157 147Z"
        />
        <path fill={p('wing')} d="M162 141Q165 99 192 83Q180 115 196 158Z" />
        <path fill={p('gold')} d="M184 71Q186 27 238 23Q222 37 215 54Z" />
        <Gem p={p} x={209} y={60} c="crystal" r={0.77} rotate={26} />
      </g>
      {/* Spade-tipped tail, legs and underbelly. */}
      <path fill={p('scale')} d="M138 140Q167 121 190 155Q207 194 222 175L218 158 237 160Q264 231 163 224Z" />
      <path fill={p('gold')} d="M213 177 211 148 230 126 247 153 242 174 228 161Z" />
      <Gem p={p} x={228} y={144} c="crystal" r={0.85} />
      <path
        fill={p('scale')}
        d="M91 127Q44 153 60 211Q19 216 35 237L77 240Q98 233 105 215L143 233 183 234Q226 205 175 158L143 110Z"
      />
      <path fill={p('pearl')} d="M98 138Q47 182 80 222Q101 245 154 228Q117 200 135 155Z" />
      <path fill="none" stroke="#a34d4a" stroke-width="3" d="M70 190Q98 211 125 202M75 212Q94 225 134 218" />
      <path
        fill={p('scale')}
        d="M162 192Q138 191 146 216Q103 221 111 241Q132 252 184 243Q207 237 190 207M70 161Q36 156 22 182Q22 206 60 192L81 179"
      />
      <path
        fill={p('pearl')}
        stroke-width="3"
        d="M49 222Q35 219 25 238L46 238ZM63 222Q51 219 42 241L64 240ZM127 230Q112 227 103 244L123 244ZM145 230Q126 225 121 248L146 247ZM163 230Q148 231 144 247L169 245ZM40 174Q25 173 15 189L31 188ZM51 182Q39 178 28 199L48 194Z"
      />
      {/* Collar and jewel. */}
      <path fill={p('gold')} d="M56 141 101 150 168 120 189 150 161 149 171 168 134 171 113 198 76 177Z" />
      <g class="dragon-heart">
        <Gem p={p} x={109} y={172} c="crystal" r={1.37} />
      </g>
      <path fill={p('scale')} d="M160 155Q204 163 176 195Q156 220 136 212Q117 208 130 187L150 171" />
      <path fill={p('gold')} d="M131 179 154 155Q156 174 183 182L173 200Q141 193 131 179Z" />
      <path
        fill={p('pearl')}
        stroke-width="3"
        d="M135 189Q121 187 115 205L130 202ZM145 197Q124 197 127 218L145 210ZM158 202Q145 201 142 221L161 212Z"
      />
      {/* Spiralling gold horns. */}
      <path fill={p('gold')} d="M82 78Q17 71 38 14Q42 41 85 43ZM117 64Q167 51 175 11Q193 67 141 90Z" />
      <path stroke-width="3" fill="none" d="M44 55 56 36M55 66 70 42M169 30 179 42M153 48 174 61M142 54 157 79" />
      <path
        fill={p('scale')}
        d="M42 100Q38 55 96 46Q134 43 158 79L189 71 170 96 190 98 163 118 181 121Q156 146 131 145Q75 172 41 140Z"
      />
      <path fill={p('wing')} d="M151 96 181 87 151 118Z" />
      <Eye p={p} x={59} y={98} r={0.8} angle={-8} />
      <Eye p={p} x={119} y={99} r={1.1} angle={12} />
      <path fill={p('gold')} d="M39 66 79 89 73 97Q50 91 39 66ZM92 90 149 65Q131 92 94 98Z" stroke-width="3" />
      {/* Raised muzzle and fangs. */}
      <path fill={p('pearl')} d="M29 113Q69 102 82 126Q119 126 145 113Q139 147 93 152Q38 164 26 137Z" />
      <path fill="#591438" d="M46 131Q74 142 126 120Q112 156 70 149Z" />
      <path fill="#ff7090" d="M62 141Q83 135 99 145Q83 153 62 141" stroke="none" />
      <path fill="white" stroke-width="2.5" d="M95 129 109 124 104 141ZM56 132 69 134 62 145Z" />
      <path fill={p('scale')} d="M20 120Q26 98 52 105Q78 104 86 120Q89 142 43 136Q13 135 20 120Z" />
      <path d="M34 117 36 122M58 121 62 116" stroke-width="6" />
      <path d="M143 126 153 121M137 135 145 132" stroke="#ffaf56" stroke-width="4" />
      <Crown p={p} x={96} y={56} rotate={4} r={1.02} c="crystal" />
      <Gem p={p} x={91} y={69} c="crystal" r={0.72} />
      <Shine x={148} y={51} r={0.8} />
      <Shine x={221} y={36} />
      <Shine x={97} y={166} r={0.82} />
      {phase > 0 && (
        <g class="dragon-orbit">
          <Gem p={p} x={22} y={73} c="crystal" r={0.81} rotate={-19} />
          <Gem p={p} x={225} y={108} c="crystal" r={0.75} rotate={15} />
          <Shine x={16} y={66} r={0.8} />
          <Shine x={232} y={104} />
        </g>
      )}
      {phase === 2 && (
        <g class="dragon-heart">
          <path d="M93 178 109 140 124 178 109 198Z" fill="#fff5cc" stroke="none" />
          <Gem p={p} x={109} y={169} c="crystal" r={1.12} />
          <Shine x={111} y={164} r={1.43} />
          <Shine x={132} y={151} />
          <Shine x={92} y={183} />
        </g>
      )}
    </g>
  )
}

export function Overlord({ phase = 0 }) {
  return (
    <Portrait ink="#240f3d" tones={{ ...dragonTones[phase], iris: dragonTones[phase].crystal.slice().reverse() }}>
      {(p) => <Dragon key={phase} p={p} phase={phase} />}
    </Portrait>
  )
}
