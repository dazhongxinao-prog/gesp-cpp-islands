import { useId } from 'preact/hooks'
import { memo } from 'preact/compat'

export const buildingNames = [
  '港口船屋',
  '谷风车',
  '海湾书店',
  '信号灯塔',
  '铁匠工坊',
  '水轮磨坊',
  '报时钟楼',
  '航海学堂',
  '玻璃温室',
  '凯旋拱门',
  '商旅集市',
  '星轨天文台',
  '双塔要塞',
  '熔岩堡垒',
  '水晶宫殿',
  '噬光龙城',
]

// Morning light comes from the upper left. Each region changes the materials,
// keeping the footprints and the front step at (110, 193) on the same trail.
const regions = [
  {
    roof: ['#ffda60', '#ff8536', '#bf3721'],
    alt: ['#8bffe2', '#22beba', '#12639c'],
    leaves: ['#def75e', '#7bc729', '#217239'],
    wall: ['#fffee0', '#ffdf9e', '#d6894f'],
    flag: '#eb3846',
  },
  {
    roof: ['#ffb73d', '#e14b2c', '#87263e'],
    alt: ['#ba9dfd', '#7959bf', '#45296a'],
    leaves: ['#ffe750', '#fb9420', '#b13f20'],
    wall: ['#fff3ae', '#edb677', '#be6250'],
    flag: '#ffb91b',
  },
  {
    roof: ['#ffffff', '#65ceff', '#3650b8'],
    alt: ['#fff6dc', '#ae8eff', '#6a46ae'],
    leaves: ['#ffffff', '#91ecff', '#3270a2'],
    wall: ['#ffffff', '#d4f0ff', '#7a9dc5'],
    flag: '#fd4f7d',
  },
  {
    roof: ['#eeaaff', '#905aed', '#332278'],
    alt: ['#6af3ff', '#4da3f8', '#3d32a0'],
    leaves: ['#ffa8ec', '#b952e9', '#67299b'],
    wall: ['#fff0ed', '#deceff', '#876dc4'],
    flag: '#53fff3',
  },
]
const ink = '#57313a',
  wood = '#924932',
  rim = '#ffdf85',
  gold = '#ffb61f',
  cream = '#fff3c5'
const towerStone = ['#f6f4dc', '#97aed1', '#51508b']
const darkStone = ['#a58ecb', '#4e3f71', '#241e49']
const glass = ['#e7ffff', '#39daed', '#115196']

function Paint({ id, name, tones, vertical = false }) {
  return (
    <linearGradient id={id + name} x2={vertical ? '15%' : '98%'} y2={vertical ? '100%' : '18%'}>
      <stop stop-color={tones[0]} />
      <stop offset=".53" stop-color={tones[1]} />
      <stop offset="1" stop-color={tones[2]} />
    </linearGradient>
  )
}

function Flag({ c, x, y, s = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <path d="M0 0V-33" stroke={wood} stroke-width="4" />
      <path d="M0 -29Q12 -35 23 -28T43 -27L33 -18L38 -10Q27 -8 16 -14Q9 -17 0 -12Z" fill={c.flag} />
      <path d="M4 -26Q10 -29 19 -25" stroke="#fff7c4" stroke-width="3" />
      <circle cy="-34" r="4" fill={gold} />
    </g>
  )
}

function Bush({ c, x, y, s = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <path
        d="M-26 -4Q-30 -19 -15 -21C-17 -35 5 -43 10 -26Q24 -27 21 -15Q34 -9 25 -1Q0 8 -26 -4Z"
        fill={c.leaves}
        stroke={c.leafInk}
        stroke-width="1.8"
      />
      <path
        d="M-22 -12Q-18 -20 -11 -16Q-10 -29 0 -27M5 -18Q12 -22 15 -17"
        fill="none"
        stroke={c.sprout}
        stroke-width="4"
      />
      <path d="M-8 -4Q-6 -13 0 -8Q4 -17 12 -13M16 -6L21 -8" stroke={c.sprout} stroke-width="3" fill="none" />
      <path d="M-15 -9h1M1 -20h1M10 -10h1" stroke={c.blossom} stroke-width="7" />
      <path d="M-15 -10h.5M1 -21h.5M10 -11h.5" stroke="#fff7aa" stroke-width="2.4" />
    </g>
  )
}

function Pane({ c, x, y, s = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <path d="M-9 0V-17A9 9 0 0 1 9 -17V0Z" fill={c.light} stroke-width="3.5" />
      <path d="M0 -24V0M-9 -12H9" stroke={cream} stroke-width="2" />
      <path d="M-11 1H11" stroke={wood} stroke-width="5" />
    </g>
  )
}

