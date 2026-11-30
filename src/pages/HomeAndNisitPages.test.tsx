import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import th from '../locales/th/common.json'
import en from '../locales/en/common.json'
import { Layout } from '../components/Layout'
import { HomeOverviewPage } from './HomeOverviewPage'
import { VisitPage } from './VisitPage'
import { NisitPracticePage } from './NisitPracticePage'
import { getNextRovingTabIndex, parseNisitStudentId, parseSafeYouTubeEmbedUrl } from '../content/nisitPractice'
import { VISITOR_LANGUAGE_SESSION_KEY } from '../lib/language'

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  signed: vi.fn(),
  download: vi.fn(),
  filters: [] as Array<[string, string, unknown]>,
  rows: {} as Record<string, unknown[]>,
}))

vi.mock('../lib/supabase', () => ({
  supabaseClient: {
    from: mocks.from,
    storage: {
      from: () => ({
        createSignedUrl: mocks.signed,
        download: mocks.download,
      }),
    },
  },
}))

vi.mock('../lib/analytics', () => ({ trackUsageEvent: vi.fn(async () => {}) }))
vi.mock('../lib/auth', () => ({ useAuth: () => ({ session: null, profile: null, isLoading: false, signOut: vi.fn() }) }))
vi.mock('../lib/bioLinkImages', () => ({ getBioLinkImageUrl: () => null }))

const i18n = createInstance()
await i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'th',
  resources: { th: { translation: th }, en: { translation: en } },
  interpolation: { escapeValue: false },
})

function renderWithRouter(ui: React.ReactNode, initialEntries: string[] = ['/']) {
  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </I18nextProvider>,
  )
}

describe('nisitPractice helpers', () => {
  it('validates 7-digit student monk IDs between 4011001 and 6911060', () => {
    expect(parseNisitStudentId('6611018')).toEqual({
      valid: true,
      code: '6611018',
      thaiYear: '66',
      statusCode: '110',
      seatNumber: 18,
    })
    expect(parseNisitStudentId('4011001')?.valid).toBe(true)
    expect(parseNisitStudentId('6911060')?.valid).toBe(true)

    expect(parseNisitStudentId('661018')).toBeNull()
    expect(parseNisitStudentId('6611061')).toBeNull()
    expect(parseNisitStudentId('6611000')).toBeNull()
    expect(parseNisitStudentId('7011001')).toBeNull()
    expect(parseNisitStudentId('6612018')).toBeNull()
  })

  it('allows only HTTPS YouTube URLs for class video embedding', () => {
    expect(parseSafeYouTubeEmbedUrl('https://www.youtube.com/watch?v=F-0V8aYV1rQ')).toBe(
      'https://www.youtube-nocookie.com/embed/F-0V8aYV1rQ',
    )
    expect(parseSafeYouTubeEmbedUrl('https://youtu.be/F-0V8aYV1rQ')).toBe(
      'https://www.youtube-nocookie.com/embed/F-0V8aYV1rQ',
    )
    expect(parseSafeYouTubeEmbedUrl('http://youtube.com/watch?v=F-0V8aYV1rQ')).toBeNull()
    expect(parseSafeYouTubeEmbedUrl('javascript:alert(1)')).toBeNull()
    expect(parseSafeYouTubeEmbedUrl('https://evil.example/F-0V8aYV1rQ')).toBeNull()
  })

  it('computes roving tab indices for keyboard tablist navigation', () => {
    expect(getNextRovingTabIndex('ArrowRight', 4, 5)).toBe(0)
    expect(getNextRovingTabIndex('ArrowLeft', 0, 5)).toBe(4)
    expect(getNextRovingTabIndex('Home', 3, 5)).toBe(0)
    expect(getNextRovingTabIndex('End', 1, 5)).toBe(4)
    expect(getNextRovingTabIndex('Enter', 1, 5)).toBeNull()
  })
})

