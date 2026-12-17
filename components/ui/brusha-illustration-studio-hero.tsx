'use client'

/**
 * Brusha: an illustrated studio hero. A coral line draws the wordmark and flies it into the navbar, a paper-textured
 * meadow scene sways on its own, the sun's eyes follow the cursor and the girl's sweater changes colour on hover.
 *
 * Dependencies: motion (motion/react), lucide-react
 * Fonts: Archivo (800, variable width) for the headline and Figtree (400-700).
 */

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentType, CSSProperties, ReactNode, RefObject, SVGProps } from 'react'
import { animate, AnimatePresence, domAnimation, LazyMotion, m, MotionConfig, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { MotionStyle, TargetAndTransition, Transition, Variants } from 'motion/react'
import { ArrowRight, Menu, X } from 'lucide-react'

const cn = (...classes: Array<string | false | null | undefined | Array<string | false | undefined>>): string =>
  classes.flat().filter(Boolean).join(' ')

export interface BrushaImage {
  src: string
  alt: string
  width: number
  height: number
}

export interface BrushaCta {
  label: string
  href: string
}

export interface BrushaProps {
  brand?: string
  logo?: BrushaImage
  girl?: BrushaImage & { hoverSrc: string }
  navLinks?: Array<{ label: string; href: string }>
  copy?: {
    headline: string[]
    description: string[]
    navCta: BrushaCta
    primaryCta: BrushaCta
    secondaryCta: BrushaCta
  }
  reducedMotion?: boolean
  className?: string
}

const NAV_INTRO = {
  centreScale: { desktop: 2.8, mobile: 2.2 },
  line: { delay: 0.3, duration: 0.9 },
  transform: { start: 1.2, duration: 1.5 },
  letterDuration: 0.5,
  letterAt: [0.22, 0.44, 0.54, 0.67, 0.79, 0.91],
  move: { delay: 3.2, duration: 1.2 },
  links: { start: 4.1, stagger: 0.09 },
  cta: 4.4,
  done: 4.6,
  letterEdges: [0, 126, 197, 298, 388, 489, 600]
}

const INTRO_START = 4.4
const EASE = [0.22, 1, 0.36, 1] as const

const INTRO = {
  duration: 0.75,
  nav: 0,
  headline: [INTRO_START + 0.08, INTRO_START + 0.15],
  description: INTRO_START + 0.26,
  cta: INTRO_START + 0.34,
  artworkStart: INTRO_START + 0.36,
  artworkStagger: 0.02,
  figure: INTRO_START + 0.6,
  sun: { delay: INTRO_START + 0.3, duration: 1.3, from: -260 },
  detailStart: INTRO_START + 0.68,
  detailStagger: 0.06
}

const GAZE = {
  sunEyeX: 7,
  sunEyeY: 4,
  eyeSpring: { stiffness: 170, damping: 26, mass: 0.6 }
}

const ILLUSTRATION_FRAME = { width: 1424, height: 457 }

type IllustrationSlotType = { x: number; y: number; w: number; rotate?: number; flip?: boolean }

const ILLUSTRATION_LAYOUT = {
  groundBack: { x: 0, y: 0, w: 1424 },
  waves: { x: 0, y: 0, w: 1424 },
  ground: { x: 0, y: 0, w: 1424 },
  yellowCircle: { x: 1206, y: 96, w: 104 },
  star: { x: 1144, y: 56, w: 66 },
  rightPlant: { x: 1276, y: -4, w: 150 },
  leftPlants: { x: 180, y: 156, w: 300 },
  centerLeaves: { x: 728, y: 250, w: 160 },
  bird: { x: 866, y: 50, w: 190 },
  birdTrail: { x: 982, y: 110, w: 206 },
  rightPlants: { x: 1000, y: 146, w: 300, flip: true },
  girl: { x: 520, y: 34, w: 260 },
  grass: { x: 430, y: 310, w: 1710 },
  pinkFlowerStone: { x: 653, y: 318, w: 142 },
  whiteFlowersStone: { x: 766, y: 316, w: 164 },
  whiteFlowersRight: { x: 1078, y: 258, w: 150 },
  pinkFlowerRight: { x: 1186, y: 302, w: 132 },
  meadowFlowers: { x: -240, y: 0, w: 1904 },
  sun: { x: -24, y: 160, w: 248 },
  eyeCard: { x: 12, y: 304, w: 184, rotate: -11 },
  whiteFlowers: { x: 260, y: 252, w: 164 },
  smallFlowers: { x: 210, y: 396, w: 190 },
  pinkFlower: { x: 402, y: 306, w: 142 }
} satisfies Record<string, IllustrationSlotType>

interface BrushaContextValue {
  BRAND: string
  GIRL: BrushaImage & { hoverSrc: string }
  LOGO: BrushaImage
  NAV_LINKS: Array<{ label: string; href: string }>
  COPY: NonNullable<BrushaProps['copy']>
  REDUCED: boolean | undefined
}

const BrushaContext = createContext<BrushaContextValue | null>(null)

const useBrusha = () => {
  const value = useContext(BrushaContext)
  if (!value) throw new Error('Brusha parts must render inside <Brusha>')
  return value
}

const useReduce = () => {
  const { REDUCED } = useBrusha()
  const system = useReducedMotion()
  return REDUCED ?? system
}

type LoopType = { variants: Variants }

const LOOPS_RUN = 'run'
const LOOPS_REST = 'rest'
const LOOPS_STILL = 'still'

const idleLoop = (frames: string[], transition: Transition): LoopType => ({
  variants: {
    [LOOPS_RUN]: { transform: frames, transition },
    [LOOPS_REST]: { transform: frames[0], transition: { duration: 0 } },
    [LOOPS_STILL]: { transform: frames[0].replace(/-?\d+(\.\d+)?(?=px|deg)/g, '0'), transition: { duration: 0 } }
  }
})

const mirrorLoop = (from: string, to: string, transition: Transition): LoopType =>
  idleLoop([from, to, from], {
    ...transition,
    duration: (transition.duration ?? 0) * 2,
    repeat: Infinity,
    ease: ['easeInOut', 'easeInOut']
  })

const fillBox = (x: number, y: number) =>
  ({ transformBox: 'fill-box', transformOrigin: `${+(x * 100).toFixed(2)}% ${+(y * 100).toFixed(2)}%` }) as const

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const SETTLE: Transition = { duration: 0.45, ease: EASE_OUT }

const LEAF_SWAY: TargetAndTransition = { rotate: [0, 6, -5, 2, 0], transition: { duration: 1.1, ease: 'easeInOut' } }
const LEAF_ORIGIN = { originX: 0.5, originY: 1 }
const FLOWER_POP: TargetAndTransition = { scale: 1.1, transition: { duration: 0.35, ease: EASE_OUT } }
const SUN_POP: TargetAndTransition = { scale: 1.12, transition: { duration: 0.4, ease: EASE_OUT } }
const SUN_SPIN = idleLoop(['rotate(0deg)', 'rotate(360deg)'], { duration: 60, repeat: Infinity, ease: 'linear' })
const EYE_BLINK: TargetAndTransition = { scaleY: [1, 0.06, 1, 1, 0.06, 1], transition: { duration: 0.75, times: [0, 0.14, 0.32, 0.6, 0.74, 1], ease: 'easeInOut' } }
const STAR_POP: TargetAndTransition = { scale: 1.2, transition: { duration: 0.35, ease: EASE_OUT } }

const plantSway = (amp: number, seed: number): LoopType => {
  const lean = (deg: number) => `rotate(${deg}deg)`
  return mirrorLoop(seed % 2 ? lean(amp) : lean(-amp), seed % 2 ? lean(-amp) : lean(amp), {
    duration: 1 + (seed % 5) * 0.35,
    delay: (seed % 4) * 0.25
  })
}

const STAR_FLOAT = mirrorLoop('translateY(-4px)', 'translateY(4px)', { duration: 2.6 })
const BIRD_HOVER = mirrorLoop('translateY(-5px)', 'translateY(5px)', { duration: 2.6 })
const WING_FLAP = mirrorLoop('rotate(26deg)', 'rotate(-18deg)', { duration: 1.4 })
const WING_ORIGIN = fillBox(0.09, 0.9)
const TAIL_FLUTTER = mirrorLoop('rotate(-3deg)', 'rotate(3deg)', { duration: 0.9 })
const TAIL_ORIGIN = fillBox(0, 0.12)
const LEAF_BOX = fillBox(0.5, 1)
const BIRD_BOB: TargetAndTransition = { y: [0, -12, 3, -5, 0], transition: { duration: 1.3, ease: 'easeInOut' } }

const EMPTY_IMAGE = { src: '', alt: '', width: 1, height: 1 }

export const Brusha = ({
  brand = '',
  logo,
  girl,
  navLinks = [],
  copy = {
    headline: ['Media &', 'Creation'],
    description: ['Film, radio, hosting and digital storytelling.'],
    navCta: { label: 'Get in touch', href: 'contact.html' },
    primaryCta: { label: 'View productions', href: 'works.html' },
    secondaryCta: { label: 'The journey', href: 'intro.html' }
  },
  reducedMotion,
  className
}: BrushaProps) => {
  const value: BrushaContextValue = {
    BRAND: brand,
    GIRL: girl ?? { ...EMPTY_IMAGE, hoverSrc: '' },
    LOGO: logo ?? EMPTY_IMAGE,
    NAV_LINKS: navLinks,
    COPY: copy,
    REDUCED: reducedMotion
  }
  return (
    <BrushaContext.Provider value={value}>
      <LazyMotion features={domAnimation}>
        <div data-slot='brusha' className={className} style={{ width: '100%' }}>
          <section className='lm-card lm-grain bg-lm-card font-lm-sans text-lm-ink relative isolate flex w-full flex-col overflow-hidden antialiased'>
            <div className='lm-copy lm-pad-x relative z-10'>
              <h1 className='lm-headline flex flex-col'>
                {copy.headline.map(line => (
                  <span key={line} className='block'>{line}</span>
                ))}
              </h1>
              <p className='lm-description text-lm-body mt-4'>
                {copy.description.map(line => (
                  <span key={line} className='md:block'>{line} </span>
                ))}
              </p>
            </div>
          </section>
        </div>
      </LazyMotion>
    </BrushaContext.Provider>
  )
}

export default Brusha
