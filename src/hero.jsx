import { useId } from 'preact/hooks'

// The trail is measured in map pixels. At 84px wide, the midpoint between
// the soles in the 240px viewBox is (114, 245). Only the limbs move around it.
export function walkingRig(root) {
  const find = (name) => root.querySelector('.' + name)
  const legs = root.querySelectorAll('.leg')
  const shoes = root.querySelectorAll('.shoe')
  const head = find('hero-head'),
    eyes = find('hero-eyes'),
    mouth = find('hero-mouth'),
    cheeks = find('hero-cheeks'),
    coat = find('tunic')
  const scarf = find('cloak'),
    arm = find('wand-arm')
  const pose = (part, value) => part.setAttribute('transform', value)
  return (feet, heading, swing, pace) => {
    feet.forEach(({ x, y, lift }, i) => {
      const hip = i ? 130 : 98
      const ankle = 114 + (x + (i ? 1 : -1) * (10 - 6 * pace)) / 0.35
      const sole = 245 + (y - lift) / 0.35
      const knee = (hip + ankle) / 2 + heading * (6 + lift * 2)
      legs[i].setAttribute('d', `M${hip} 191 Q${knee} 205 ${ankle} ${sole - 21}`)
      const toe = Math.abs(heading) < 0.2 ? (i ? 1 : -1) : Math.sign(heading)
      pose(shoes[i], `translate(${ankle} ${sole}) scale(${toe} 1) rotate(${-lift * 2})`)
    })
    // Turn the gaze first and let the scarf trail behind. Flipping the whole
    // character at a hairpin would move both planted feet and the staff.
    const gaze = `translate(${(heading - 1) * 11} 0)`
    pose(eyes, gaze)
    pose(mouth, gaze)
    pose(cheeks, `translate(${(heading - 1) * 6} 0)`)
    const lean = heading * pace * 3
    pose(coat, `rotate(${lean - swing} 112 190)`)
    pose(head, `rotate(${lean + swing} 111 165)`)
    pose(arm, `rotate(${lean + swing * 9} 147 162)`)
    pose(scarf, `translate(106 152) scale(${heading} 1) rotate(${6 * pace + 4 * swing}) translate(-106 -152)`)
  }
}

