import { createElement as h, createContext } from 'preact'
import { useLayoutEffect, useRef } from 'preact/hooks'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  Play,
  Settings,
  BookOpen,
  Search,
  RotateCcw,
  Volume2,
  VolumeX,
  Anchor,
  Flag,
  Check,
  ChevronLast,
  Sparkles,
  Lock,
  Pause,
  Undo2,
  HelpCircle,
  GraduationCap,
  Trophy,
  Timer,
  Star,
  ShipWheel,
  Maximize,
  Minimize,
  X,
  Plus,
  Minus,
  Eye,
  EyeOff,
  ListChecks,
  RefreshCw,
  Download,
  Upload,
  CodeXml,
  Map,
  ClipboardList,
  Compass,
  MapPin,
  ArrowUp,
  RotateCw,
  Trash2,
  TriangleAlert,
  FileDown,
  BookMarked,
  Presentation,
  Printer,
  Terminal,
  CheckCircle2,
  House,
  Gamepad2,
  Pencil,
  ExternalLink,
  Crown,
  Keyboard,
  Users,
  Route,
  LightbulbOff,
} from 'lucide'
import confetti from 'canvas-confetti'
import img1 from './assets/view0.webp'
import img2 from './assets/view1.webp'
import img3 from './assets/view2.webp'
import img4 from './assets/view3.webp'
import kitty from './assets/cat.webp'
import click from './assets/click_002.mp3'
import right from './assets/confirmation_002.mp3'
import wrong from './assets/error_004.mp3'
import win from './assets/maximize_007.mp3'
import step from './assets/drop_003.mp3'
export const LabProgress = createContext(null)
export const maps = [img1, img2, img3, img4]
export const icons = {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  Play,
  Settings,
  BookOpen,
  Search,
  RotateCcw,
  Volume2,
  VolumeX,
  Anchor,
  Flag,
  Check,
  ChevronLast,
  Sparkles,
  Lock,
  Pause,
  Undo2,
  HelpCircle,
  GraduationCap,
  Trophy,
  Timer,
  Star,
  ShipWheel,
  Maximize,
  Minimize,
  X,
  Plus,
  Minus,
  Eye,
  EyeOff,
  ListChecks,
  RefreshCw,
  Download,
  Upload,
  CodeXml,
  Map,
  ClipboardList,
  Compass,
  MapPin,
  ArrowUp,
  RotateCw,
  Trash2,
  TriangleAlert,
  FileDown,
  BookMarked,
  Presentation,
  Printer,
  Terminal,
  CheckCircle2,
  House,
  Gamepad2,
  Pencil,
  ExternalLink,
  Crown,
  Keyboard,
  Users,
  Route,
  LightbulbOff,
}
export function I({ n, size = 20, fill = 'none', ...p }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      stroke-width="2.5"
      fill={fill}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      {...p}
    >
      {icons[n].map(([tag, a]) => h(tag, a))}
    </svg>
  )
}
export function Pic({ i, size, cls = '' }) {
  return (
    <i
      aria-hidden="true"
      class={'pic pic' + i + ' ' + cls}
      style={size ? { width: size + 'px', height: size + 'px' } : null}
    />
  )
}
export function Cat({ cls = '' }) {
  return <img draggable={false} class={'cat ' + cls} alt="小橘船长" src={kitty} />
}
export function Btn({ children, icon, c = 'soft', end, size, ...p }) {
  return (
    <button type="button" class={'btn ' + c} {...p}>
      {icon && <I size={size} n={icon} />}
      {children}
      {end && <I n={end} size={size} />}
    </button>
  )
}
export function Round({ n, title, go, cls = '' }) {
  return (
    <button type="button" title={title} aria-label={title} onClick={go} class={'round ' + cls}>
      <I n={n} size={23} />
    </button>
  )
}
export function Popup({ title, close, children, cls = '', pic }) {
  const el = useRef()
  useLayoutEffect(() => {
    const node = el.current
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      ref={el}
      class={'panel ' + cls}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      aria-label={title}
      onClick={(e) => {
        if (e.target === el.current) close()
      }}
    >
      <div class="paper">
        <header class="row">
          <h2 class="grow">
            {pic !== undefined && <Pic i={pic} size={46} />}
            {title}
          </h2>
          <Round n="X" go={close} title="关闭" />
        </header>
        <div class="stack content">{children}</div>
      </div>
    </dialog>
  )
}
export function Stars({ n = 0 }) {
  return (
    <span class="stars" aria-label={n + ' 颗星'}>
      {[1, 2, 3].map((j) => (
        <Pic key={j} i={5} cls={j > n ? 'empty' : ''} />
      ))}
    </span>
  )
}
export function Screen({ title, back, extra, children, cls = '', label = '返回' }) {
  return (
    <section class={'screen ' + cls}>
      <header class="strip row">
        <Round title={label} go={back} n="ArrowLeft" />
        <h2 class="grow">{title}</h2>
        {extra}
      </header>
      {children}
    </section>
  )
}
export function saveFile(name, text, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = /\.(json|csv)$/i.test(name) ? '自用版-' + name : name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
let soundOn = true
export function setSound(on) {
  soundOn = on
}
export function sound(k = 'click') {
  if (!soundOn) return
  const a = new Audio({ click, right, wrong, win, step }[k])
  a.volume = k === 'click' ? 0.18 : 0.38
  a.play().catch(() => {})
}
export function celebrate(big = false) {
  sound('win')
  confetti({
    particleCount: big ? 175 : 72,
    spread: 90,
    origin: { y: 0.64 },
    colors: ['#ffc01e', '#ff7146', '#39dbb7', '#188cff', '#fff5da'],
    disableForReducedMotion: true,
    zIndex: 500,
  })
}
export function Fullscreen() {
  return (
    <Round
      n="Maximize"
      title="切换全屏"
      go={() =>
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen?.().catch(() => {})
      }
    />
  )
}