function Door({ c, s = 1 }) {
  return (
    <g transform={'translate(110 192) scale(' + s + ')'}>
      <path d="M-23 0V-27A23 23 0 0 1 23 -27V0" fill={c.trim} />
      <path d="M-17 0V-26A17 17 0 0 1 17 -26V0Z" fill={c.lit ? '#b5592e' : '#462c3c'} />
      <path d="M-13 0V-23A13 13 0 0 1 13 -23V0Z" fill={c.lit ? c.light : '#784029'} stroke="none" />
      <path d="M0 0V-35M-7 -32V-1M7 -32V-1" fill="none" stroke={ink} stroke-opacity=".42" stroke-width="1.8" />
      <path
        d="M-22 -15H-17M17 -15H22M-21 -30H-17M17 -30H21M-15 -43L-12 -39M15 -43L12 -39"
        stroke-width="1.5"
        stroke-opacity=".66"
      />
      <path d="M-6 -51H6L4 -40H-4Z" fill={gold} />
      <circle cx="6" cy="-13" r="3.4" fill={rim} stroke-width="1.4" />
    </g>
  )
}

// The gable faces the trail, with the lit slope, roof tiles and eaves drawn separately.
function Cottage({ c }) {
  return (
    <>
      <path d="M37 179V110L67 69L154 77L182 119V181L151 191L80 188Z" fill={c.shade} />
      <path d="M74 187V122L110 80L154 126V191Z" fill={c.wall} />
      <path d="M44 125L69 130V186L44 181Z" fill="#a15c3b" stroke="none" />
      <path d="M32 118L70 60L139 65L193 124L154 132L109 88L69 131Z" fill={c.deep} />
      <path d="M23 116L67 59L110 65L68 125Z" fill={c.roof} />
      <path
        d="M39 98L80 105M53 81L94 87M82 63L40 119M96 66L56 121"
        fill="none"
        stroke={ink}
        stroke-opacity=".27"
        stroke-width="2"
      />
      <path d="M64 128L109 64L166 126L158 132L110 83L72 135Z" fill={c.trim} />
      <path d="M69 59L111 64L166 125M26 114L66 59" fill="none" stroke={c.cap} stroke-width="4" />
      <path d="M80 131V186M148 130V189M42 167L75 174M76 139L151 142" stroke={wood} stroke-width="6" />
      <Pane c={c} x={55} y={163} s={0.85} />
      <Pane c={c} x={110} y={129} />
      <Pane c={c} x={169} y={163} s={0.8} />
    </>
  )
}

function Chimney({ c, x, y, s = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <path d="M-12 0L-10 -47H10L15 0Z" fill={c.stone} />
      <path d="M-13 -18H-2M3 -32H10M-14 -42V-53H14V-42Z" fill={c.trim} />
      <path d="M-7 -55H9" stroke="#49374d" stroke-width="4" />
    </g>
  )
}

function Boathouse({ c }) {
  return (
    <>
      <Flag c={c} x={111} y={68} />
      <Chimney c={c} x={59} y={98} s={0.9} />
      <Cottage c={c} />
      <path d="M30 138L66 144L60 166L32 154Z" fill={cream} />
      <path d="M30 139L49 143L44 158L32 154Z" fill={c.flag} />
      <circle cx="110" cy="118" r="18" fill={c.glass} stroke={wood} stroke-width="5" />
      <path d="M110 110V131M104 116H116M99 121Q110 138 121 121" fill="none" stroke={cream} stroke-width="4" />
      <circle cx="110" cy="106" r="3.4" stroke={cream} />
      <path d="M14 167Q29 172 81 165L70 183H29Z" fill="#cd7237" />
      <path d="M19 170Q43 175 73 169" stroke={rim} stroke-width="3.5" />
      <path d="M44 166V118L67 159L45 161" fill={cream} />
      <path d="M44 120L43 162L24 159Z" fill={c.flag} />
    </>
  )
}