// Layer order matters: the casting arm is pivoted at the right shoulder.
export function Hero({ cls = '', sailing = false, skin = 0, hiking = false }) {
  const outfit = suits[skin]
  const covered = !!outfit && skin !== 2
  const id = 'h' + useId().replace(/[^a-z0-9]/gi, '')
  const fill = (n) => 'url(#' + id + n + ')'
  const colors = {
    hair: ['#cd6b23', '#93401f', '#532033'],
    lens: ['#154487', '#02bce3', '#a9ffec'],
    gold: ['#fff99d', '#ffca2a', '#ea6417'],
    coat: ['#37eddf', '#079bbb', '#095186'],
    glove: ['#cc7733', '#a54925', '#632438'],
    face: ['#ffbe7d', '#ffe1ab', '#ffbd7e'],
    scarf: ['#ff9860', '#ff4331', '#bd1234'],
    ...outfit?.colors,
  }
  return (
    <svg
      class={'wayfinder ' + cls}
      viewBox="0 0 240 252"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      stroke={outfit?.outline || '#442337'}
      stroke-width="4.2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-label={outfit?.name || '星杖勇者'}
      data-skin={outfit ? skin : 0}
      role="img"
    >
      <defs>
        {Object.entries(colors).map(([k, values]) => (
          <linearGradient id={id + k} x1="0%" y1="0%" x2="12%" y2="100%">
            {values.map((c, i) => (
              <stop offset={i / 2} stop-color={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      <g class="cloak">
        <path
          fill={fill('scarf')}
          d="M108 150 Q78 128 51 161 T5 169 Q11 200 63 177 Q37 201 13 194 C45 231 94 172 104 163Z"
        />
        <path
          fill={outfit?.colors.scarf[0] || '#ffab6a'}
          stroke="none"
          d="M96 149Q78 139 53 166Q29 185 11 176 Q37 184 56 164Q76 144 96 149"
        />
      </g>
      {hiking ? (
        <g class="boots">
          {['foot-back', 'foot-front'].map((name) => (
            <g class={name}>
              <path class="leg" stroke={outfit?.colors.coat[2] || '#293063'} stroke-width="23" />
              <g class="shoe">
                <path fill={fill('glove')} d="M-15 -32L11 -32L13 -19Q25 -18 25 -9Q25 -2 16 -2H-11Q-17 -2 -17 -9Z" />
                <path d="M-14 -29H11" stroke={outfit ? fill('gold') : '#ffbf38'} stroke-width="5" />
                <path d="M-13 -7H21" stroke="#54233a" stroke-width="3" />
              </g>
            </g>
          ))}
        </g>
      ) : (
        <g class="boots">
          <path
            fill={outfit?.colors.coat[2] || '#293063'}
            d="M86 189L141 188L154 224L128 231L112 206L94 231L66 219Z"
          />
          <g class="foot-back">
            <path fill={fill('glove')} d="M75 208L99 217L92 237Q88 247 61 242Q46 239 52 230Q55 224 66 224Z" />
            <path d="M74 209L99 218" stroke={outfit ? fill('gold') : '#ffbf38'} stroke-width="5" />
            <path d="M56 236L89 239" stroke="#54233a" stroke-width="3" />
          </g>
          <g class="foot-front">
            <path fill={fill('glove')} d="M126 219L154 210L160 224Q176 222 178 233Q178 244 138 242Z" />
            <path d="M128 219L154 210" stroke={outfit ? fill('gold') : '#ffbf38'} stroke-width="5" />
            <path d="M136 237L173 236" stroke="#54233a" stroke-width="3" />
          </g>
        </g>
      )}
      <g class="tunic">
        <path
          fill={fill('coat')}
          d="M87 139 L137 142 L167 162 L155 182 L144 178 L151 204 L123 211 L112 196 L104 211 L70 203 L79 176 L63 191 L47 172Z"
        />
        <path fill={outfit?.colors.coat[0] || '#ffebbc'} d="M103 154L120 150L128 201L104 200Z" />
        <path fill={fill('glove')} d="M79 178L145 177L147 190L77 193Z" />
        <rect x="103" y="176" width="20" height="17" rx="4" fill={fill('gold')} stroke-width="3" />
        <path fill="none" d="M112 182H118" stroke-width="3" />
        <path
          fill={outfit ? fill('gold') : '#fcda63'}
          d="M80 161L77 173L64 187L52 172L58 165L68 173Z"
          stroke-width="2"
        />
        <path fill={fill('glove')} d="M60 171C47 161 33 169 34 182Q32 196 43 196Q56 202 65 190L67 181Z" />
        <path d="M45 177Q56 175 54 187M39 185L38 191" stroke={outfit?.outline || '#75312b'} stroke-width="3" />
        <path fill={fill('scarf')} d="M82 129Q115 153 144 137L148 149 Q147 160 113 166L86 152Z" />
        <path d="M91 147L111 156L134 152" stroke={outfit?.colors.scarf[0] || '#ffb259'} stroke-width="3" />
        {outfit && (
          <>
            <path d="M78 197L98 202M129 202L144 197" stroke={fill('gold')} stroke-width="3" />
            <path d="M116 150L126 158L116 171L106 158Z" fill={fill('lens')} stroke={fill('gold')} stroke-width="3" />
          </>
        )}
      </g>
      <g class="hero-head">
        <path
          fill={fill('hair')}
          d={
            covered
              ? 'M31 82Q42 26 120 29Q178 32 190 67L181 73L185 109L164 116L140 132L80 142L52 145L56 130Q38 140 21 133L34 116L19 119Q21 99 31 82Z'
              : 'M39 81L21 76Q28 56 50 47L30 46Q44 30 77 28L66 13Q88 9 104 24Q106 9 138 4L128 19Q150 13 168 28L154 30Q191 36 193 66L181 65Q197 84 182 109L172 103L161 128L77 144L58 137L59 147Q45 144 39 124L27 129L31 111L20 115Q20 97 39 81Z'
          }
        />
        <path
          stroke={covered ? 'none' : outfit?.colors.hair[0] || '#faac44'}
          d="M48 40Q65 31 88 34L80 22M113 24L123 16M142 26Q167 29 176 47M34 67L45 57"
        />
        <path
          fill={fill('face')}
          d="M59 94Q71 54 106 56Q153 42 172 77 Q187 105 171 126Q154 148 115 147 Q76 147 64 123C41 130 35 96 49 94Q54 91 59 94Z"
        />
        <path fill="#d26b50" stroke="none" d="M50 104 Q62 98 62 118 Q57 109 52 115Z" />
        <path
          fill={fill('hair')}
          d="M58 107Q52 72 77 55L147 40Q179 48 181 83L154 67L155 83L129 66Q115 87 90 89 L101 70 L74 103L73 91L66 111Z"
        />
        <path fill={outfit?.colors.hair[0] || '#eb812c'} stroke="none" d="M89 66L75 86L81 69M144 61L152 74L135 62" />
        {outfit ? (
          <Headgear skin={skin} paint={fill} />
        ) : (
          <g transform="rotate(-9 105 51)">
            <path fill="#51353c" d="M30 72L29 61L98 39L169 40L178 56L94 60L40 82Z" />
            <path stroke="#c26b26" stroke-width="4" d="M37 67L79 55" />
            {[82, 146].map((x, i) => (
              <g transform={'translate(' + x + ' 47)'}>
                <ellipse rx={i ? 27 : 30} ry="26" fill={fill('gold')} />
                <ellipse rx={i ? 20 : 22} ry="19" fill={fill('lens')} stroke-width="3.2" />
                <path d="M-14 -5Q-8 -15 3 -13" stroke="white" stroke-width="5" />
                <path d="M5 12L14 4" stroke="#e5ffff" stroke-width="3" />
                <path d="M-15 -21L-7 -24" stroke="#fffde0" stroke-width="3" />
              </g>
            ))}
            <rect x="108" y="41" width="13" height="12" rx="4" fill="#ffbb36" stroke-width="3" />
          </g>
        )}
        <g class="hero-eyes">
          {[98, 156].map((x) => (
            <g transform={'translate(' + x + ' 107)'}>
              <ellipse rx="12" ry="16" fill="#422132" stroke-width="2" />
              <ellipse cy="8" rx="7" ry="5" fill={outfit?.colors.lens[1] || '#d77428'} stroke="none" />
              <circle cx="4" cy="-6" r="5" fill="white" stroke="none" />
              <circle cx="-4" cy="6" r="2.3" fill="#ffe5ab" stroke="none" />
            </g>
          ))}
          <path d="M84 89L102 92 M151 90L165 84" stroke-width="4" />
        </g>
        <path d="M88 104L103 110L88 115 M164 102L152 109L164 114" class="ouch-eyes" />
        <path
          class="hero-cheeks"
          fill="#fc8a72"
          stroke="none"
          d="M73 118a9 5 0 1 0 18 0a9 5 0 1 0 -18 0M159 119a7 4 0 1 0 14 0a7 4 0 1 0 -14 0"
        />
        <path class="hero-mouth" d="M117 125Q127 128 139 122Q130 145 117 125Z" fill="#fd7566" stroke-width="3.1" />
      </g>
      <g class={'wand-arm' + (sailing ? ' wave' : '')}>
        {!sailing && (
          <>
            <path d="M157 193L203 94" stroke-width="12" />
            <path d="M157 193L203 94" stroke={outfit?.colors.coat[2] || '#e2761c'} stroke-width="6" />
            <path
              d="M158 192L163 181M186 133L197 111"
              stroke={outfit?.colors.gold[1] || '#ffdd57'}
              stroke-width="8"
            />
            {outfit ? (
              <g
                class="wand-tip"
                transform="translate(209 95) scale(.86 .91) translate(-205 -95)"
                style={{ filter: 'drop-shadow(0 0 5px ' + outfit.colors.lens[1] + ')' }}
              >
                <WandTip skin={skin} paint={fill} />
              </g>
            ) : (
              <g class="wand-tip">
                <path
                  fill={fill('gold')}
                  d="M206 61L214 81L236 84L220 99L224 121L205 110L186 120L190 98L175 82L197 80Z"
                />
                <path
                  fill="#fffaa1"
                  stroke="#fff2a2"
                  stroke-width="2"
                  d="M206 74L211 87L226 88L215 97L217 109L206 102L194 109L197 96L186 87L201 86Z"
                />
                <path d="M205 82L208 91L217 94L208 97L205 105L202 96L195 93L202 91Z" fill="#fff" stroke="none" />
              </g>
            )}
          </>
        )}
        <path fill={fill('gold')} d="M150 155L164 149L175 176L159 183Z" />
        <path fill={fill('glove')} d="M161 161 Q161 148 175 146Q187 143 191 155Q196 161 189 169Q183 179 169 173Z" />
        <path d="M164 156Q174 151 178 160L172 165M185 157L190 159" fill="none" stroke-width="3" />
      </g>
    </svg>
  )
}

// Suit numbers are persistent inventory keys. Zero keeps the captain's original gear.
const suits = [
  null,
  {
    name: '海风骑士',
    outline: '#1c3258',
    colors: {
      hair: ['#fff3ae', '#ffb851', '#b9582c'],
      lens: ['#1837a5', '#00c6fa', '#ccffff'],
      gold: ['#ffffff', '#bcf2ff', '#609cec'],
      coat: ['#a3f8ff', '#3480f4', '#123582'],
      glove: ['#afd8ff', '#4876ab', '#293561'],
      scarf: ['#ffffff', '#80e7ff', '#2087ef'],
    },
  },
  {
    name: '赤焰猎手',
    outline: '#391629',
    colors: {
      hair: ['#e46539', '#683146', '#1c132e'],
      lens: ['#ff3841', '#ff921f', '#fff480'],
      gold: ['#fffcad', '#ffc53d', '#e6540a'],
      coat: ['#ff9061', '#d62728', '#381c31'],
      glove: ['#754156', '#3c2132', '#130e28'],
      scarf: ['#ffdf56', '#ff3918', '#b90834'],
    },
  },
  {
    name: '森林游侠',
    outline: '#123b3a',
    colors: {
      hair: ['#ffaa53', '#ae4837', '#572339'],
      lens: ['#007851', '#4dd887', '#edff6d'],
      gold: ['#ffffba', '#ffce59', '#bf6a23'],
      coat: ['#8dfa88', '#07a570', '#055556'],
      glove: ['#d18843', '#964423', '#4a2820'],
      scarf: ['#eaff84', '#8bd437', '#2b9042'],
    },
  },
  {
    name: '星月法师',
    outline: '#2c174e',
    colors: {
      hair: ['#fffde4', '#f1b6ff', '#8364ea'],
      lens: ['#414edb', '#17c6fc', '#dbffff'],
      gold: ['#fffbc1', '#fcd958', '#ed8d38'],
      coat: ['#b78eff', '#7734c5', '#301563'],
      glove: ['#a481ed', '#4b307f', '#17153e'],
      scarf: ['#ffc3fa', '#f354ce', '#8b2abb'],
    },
  },
]

function Headgear({ skin, paint }) {
  if (skin === 1)
    return (
      <>
        <path fill={paint('gold')} d="M27 73Q48 5 114 17Q170 15 192 61L128 59L48 88Z" />
        <path fill={paint('coat')} d="M31 68Q104 20 184 44L190 61Q120 49 41 91Z" />
        <path stroke="white" stroke-width="3" d="M52 54Q77 27 109 29M138 27L155 33" />
        <g fill={paint('gold')}>
          <path d="M153 45Q180 34 212 6Q216 30 201 42L215 37Q210 58 185 63L197 66Q186 81 164 71Z" />
          <path d="M65 57Q37 49 7 19Q5 50 25 62L9 56Q15 81 38 83L25 88Q39 102 60 93Z" />
        </g>
        <path stroke="#5d99d8" stroke-width="3.5" d="M168 55L195 35M173 60L196 52M25 48L52 70M31 69L49 78" />
        <path
          fill="#ffcb55"
          d="M44 77Q79 59 94 57L89 36L111 43L125 17L143 36L164 24L155 48L177 52L173 61L146 59L132 79L108 65L50 88Z"
        />
        <path fill={paint('lens')} stroke-width="3" d="M125 35L143 49L130 69L111 53Z" />
        <path fill="white" stroke="none" d="M125 39L128 51L137 49L128 57L116 53Z" />
        <ellipse cx="55" cy="73" rx="13" ry="15" fill={paint('gold')} />
        <ellipse cx="55" cy="73" rx="6" ry="8" fill={paint('lens')} stroke-width="2.5" />
      </>
    )
  if (skin === 2)
    return (
      <>
        <path
          fill={paint('scarf')}
          d="M45 70Q22 65 4 90L24 91L8 108Q33 104 51 87ZM44 75Q19 95 20 130L46 98L39 124Q61 108 60 82Z"
        />
        <path fill={paint('coat')} d="M28 68Q89 29 180 39L185 60Q135 47 39 92Z" />
        <path stroke="#ffbf58" stroke-width="4" d="M58 59Q98 42 158 46M62 75L88 66" />
        <path fill={paint('glove')} d="M38 89Q10 70 11 23Q24 45 54 53L80 81Z M162 44Q191 29 203 7Q211 45 180 68Z" />
        <path
          fill={paint('scarf')}
          d="M59 78Q24 69 21 43Q36 56 45 56L40 40Q64 53 67 71Z M171 46Q191 35 195 25Q197 47 178 58Z"
          stroke-width="3"
        />
        <path fill={paint('gold')} d="M47 61L68 64L71 84L51 91L39 74Z" />
        <path fill="#bf2035" stroke="none" d="M54 67L63 73L54 84L47 73Z" />
        <path
          fill={paint('scarf')}
          d="M132 73Q97 69 104 34L116 43Q112 21 131 6Q130 23 144 32L149 19Q171 55 132 73Z"
        />
        <path fill="#ffda45" stroke="none" d="M132 65Q115 58 116 47L126 51L130 29Q148 53 132 65Z" />
        <path fill="white" stroke="none" d="M132 46L137 55L132 61L127 55Z" />
      </>
    )
  if (skin === 3)
    return (
      <>
        <path
          fill={paint('coat')}
          d="M62 132Q20 135 10 109L26 111Q18 69 47 35L32 27Q70 4 109 10Q176 5 192 70L171 51Q95 41 56 88L57 122Z"
        />
        <path fill={paint('scarf')} d="M32 81Q96 13 181 43L192 70Q130 35 63 81L47 100L47 126L29 112Z" />
        <path fill={paint('coat')} d="M49 73Q16 60 7 13Q38 21 59 53Q63 31 80 15Q92 53 62 74Z" />
        <path d="M21 32L55 71M60 66L76 36" stroke="#b5f771" stroke-width="4" />
        <path fill={paint('gold')} d="M37 74L53 57L72 67L70 88L54 97L38 89Z" />
        <path fill={paint('lens')} stroke-width="3" d="M51 85Q40 70 63 66Q71 88 51 85Z" />
        <path d="M45 92L58 75M44 102L45 116" stroke-width="3" />
        <path fill={paint('gold')} d="M112 46L127 26L147 39L131 62Z" />
        <path fill="#1f814e" stroke="none" d="M122 44L128 36L137 42L130 52Z" />
      </>
    )
  return (
    <>
      <path fill={paint('coat')} d="M40 77Q61 7 126 4Q162 3 190 23Q155 19 150 34L178 58Z" />
      <path d="M60 53Q91 13 129 13" stroke="#d2b1ff" stroke-width="4" />
      <path fill="#3c216c" d="M35 97Q69 75 144 67Q187 62 209 74L174 46L75 57Z" />
      <path fill={paint('gold')} d="M44 55Q89 31 156 32L168 48Q95 48 37 82Z" />
      <path
        fill={paint('coat')}
        d="M10 105 Q24 85 49 68 Q109 32 179 43Q201 46 215 71Q192 59 157 60Q88 58 33 103Q13 118 10 105Z"
      />
      <path d="M26 95Q41 76 57 73M112 50Q136 44 161 48" stroke="#e4c3ff" stroke-width="4" />
      <path stroke="#ffcf4d" stroke-width="3" d="M23 103L23 124" />
      <path fill={paint('gold')} stroke-width="3" d="M23 110L28 120L36 124L28 130L22 140L17 130L8 126L18 119Z" />
      <path fill={paint('gold')} d="M89 20Q77 45 111 50Q93 73 72 55Q57 32 89 20Z" />
      <path
        fill="#fff5a5"
        stroke="none"
        d="M106 20L109 28L117 32L109 36L106 44L102 36L94 33L102 29Z M133 11L137 18L144 20L137 23L133 30L130 23L124 20L130 17Z"
      />
    </>
  )
}

function WandTip({ skin, paint }) {
  if (skin === 1)
    return (
      <>
        <path fill={paint('gold')} d="M190 104L197 79L226 52L224 88L207 113Z" />
        <path fill={paint('lens')} stroke-width="2" d="M221 64L214 91L199 107L204 84Z" />
        <path fill={paint('gold')} d="M192 127Q180 113 177 90L198 105L232 106Q212 125 192 127Z" />
        <circle fill={paint('lens')} cx="197" cy="112" r="9" stroke-width="3" />
      </>
    )
  if (skin === 2)
    return (
      <>
        <path fill={paint('glove')} d="M190 124Q173 103 184 84L196 97L216 87L235 81Q228 111 207 129Z" />
        <path
          fill={paint('scarf')}
          d="M195 114Q171 102 187 66L194 81Q196 54 224 42Q214 61 221 82L232 72Q238 119 195 114Z"
        />
        <path fill="#ffec4e" stroke="none" d="M202 110Q185 106 191 90L197 96L209 68Q230 106 202 110Z" />
        <path stroke="none" fill="white" d="M201 108L200 99L208 86L212 99L208 107Z" />
      </>
    )
  if (skin === 3)
    return (
      <>
        <path fill={paint('coat')} d="M199 112Q175 106 176 77Q200 80 202 99Q200 74 234 63Q236 96 199 112Z" />
        <path d="M184 88L200 108L222 79" stroke="#abff75" stroke-width="4" />
        <path fill={paint('gold')} d="M191 126Q168 113 177 95Q198 102 200 115Q213 98 233 104Q220 130 191 126Z" />
        <circle fill={paint('lens')} cx="197" cy="109" r="13" stroke-width="3" />
        <circle cx="201" cy="105" r="4" fill="white" stroke="none" />
      </>
    )
  return (
    <>
      <path fill={paint('gold')} d="M215 57Q171 89 233 104Q213 137 187 112Q162 73 215 57Z" />
      <path fill={paint('lens')} stroke-width="3" d="M216 61L221 76L236 83L221 88L214 103L209 88L195 81L210 76Z" />
      <path fill="white" stroke="none" d="M216 71L218 80L227 82L218 85L215 93L212 85L206 81L213 79Z" />
      <circle cx="196" cy="116" r="7" fill={paint('coat')} stroke-width="3" />
    </>
  )
}
