import { useState, useMemo } from 'react'
import {
  Search,
  Menu,
  X,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  BookOpen,
  Info,
} from 'lucide-react'
import { DOC_PAGES, type DocPage } from '../data/docs'
import { VantusLogo, InkBadge, XLogoIcon, GitHubLogoIcon } from './Icons'

const GROUPS: DocPage['group'][] = ['Overview', 'Yield & Tranches', 'Security', 'Legal & Brand']

interface DocsViewProps {
  initialSlug?: string
  onOpenApp?: () => void
  onOpenHome?: () => void
}

export function DocsView({ initialSlug = 'overview', onOpenApp, onOpenHome }: DocsViewProps) {
  const [slug, setSlug] = useState(() => {
    const hashSlug = window.location.hash.replace(/^#\/?/, '').replace(/^docs\/?/, '')
    return DOC_PAGES.some((p) => p.slug === hashSlug) ? hashSlug : initialSlug
  })
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const currentIdx = Math.max(
    0,
    DOC_PAGES.findIndex((p) => p.slug === slug)
  )
  const page = DOC_PAGES[currentIdx] ?? DOC_PAGES[0]
  const prevPage = currentIdx > 0 ? DOC_PAGES[currentIdx - 1] : null
  const nextPage = currentIdx < DOC_PAGES.length - 1 ? DOC_PAGES[currentIdx + 1] : null

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return DOC_PAGES
    return DOC_PAGES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.sections.some(
          (s) =>
            s.heading.toLowerCase().includes(q) ||
            s.paragraphs.some((para) => para.toLowerCase().includes(q))
        )
    )
  }, [search])

  const selectPage = (nextSlug: string) => {
    setSlug(nextSlug)
    setSidebarOpen(false)
    window.history.replaceState(null, '', `#${nextSlug}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1600)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfbf9] text-[#0d0d0f]">
      {/* GitBook-style Top Navbar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#0d0d0f]/10 bg-[#fcfbf9]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#0d0d0f]/12 text-[#0d0d0f] lg:hidden"
              aria-label="Toggle docs menu"
            >
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <a
              href="https://vantusfinance.app"
              onClick={(e) => {
                if (onOpenHome) {
                  e.preventDefault()
                  onOpenHome()
                }
              }}
              className="flex items-center gap-2.5 text-[#0d0d0f]"
            >
              <VantusLogo />
              <span className="rounded-sm bg-[#ecebe6] px-2 py-0.5 font-mono text-[11px] font-medium text-[#5b3df5]">
                Docs
              </span>
            </a>
          </div>

          {/* Search input */}
          <div className="relative hidden w-full max-w-sm md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66666c]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documentation…"
              className="h-9 w-full rounded-md border border-[#0d0d0f]/14 bg-[#f4f3ef] pl-9 pr-3 text-sm text-[#0d0d0f] placeholder:text-[#66666c] focus:border-[#5b3df5] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="https://vantusfinance.app"
              onClick={(e) => {
                if (onOpenHome) {
                  e.preventDefault()
                  onOpenHome()
                }
              }}
              className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-[#66666c] hover:text-[#0d0d0f]"
            >
              Website
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/vantusfinance/vantusfinance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Vantus Finance on GitHub"
              title="vantusfinance on GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#0d0d0f]/12 bg-[#fcfbf9] text-[#5c5c63] transition-colors hover:border-[#0d0d0f]/35 hover:text-[#0d0d0f]"
            >
              <GitHubLogoIcon className="h-4 w-4" />
            </a>
            <a
              href="https://x.com/Vantusfinance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Vantus on X"
              title="@Vantusfinance on X"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#0d0d0f]/12 bg-[#fcfbf9] text-[#5c5c63] transition-colors hover:border-[#0d0d0f]/35 hover:text-[#0d0d0f]"
            >
              <XLogoIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://vantusfinance.app/#app"
              onClick={(e) => {
                if (onOpenApp) {
                  e.preventDefault()
                  onOpenApp()
                }
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#0d0d0f] px-3.5 text-xs font-medium text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
            >
              Launch app
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[82%] flex-col border-r border-[#0d0d0f]/12 bg-[#fcfbf9] p-5 overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <VantusLogo />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1 text-[#66666c]"
                aria-label="Close docs menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative mb-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66666c]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search docs…"
                className="h-9 w-full rounded-md border border-[#0d0d0f]/14 bg-[#f4f3ef] pl-8 pr-3 text-xs focus:border-[#5b3df5] focus:outline-none"
              />
            </div>
            <SidebarNav groups={GROUPS} pages={filteredPages} activeSlug={page.slug} onSelect={selectPage} />
          </aside>
        </div>
      )}

      {/* 3-Column GitBook Body */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        {/* Left Sidebar (Desktop) */}
        <aside className="hidden w-64 shrink-0 border-r border-[#0d0d0f]/10 bg-[#f4f3ef]/45 px-5 py-7 lg:block">
          <div className="sticky top-24">
            <SidebarNav groups={GROUPS} pages={filteredPages} activeSlug={page.slug} onSelect={selectPage} />
          </div>
        </aside>

        {/* Main Documentation Content */}
        <main className="min-w-0 flex-1 px-5 py-8 sm:px-10 lg:px-14 lg:py-10">
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5b3df5]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{page.group}</span>
              <span className="text-[#66666c]">/</span>
              <span className="text-[#66666c]">{page.title}</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#0d0d0f] sm:text-4xl">
                {page.title}
              </h1>
              <InkBadge />
            </div>

            <p className="mt-3 border-b border-[#0d0d0f]/10 pb-6 text-base leading-relaxed text-[#66666c]">
              {page.subtitle}
            </p>

            {/* Page Sections */}
            <div className="mt-8 space-y-10">
              {page.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-24">
                  <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#0d0d0f]">
                    {sec.heading}
                  </h2>

                  <div className="mt-3 space-y-3 text-[0.96rem] leading-7 text-[#0d0d0f]/82">
                    {sec.paragraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  {sec.bullets && (
                    <ul className="mt-4 space-y-2.5 pl-1">
                      {sec.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-[0.95rem] leading-6 text-[#0d0d0f]/85">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5b3df5]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.table && (
                    <div className="mt-5 overflow-x-auto rounded-md border border-[#0d0d0f]/12 bg-white">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#0d0d0f]/10 bg-[#f4f3ef] text-xs font-semibold uppercase tracking-wider text-[#66666c]">
                            {sec.table.headers.map((h) => (
                              <th key={h} className="px-4 py-3">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#0d0d0f]/8">
                          {sec.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[#f4f3ef]/45">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 ${
                                    cIdx === 0
                                      ? 'font-medium text-[#0d0d0f]'
                                      : 'font-mono text-xs text-[#0d0d0f]/80'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {sec.code && (
                    <div className="mt-5 overflow-hidden rounded-md border border-[#0d0d0f]/15 bg-[#1b1b1e] text-[#dcdbd7]">
                      <div className="flex items-center justify-between border-b border-[#dcdbd7]/10 px-4 py-2 text-xs text-[#9e9d99]">
                        <span className="font-mono">{sec.code.label}</span>
                        <button
                          type="button"
                          onClick={() => copyText(sec.id, sec.code!.content)}
                          className="inline-flex items-center gap-1 hover:text-white"
                        >
                          {copiedKey === sec.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#4fc7bf]" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
                        <code>{sec.code.content}</code>
                      </pre>
                    </div>
                  )}

                  {sec.callout && (
                    <div className="mt-5 flex gap-3 rounded-md border border-[#5b3df5]/25 bg-[#5b3df5]/6 p-4">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5b3df5]" />
                      <div>
                        <div className="text-sm font-semibold text-[#0d0d0f]">
                          {sec.callout.title}
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[#66666c]">
                          {sec.callout.body}
                        </p>
                      </div>
                    </div>
                  )}
                </section>
              ))}
            </div>

            {/* Prev / Next Navigation */}
            <div className="mt-14 grid grid-cols-1 gap-3 border-t border-[#0d0d0f]/12 pt-6 sm:grid-cols-2">
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => selectPage(prevPage.slug)}
                  className="flex flex-col items-start rounded-md border border-[#0d0d0f]/12 bg-white p-4 text-left transition-colors hover:border-[#5b3df5]"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-[#66666c]">
                    <ChevronLeft className="h-3.5 w-3.5" /> Previous
                  </span>
                  <span className="mt-1 text-sm font-semibold text-[#0d0d0f]">
                    {prevPage.title}
                  </span>
                </button>
              ) : (
                <div />
              )}

              {nextPage && (
                <button
                  type="button"
                  onClick={() => selectPage(nextPage.slug)}
                  className="flex flex-col items-end rounded-md border border-[#0d0d0f]/12 bg-white p-4 text-right transition-colors hover:border-[#5b3df5]"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-[#66666c]">
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 text-sm font-semibold text-[#0d0d0f]">
                    {nextPage.title}
                  </span>
                </button>
              )}
            </div>
          </div>
        </main>

        {/* Right "On this page" TOC */}
        <aside className="hidden w-56 shrink-0 border-l border-[#0d0d0f]/8 px-5 py-10 xl:block">
          <div className="sticky top-24">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#66666c]">
              On this page
            </div>
            <ul className="mt-3 space-y-2 border-l border-[#0d0d0f]/10 pl-3 text-xs">
              {page.sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="block text-[#66666c] transition-colors hover:text-[#5b3df5]"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}

function SidebarNav({
  groups,
  pages,
  activeSlug,
  onSelect,
}: {
  groups: DocPage['group'][]
  pages: DocPage[]
  activeSlug: string
  onSelect: (slug: string) => void
}) {
  return (
    <nav className="space-y-6">
      {groups.map((g) => {
        const items = pages.filter((p) => p.group === g)
        if (items.length === 0) return null
        return (
          <div key={g}>
            <div className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#66666c]">
              {g}
            </div>
            <ul className="mt-2 space-y-0.5">
              {items.map((p) => {
                const active = p.slug === activeSlug
                return (
                  <li key={p.slug}>
                    <button
                      type="button"
                      onClick={() => onSelect(p.slug)}
                      className={`w-full rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                        active
                          ? 'bg-[#5b3df5]/10 font-semibold text-[#5b3df5]'
                          : 'text-[#0d0d0f]/80 hover:bg-[#0d0d0f]/5 hover:text-[#0d0d0f]'
                      }`}
                    >
                      {p.title}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}