function Mill({ c }) {
  return (
    <>
      <path d="M51 185Q79 113 77 76H143Q149 148 170 185Q108 205 51 185Z" fill={c.wall} />
      <path d="M59 159Q110 173 161 158L166 174Q114 192 55 174Z" fill={c.shade} stroke="none" />
      <path d="M67 86Q68 49 110 28Q146 44 154 86Q110 101 67 86Z" fill={c.roof} />
      <path d="M66 82Q109 93 154 82L156 89Q110 104 65 89Z" fill={c.trim} />
      <Pane c={c} x={110} y={135} s={0.8} />
      <path d="M66 143H77M144 150H154M68 177H82" stroke={c.shade} stroke-width="5" />
      <g transform={'translate(110 83) rotate(' + (c.odd ? -39 : -52) + ')'}>
        {[0, 90, 180, 270].map((r) => (
          <g transform={'rotate(' + r + ')'} key={r}>
            <path d="M-10 -22L-16 -88H12L8 -22Z" fill={cream} stroke={wood} stroke-width="4" />
            <path d="M-14 -86H9L8 -80H-13Z" fill="#ffbd59" stroke="none" />
            <path d="M-10 -38H8M-12 -54H10M-13 -70H10" stroke="#b06b35" />
            <path d="M0 0L-2 -90" stroke={wood} stroke-width="5" />
          </g>
        ))}
        <circle r="14" fill="#bd5c28" />
        <circle r="7" fill={gold} />
      </g>
    </>
  )
}

function Books({ c }) {
  return (
    <>
      <Chimney c={c} x={145} y={96} s={1.05} />
      <Cottage c={c} />
      <path d="M81 101Q96 96 110 104Q124 96 139 101V130Q126 126 110 134Q94 126 81 130Z" fill={c.deep} />
      <path d="M85 97Q100 94 110 101Q121 94 135 97V124Q123 122 110 129Q97 122 85 124Z" fill={cream} />
      <path
        d="M110 101V129M90 104L103 107M90 111L103 114M117 107L130 104M117 114L130 111"
        stroke={wood}
        stroke-width="2"
      />
      <path d="M32 127H72L84 148H20Z" fill={c.roof} />
      <path d="M38 127L32 148H44L46 127H56L58 148H70L64 127" fill={cream} stroke="none" />
      <path d="M25 148V183H79V148" fill="#754039" />
      <path d="M34 154V179M61 160L66 179" stroke={c.flag} stroke-width="8" />
      <path d="M45 151V179M73 154L75 179" stroke={gold} stroke-width="7" />
      <path d="M53 155V179" stroke="#5ce1de" stroke-width="7" />
      <path d="M22 183H82" stroke={wood} stroke-width="6" />
    </>
  )
}

function Lighthouse({ c }) {
  return (
    <>
      <Flag c={c} x={110} y={43} s={0.82} />
      <path d="M60 185Q76 135 78 77H142Q141 135 160 185Q112 204 60 185Z" fill={c.wall} />
      <path
        d="M76 104Q108 115 144 104L148 128Q113 140 72 128ZM65 160Q103 174 153 160L160 184Q110 202 60 184Z"
        fill="#eb4533"
        stroke="none"
      />
      <path d="M130 95Q134 149 142 190L153 187Q142 144 140 94Z" fill="#53244c" opacity=".26" stroke="none" />
      <path d="M74 88V54H146V88Z" fill={c.light} />
      <path d="M89 54V88M131 54V88" stroke={wood} stroke-width="4" />
      <path d="M110 54L115 65L126 70L115 74L110 86L105 74L94 70L105 65Z" fill="#fffbc1" stroke="none" />
      <path d="M63 52Q69 42 110 26Q152 42 157 52Q112 65 63 52Z" fill={c.roof} />
      <path d="M64 53Q109 65 155 53" stroke={c.cap} stroke-width="4" />
      <path d="M54 82Q105 94 166 82L160 95Q106 106 60 95Z" fill={c.trim} />
      <path d="M59 83V67L74 70M161 83V67L146 70" fill="none" />
      <Pane c={c} x={110} y={128} s={0.84} />
    </>
  )
}

function Forge({ c }) {
  return (
    <>
      <Chimney c={c} x={63} y={113} s={1.48} />
      <Chimney c={c} x={165} y={123} s={1.8} />
      <path d="M31 182L37 100L110 74L181 103L189 181L111 195Z" fill={c.stone} />
      <path d="M44 178L46 127L75 132V185ZM175 178L174 127L145 132V185Z" fill={ink} />
      <path d="M21 119L50 73L111 58L173 78L201 119L152 130L111 94L69 130Z" fill={c.roof} />
      <path d="M33 103L72 108M42 88L83 95M160 85L182 94M155 106L189 104" fill="none" stroke={ink} opacity=".28" />
      <path d="M23 118L70 128L111 91L152 128L200 118" fill="none" stroke={c.cap} stroke-width="6" />
      <path
        d="M47 173Q42 160 56 148L57 160Q66 152 62 137Q85 170 65 179ZM151 180Q136 160 161 139Q156 153 164 160L170 150Q181 173 164 176Z"
        fill="#ff7517"
        stroke="none"
      />
      <path d="M57 177L62 159L68 177M154 177L158 158L165 176" fill="#fffc71" stroke="none" />
      <circle cx="110" cy="104" r="30" fill={wood} stroke={ink} />
      <circle cx="110" cy="104" r="25" fill={c.deep} stroke={gold} />
      <path d="M96 117L117 92L124 99L105 123Z" fill="#ec9142" />
      <path d="M95 92L105 81L129 102L119 113Z" fill={towerStone[0]} />
      <path d="M104 85L125 103" stroke="#a9b7da" stroke-width="4" />
    </>
  )
}

