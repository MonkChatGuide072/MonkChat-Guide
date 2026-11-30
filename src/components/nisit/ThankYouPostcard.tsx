import { PostcardGardenScene } from './PostcardGarden'
import { forwardRef } from 'react'

import { postcardPalettes, wrapPostcardText, type PostcardPaletteId } from '../../content/thankYouPostcard'

interface PostcardProps {
  visitor: string
  monk: string
  date: string
  message: string
  translation?: string
  palette: PostcardPaletteId
}

/** A single SVG is used for the live preview and PNG export so both stay identical. */
export const ThankYouPostcard = forwardRef<SVGSVGElement, PostcardProps>(function ThankYouPostcard(
  { visitor, monk, date, message, translation, palette }, ref,
) {
  const p = postcardPalettes.find((item) => item.id === palette) ?? postcardPalettes[0]
  const nameLines = wrapPostcardText(visitor, 28)
  const englishLines = wrapPostcardText(message, 43)
  const thaiLines = translation ? wrapPostcardText(translation, 48) : []
  const guideLines = monk.trim() ? wrapPostcardText(`Guided by ${monk.trim()}`, 45) : []
  const nameFont = Math.min(nameLines.length > 2 ? 38 : 60, 900 / Math.max(...nameLines.map((line) => Array.from(line).length * .95), 1))
  const englishY = 385 + nameLines.length * 49
  const thaiY = englishY + englishLines.length * 43 + 25
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000"
      className="monkchat-postcard" role="img" aria-label={`Ayutthaya Monk Chat thank-you postcard for ${visitor}`}
      style={{ fontFamily: 'Tahoma, Arial, sans-serif' }}>
      <rect width="1600" height="1000" rx="40" fill="#fffaf1" />
      <path d="M1000 0h600v1000H1000q-95-150-35-320t-8-320Q895 150 1000 0Z" fill={p.paper} />
      <ellipse cx="1260" cy="450" rx="290" ry="300" fill={p.sky} />
      <circle cx="1360" cy="230" r="84" fill={p.petal} opacity=".65" />
      <path d="M0 850q260-65 555 0t590-5 455-25v180H0Z" fill={p.paper} />
      <path d="M0 900q360-65 705 0t895-20v120H0Z" fill={p.leaf} opacity=".1" />
      <text x="115" y="115" fill={p.dark} fontSize="24" letterSpacing="5">AYUTTHAYA MONK CHAT</text>
      <rect x="115" y="150" width="56" height="4" rx="2" fill={p.accent} />
      <text x="108" y="302" fill={p.dark} fontFamily="Georgia, serif" fontStyle="italic" fontSize="152">Thank you.</text>
      <path d="m779 223 5-17m-14 9h23m-5 31 3-9m-8 5h13" stroke={p.accent} strokeWidth="3" strokeLinecap="round" />
      {/* An illustrated temple garden, not a photograph or a record of participation. */}
      <g transform="translate(810 395) scale(.76)"><PostcardGardenScene palette={palette} /></g>

      <text x="120" y="357" fill={p.accent} fontSize="20" letterSpacing="2">A LITTLE MEMORY FOR</text>
      <text x="117" y="413" fontSize={nameFont} fontWeight="600" fill={p.dark}>
        {nameLines.map((line,i)=><tspan key={i} x="117" dy={i ? 49 : 0}>{line}</tspan>)}
      </text>
      <text x="120" y={englishY + 50} fill="#4b635b" fontSize="31">
        {englishLines.map((line,i)=><tspan key={i} x="120" dy={i ? 43 : 0}>{line}</tspan>)}
      </text>
      {thaiLines.length > 0 && <text x="120" y={thaiY + 50} fill="#768377" fontSize="24">
        {thaiLines.map((line,i)=><tspan key={i} x="120" dy={i ? 35 : 0}>{line}</tspan>)}
      </text>}
      <text x="1200" y="795" textAnchor="middle" fill={p.dark} fontFamily="Georgia, serif" fontStyle="italic" fontSize="31">A little moment of peace.</text>
      <text x="120" y="886" fill={p.dark} fontSize="22">
        {guideLines.map((line,i)=><tspan key={i} x="120" dy={i ? 27 : 0}>{line}</tspan>)}
      </text>
      <text x="120" y="953" fill={p.dark} fontSize="22">Wat Mahathat, Ayutthaya</text>
      <text x="1480" y="953" textAnchor="end" fill={p.dark} fontSize="22">{date}</text>
    </svg>
  )
})
