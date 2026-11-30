import { postcardPalettes, type PostcardPaletteId } from '../../content/thankYouPostcard'
export function PostcardGardenScene({ palette }: { palette: PostcardPaletteId }) {
  const p = postcardPalettes.find(item => item.id === palette) ?? postcardPalettes[0]
  return <g>
        <path d="M40 380V184C40-34 940-34 940 184v196Z" fill={p.sky} />
        <circle cx="741" cy="104" r="56" fill="#edc570" />
        <path d="M256 80q-22-26-41-3-32-13-38 15h118q-6-27-39-12M545 69q-21-22-39-2-28-11-34 14h105q-7-24-32-12" fill="#fffdf6" opacity=".9" />
        <g fill="#ce9a7d" stroke="#b77d61" strokeWidth="2" strokeLinejoin="round">
          <path d="M417 318V169h86v149Z" /><path d="m410 170 50-94 50 94Z" />
          <path d="m435 126 25-92 25 92Z" /><path d="M450 62h20V17h-20Z" />
          <path d="M404 233h112v17H404Zm-7 59h126v26H397Z" />
        </g>
        <path d="M443 295v-54q17-24 34 0v54Z" fill="#835a49" />
        <path d="M436 182h47m-47 19h47m-55 67h19m32 0h19m-44-111h12" stroke="#e5bda2" strokeWidth="5" strokeLinecap="round" />
        <path d="M154 344q16-104 11-193M853 345q-14-106-11-204" stroke="#9b8561" strokeWidth="17" fill="none" strokeLinecap="round" />
        <path d="m163 222-47-47m48 20 48-57m630 69-44-52m44 78 42-42" stroke="#9b8561" strokeWidth="8" fill="none" strokeLinecap="round" />
        <g fill={p.leaf}>
          <ellipse cx="116" cy="138" rx="76" ry="64" /><ellipse cx="200" cy="111" rx="75" ry="73" />
          <ellipse cx="111" cy="220" rx="58" ry="50" /><ellipse cx="224" cy="188" rx="58" ry="62" />
          <ellipse cx="815" cy="116" rx="65" ry="67" /><ellipse cx="887" cy="165" rx="54" ry="65" />
        </g>
        <g fill="#fffdf6" opacity=".22"><ellipse cx="194" cy="82" rx="41" ry="25" /><ellipse cx="804" cy="95" rx="28" ry="20" /></g>
        <ellipse cx="490" cy="365" rx="451" ry="52" fill="#c4d9b1" />
        <path d="M60 376q43-73 80 0m625 4q43-87 86 0m-668 0q28-55 59 0" fill={p.leaf} opacity=".65" />
        {/* Gentle, respectful seated figures at the conversation table. */}
        <path d="M293 350v-97q0-33 41-33t41 33v97Z" fill="#6b9b96" />
        <circle cx="334" cy="200" r="35" fill="#eac6a5" />
        <path d="M301 196q-9-53 33-44 42-3 34 44l-16-24q-29 17-51 24Z" fill="#67615a" />
        <path d="M323 206q10 9 21 0" stroke="#a37960" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="m321 270 62 18 23-23" stroke="#eac6a5" strokeWidth="15" fill="none" strokeLinecap="round" />
        <path d="M628 350v-94q0-37 41-37t41 37v94Z" fill="#db9453" />
        <path d="m651 226 47 123h-70v-94q0-22 23-29Z" fill="#edb16f" />
        <circle cx="670" cy="199" r="35" fill="#eac6a5" />
        <path d="M659 204q10 9 21 0" stroke="#a37960" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="m653 271-59 17-23-24" stroke="#eac6a5" strokeWidth="15" fill="none" strokeLinecap="round" />
        <path d="M280 310h100m-91 0v52m82-52v52m243-52h100m-91 0v52m82-52v52" stroke="#a88c67" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M433 291h114m-57 0v73" stroke="#a88c67" strokeWidth="9" strokeLinecap="round" />
        <rect x="455" y="267" width="17" height="23" rx="5" fill="#fffdf6" /><rect x="514" y="267" width="17" height="23" rx="5" fill="#fffdf6" />
        <path d="M400 194q35-43 70-5" fill="none" stroke={p.accent} strokeWidth="4" strokeLinecap="round" strokeDasharray="3 10" />
        <path d="m460 178 12 12-16 4" stroke={p.accent} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g fill={p.petal}><circle cx="188" cy="354" r="9" /><circle cx="788" cy="350" r="8" /><circle cx="745" cy="374" r="7" /></g>
        <path d="m218 362 4-19m-8 10h16m535-33 4-19m-8 10h16" stroke="#fffdf6" strokeWidth="4" strokeLinecap="round" />
  </g>
}
export function PostcardGarden({ palette }: { palette: PostcardPaletteId }) {
  return <svg viewBox="0 0 980 430" aria-hidden="true"><PostcardGardenScene palette={palette} /></svg>
}