function Watermill({ c }) {
  return (
    <>
      <Flag c={c} x={109} y={70} s={0.8} />
      <Cottage c={c} />
      <path d="M15 183Q40 192 69 181Q91 192 76 198L21 200Q0 189 15 183Z" fill={c.glass} stroke="#2583a3" />
      <g transform="translate(51 142) scale(.85 1)">
        <circle r="44" fill="#653638" stroke-width="3" />
        <circle r="33" fill="#225467" stroke="#ed9c50" stroke-width="5" />
        {[0, 45, 90, 135].map((r) => (
          <g transform={'rotate(' + r + ')'} key={r}>
            <path d="M-40 0H40" stroke="#bc6930" stroke-width="9" />
            <path d="M-39 -2H39" stroke="#ffd786" stroke-width="2" />
            <path d="M-9 -45H9M-9 45H9" stroke="#ffb657" stroke-width="7" />
          </g>
        ))}
        <circle r="12" fill={wood} />
        <circle r="6" fill={gold} />
      </g>
      <path d="M11 187Q18 184 25 189T41 189M61 191L73 188" fill="none" stroke="white" stroke-width="3" />
      <path d="M161 177V138L180 132V170Z" fill={c.light} />
    </>
  )
}

function Tower({ c, x, y, s = 1, flag = false }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      {flag && <Flag c={c} x={0} y={-132} s={0.75} />}
      <path d="M-25 -1L-22 -94H22L25 -1Q0 10 -25 -1Z" fill={c.stone} />
      <path d="M-30 -94L-24 -78Q0 -72 24 -78L30 -94Z" fill={c.deep} />
      <path d="M-32 -93Q-11 -119 0 -144Q11 -119 32 -93Q0 -83 -32 -93Z" fill={c.roof} />
      <path d="M-20 -98L-3 -129L-10 -97" fill={c.cap} stroke="none" />
      <path d="M-30 -93Q0 -83 30 -93M-24 -23Q0 -18 24 -23" stroke={c.trim} stroke-width="5" fill="none" />
      <Pane c={c} x={-2} y={-39} s={0.98} />
      <path d="M-22 -37H-14M10 -68H21M-17 -64H-10M8 -30H15" stroke={ink} stroke-width="4" opacity=".29" />
      <path d="M-22 -71L-23 -31" stroke={cream} stroke-opacity=".8" stroke-width="3" />
      <path d="M-25 -12Q0 -6 25 -12L28 0Q0 9 -28 0Z" fill={c.deep} />
      <circle cy="-142" r="4" fill={gold} />
    </g>
  )
}

function Clock({ c }) {
  return (
    <>
      <Flag c={c} x={110} y={42} s={0.9} />
      <path d="M40 181V122H180V181L110 193Z" fill={c.wall} />
      <path d="M29 131L61 96H157L193 131L109 145Z" fill={c.roof} />
      <Pane c={c} x={57} y={171} />
      <Pane c={c} x={163} y={171} />
      <path d="M69 188L75 65H145L151 188Q111 197 69 188Z" fill={c.wall} />
      <path d="M68 65H152V79H68Z" fill={wood} />
      <path d="M56 68Q90 45 110 30Q129 45 164 68Q110 82 56 68Z" fill={c.roof} />
      <path d="M75 56Q110 64 145 56M90 45Q110 51 130 45" fill="none" stroke={ink} opacity=".35" />
      <path d="M61 67Q109 78 159 67M71 140H149" fill="none" stroke={c.cap} stroke-width="5" />
      <circle cx="110" cy="104" r="34" fill={gold} stroke-width="4" />
      <circle cx="110" cy="104" r="28" fill={cream} />
      <path d="M86 104H90M130 104H134M110 80V84M110 124V128" stroke-width="4" />
      <path d="M110 85V104L124 113" fill="none" stroke-width="5" />
      <circle cx="110" cy="104" r="4.5" fill={c.flag} />
    </>
  )
}