describe('Phase 1 Home, Visit and Nisit routes', () => {
  const createMemoryStorage = () => {
    const store = new Map<string, string>()
    return {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, String(value))
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => {
        store.clear()
      },
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      get length() {
        return store.size
      },
    }
  }

  beforeEach(async () => {
    vi.clearAllMocks()
    vi.stubGlobal('localStorage', createMemoryStorage())
    sessionStorage.clear()
    await i18n.changeLanguage('en')
    mocks.rows = {
      meditation_tracks: [
        {
          id: 'track-1',
          audio_storage_path: 'guided.mp3',
          speaker_name: 'MCU Instructor',
          duration_seconds: 326,
          source_language_code: 'en',
          meditation_track_translations: [
            {
              language_code: 'en',
              title: '5-Minute Guided Meditation',
              description: 'Introductory English track',
              transcript: 'It is time to take a mental coffee break.',
              subtitle_vtt_storage_path: 'en.vtt',
            },
          ],
        },
      ],
      bio_links: [],
      qa_items: [
        {
          id: 'qa-med-01',
          category: 'Meditation',
          qa_translations: [
            {
              language_code: 'en',
              question: 'Why do monks close their eyes gently?',
              short_answer: 'Closing the eyes softly helps rest visual distraction without strain.',
              detailed_answer: null,
            },
            {
              language_code: 'th',
              question: 'ทำไมจึงแนะนำให้หลับตาเบา ๆ',
              short_answer: 'เพื่อพักการรับรู้ทางสายตาและให้ใจรวมอย่างสบายไม่ตึงเครียด',
              detailed_answer: null,
            },
          ],
        },
      ],
    }
    mocks.filters = []
    mocks.from.mockImplementation((table: string) => {
      const builder = {
        select: () => builder,
        eq: (column: string, value: unknown) => {
          mocks.filters.push([table, column, value])
          return builder
        },
        order: async () => ({ data: mocks.rows[table] ?? [], error: null }),
      }
      return builder
    })
    mocks.signed.mockResolvedValue({ data: { signedUrl: 'https://example.org/guided.mp3' }, error: null })
    mocks.download.mockResolvedValue({
      data: {
        text: async () =>
          'WEBVTT\n\n00:00.000 --> 00:08.000\nIt is time to take a mental coffee break.\n\n00:08.000 --> 00:15.000\nLet us adjust sitting posture.',
      },
      error: null,
    })
  })

  afterEach(cleanup)

  it.each(['vocab', 'drills', 'cockpit', 'videos', 'cards'])('shows only English in student module %s', async (tab) => {
    await i18n.changeLanguage('en')
    const {container} = renderWithRouter(<NisitPracticePage />, [`/nisit?tab=${tab}`])
    await waitFor(() => expect(container.querySelector('h1')).toBeTruthy())
    fireEvent.click(container.querySelector(`#tab-${tab}`)!)
    expect(container.querySelector(`#panel-${tab}`)).toBeTruthy()
    expect(container.textContent).not.toMatch(/[\u0E00-\u0E7F]/)
  })

  it('HomeOverviewPage unifies / and /visit without exposing /nisit publicly to visitors', async () => {
    const { container } = renderWithRouter(<HomeOverviewPage />)
    expect(screen.getByRole('heading', { name: /เลือกภาษา \/ Choose language/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'English' }))

    expect(await screen.findByRole('heading', { name: 'MonkChat Guide' })).toBeInTheDocument()
    const shortcuts = screen.getByRole('navigation', { name: 'Home shortcuts' })
    expect(shortcuts.querySelectorAll('a')).toHaveLength(5)
    expect(container.querySelector('a[href="/nisit"]')).toBeNull()
    expect(screen.queryByRole('link', { name: /Student Training|Student Monks|พระนิสิต/i })).not.toBeInTheDocument()
  })

  it('places the same account controls inside the student phone drawer and preserves unfinished profile input', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    // JSDOM has no rendered scroll target; real viewport scrolling is checked in browser.
    vi.stubGlobal('requestAnimationFrame', vi.fn().mockReturnValue(1))
    const media = {matches:true, addEventListener:vi.fn(), removeEventListener:vi.fn()}
    vi.stubGlobal('matchMedia', () => media)
    try {
      const {container} = renderWithRouter(<Routes><Route path="/" element={<Layout />}><Route path="nisit" element={<NisitPracticePage />} /></Route></Routes>, ['/nisit'])
      expect(container.querySelector('header')).toHaveTextContent('Monk Chat Practice')
      expect(container.querySelector('#nisit-phone-account-slot .training-account-menu')).not.toBeNull()
      expect(container.querySelector('.training-account-bar .training-account-menu')).toBeNull()
      fireEvent.click(screen.getByRole('button', {name:'Open account menu'}))
      const menu=screen.getByRole('region', {name:'Account menu'})
      expect(within(menu).queryByRole('button', {name:'Practice Games'})).not.toBeInTheDocument()
      expect(within(menu).getByLabelText('Password')).toHaveAttribute('type','password')
      fireEvent.click(screen.getByRole('button', {name:'Enter ID & Name'}))
      fireEvent.change(screen.getByLabelText(/Name & Dharma Name/i), {target:{value:'Unsubmitted draft'}})
      fireEvent.click(screen.getByRole('button', {name:'Close account menu'}))
      fireEvent.click(screen.getByRole('button', {name:'Open account menu'}))
      expect(screen.getByLabelText(/Name & Dharma Name/i)).toHaveValue('Unsubmitted draft')
      fireEvent.click(screen.getByRole('button', {name:'Close account menu'}))
      fireEvent.click(screen.getByRole('button', {name:'Open Practice Games'}))
      expect(screen.getByRole('heading', {level:1})).toHaveTextContent('Practice Games')
      expect(screen.getByRole('button', {name:'Open account menu'})).toBeInTheDocument()
      expect(container.querySelector('.nisit-phone-drawer nav')).toBeNull()
    } finally { cleanup(); vi.unstubAllGlobals() }
  })
  it('Layout keeps 5 visitor shortcuts persistent on sub-pages, keeps chatbot in header, and hides /nisit links publicly', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    sessionStorage.setItem(VISITOR_LANGUAGE_SESSION_KEY, 'en')
    const { container } = renderWithRouter(
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route path="activities" element={<div>Subpage body</div>} />
          <Route path="meditation" element={<div>Meditation body</div>} />
        </Route>
      </Routes>,
      ['/meditation'],
    )

    expect(container.querySelector('a[href="/nisit"]')).toBeNull()
    expect(container.querySelector('a[href="/admin/login"]')).toBeNull()
    const bar = screen.getByRole('navigation', { name: 'Visitor quick shortcuts' })
    expect(bar.querySelectorAll('a')).toHaveLength(5)
    expect(within(bar).getByRole('link', { name: 'Meditate', current: 'page' })).toHaveAttribute('href', '/meditation')

    const header = screen.getByRole('banner')
    const chatButton = header.querySelector('button[aria-controls="reviewed-chatbot-panel"]')
    expect(chatButton).not.toBeNull()
    fireEvent.click(chatButton as HTMLButtonElement)
    const dialog = await screen.findByRole('dialog', { name: 'Ask the chatbot' })
    expect(dialog).toBeInTheDocument()
    fireEvent.keyDown(dialog, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Ask the chatbot' })).not.toBeInTheDocument())
  })

  it('VisitPage renders only core home sections plus the official contact banner', async () => {
    sessionStorage.setItem(VISITOR_LANGUAGE_SESSION_KEY, 'en')
    renderWithRouter(<VisitPage />)

    expect(await screen.findByRole('heading', { name: 'Location & map' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What to expect' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atmosphere & surroundings' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Official Contact & Announcements' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /MonkChat Ayutthaya/i })).toHaveAttribute(
      'href',
      'https://web.facebook.com/MonkChatAyutthaya/',
    )
    expect(screen.getByRole('button', { name: 'Ask the Chatbot' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'How to start in three gentle steps' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Meditation sanctuaries & places to stay' })).not.toBeInTheDocument()
  })

  it('keeps all five modules reachable with arrow keys, Home and End', async () => {
    renderWithRouter(<NisitPracticePage />)
    const tabs = screen.getAllByRole('tab').filter(tab => tab.id.startsWith('tab-'))
    expect(tabs).toHaveLength(5)
    const first = screen.getByRole('tab', { name: /Vocabulary/ })
    first.focus()
    fireEvent.keyDown(first, { key: 'End' })
    const last = screen.getByRole('tab', { name: /Thank-you Card/ })
    expect(last).toHaveFocus()
    expect(last).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', last.id)
    fireEvent.keyDown(last, { key: 'ArrowDown' })
    expect(first).toHaveFocus()
    fireEvent.keyDown(first, { key: 'ArrowUp' })
    expect(last).toHaveFocus()
    fireEvent.keyDown(last, { key: 'Home' })
    expect(first).toHaveFocus()
    expect(first).toHaveAttribute('aria-selected', 'true')
  })
  it('changes the scene banner with the selected module and keeps account actions tucked away', () => {
    renderWithRouter(<NisitPracticePage />)
    expect(screen.getByRole('heading', {level:1})).toHaveTextContent('Vocabulary')
    const account = screen.getByLabelText('Account').closest('details')
    expect(account).not.toHaveAttribute('open')
    fireEvent.click(screen.getByRole('tab', {name:/Practice Games/}))
    expect(screen.getByRole('heading', {level:1})).toHaveTextContent('Practice Games')
    fireEvent.click(screen.getByRole('tab', {name:/Videos & Resources/}))
    expect(screen.getByRole('heading', {level:1})).toHaveTextContent('Videos & Resources')
    fireEvent.click(screen.getByLabelText('Account'))
    expect(account).toHaveAttribute('open')
    expect(screen.getByLabelText('Password')).toHaveAttribute('type','password')
    fireEvent.keyDown(screen.getByLabelText('Account'), {key:'Escape'})
    expect(account).not.toHaveAttribute('open')
  })
  it('NisitPracticePage supports student profile validation and all 5 learning modules', async () => {
    renderWithRouter(<NisitPracticePage />)
    expect(screen.getByRole('heading', { name: 'Vocabulary', level: 1 })).toBeInTheDocument()

    // Student ID validation
    fireEvent.click(screen.getByLabelText('Account'))
    fireEvent.click(screen.getByRole('button', { name: 'Enter ID & Name' }))
    fireEvent.change(screen.getByLabelText(/7-digit Student ID/i), { target: { value: '661018' } })
    fireEvent.change(screen.getByLabelText(/Name & Dharma Name/i), { target: { value: 'Phra Somchai' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save on this device' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/4011001–6911060/)

    fireEvent.change(screen.getByLabelText(/7-digit Student ID/i), { target: { value: '6611018' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save on this device' }))
    expect(screen.getByText(/Cohort Year 66 · Code 110 · Seat 18/)).toBeInTheDocument()

    // Tab 1: Vocab cards
    const practiceBtns = screen.getAllByRole('button', { name: 'Mark practiced' })
    fireEvent.click(practiceBtns[0])
    expect(screen.getByText('1 / 8')).toBeInTheDocument()

    // Tab 2: Synchronized Audio & Live Script
    fireEvent.click(screen.getByRole('tab', { name: /Videos & Resources/i }))
    fireEvent.click(screen.getByText('Audio & guiding script practice'))
    expect(await screen.findByLabelText('Student audio player: 5-Minute Guided Meditation')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('Let us adjust sitting posture.')).toBeInTheDocument())

    // Tab 3: Videos & Resources with safe YouTube check
    fireEvent.click(screen.getByRole('tab', { name: /Videos & Resources/i }))
    fireEvent.change(screen.getByLabelText('YouTube video URL'), { target: { value: 'https://evil.example/video' } })
    fireEvent.click(screen.getByRole('button', { name: 'Load video' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/valid https:\/\/youtube\.com/i)
    fireEvent.change(screen.getByLabelText('YouTube video URL'), {
      target: { value: 'https://www.youtube.com/watch?v=F-0V8aYV1rQ' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Load video' }))
    expect(screen.getByTitle('Student meditation listening practice video')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/F-0V8aYV1rQ',
    )

    // Tab 4: Verified Q&A Flashcards
    fireEvent.click(screen.getByRole('tab', { name: /Phrases & Tools/i }))
    fireEvent.click(screen.getByText('Q&A practice library'))
    expect(await screen.findByRole('heading', { name: 'Why do monks close their eyes gently?' })).toBeInTheDocument()
    expect(mocks.filters).toContainEqual(['qa_items', 'verification_status', 'verified'])
    expect(mocks.filters).toContainEqual(['qa_items', 'is_published', true])
    fireEvent.click(screen.getByRole('button', { name: 'Reveal verified answer' }))
    expect(
      screen.getByText('Closing the eyes softly helps rest visual distraction without strain.'),
    ).toBeInTheDocument()

    // Tab 5: Local Visitor Notes & Thank-You Card (Zero DB writes)
    fireEvent.click(screen.getByRole('tab', { name: /Thank-you Card/i }))
    fireEvent.change(screen.getByLabelText('Visitor name'), { target: { value: 'Elena' } })
    fireEvent.change(screen.getByLabelText(/Country or conversation note/i), { target: { value: 'Spain' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to local list' }))
    expect(screen.getByText('Today’s notes (1)')).toBeInTheDocument()
    expect(screen.getByLabelText('Thank-You Card preview')).toHaveTextContent('Elena')
    expect(screen.getByLabelText('Thank-You Card preview')).toHaveTextContent('Guided by Phra Somchai (6611018)')

    fireEvent.click(screen.getByRole('button', { name: 'Clear device notes' }))
    expect(screen.getByText('Today’s notes (0)')).toBeInTheDocument()
  })
})