function School({ c }) {
  return (
    <>
      <Flag c={c} x={110} y={67} />
      <path d="M23 178V109L107 81L197 109V178L110 193Z" fill={c.wall} />
      <path d="M12 111L37 73L110 60L183 73L208 111Q110 126 12 111Z" fill={c.roof} />
      <path
        d="M28 88L67 91M23 100L63 103M150 92L192 89M157 102L198 101M45 72L32 108M58 71L46 109M168 71L177 109M177 73L191 109"
        fill="none"
        stroke={ink}
        opacity=".3"
      />
      <path d="M20 109Q110 123 200 109" stroke={c.cap} stroke-width="5" fill="none" />
      <Pane c={c} x={47} y={160} s={1.3} />
      <Pane c={c} x={173} y={160} s={1.3} />
      <path d="M58 187V112H162V187Z" fill={c.shade} />
      <path d="M65 189V120H80V189ZM140 189V120H155V189Z" fill={c.wall} />
      <path d="M56 184H84V194H56ZM136 184H164V194H136Z" fill={c.trim} />
      <path d="M43 124L110 62L177 124Z" fill={c.wall} />
      <path d="M38 118L110 51L182 118L174 125L110 68L46 125Z" fill={c.roof} />
      <path d="M110 78L117 94L135 95L121 106L125 121L110 112L95 121L99 106L85 95L103 94Z" fill={gold} />
    </>
  )
}

function Greenhouse({ c }) {
  return (
    <>
      <path d="M22 178V126Q20 65 110 53Q200 65 198 126V178Q110 202 22 178Z" fill={c.glass} />
      <path
        d="M27 177Q18 138 36 125L55 154Q60 108 81 119L89 160L148 115L157 147Q167 126 182 128L192 164V177Z"
        fill={c.leaves}
        stroke="none"
      />
      <path d="M28 103Q45 69 97 65L48 107ZM55 108L107 64L74 108Z" fill="white" opacity=".59" stroke="none" />
      <path
        d="M57 184V120Q57 73 110 53Q163 73 163 120V184M110 53V132M23 112Q110 124 197 112M23 152Q110 164 197 152"
        stroke={cream}
        stroke-width="5"
        fill="none"
      />
      <path d="M19 168Q110 186 201 168V183Q110 204 19 183Z" fill={c.wall} />
      <path d="M75 192V128L110 94L145 128V192Z" fill={c.wall} />
      <path d="M63 132L110 86L157 132L149 138L110 103L71 138Z" fill={c.roof} />
      <path d="M110 139Q91 139 91 119Q109 119 110 139Q111 113 130 113Q130 137 110 139Z" fill={c.leaves} />
      <path d="M90 59V45L110 30L130 45V59Z" fill={c.roof} />
      <circle cx="110" cy="31" r="6" fill={gold} />
    </>
  )
}

function Arch({ c }) {
  return (
    <>
      <Flag c={c} x={56} y={61} />
      <Flag c={c} x={164} y={61} />
      <path d="M37 187V67L110 42L183 67V187L148 190V144A38 38 0 0 0 72 144V190Z" fill={c.stone} />
      <path d="M65 189V143A45 45 0 0 1 155 143V189H142V143A32 32 0 0 0 78 143V189Z" fill={c.wall} />
      <path d="M24 86L35 63L110 42L185 63L196 86L110 73Z" fill={c.roof} />
      <path d="M30 90L110 74L190 90" fill="none" stroke={c.trim} stroke-width="7" />
      <path d="M33 100H57V183H33ZM163 100H187V183H163Z" fill={c.wall} />
      <path d="M24 90H67V107H24ZM153 90H196V107H153ZM23 173H66V192H23ZM154 173H197V192H154Z" fill={c.stone} />
      <path d="M81 185L100 148H120L139 185L110 194Z" fill={c.wall} stroke="none" />
      <path d="M95 161H125M88 175H132" stroke={c.shade} stroke-width="2" />
      <path d="M39 112V167M169 112V167" stroke={cream} stroke-width="4" />
      <path d="M84 61L110 49L136 61Q137 93 110 107Q83 93 84 61Z" fill={gold} />
      <path d="M110 60L124 74L110 95L96 74Z" fill={c.glass} />
    </>
  )
}

function Market({ c }) {
  return (
    <>
      <Flag c={c} x={110} y={63} />
      <path d="M27 181V110H193V181L110 191Z" fill={wood} />
      <path d="M40 180V122H180V180Z" fill={ink} />
      <path d="M80 190V126H140V190Z" fill={c.wall} />
      <path d="M14 115Q72 97 110 43Q148 97 206 115L110 122Z" fill={c.roof} />
      <path d="M44 116Q87 94 110 43Q133 94 176 116H145L110 45L75 116Z" fill={cream} stroke="none" />
      <path d="M110 43L95 119H125Z" fill={cream} stroke="none" />
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          transform={'translate(' + (14 + i * 32) + ' 115)'}
          d="M0 0H32V9A16 16 0 0 1 0 9Z"
          fill={i % 2 ? cream : c.roof}
        />
      ))}
      <path d="M20 156H78V187H20ZM142 156H200V187H142Z" fill={c.shade} />
      <path d="M22 157H75M145 157H198" stroke={rim} stroke-width="7" />
      <path d="M32 149H34M52 149H54M160 149H162M181 149H183" stroke="#ff6446" stroke-width="14" />
      <path d="M43 143H45M65 149H67M171 142H173M194 149H196" stroke="#dbec46" stroke-width="13" />
    </>
  )
}

function Observatory({ c }) {
  return (
    <>
      <path d="M40 181V119H180V181Q110 206 40 181Z" fill={c.wall} />
      <path d="M42 116A68 68 0 0 1 178 116L110 137Z" fill={c.roof} />
      <path d="M56 97Q66 66 101 59" fill="none" stroke={c.cap} stroke-width="6" />
      <path d="M113 50Q165 71 157 121L116 122Q126 80 99 50Z" fill={c.deep} />
      <path d="M36 111Q110 132 184 111V127Q110 149 36 127Z" fill={c.trim} />
      <g transform="translate(130 91) rotate(-36)">
        <path d="M0 -11H38V11H0Z" fill={gold} />
        <path d="M22 -16H67V16H22Z" fill={c.roof} />
        <path d="M12 -13H24V13H12ZM55 -21H69V21H55Z" fill={rim} />
        <ellipse cx="69" rx="10" ry="21" fill={c.glass} />
        <path d="M64 -6L67 -13" stroke="#fff" stroke-width="4" />
      </g>
      <path d="M70 78L75 91L87 95L75 99L70 111L65 99L53 95L65 91Z" fill="#fff9a8" stroke="none" />
      <Pane c={c} x={63} y={172} />
      <Pane c={c} x={157} y={172} />
    </>
  )
}

function Citadel({ c }) {
  return (
    <>
      <Flag c={c} x={110} y={86} s={0.9} />
      <path d="M35 183V92H72V77H85V92H103V77H117V92H135V77H148V92H185V183L110 195Z" fill={c.stone} />
      <path d="M65 102H157V115H65Z" fill={c.deep} />
      <path d="M72 119L110 106L148 119V190H72Z" fill={c.stone} />
      <path d="M62 127L110 96L158 127L153 134L110 115L68 134Z" fill={c.roof} />
      <Tower c={c} x={46} y={183} s={1.05} flag />
      <Tower c={c} x={174} y={183} s={1.05} flag />
      <path d="M93 111L110 102L127 111L124 130L110 139L96 130Z" fill={gold} />
      <path d="M110 111L119 119L110 130L101 119Z" fill={c.deep} />
    </>
  )
}

function Volcano({ c }) {
  return (
    <>
      <path d="M14 180L37 116L42 58L74 97L88 66L110 23L133 66L152 91L183 51L187 116L209 180L110 197Z" fill={c.deep} />
      <path
        d="M41 68L59 118L49 135L63 168L45 176L29 161L43 148L35 122L49 119ZM181 69L166 110L180 138L164 181L197 174L185 137L189 121L177 116Z"
        stroke="#fc471e"
        fill={c.fire}
        stroke-width="4"
      />
      <path d="M65 173V80L110 56L155 80V173Z" fill={c.stone} />
      <path d="M62 93L47 60L87 72L110 42L133 72L173 60L158 93L110 118Z" fill={c.roof} />
      <path d="M71 112L86 130L66 177H153L134 130L149 112" fill={c.deep} />
      <path d="M59 192L72 135L62 109L93 123L110 83L127 123L158 109L148 135L161 192Z" fill={c.stone} />
      <path d="M80 96L78 72Q109 59 142 72L140 96L127 103L124 117H96L93 103Z" fill={c.wall} />
      <path
        d="M84 82L105 89Q92 105 84 82ZM136 82L115 89Q128 105 136 82ZM110 96L115 103H105Z"
        fill="#ff4328"
        stroke-width="3.6"
      />
      <path d="M104 114V107M116 114V107" stroke-width="4" />
      <path
        d="M49 56Q34 46 51 23Q50 38 58 36Q65 47 49 56ZM174 54Q158 46 173 30L176 40L184 24Q194 43 174 54Z"
        fill={c.fire}
        stroke="#f84525"
      />
    </>
  )
}

function Crystal({ c, x, y, s = 1, r = 0 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')'}>
      <path d="M-14 0L-20 -59L0 -100L20 -59L14 0Z" fill={c.glass} />
      <path d="M0 -99L-7 -57L-19 -59ZM-7 -57L-3 -8L7 -55Z" fill="#dfffff" stroke="none" />
      <path d="M-18 -59L-7 -55L8 -55L19 -59M8 -56L0 -98M8 -55L5 -1" stroke="#6456b3" stroke-width="2" fill="none" />
    </g>
  )
}

function Palace({ c }) {
  return (
    <>
      <Crystal c={c} x={64} y={160} s={1.12} r={-18} />
      <Crystal c={c} x={156} y={160} s={1.12} r={18} />
      <Tower c={c} x={110} y={190} s={1.2} />
      <path d="M27 181L45 115L110 86L175 115L193 181L110 194Z" fill={c.stone} />
      <Tower c={c} x={53} y={185} s={0.8} />
      <Tower c={c} x={167} y={185} s={0.8} />
      <Crystal c={c} x={34} y={188} s={0.63} r={-19} />
      <Crystal c={c} x={186} y={188} s={0.63} r={19} />
      <path d="M69 191L75 118L110 99L145 118L151 191Z" fill={c.wall} />
      <path d="M58 133Q105 89 110 63Q115 89 162 133L110 117Z" fill={c.roof} />
      <path d="M61 132L110 115L159 132" stroke={c.trim} stroke-width="6" fill="none" />
      <path d="M110 92L127 113L110 130L93 113Z" fill={c.glass} stroke={gold} stroke-width="4" />
      <path d="M79 53L84 66L94 69L84 72L79 85L75 72L64 69L75 66Z" fill="#fff" stroke="none" />
    </>
  )
}

function DragonSide({ c }) {
  return (
    <>
      <path d="M92 126Q62 46 6 27L22 68L5 98Q29 92 27 127Q44 108 55 144Z" fill={c.deep} stroke-width="4" />
      <path d="M66 108Q49 61 18 45Q35 69 15 90Q39 87 33 111Q45 100 60 128Z" fill={c.roof} />
      <path d="M20 48L36 93L62 124M11 88L34 91L31 113" stroke="#341e46" fill="none" stroke-width="4" />
      <path d="M19 45Q60 73 75 131" stroke={gold} stroke-width="3" fill="none" />
      <Tower c={c} x={47} y={182} s={0.74} />
      <path d="M69 95Q37 53 47 14Q53 40 86 60L94 84Z" fill={c.trim} stroke-width="4" />
      <path d="M50 42L67 51M56 61L77 63" fill="none" stroke-width="3" />
    </>
  )
}

function Dragon({ c }) {
  return (
    <>
      <Tower c={c} x={110} y={172} s={1.13} />
      <DragonSide c={c} />
      <g transform="translate(220 0) scale(-1 1)">
        <DragonSide c={c} />
      </g>
      <path d="M46 181L60 119L86 94H134L160 119L174 181L110 196Z" fill={c.stone} stroke-width="4" />
      <path
        d="M50 76L76 80L110 57L144 80L170 76L158 111L174 124L144 131L133 148H87L76 131L46 124L62 111Z"
        fill={c.stone}
        stroke="#2e193c"
        stroke-width="4"
      />
      <path d="M63 87L103 106L85 124ZM157 87L117 106L135 124Z" fill={c.deep} />
      <path
        d="M69 98L99 111Q77 126 69 98ZM151 98L121 111Q143 126 151 98Z"
        fill={c.fire}
        stroke="#ed3840"
        stroke-width="3"
      />
      <path d="M53 76L105 103L79 80L68 78L62 66ZM167 76L115 103L141 80L152 78L158 66Z" fill={c.roof} />
      <path d="M79 75L67 39L94 57L110 24L126 57L153 39L141 75L110 87Z" fill={c.trim} />
      <path d="M110 48L125 67L110 90L95 67Z" fill={c.roof} />
      <path d="M105 65L111 57" stroke="#fff3ad" stroke-width="4" />
      <path d="M81 128L94 118L110 114L126 118L139 128L134 141H86Z" fill={c.deep} />
      <path d="M94 125L101 130M126 125L119 130" stroke={c.flag} stroke-width="5" />
      <Door c={c} s={1.16} />
      <path
        d="M21 188Q15 162 34 158Q58 151 68 184L59 193Z M199 188Q205 162 186 158Q162 151 152 184L161 193Z"
        fill={c.stone}
      />
      <path d="M71 131L92 142L82 167ZM149 131L128 142L138 167Z" fill={cream} />
      <path
        d="M19 187L31 169L34 190L46 166L52 192L60 170L70 194Z M201 187L189 169L186 190L174 166L168 192L160 170L150 194Z"
        fill={c.trim}
      />
    </>
  )
}

const types = [
  Boathouse,
  Mill,
  Books,
  Lighthouse,
  Forge,
  Watermill,
  Clock,
  School,
  Greenhouse,
  Arch,
  Market,
  Observatory,
  Citadel,
  Volcano,
  Palace,
  Dragon,
]
const ember = ['#fffca3', '#ffaf1e', '#ff4524']
const brass = ['#ffffbb', '#ffc438', '#d26a1e']

export const Building = memo(function Building({ kind = 0, w = 0, seed = 0, lit = false }) {
  const id = 'b' + useId().replace(/[^a-z0-9]/gi, '')
  const url = (name) => 'url(#' + id + name + ')'
  const theme = regions[w] || regions[0]
  const dragon = kind === 15
  const fortress = kind >= 12
  const dark = kind === 13 || dragon
  const odd = (seed & 1) === 1
  const roof = dragon
    ? ['#ff8355', '#c31f60', '#6b1141']
    : kind === 13
      ? ['#ffcc52', '#dc352a', '#862440']
      : seed % 5 === 2
        ? theme.alt
        : theme.roof
  const Art = types[kind] || Boathouse
  const c = {
    odd,
    lit,
    roof: url('r'),
    stone: url('s'),
    wall: url('w'),
    leaves: url('l'),
    light: lit || dark ? url('f') : url('g'),
    glass: url('g'),
    fire: url('f'),
    shade: theme.wall[2],
    flag: dragon ? '#ff4c2f' : theme.flag,
    cap: roof[0],
    deep: dark ? '#291d47' : roof[2],
    trim: url('t'),
    blossom: odd ? '#ff5188' : '#ffec8b',
    sprout: theme.leaves[0],
    leafInk: theme.leaves[2],
  }
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 220 220"
      width="100%"
      height="100%"
      fill="none"
      stroke={ink}
      stroke-width="2.6"
      stroke-linejoin="round"
      stroke-linecap="round"
      aria-label={buildingNames[kind]}
    >
      <defs>
        <Paint id={id} name="w" tones={theme.wall} />
        <Paint id={id} name="r" tones={roof} vertical />
        {(fortress || [0, 2, 4, 9].includes(kind)) && (
          <Paint id={id} name="s" tones={dark ? darkStone : towerStone} />
        )}
        {((!lit && !dark) || [0, 5, 8, 9, 11, 14].includes(kind)) && (
          <Paint id={id} name="g" tones={glass} vertical />
        )}
        <Paint id={id} name="t" tones={brass} />
        {(lit || dark) && <Paint id={id} name="f" tones={ember} vertical />}
        {!dark && <Paint id={id} name="l" tones={theme.leaves} vertical />}
      </defs>
      <ellipse cx="112" cy="188" rx="100" ry="17" fill="#251632" opacity=".23" stroke="none" />
      <path
        d="M21 178Q35 158 110 158Q197 161 200 181L193 191L111 202L28 190Z"
        fill={dark ? c.stone : c.leaves}
        stroke="none"
      />
      <Art c={c} />
      {!dragon && kind !== 9 && <Door c={c} s={fortress ? 1.1 : 0.98} />}
      <path d="M85 188H135L142 200H78Z" fill={c.wall} stroke-width="2" />
      <path d="M84 190H136" stroke={cream} stroke-width="2" />
      <path d="M82 194H138" stroke={c.shade} stroke-width="2.5" />
      {!dark && (
        <>
          {kind !== 5 && <Bush c={c} x={40} y={190} s={odd ? 0.94 : 0.76} />}
          <Bush c={c} x={180} y={190} s={odd ? 0.79 : 1.02} />
        </>
      )}
    </svg>
  )
})
