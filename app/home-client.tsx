'use client'

import { Button } from '@/components/ui/button'
import { remainingSeats, BOOKING_URL } from '@/lib/site-config'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useState, useEffect } from 'react'
import { Check, ArrowRight, PenTool, Target, X, Video, ArrowDown, ArrowUp, ArrowLeft, RefreshCcw } from 'lucide-react'
import Link from 'next/link'
import type { SeasonCopy } from '@/lib/season'
import { type Pack, yen, ENROLLMENT_FEE, TICKET_FEE } from '@/lib/pricing'
import { FloatingCTA } from '@/components/ui/floating-cta'
import { phrase } from '@/lib/phrase'

// トップページの「よくある質問」。表示とFAQPageの構造化データを、この1か所から作る。
// noSnippet: true の項目は検索スニペットに出さない設定（data-nosnippet）のため、構造化データにも含めない。
const homeFaqs: { question: string; answer: string; noSnippet?: boolean }[] = [
  {
    question: '教室はありますか？',
    answer: '教室はなく、完全オンラインです。面談・授業・添削のすべてをオンラインで行うため、お住まいの地域に関係なく、ご自宅から受講いただけます。',
  },
  {
    question: 'パソコンを持っていませんが、スマートフォンだけでも受講できますか？',
    answer: 'はい、問題ありません。佐藤塾はスマートフォン1台で、添削も指導もすべて受けられます。パソコンの有無は合否に関係しませんので、安心して始めてください。',
  },
  {
    question: 'なぜこれほど高い合格率が出せるのでしょうか？',
    answer: '塾長が一人ひとりの答案に目を通し、「なぜそう考えたのか？」に向き合うからです。表面的なテクニックではなく、SFC合格に必要な「独自性」と「思考力」を引き出し、実績ゼロからの逆転合格につなげます。',
  },
  {
    question: '入塾金はかかりますか？',
    answer: '「月額サブスクリプションプラン」をご契約の場合は、初回に入塾金として50,000円（税抜）をいただいております。今年度の入試に向けたプラン（「直前期パック」など）は、入試日までの総額に入塾金を含みます。回数制のプラン（「単発プラン（5回分）」など）は入塾金は不要です。月額プランはいつでも解約可能です。',
  },
  {
    question: '途中で他のプランに変更できますか？',
    answer: 'はい、状況に合わせて柔軟に対応できますので、お気軽にご相談ください。',
  },
]

// Section title with Keio blue decorative lines
function SectionTitle({ children, subtitle }: { children: React.ReactNode; subtitle?: string }) {
  return (
<div className="text-center mb-16 px-4">
  <div className="flex items-center justify-center gap-4 sm:gap-6 mb-6">
        <div className="h-px w-16 bg-[#002147]/60" />
        <div className="w-2 h-2 bg-[#002147] rotate-45" />
        <div className="h-px w-16 bg-[#002147]/60" />
      </div>
      <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary font-serif tracking-wide leading-snug text-balance">
        {children}
      </h3>
      {subtitle && (
        <p className="text-[#333333] mt-5 text-base md:text-lg leading-relaxed max-w-3xl mx-auto font-medium">{phrase(subtitle)}</p>
      )}
      <div className="flex items-center justify-center gap-6 mt-6">
        <div className="h-px w-16 bg-[#002147]/60" />
        <div className="w-2 h-2 bg-[#002147] rotate-45" />
        <div className="h-px w-16 bg-[#002147]/60" />
      </div>
    </div>
  )
}

// ロードマップの見出し（PC版は breakAfter の位置で改行。それぞれの行は長さをそろえる）
function StepTitle({ step }: { step: SeasonCopy['steps'][number] }) {
  const i = step.breakAfter ? step.title.indexOf(step.breakAfter) : -1
  if (i < 0) return <>{phrase(step.title)}</>
  const cut = i + step.breakAfter!.length
  return (
    <>
      <span className="lg:block">{phrase(step.title.slice(0, cut))}</span>
      <span className="lg:block">{phrase(step.title.slice(cut))}</span>
    </>
  )
}

export default function HomeClient({ season, pack, monthlyFee }: { season: SeasonCopy; pack: Pack | null; monthlyFee: number }) {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // 送信完了後、予約ボタンが画面外に出ないよう完了ボックスを画面上部へスクロール
  useEffect(() => {
    if (!isSubmitted) return undefined
    {
      // 「お申し込みが完了しました！」ブロックの先頭を固定ヘッダー直下へ（瞬時移動。レイアウト確定後に再補正）
      const go = () => {
        const el = document.getElementById('booking-complete')
        if (!el) return
        const top = el.getBoundingClientRect().top + window.scrollY - 100
        window.scrollTo({ top: Math.max(0, top), behavior: 'auto' })
      }
      go()
      const r = requestAnimationFrame(go)
      const t1 = setTimeout(go, 150)
      const t2 = setTimeout(go, 500)
      return () => { cancelAnimationFrame(r); clearTimeout(t1); clearTimeout(t2) }
    }
  }, [isSubmitted])
  const [formError, setFormError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    respondent: '',
    grade: '',
    plan: '',
    message: ''
  })

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setFormError('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'メール送信に失敗しました')
      }

      setIsSubmitted(true)

      // === GA4 コンバージョン（generate_lead）イベント送信 ===
      if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
        (window as any).gtag('event', 'generate_lead', {
          event_category: 'Contact',
          event_label: formData.plan || 'No Plan Selected'
        });
      }
      // ===================================================

      setFormData({
        name: '',
        email: '',
        phone: '',
        respondent: '',
        grade: '',
        plan: '',
        message: ''
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'エラーが発生しました')
      console.error('Form submission error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const href = (e.currentTarget as HTMLAnchorElement).href
    const targetId = href.substring(href.indexOf('#') + 1)

    if (targetId) {
      e.preventDefault()
      const targetElement = document.getElementById(targetId)

      if (targetElement) {
        const headerHeight = 80
        const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        })
      }
    }
  }

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["EducationalOrganization", "OnlineBusiness"],
        "@id": "https://www.sfc-satojuku.com/#organization",
        "name": "佐藤塾",
        "alternateName": ["慶應SFC専門塾 佐藤塾", "佐藤塾（慶應SFC専門のオンライン塾）"],
        "url": "https://www.sfc-satojuku.com",
        "description": `慶應SFC（総合政策・環境情報）の合格を目指す、教室を持たない完全オンラインの専門塾「佐藤塾」。AIやマニュアルに頼らない「一文単位の厳密な論理指導」と「最大毎日の赤ペン添削」で小論文を極めると同時に、英語や数学など他科目の学習計画も完全サポート。実績ゼロからの逆転合格へ、塾長が1on1で伴走します。${pack?.tickets ? "まずは無料の個別面談へ。" : "まずは無料の個別面談と、最大3回・1週間のお試し添削へ。"}`,
        "areaServed": { "@type": "Country", "name": "日本" },
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.sfc-satojuku.com/logo.png",
          "width": 512,
          "height": 512
        },
        "image": "https://www.sfc-satojuku.com/hero.jpg",
        "sameAs": ["https://x.com/Satojukudego"],
        "founder": {
          "@type": "Person",
          "name": "佐藤颯太",
          "jobTitle": "塾長",
          "description": "慶應義塾大学総合政策学部卒業生。6年間で39名のSFC合格者を輩出。"
        },
        "knowsAbout": ["慶應SFC対策", "一般入試小論文", "ロジカルライティング"],
        "priceRange": "¥¥¥"
      },
      {
        "@type": "WebSite",
        "@id": "https://www.sfc-satojuku.com/#website",
        "url": "https://www.sfc-satojuku.com",
        "name": "佐藤塾",
        "alternateName": ["慶應SFC専門塾 佐藤塾", "sfc-satojuku.com"],
        "publisher": { "@id": "https://www.sfc-satojuku.com/#organization" }
      },
      {
        "@type": "FAQPage",
        "@id": "https://www.sfc-satojuku.com/#faq",
        "mainEntity": homeFaqs
          .filter((faq) => !faq.noSnippet)
          .map((faq) => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": { "@type": "Answer", "text": faq.answer },
          })),
      }
    ]
  };

  return phrase(
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-slate-200">
          <img
            src="/hero.jpg"
            alt="Keio SFC Campus"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#002147]/95 via-[#002147]/90 to-[#002147]"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 text-center flex-1 flex flex-col justify-center pt-24 pb-12">

          {/* Hook Badge */}
          <div className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#C5A059] animate-pulse"></span>
            <span className="text-sm md:text-base font-bold text-white tracking-widest font-serif">慶應SFC（総合政策・環境情報）専門塾</span>
          </div>

          {/* Main Copy */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-8 font-serif tracking-wide leading-snug sm:leading-tight text-balance drop-shadow-lg animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
            <span className="block">{season.heroHeadline ?? `${season.start}でも、絶対に間に合わせる。`}</span>
            <span className="block">塾長が直接寄り添う1on1指導で掴む、</span>
            <span className="text-5xl sm:text-6xl md:text-7xl lg:text-[6.5rem] text-transparent bg-clip-text bg-gradient-to-r from-[#C5A059] to-[#D4AF37] drop-shadow-none block mt-4 leading-tight">SFC合格。</span>
          </h1>

          {/* Sub Copy */}
          <p className="text-base sm:text-lg md:text-xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed tracking-wide font-medium animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
            {season.heroSub ? (
              season.heroSub.map((line, i) => (
                <span key={i}>
                  {i > 0 && <br className="hidden md:block" />}
                  {line}
                </span>
              ))
            ) : (
              <>
                合格者の8割が、小論文未経験からのスタート。<br className="hidden md:block" />
                塾長があなたの答案に直接向き合うことで、<br className="hidden md:block" />残り期間での合格圏内に入ることを実現します。
              </>
            )}
          </p>

          {/* Enhanced CTA Area */}
          <div className="mb-16 relative w-full max-w-[540px] mx-auto animate-in fade-in slide-in-from-bottom-10 duration-700 delay-500">
            <div className="absolute -inset-2 bg-gradient-to-r from-[#C5A059]/30 to-[#800000]/30 blur-xl rounded-full opacity-70 animate-pulse"></div>

            <div className="relative flex flex-col items-center w-full">
              {!pack?.essayOnly && (
              <div className="mb-4 flex items-center justify-center gap-3 bg-[#002147]/90 border border-[#C5A059]/60 px-4 py-4 rounded-full backdrop-blur-md shadow-xl w-full">
                <span className="relative flex h-3.5 w-3.5 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500"></span>
                </span>
                <p className="text-white text-sm sm:text-base font-bold tracking-wider leading-snug text-center">
                  一人ひとりへの指導の質を守るため、<br className="sm:hidden md:block" />今年度の{pack?.essayOnly ? `「${pack.name}」` : '直前対策パック'}の受付は<span className="text-[#C5A059] text-lg sm:text-xl ml-1 border-b border-[#C5A059]">残り{remainingSeats}名</span>
                </p>
              </div>
              )}

              <a href="#contact-form" onClick={handleSmoothScroll} className="w-full block">
                <Button
                  size="lg"
                  className="w-full bg-[#800000] hover:bg-[#C5A059] text-white text-base sm:text-lg md:text-xl font-bold px-4 py-8 h-auto whitespace-normal shadow-[0_4px_24px_rgba(128,0,0,0.6)] hover:shadow-[0_8px_32px_rgba(197,160,89,0.5)] transition-all duration-300 hover:-translate-y-1 border border-white/20 rounded-full group"
                >
                  <span className="flex items-center justify-center gap-2 font-serif">
                    {pack?.tickets ? '無料の個別面談を予約する' : '個別面談 ＆ お試し添削を予約する'}
                    <ArrowRight className="w-6 h-6 ml-1 group-hover:translate-x-2 transition-transform" />
                  </span>
                </Button>
              </a>
              <p className="mt-4 text-sm md:text-base text-white/90 font-bold tracking-wide text-center leading-relaxed">
                申込後すぐに日時を選べて、メールの返信待ちなしで面談が確定。<br className="hidden sm:block" />
                <span className="text-[#C5A059]">24時間いつでも予約OK・オンライン約60分</span>
              </p>
            </div>
          </div>

          {/* Stats Section */}
          <div className="max-w-4xl mx-auto w-full">
            <div className="md:hidden flex flex-col items-center justify-center p-6 border border-[#C5A059] rounded-lg bg-[#C5A059]/10 backdrop-blur-sm shadow-lg mb-4">
              <p className="text-xs text-[#C5A059] mb-1 tracking-[0.2em] font-bold uppercase font-serif">2026年度 合格実績</p>
              <p className="text-6xl font-bold text-[#C5A059] tracking-tight" style={{ fontFamily: '"Noto Serif JP", serif', fontWeight: 700 }}>50<span className="text-2xl">%</span></p>
              <p className="text-sm text-[#D4AF37] mt-2 font-medium drop-shadow-[0_0_8px_rgba(0,33,71,1)]">(全受験生14名中7名が合格)</p>
            </div>

            <div className="grid grid-cols-2 gap-4 md:hidden">
              <div className="flex flex-col items-center justify-center p-4 border border-[#C5A059]/40 rounded-lg bg-white/5 backdrop-blur-sm">
                <p className="text-xs text-white/70 mb-1 tracking-[0.15em] font-medium font-serif">2026年度 受講継続率</p>
                <p className="text-4xl font-bold text-white" style={{ fontFamily: '"Noto Serif JP", serif', fontWeight: 700 }}>93<span className="text-lg ml-0.5">%</span></p>
              </div>
              <div className="flex flex-col items-center justify-center p-4 border border-[#C5A059]/40 rounded-lg bg-white/5 backdrop-blur-sm">
                <p className="text-xs text-white/70 mb-1 tracking-[0.15em] font-medium font-serif">6年間累計</p>
                <p className="text-4xl font-bold text-white" style={{ fontFamily: '"Noto Serif JP", serif', fontWeight: 700 }}>39<span className="text-lg ml-0.5">名</span></p>
              </div>
            </div>

            <div className="hidden md:grid md:grid-cols-3 gap-4">
              <div className="flex flex-col items-center justify-center p-6 border border-[#C5A059]/40 rounded-lg bg-white/5 backdrop-blur-sm">
                <p className="text-xs text-white/70 mb-2 tracking-[0.2em] font-medium uppercase font-serif">2026年度 受講継続率</p>
                <p className="text-6xl font-bold text-white" style={{ fontFamily: '"Noto Serif JP", serif', fontWeight: 700 }}>93<span className="text-2xl ml-1">%</span></p>
              </div>
              <div className="flex flex-col items-center justify-center p-8 border border-[#C5A059] rounded-lg bg-[#C5A059]/10 backdrop-blur-sm shadow-lg scale-110 -my-2 relative z-20">
                <p className="text-xs text-[#C5A059] mb-2 tracking-[0.2em] font-bold uppercase font-serif">2026年度 合格率</p>
                <p className="text-7xl font-bold text-[#C5A059] tracking-tight" style={{ fontFamily: '"Noto Serif JP", serif', fontWeight: 700 }}>50<span className="text-3xl">%</span></p>
                <p className="text-sm text-[#D4AF37] mt-3 font-medium text-balance drop-shadow-[0_0_8px_rgba(0,33,71,1)]">(全受験生14名中7名が合格)</p>
              </div>
              <div className="flex flex-col items-center justify-center p-6 border border-[#C5A059]/40 rounded-lg bg-white/5 backdrop-blur-sm">
                <p className="text-xs text-white/70 mb-2 tracking-[0.2em] font-medium uppercase font-serif">6年間累計</p>
                <p className="text-6xl font-bold text-white" style={{ fontFamily: '"Noto Serif JP", serif', fontWeight: 700 }}>39<span className="text-2xl ml-1">名</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="relative z-10 pb-8 flex flex-col items-center animate-pulse">
          <span className="text-white/60 text-xs tracking-[0.3em] mb-3 font-medium">SCROLL</span>
          <div className="w-px h-14 bg-gradient-to-b from-[#C5A059] via-white/30 to-transparent"></div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="relative py-28 px-4 bg-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, #002147 0px, #002147 1px, transparent 1px, transparent 8px)',
          }}
        />

        <div className="relative max-w-4xl mx-auto">
          <div className="text-center mb-20">
            <div className="w-12 h-px bg-[#002147] mx-auto mb-8" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#002147] font-serif tracking-wide leading-relaxed text-balance">
              「なんとなく書けている気」が一番危ない。<br />
              SFCの小論文で落ちる2つの理由
            </h2>
            <div className="w-12 h-px bg-[#002147] mx-auto mt-8" />
          </div>

          <div className="space-y-12 md:space-y-28">
            <div className="relative">
              <div className="md:hidden absolute -top-2 -left-2 opacity-[0.05] pointer-events-none">
                <span className="text-7xl font-bold text-[#800000] font-serif leading-none">01</span>
              </div>
              <div className="hidden md:flex gap-14">
                <div className="flex-shrink-0 w-32">
                  <span className="text-sm font-bold text-[#800000]/60 font-serif tracking-widest block mb-1">原因</span>
                  <span className="text-7xl font-bold text-[#800000]/20 font-serif leading-none block -mt-1">01</span>
                </div>
                <div className="border-l border-slate-200 pl-10 py-2 flex-1">
                  <h3 className="text-xl md:text-2xl font-bold text-[#002147] font-serif tracking-wide mb-4">
                    一般的な小論文の学習になってしまっているから
                  </h3>
                  <p className="text-[#333333] leading-loose text-base md:text-lg">
                    特定の型に当てはめることや初めから過去問に入るなど、複雑な内容や出題形式に対応できない形で学習をしてしまっているからです。ありきたりな言葉では合格ラインに届きません。
                  </p>
                </div>
              </div>
              <div className="md:hidden relative border-l-2 border-[#800000]/30 pl-5">
                <div className="text-xs font-bold text-[#800000] tracking-[0.2em] mb-2 font-serif">原因 01</div>
                <h3 className="text-lg font-bold text-[#002147] font-serif tracking-wide mb-3">
                  一般的な小論文の学習になってしまっているから
                </h3>
                <p className="text-[#333333] leading-relaxed text-sm">
                  特定の型に当てはめることや初めから過去問に入るなど、複雑な内容や出題形式に対応できない形で学習をしてしまっているからです。ありきたりな言葉では合格ラインに届きません。
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="md:hidden absolute -top-2 -left-2 opacity-[0.05] pointer-events-none">
                <span className="text-7xl font-bold text-[#800000] font-serif leading-none">02</span>
              </div>
              <div className="hidden md:flex gap-14">
                <div className="flex-shrink-0 w-32">
                  <span className="text-sm font-bold text-[#800000]/60 font-serif tracking-widest block mb-1">原因</span>
                  <span className="text-7xl font-bold text-[#800000]/20 font-serif leading-none block -mt-1">02</span>
                </div>
                <div className="border-l border-slate-200 pl-10 py-2 flex-1">
                  <h3 className="text-xl md:text-2xl font-bold text-[#002147] font-serif tracking-wide mb-4">
                    「書いて直す」絶対的な回数が足りないから
                  </h3>
                  <p className="text-[#333333] leading-loose text-base md:text-lg">
                    小論文は添削と反復が全てです。大手予備校の平均添削回数は週2回、個別塾でも週3.5回程度ですが、佐藤塾では平均5回、最大で毎日の添削を行っています。直前期の「待ち時間」は成長の妨げになります。
                  </p>
                </div>
              </div>
              <div className="md:hidden relative border-l-2 border-[#800000]/30 pl-5">
                <div className="text-xs font-bold text-[#800000] tracking-[0.2em] mb-2 font-serif">原因 02</div>
                <h3 className="text-lg font-bold text-[#002147] font-serif tracking-wide mb-3">
                  「書いて直す」絶対的な回数が足りないから
                </h3>
                <p className="text-[#333333] leading-relaxed text-sm">
                  小論文は添削と反復が全てです。大手予備校の平均添削回数は週2回、個別塾でも週3.5回程度ですが、佐藤塾では平均5回、最大で毎日の添削を行っています。直前期の「待ち時間」は成長の妨げになります。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Instructor Message Section */}
      <section className="py-24 px-4 bg-[#FAF9F6] border-t border-[#E5E7EB]">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="relative flex justify-center md:justify-start">
              {/* Principal's Profile Photo */}
              <div className="w-full max-w-[400px] aspect-[4/5] bg-white rounded-xl shadow-sm border border-slate-200 relative overflow-hidden p-2">
                <img
                  src="/og-image.png"
                  alt="佐藤塾 塾長 佐藤颯太"
                  className="w-full h-full object-cover rounded-lg grayscale-[10%]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-4 mb-8">
                <div className="h-px w-12 bg-[#800000]/40" />
                <span className="text-sm font-bold text-[#800000] tracking-widest font-serif">MESSAGE</span>
              </div>
  <h3 className="max-w-3xl text-[1.65rem] leading-[1.65] md:text-3xl md:leading-[1.55] lg:text-4xl lg:leading-[1.5] font-bold text-[#002147] mb-8 font-serif tracking-normal">
            <span className="block">SFCの小論文は、</span>
            <span className="block text-[#800000]">「事前に準備したアイデアや型」に<br className="hidden sm:block" />当てはめただけでは受かりません。</span>
            <span className="mt-4 block text-[1.65rem] leading-[1.55] md:text-3xl lg:text-4xl">あなたの泥臭い本音を<br className="hidden sm:block" />ぶつけてください。</span>
          </h3>
              <p className="text-base md:text-lg text-[#333333] mb-6 leading-relaxed">
                「文章が書けない」「すごい経験なんてない」。毎年のように、秋になると同じ不安を抱えた受験生がやってきます。私自身も最初からスラスラ書けたわけではありません。だからこそ、真っ白な原稿用紙を前にした時の苦しさも、壁の越え方も誰よりも知っています。
              </p>
              <p className="text-base md:text-lg text-[#333333] mb-6 leading-relaxed">
                どこかの参考書にあるような言葉や、AIが書いたような小論文はSFCには通用しません。必要なのは、あなたの中に眠る原体験を、徹底的な対話で言葉にする泥臭い作業です。
              </p>
              <p className="text-base md:text-lg text-[#333333] mb-8 leading-relaxed">
                佐藤塾は、私一人がすべての答案に向き合う小さな塾です。だからこそ、大手にはできない圧倒的な熱量とスピードで、あなたの「本当の魅力」を引き出します。
              </p>
              <p className="text-lg md:text-xl text-[#800000] mb-10 leading-relaxed font-bold font-serif inline-block" style={{ textDecoration: 'underline', textDecorationStyle: 'wavy', textUnderlineOffset: '6px' }}>
                SFC合格への最短距離を、私が直接、最後まで伴走します。
              </p>
              <div className="border-l-2 border-[#002147] pl-5 py-1">
                <p className="text-lg font-bold text-[#002147] font-serif tracking-wide">
                  佐藤 颯太
                </p>
                <p className="text-sm text-[#666666] mt-1">佐藤塾 塾長 / 慶應義塾大学 総合政策学部 卒業</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RE-DESIGNED: Daily Coaching Cycle */}
      <section className="py-28 px-4 bg-white border-t border-[#E5E7EB] relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23002147' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />

        <div className="max-w-6xl mx-auto relative z-10">
<SectionTitle>
              不安や迷いを残さない。<br className="hidden md:block" />塾長が完全密着する合格までの指導サイクル
            </SectionTitle>

          {/* PC版：3x3 グリッドによる絶対に崩れない（被らない）サイクルUI */}
          <div className="relative mt-16 hidden md:grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-x-2 lg:gap-x-4 gap-y-6 lg:gap-y-8 items-stretch max-w-6xl mx-auto">

            {/* --- 1段目 --- */}
            {/* 01 左上 */}
            <div className="bg-[#FAF9F6] rounded-2xl p-6 lg:p-8 border border-slate-200 shadow-sm flex flex-col justify-center relative hover:shadow-md transition-shadow h-full">
              <div className="flex items-center gap-3 lg:gap-4 mb-5 border-b border-slate-200 pb-4">
                <div className="w-10 h-10 bg-[#002147] rounded-full flex items-center justify-center text-white font-bold font-serif flex-shrink-0 text-sm lg:text-base">01</div>
                <h3 className="text-lg lg:text-xl font-bold text-[#002147] leading-snug">ご自身のペースで、<br className="hidden xl:block" />いつでも気軽にLINEで提出</h3>
              </div>
              <div className="flex-1">
                <p className="text-[#333333] text-sm lg:text-base leading-relaxed">小論文の答案や志望理由書が書けたら、スマートフォンからLINEでいつでも提出できます。<strong className="text-[#800000]">回数に制限はありません。</strong></p>
              </div>
            </div>

            {/* 矢印 01 -> 02 */}
            <div className="flex items-center justify-center">
              <ArrowRight className="w-8 h-8 lg:w-10 lg:h-10 text-[#C5A059] opacity-50" />
            </div>

            {/* 02 右上 */}
            <div className="bg-[#FAF9F6] rounded-2xl p-6 lg:p-8 border border-slate-200 shadow-sm flex flex-col justify-center relative hover:shadow-md transition-shadow h-full">
              <div className="flex items-center gap-3 lg:gap-4 mb-5 border-b border-slate-200 pb-4">
                <div className="w-10 h-10 bg-[#002147] rounded-full flex items-center justify-center text-white font-bold font-serif flex-shrink-0 text-sm lg:text-base">02</div>
                <h3 className="text-lg lg:text-xl font-bold text-[#002147] leading-snug">提出された答案は、塾長が<br className="hidden xl:block" />すぐに返却します</h3>
              </div>
              <div className="flex-1">
                <p className="text-[#333333] text-sm lg:text-base leading-relaxed">塾長がすべての答案に目を通し、考え方の癖を見抜きます。<strong className="text-[#800000]">24時間以内にフィードバック</strong>し、論理的に書く力を伸ばします。</p>
              </div>
            </div>

            {/* --- 2段目 --- */}
            {/* 矢印 04 -> 01 */}
            <div className="flex items-center justify-center">
              <ArrowUp className="w-8 h-8 lg:w-10 lg:h-10 text-[#C5A059] opacity-50" />
            </div>

            {/* 中央：四角い画像＆バッジ */}
            <div className="flex flex-col items-center justify-center w-[240px] lg:w-[320px] mx-auto py-2">
              <div className="w-full aspect-video rounded-xl overflow-hidden relative bg-white border border-slate-200 flex items-center justify-center mb-6 shadow-sm p-1">
                <img
                  src="/fv-coaching.jpg"
                  alt="佐藤塾 塾長とのオンライン1on1指導風景"
                  className="w-full h-full object-cover object-center rounded-lg grayscale-[10%]"
                />
              </div>
              <div className="bg-white border border-[#002147] text-[#002147] px-6 lg:px-8 py-3 rounded-full font-bold shadow-sm flex items-center justify-center gap-2 tracking-widest text-sm lg:text-base whitespace-nowrap">
                <RefreshCcw className="w-4 h-4 lg:w-5 lg:h-5 text-[#002147]" />
                対話と添削を何度も繰り返す
              </div>
            </div>

            {/* 矢印 02 -> 03 */}
            <div className="flex items-center justify-center">
              <ArrowDown className="w-8 h-8 lg:w-10 lg:h-10 text-[#C5A059] opacity-50" />
            </div>

            {/* --- 3段目 --- */}
            {/* 04 左下 */}
            <div className="bg-[#FAF9F6] rounded-2xl p-6 lg:p-8 border border-slate-200 shadow-sm flex flex-col justify-center relative hover:shadow-md transition-shadow h-full">
              <div className="flex items-center gap-3 lg:gap-4 mb-5 border-b border-slate-200 pb-4">
                <div className="w-10 h-10 bg-[#002147] rounded-full flex items-center justify-center text-white font-bold font-serif flex-shrink-0 text-sm lg:text-base">04</div>
                <h3 className="text-lg lg:text-xl font-bold text-[#002147] leading-snug">迷ったときはいつでも、<br className="hidden xl:block" />塾長に直接ご相談ください</h3>
              </div>
              <div className="flex-1">
                <p className="text-[#333333] text-sm lg:text-base leading-relaxed">課題で迷ったときは、<strong className="text-[#800000]">いつでも塾長のLINEに相談</strong>できます。不安をすぐに解消し、勉強に集中できます。</p>
              </div>
            </div>

            {/* 矢印 03 -> 04 */}
            <div className="flex items-center justify-center">
              <ArrowLeft className="w-8 h-8 lg:w-10 lg:h-10 text-[#C5A059] opacity-50" />
            </div>

            {/* 03 右下 */}
            <div className="bg-white rounded-2xl p-6 lg:p-8 border-2 border-[#800000]/10 shadow-sm flex flex-col justify-center relative hover:shadow-md transition-shadow h-full">
              <div className="flex items-center gap-3 lg:gap-4 mb-5 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-[#800000] rounded-full flex items-center justify-center text-white font-bold font-serif flex-shrink-0 text-sm lg:text-base">03</div>
                <h3 className="text-lg lg:text-xl font-bold text-[#800000] leading-snug">{pack?.essayOnly ? <>書き直しを重ねて、<br className="hidden xl:block" />点になる答案に仕上げます</> : <>塾長とのオンライン面談で、<br className="hidden xl:block" />総括と計画の見直しをします</>}</h3>
              </div>
              <div className="flex-1">
                <p className="text-[#333333] text-sm lg:text-base leading-relaxed">{pack?.essayOnly ? (pack?.tickets ? <>添削で指摘された点を直して、再提出します。<strong className="text-[#800000]">限られた回数で、本番で点になる答案に仕上げます。</strong></> : <>添削で指摘された点を直して、再提出します。<strong className="text-[#800000]">本番で点になる答案に届くまで、何度でも塾長が見ます。</strong></>) : <>週に1回程度の面談を実施。小論文やAO対策の進捗確認だけでなく、<strong className="text-[#800000]">英語や数学など他教科の学習計画づくりも一緒にサポート</strong>します。</>}</p>
              </div>
            </div>

          </div>

          {/* スマホ版：縦型タイムライン */}
          <div className="md:hidden relative mt-12 space-y-4 max-w-md mx-auto">
            {/* 01 */}
            <div className="bg-[#FAF9F6] rounded-2xl p-6 border border-slate-200 shadow-sm relative z-10 h-full flex flex-col">
              <div className="flex items-center gap-4 mb-4 border-b border-slate-200 pb-3">
                <div className="w-10 h-10 bg-[#002147] rounded-full flex items-center justify-center text-white font-bold font-serif flex-shrink-0">01</div>
                <h3 className="text-base font-bold text-[#002147] leading-snug">ご自身のペースで、<br className="hidden xl:block" />いつでも気軽にLINEで提出</h3>
              </div>
              <div className="flex-1">
                <p className="text-[#333333] text-sm leading-relaxed">小論文の答案や志望理由書が書けたら、スマートフォンからLINEでいつでも提出できます。<strong className="text-[#800000]">回数に制限はありません。</strong></p>
              </div>
            </div>

            <div className="flex justify-center py-1 relative z-0">
              <ArrowDown className="w-5 h-5 text-[#C5A059]" />
            </div>

            {/* 02 */}
            <div className="bg-[#FAF9F6] rounded-2xl p-6 border border-slate-200 shadow-sm relative z-10 h-full flex flex-col">
              <div className="flex items-center gap-4 mb-4 border-b border-slate-200 pb-3">
                <div className="w-10 h-10 bg-[#002147] rounded-full flex items-center justify-center text-white font-bold font-serif flex-shrink-0">02</div>
                <h3 className="text-base font-bold text-[#002147] leading-snug">提出された答案は、塾長が<br className="hidden xl:block" />すぐに返却します</h3>
              </div>
              <div className="flex-1">
                <p className="text-[#333333] text-sm leading-relaxed">塾長がすべての答案に目を通し、考え方の癖を見抜きます。<strong className="text-[#800000]">24時間以内にフィードバック</strong>し、論理的に書く力を伸ばします。</p>
              </div>
            </div>

            <div className="flex justify-center py-1 relative z-0">
              <ArrowDown className="w-5 h-5 text-[#C5A059]" />
            </div>

            {/* 03 */}
            <div className="bg-white rounded-2xl border-2 border-[#800000]/10 overflow-hidden shadow-sm relative z-10 flex flex-col h-full">
              <div className="p-6 pb-4 flex-1">
                <div className="flex items-center gap-4 mb-4 border-b border-slate-100 pb-3">
                  <div className="w-10 h-10 bg-[#800000] rounded-full flex items-center justify-center text-white font-bold font-serif flex-shrink-0">03</div>
                  <h3 className="text-base font-bold text-[#800000] leading-snug">{pack?.essayOnly ? <>書き直しを重ねて、<br className="hidden xl:block" />点になる答案に仕上げます</> : <>塾長とのオンライン面談で、<br className="hidden xl:block" />総括と計画の見直しをします</>}</h3>
                </div>
                <p className="text-[#333333] text-sm leading-relaxed mb-2">
                  {pack?.essayOnly ? (pack?.tickets ? <>添削で指摘された点を直して、再提出します。<strong className="text-[#800000]">限られた回数で、本番で点になる答案に仕上げます。</strong></> : <>添削で指摘された点を直して、再提出します。<strong className="text-[#800000]">本番で点になる答案に届くまで、何度でも塾長が見ます。</strong></>) : <>週に1回程度の面談を実施。小論文やAO対策の進捗確認だけでなく、<strong className="text-[#800000]">英語や数学など他教科の学習計画づくりも一緒にサポート</strong>します。</>}
                </p>
              </div>
              <div className="mx-6 mb-6 aspect-video bg-white border border-slate-200 p-1 rounded-xl flex items-center justify-center">
                <img src="/fv-coaching.jpg" alt="指導風景" className="w-full h-full object-cover object-center rounded-lg" />
              </div>
            </div>

            <div className="flex justify-center py-1 relative z-0">
              <ArrowDown className="w-5 h-5 text-[#C5A059]" />
            </div>

            {/* 04 */}
            <div className="bg-[#FAF9F6] rounded-2xl p-6 border border-slate-200 shadow-sm relative z-10 h-full flex flex-col">
              <div className="flex items-center gap-4 mb-4 border-b border-slate-200 pb-3">
                <div className="w-10 h-10 bg-[#002147] rounded-full flex items-center justify-center text-white font-bold font-serif flex-shrink-0">04</div>
                <h3 className="text-base font-bold text-[#002147] leading-snug">迷ったときはいつでも、<br className="hidden xl:block" />塾長に直接ご相談ください</h3>
              </div>
              <div className="flex-1">
                <p className="text-[#333333] text-sm leading-relaxed">課題で迷ったときは、<strong className="text-[#800000]">いつでも塾長のLINEに相談</strong>できます。不安をすぐに解消し、勉強に集中できます。</p>
              </div>
            </div>

            <div className="flex flex-col items-center mt-10 pt-6 relative z-10 border-t border-slate-200">
              <div className="bg-white border border-[#002147] px-6 py-3 rounded-full flex items-center gap-2">
                <RefreshCcw className="w-4 h-4 text-[#002147]" />
                <p className="text-[#002147] font-bold text-sm tracking-widest text-center">
                  対話と添削を何度も繰り返す
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* リアルな添削ビフォーアフター Section */}
      <section className="relative py-28 px-4 bg-[#FAF9F6] border-b border-[#E5E7EB]">
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="w-12 h-px bg-[#002147]/40 mx-auto mb-8" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#002147] font-serif tracking-[0.08em] leading-relaxed mb-6 text-balance">
              マニュアルには見抜けない一人ひとりの個性。<br className="hidden md:block" />
              塾長直筆の丁寧な赤ペン添削
            </h2>
            <p className="text-base md:text-lg text-[#333333] leading-relaxed max-w-4xl mx-auto text-left md:text-center">
              SFCの教授陣は、表面的な知識をまとめただけの文章をすぐに見抜きます。<br className="hidden md:block" />
              だからこそ佐藤塾では、<strong className="text-[#800000]">塾長自らがすべての答案を読み込み、生徒の本音と情熱を引き出すために何度でも添削</strong>を行います。
            </p>
            <div className="w-12 h-px bg-[#002147]/40 mx-auto mt-8" />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl mt-12 shadow-sm overflow-hidden">
            <div className="p-5 sm:p-8 lg:p-10 xl:p-12">
              <h3 className="text-xl md:text-2xl font-bold text-[#002147] font-serif mb-10 text-center md:text-left flex flex-col md:flex-row items-center justify-center md:justify-start gap-4 border-b border-slate-100 pb-6">
                <PenTool className="w-6 h-6 text-[#002147]" />
                実際の指導プロセス：論理が破綻した「なんとなくの文章」が、SFCレベルに化けるまで
              </h3>
              
              <div className="grid lg:grid-cols-3 gap-5 lg:gap-6 items-stretch">
                <div className="bg-[#FAF9F6] p-5 sm:p-7 border border-slate-200 rounded-2xl relative pt-20 sm:pt-[4.75rem] flex flex-col h-full">
                  <span className="absolute top-0 left-0 bg-slate-500 text-white text-[0.68rem] sm:text-xs leading-snug font-bold px-4 py-2.5 tracking-wide font-serif rounded-tl-2xl rounded-br-xl">STEP 1: 生徒の初回答案</span>
                  <div className="mb-4">
                    <p className="text-sm font-bold text-slate-500 mb-2 border-b border-slate-200 pb-1">よくある不合格パターン</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-[#666666] leading-[1.85] text-sm md:text-base">
                      「私は、日本の政治に対する若者の無関心は深刻だと考える。SNSで政治の話題を出すことはタブー視されている。むしろ、学校教育の中で政治について議論する場を増やすべきだ。」
                    </p>
                  </div>
                </div>

                <div className="bg-white p-5 sm:p-7 border-2 border-[#800000]/20 rounded-2xl relative pt-20 sm:pt-[4.75rem] flex flex-col h-full shadow-sm">
                  <span className="absolute top-0 left-0 bg-[#800000] text-white text-[0.68rem] sm:text-xs leading-snug font-bold px-4 py-2.5 tracking-wide font-serif rounded-tl-2xl rounded-br-xl">STEP 2: 塾長の赤ペン添削</span>
                  <div className="flex-1 flex flex-col">
                    <div className="bg-red-50/50 p-5 rounded-xl border border-red-100 h-full">
                      <p className="text-[#800000] font-bold text-sm mb-3 flex items-center gap-2">
                        PREP法と接続詞の欠如を指摘
                      </p>
                      <p className="text-[#333333] font-medium text-sm md:text-base leading-[1.8]">
                        「1文目と2文目の間に論理の繋がりが見えません。『なぜなら』『具体的には』といった<strong className="text-[#800000] border-b border-[#800000]/50">接続詞を用いて、文が全体の中でどの論理構造（PREP）に位置しているか</strong>を明確にしてください。<br /><br />
                        また、3文目の『むしろ』は不適切です。重要な理由から順に述べる構成に書き直しましょう。文末表現も事実と主観を厳格に使い分けてください。」
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#002147] p-5 sm:p-7 border border-[#002147] rounded-2xl relative pt-20 sm:pt-[4.75rem] flex flex-col h-full shadow-md">
                  <span className="absolute top-0 left-0 bg-[#C5A059] text-[#002147] text-[0.68rem] sm:text-xs leading-snug font-bold px-4 py-2.5 tracking-wide font-serif rounded-tl-2xl rounded-br-xl">STEP 3: 対話を経て完成した合格答案</span>
                  <div className="mb-4">
                    <p className="text-sm font-bold text-[#C5A059] mb-2 border-b border-white/20 pb-1">論理構造（PREP）の確立と適切な語彙</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-white/90 leading-[1.85] text-sm md:text-base font-medium">
                      「日本の政治に対する若者の無関心は深刻であると考える。<br /><br />
                      なぜなら、SNS等において政治の話題は対立を生むタブーとして忌避されていると考えるからだ。具体的には、特定の政党を支持する発言が『炎上』を招く事例が後を絶たない。<br /><br />
                      したがって、この状況を打破するためには、学校教育の段階で『対立を前提とした対話』を学ぶ機会を設けることが不可欠だと考えているのである。」
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-10 pt-8 border-t border-slate-200">
                <p className="text-[#666666] leading-relaxed text-sm font-medium flex items-start gap-3">
                  <span className="text-[#800000] font-bold mt-0.5 font-serif">※</span>
                  <span>単なる「てにをは」の修正で終わらせることはありません。佐藤塾では「PREP法（主張・理由・具体例・まとめ）」と「接続詞の論理」を一文単位で厳格に指導します。この妥協なき反復プロセスが、実績ゼロからSFC教授を唸らせる小論文を生み出します。</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Study Planning Support Section（1月以降の直前期パックは小論文のみのため出さない） */}
      {!pack?.essayOnly && (
      <section className="border-b border-[#E5E7EB] bg-[#FAF9F6] px-4 py-24 md:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="mb-5 font-serif text-sm font-bold tracking-[0.14em] text-[#C5A059] md:text-base">小論文だけではSFCには受からない。もう一つの絶対条件。</p>
            <h2 className="text-balance font-serif text-3xl font-bold leading-[1.35] tracking-wide text-[#002147] sm:text-4xl md:text-5xl">
              <span className="hidden md:block">挫折させない。<br />英語・数学の「徹底的な学習計画PDCA」</span>
              <span className="block md:hidden">挫折させない。<br />英語・数学の<br />「徹底的な学習計画PDCA」</span>
            </h2>
            <div className="mt-8 space-y-5 text-base font-medium leading-[1.9] text-[#666666] md:text-lg">
              <p>SFC一般入試の勝敗を分けるのは、もう1科目の「英語」または「数学」の自学自習です。{season.examCountdown}この時期だからこそ、がむしゃらに勉強するのではなく、合格ラインから逆算した「極限まで無駄のない冬のペース配分」が不可欠です。</p>
              <p>佐藤塾では、現状と合格ラインのギャップから逆算し、「あなただけの学習ロードマップ」を作成。「今日は何をすべきか」で迷う時間をゼロにします。</p>
            </div>
            <div className="mt-10 space-y-7">
              <div className="flex gap-5 border-t border-[#C5A059]/50 pt-5"><span className="shrink-0 font-serif text-4xl leading-none text-[#C5A059] md:text-5xl">01</span><div><h3 className="font-serif text-lg font-bold text-[#002147]">ゴールからの緻密な逆算</h3><p className="mt-2 text-sm leading-7 text-[#666666] md:text-base">月間・週間の具体的なマイルストーンを設計し、「いつまでに・どの状態になっているべきか」を明確にします。</p></div></div>
              <div className="flex gap-5 border-t border-[#C5A059]/50 pt-5"><span className="shrink-0 font-serif text-4xl leading-none text-[#C5A059] md:text-5xl">02</span><div><h3 className="font-serif text-lg font-bold text-[#002147]">迷いをなくす「1日単位」への分解</h3><p className="mt-2 text-sm leading-7 text-[#666666] md:text-base">月・週の目標から逆算し、「今日はこの問題集の〇ページ〜〇ページ」という日々のタスクへ落とし込みます。</p></div></div>
              <div className="flex gap-5 border-t border-[#C5A059]/50 pt-5"><span className="shrink-0 font-serif text-4xl leading-none text-[#C5A059] md:text-5xl">03</span><div><h3 className="font-serif text-lg font-bold text-[#002147]">計画倒れを責めない「泥臭い軌道修正」</h3><p className="mt-2 text-sm leading-7 text-[#666666] md:text-base">予定通り進まない日も責めません。「なぜできなかったか」を共に分析し、現実的な計画へ即座に立て直します。</p></div></div>
            </div>
          </div>
          <div className="rounded-[2rem] bg-[#F8F9FA] p-4 shadow-[0_24px_70px_rgba(0,33,71,0.14)] sm:p-7">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_30px_rgba(0,33,71,0.08)]">
              <div className="border-b border-slate-200 px-5 py-4 sm:px-7"><p className="font-serif text-xs font-bold tracking-[0.14em] text-[#666666]">WEEKLY STUDY PLAN | {season.weeklyPlanLabel}</p></div>
              <div className="bg-[#002147] px-5 py-5 text-white sm:px-7"><p className="text-xs font-bold tracking-wider text-[#C5A059]">今週の目標</p><p className="mt-2 text-sm font-bold leading-7 sm:text-base">単語帳 Ch.4〜6 / 長文読解スピード向上</p></div>
              <div className="divide-y divide-slate-200">
                <div className="grid gap-2 px-5 py-4 sm:grid-cols-[4.5rem_1fr] sm:px-7"><span className="font-serif font-bold text-[#800000]">月</span><p className="text-sm leading-7 text-[#333333]">英単語帳 Ch.4（P.72〜91）：2時間&nbsp;<span className="text-[#666666]">｜</span> 長文ドリル 第3章・例題1〜2：2時間&nbsp;<span className="text-[#666666]">｜</span> <strong className="text-[#800000]">計4時間</strong></p></div>
                <div className="grid gap-2 px-5 py-4 sm:grid-cols-[4.5rem_1fr] sm:px-7"><span className="font-serif font-bold text-[#800000]">火</span><p className="text-sm leading-7 text-[#333333]">英単語帳 Ch.5（P.92〜111）：1時間45分&nbsp;<span className="text-[#666666]">｜</span> 英文法問題集 第2章・Unit 1〜3：1時間45分&nbsp;<span className="text-[#666666]">｜</span> <strong className="text-[#800000]">計3.5時間</strong></p></div>
                <div className="grid gap-2 px-5 py-4 sm:grid-cols-[4.5rem_1fr] sm:px-7"><span className="font-serif font-bold text-[#800000]">水</span><div className="text-sm leading-7 text-[#333333]"><p>英単語帳 Ch.6（P.112〜131）：2時間&nbsp;<span className="text-[#666666]">｜</span> <span className="line-through decoration-[#800000]/70">長文演習 第4章・演習1〜2：2時間</span>&nbsp;<span className="text-[#666666]">｜</span> <strong className="text-[#800000]">計4時間</strong></p><span className="mt-2 inline-block rounded-md bg-[#C5A059] px-2.5 py-1 text-[0.68rem] font-bold leading-5 text-white">※進捗に合わせて塾長が計画を再調整（木曜へ移動）</span></div></div>
                <div className="grid gap-2 px-5 py-4 sm:grid-cols-[4.5rem_1fr] sm:px-7"><span className="font-serif font-bold text-[#800000]">木</span><p className="text-sm leading-7 text-[#333333]">英単語帳 Ch.5（P.92〜111）：1時間45分&nbsp;<span className="text-[#666666]">｜</span> 英文法問題集 第2章・Unit 1〜3：1時間45分&nbsp;<span className="text-[#666666]">｜</span> <strong className="text-[#800000]">計3.5時間</strong></p></div>
                <div className="grid gap-2 px-5 py-4 sm:grid-cols-[4.5rem_1fr] sm:px-7"><span className="font-serif font-bold text-[#800000]">金</span><p className="text-sm leading-7 text-[#333333]">英単語帳 Ch.7（P.132〜151）：1時間45分&nbsp;<span className="text-[#666666]">｜</span> 長文演習 第4章・演習3〜4：1時間45分&nbsp;<span className="text-[#666666]">｜</span> <strong className="font-bold text-[#800000]">塾長と授業で学習計画の振り返りと立て直し：30分</strong>&nbsp;<span className="text-[#666666]">｜</span> <strong className="text-[#800000]">計4時間</strong></p></div>
                <div className="grid min-h-12 bg-gradient-to-b from-white via-white/70 to-transparent px-5 py-3 opacity-65 sm:grid-cols-[4.5rem_1fr] sm:px-7"><span className="font-serif font-bold text-[#800000] opacity-100">土〜日</span><p className="text-sm leading-7 text-[#333333]">復習・模試・演習を進捗に合わせて調整</p></div>
              </div>
              <p className="border-t border-slate-200 px-5 py-4 text-right text-xs font-medium leading-6 text-[#666666] sm:px-7">※毎日の進捗に合わせて塾長が計画を再調整します</p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Intermediate CTA Section */}
      <section className="py-20 px-4 bg-white relative overflow-hidden border-b border-[#E5E7EB]">
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h3 className="text-2xl md:text-3xl font-bold text-[#002147] font-serif mb-6 leading-snug">
            {season.ctaQuestion}
          </h3>
          <p className="text-base md:text-lg text-[#333333] mb-8 leading-relaxed">
            直前期の第一歩は、<strong className="text-[#800000]">「今の自分の現在地を正しく知ること」</strong>です。<br className="hidden md:block" />まずは、あなたの今の答案や悩みを、そのまま私に見せてください。<br className="hidden md:block" />小論文の添削だけでなく、本番までの「逆算学習ロードマップ」も合わせてご提案します。
          </p>
          <a href="#contact-form" onClick={handleSmoothScroll} className="inline-block w-full sm:w-auto">
            <Button className="w-full sm:w-auto min-w-[320px] rounded-full bg-[#800000] hover:bg-[#C5A059] text-white font-bold px-8 py-5 h-auto text-base md:text-lg transition-colors duration-300 shadow-md group">
              <span className="flex items-center justify-center gap-2 font-serif text-center flex-wrap">
                {pack?.tickets ? <>無料の個別面談に申し込む</> : <>無料の個別面談 ＆<br className="sm:hidden" />お試し添削に申し込む</>}
                <ArrowRight className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>
          </a>
        </div>
      </section>

      {/* Roadmap Section */}
      <section className="py-28 px-4 bg-[#FAF9F6] border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="w-12 h-px bg-[#002147]/40 mx-auto mb-8" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#002147] font-serif tracking-[0.08em] leading-relaxed mb-6">
              合格までのロードマップ
            </h2>
            <div className="max-w-3xl mx-auto text-left md:text-center">
              <div className="bg-white border border-[#C5A059]/40 p-6 md:p-8 shadow-sm inline-block text-left rounded-2xl">
                <p className="text-base md:text-lg text-[#333333] leading-relaxed">
                  <strong className="text-[#800000]">残り数ヶ月で、何をどこまでやれば届くのか。</strong><br />
                  {season.roadmapLead}
                </p>
              </div>
            </div>
            <div className="w-12 h-px bg-[#002147]/40 mx-auto mt-12" />
          </div>

          {/* PC版ロードマップ */}
          <div className="hidden lg:block">
            <div className="relative pt-8">
              {/* Horizontal Timeline Line */}
              <div className="absolute top-[2.5rem] left-[10%] right-[10%] h-px bg-[#E5E7EB]" />

              <div className="grid grid-cols-3 gap-8 items-stretch">
                {/* STEP 01 */}
                <div className="relative flex flex-col h-full">
                  <div className="flex flex-col items-center mb-6">
                    <div className="w-12 h-12 bg-white border border-[#002147] text-[#002147] flex items-center justify-center font-bold text-xl font-serif z-10 rounded-full">
                      01
                    </div>
                    <div className="mt-4 flex items-center gap-2 bg-white border border-slate-200 px-5 py-1.5 rounded-full">
                      <span className="text-sm font-bold text-[#002147] tracking-widest font-serif">{season.steps[0].label}</span>
                    </div>
                  </div>
                  <div className="bg-white p-8 md:p-10 border border-slate-200 border-t-4 border-t-[#002147] rounded-2xl relative flex-1 flex flex-col shadow-sm">
                    <h3 className="text-lg font-bold text-[#002147] font-serif mb-4 mt-2 leading-snug text-center border-b border-[#E5E7EB] pb-5">
                      <StepTitle step={season.steps[0]} />
                    </h3>
                    <div className="flex-1">
                      <p className="text-sm text-[#666666] leading-relaxed">
                        {season.steps[0].body}
                      </p>
                    </div>
                  </div>
                </div>

                {/* STEP 02 */}
                <div className="relative flex flex-col h-full">
                  <div className="flex flex-col items-center mb-6">
                    <div className="w-12 h-12 bg-white border border-[#800000] text-[#800000] flex items-center justify-center font-bold text-xl font-serif z-10 rounded-full">
                      02
                    </div>
                    <div className="mt-4 flex items-center gap-2 bg-white border border-slate-200 px-5 py-1.5 rounded-full">
                      <span className="text-sm font-bold text-[#800000] tracking-widest font-serif">{season.steps[1].label}</span>
                    </div>
                  </div>
                  <div className="bg-white p-8 md:p-10 border border-slate-200 border-t-4 border-t-[#800000] rounded-2xl relative flex-1 flex flex-col shadow-sm">
                    <h3 className="text-lg font-bold text-[#002147] font-serif mb-4 mt-2 leading-snug text-center border-b border-[#E5E7EB] pb-5">
                      <StepTitle step={season.steps[1]} />
                    </h3>
                    <div className="flex-1">
                      <p className="text-sm text-[#666666] leading-relaxed">
                        {season.steps[1].body}
                      </p>
                    </div>
                  </div>
                </div>

                {/* STEP 03 */}
                <div className="relative flex flex-col h-full">
                  <div className="flex flex-col items-center mb-6">
                    <div className="w-12 h-12 bg-white border border-[#C5A059] text-[#C5A059] flex items-center justify-center font-bold text-xl font-serif z-10 rounded-full">
                      03
                    </div>
                    <div className="mt-4 flex items-center gap-2 bg-white border border-slate-200 px-5 py-1.5 rounded-full">
                      <span className="text-sm font-bold text-[#C5A059] tracking-widest font-serif">{season.steps[2].label}</span>
                    </div>
                  </div>
                  <div className="bg-white p-8 md:p-10 border border-slate-200 border-t-4 border-t-[#C5A059] rounded-2xl relative flex-1 flex flex-col shadow-sm">
                    <h3 className="text-lg font-bold text-[#002147] font-serif mb-4 mt-2 leading-snug text-center border-b border-[#E5E7EB] pb-5">
                      <StepTitle step={season.steps[2]} />
                    </h3>
                    <div className="flex-1">
                      <p className="text-sm text-[#666666] leading-relaxed">
                        {season.steps[2].body}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* スマホ版ロードマップ */}
          <div className="lg:hidden mt-10">
            <div className="relative max-w-md mx-auto px-2">
              {/* Vertical Timeline Line */}
              <div className="absolute left-[2.25rem] top-4 bottom-10 w-px bg-[#E5E7EB]" />

              {/* STEP 01 */}
              <div className="relative pl-14 pb-10 flex flex-col h-full">
                <div className="absolute left-4 top-2 w-10 h-10 bg-white text-[#002147] border border-[#002147] flex items-center justify-center font-bold text-base font-serif z-10 rounded-full">
                  01
                </div>
                <div className="bg-white p-6 md:p-8 border border-slate-200 border-l-4 border-l-[#002147] rounded-2xl flex-1 flex flex-col shadow-sm">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                    <span className="text-xs font-bold text-[#002147] tracking-widest font-serif bg-[#FAF9F6] px-3 py-1 rounded-full border border-slate-200">{season.steps[0].label}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#002147] font-serif mb-3 leading-snug">
                    {season.steps[0].title}
                  </h3>
                  <div className="flex-1">
                    <p className="text-sm text-[#666666] leading-relaxed">
                      {season.steps[0].body}
                    </p>
                  </div>
                </div>
              </div>

              {/* STEP 02 */}
              <div className="relative pl-14 pb-10 flex flex-col h-full">
                <div className="absolute left-4 top-2 w-10 h-10 bg-white text-[#800000] border border-[#800000] flex items-center justify-center font-bold text-base font-serif z-10 rounded-full">
                  02
                </div>
                <div className="bg-white p-6 md:p-8 border border-slate-200 border-l-4 border-l-[#800000] rounded-2xl flex-1 flex flex-col shadow-sm">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                    <span className="text-xs font-bold text-[#800000] tracking-widest font-serif bg-[#fff5f5] px-3 py-1 rounded-full border border-[#800000]/10">{season.steps[1].label}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#002147] font-serif mb-3 leading-snug">
                    {season.steps[1].title}
                  </h3>
                  <div className="flex-1">
                    <p className="text-sm text-[#666666] leading-relaxed">
                      {season.steps[1].body}
                    </p>
                  </div>
                </div>
              </div>

              {/* STEP 03 */}
              <div className="relative pl-14 pb-4 flex flex-col h-full">
                <div className="absolute left-4 top-2 w-10 h-10 bg-white text-[#C5A059] border border-[#C5A059] flex items-center justify-center font-bold text-base font-serif z-10 rounded-full">
                  03
                </div>
                <div className="bg-white p-6 md:p-8 border border-slate-200 border-l-4 border-l-[#C5A059] rounded-2xl flex-1 flex flex-col shadow-sm">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                    <span className="text-xs font-bold text-[#C5A059] tracking-widest font-serif bg-[#FAF9F6] px-3 py-1 rounded-full border border-[#C5A059]/30">{season.steps[2].label}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#002147] font-serif mb-3 leading-snug">
                    {season.steps[2].title}
                  </h3>
                  <div className="flex-1">
                    <p className="text-sm text-[#666666] leading-relaxed">
                      {season.steps[2].body}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Reasons Section */}
      <section className="py-24 md:py-32 px-4 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto">
          <SectionTitle>佐藤塾が選ばれる4つの理由</SectionTitle>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-10 items-stretch mt-16">
            {[
              { num: '01', title: '24時間以内の圧倒的な添削スピード', desc: '直前期の「待ち時間」をゼロにします。提出された小論文は即座に添削し、学習のペースを止めません。' },
              { num: '02', title: '塾長直轄の完全1on1指導', desc: '学生バイトは一切なし。塾長が直接対話し、SFC合格の鍵となる「自分らしさ」と思考の癖を矯正します。' },
              { num: '03', title: '出題意図を見抜くSFC特化ノウハウ', desc: '表面的な知識ではなく「問いを立てる力」を鍛えます。6年間の経験をもとにSFC特有の考え方を教えます。' },
              { num: '04', title: '直前期に強い完全オンライン指導', desc: '移動時間をゼロにし、自宅を最高の環境に変えます。直前期の貴重な時間をすべて自分の勉強に充てられます。' },
            ].map((item) => (
              <div key={item.num} className="bg-[#FAF9F6] border border-slate-200 p-8 md:p-10 rounded-2xl flex flex-col h-full shadow-sm">
                <div className="flex items-center gap-6 mb-6 border-b border-slate-200 pb-5">
                  <div className="text-3xl md:text-4xl font-bold text-[#C5A059] font-serif">
                    {item.num}.
                  </div>
                  <h4 className="text-lg md:text-xl font-bold text-[#002147] m-0 leading-snug font-serif tracking-wide">{item.title}</h4>
                </div>
                <div className="flex-1">
                  <p className="text-sm md:text-base text-[#666666] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


  
  {/* Results CTA Banner */}
      <section className="bg-[#002147] px-4 py-16 md:py-20 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 text-center md:flex-row md:justify-between md:gap-12 md:text-left">
          <div className="max-w-3xl">
            <p className="mb-4 font-serif text-sm font-bold tracking-[0.16em] text-[#C5A059] md:text-base">
              SFC合格率50.0%を支える、圧倒的な指導の裏側
            </p>
            <h2 className="text-balance font-serif text-2xl font-bold leading-tight tracking-wide sm:text-3xl md:text-4xl">
              「最大毎日の添削ラリー」が叩き出す、驚異的な合格実績。
            </h2>
            <p className="mt-6 max-w-2xl text-sm leading-8 text-white/80 sm:text-base md:text-lg">
              当塾が誇る圧倒的な合格実績は、魔法ではなく泥臭い対話の結果です。<br className="hidden md:block" />
              絶望的な初回答案がSFC仕様へと変わっていく実際の『赤ペン添削プロセス』と、秋から大逆転を果たした『合格者のリアルな声』をこちらのページですべて公開しています。
            </p>
          </div>
          <Link href="/results" className="group shrink-0">
            <Button className="h-auto min-h-14 w-full rounded-full border border-[#C5A059] bg-[#C5A059] px-7 py-4 text-base font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#002147] hover:shadow-[0_12px_30px_rgba(197,160,89,0.3)] sm:w-auto md:min-w-[300px] md:text-lg">
              <span className="flex items-center justify-center gap-2 whitespace-nowrap">
                合格実績・合格者の声を見る
                <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5" />
              </span>
            </Button>
          </Link>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 md:py-32 px-4 bg-[#FAF9F6] border-b border-[#E5E7EB] scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <SectionTitle subtitle={pack ? (pack.closed ? `今年度（${pack.examYear}年度入試）に向けたお申し込みは、2月7日で締め切りました。` : pack.tickets ? `今年度（${pack.examYear}年度入試）に向けたご入塾は「${pack.name}（${pack.tickets}回分）」のみの受付です。お申し込みの締切は2月7日（日）です。` : pack.essayOnly ? `今年度（${pack.examYear}年度入試）に向けたご入塾は「${pack.name}」または「単発プラン（5回分）」での受付です。` : `今年度（${pack.examYear}年度入試）に向けたご入塾は「${pack.name}」のみの受付です。`) + `「月額サブスクリプションプラン」は来年度（${pack.nextExamYear}年度入試）に向けたプランです。金額は全て税抜の表記となっております。` : "残り期間の本気度に合わせて選べる、2つの料金プランをご用意しました。金額は全て税抜の表記となっております。"}>料金プラン</SectionTitle>

          {pack?.closed && (
            <div className="mt-16 bg-white border-2 border-[#800000] rounded-3xl shadow-xl px-6 py-10 md:px-12 text-center">
              <p className="text-xs font-bold tracking-widest text-[#800000] mb-3">今年度（{pack.examYear}年度入試）向け</p>
              <h4 className="text-xl md:text-2xl font-bold font-serif text-[#002147] mb-4">お申し込みの受付は終了しました</h4>
              <p className="text-sm md:text-base text-[#333333] leading-relaxed">「{pack.name}（{pack.tickets}回分）」のお申し込みは、2月7日で締め切りました。<br className="hidden md:block" />来年度（{pack.nextExamYear}年度入試）に向けたご相談は、下の「月額サブスクリプションプラン」で受け付けています。</p>
            </div>
          )}

          {pack && !pack.closed && (
            <div className="mt-16 bg-white border-2 border-[#800000] rounded-3xl shadow-xl overflow-hidden md:grid md:grid-cols-[1fr_1.15fr]">
              <div className="bg-[#800000] text-white px-6 py-10 md:px-10 text-center flex flex-col items-center justify-center">
                {!pack.essayOnly && <span className="inline-block bg-white text-[#800000] text-xs font-bold px-4 py-1.5 rounded-full tracking-widest shadow-sm mb-4">
                  【本年度 新規受入 残り{remainingSeats}名】
                </span>}
                <h4 className="text-2xl md:text-3xl font-bold tracking-wide font-serif leading-snug">{pack.name}</h4>
                <p className="text-white/85 text-sm mt-2 font-bold tracking-widest">{pack.start}スタート・入試日まで</p>
                <p className="text-white/80 text-sm mt-4 font-medium leading-relaxed">今年度のSFC一般入試（{pack.examYear}年2月）を受ける方</p>
                <div className="mt-8">
                  <p className="text-white/80 text-xs mb-2 font-medium tracking-widest">{pack.tickets ? `添削${pack.tickets}回分の料金（入塾金不要）` : '入試日までの総額（入塾金込み）'}</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-5xl md:text-6xl font-bold font-serif">{yen(pack.total)}</span>
                    <span className="text-xl font-bold">円</span>
                  </div>
                  <p className="text-white/85 text-sm mt-4 font-bold">{pack.tickets ? 'お支払いは一括です' : 'お支払いは一括・2回払いから選べます（分割手数料なし）'}</p>
                </div>
              </div>
              <div className="p-8 md:p-10 flex flex-col">
                <div className="mb-6 bg-[#FAF9F6] py-3 px-4 rounded-xl border border-slate-100 flex items-center justify-center gap-2">
                  <Check className="w-4 h-4 text-[#800000] shrink-0" />
                  <span className="text-sm font-bold text-[#333333]">入試日まで、追加の費用は一切かかりません</span>
                </div>
                <ul className="space-y-4 mb-6 flex-1 px-2">
                  <li className="flex items-center gap-4"><div className="w-1.5 h-1.5 rounded-full bg-[#800000] shrink-0" /><span className="text-base text-[#333333] font-medium">{pack.tickets ? <>過去問・テーマの添削 <span className="font-bold text-[#800000]">{pack.tickets}回分</span>（入試日まで）</> : <>過去問徹底添削 <span className="font-bold text-[#800000]">無制限</span></>}</span></li>
                  {!pack.essayOnly && <li className="flex items-center gap-4"><div className="w-1.5 h-1.5 rounded-full bg-[#800000] shrink-0" /><span className="text-base text-[#333333] font-medium">塾長オンライン面談（週1回）</span></li>}
                  {!pack.essayOnly && <li className="flex items-center gap-4"><div className="w-1.5 h-1.5 rounded-full bg-[#800000] shrink-0" /><span className="text-base text-[#333333] font-medium">直前期の学習戦略・スケジュール管理</span></li>}
                  <li className="flex items-center gap-4"><div className="w-1.5 h-1.5 rounded-full bg-[#800000] shrink-0" /><span className="text-base text-[#333333] font-medium">{pack.tickets ? '塾長直通LINE 添削した答案についての質問（入試日まで）' : pack.essayOnly ? '塾長直通LINE 小論文の質問し放題（入試日まで）' : '塾長直通LINE 質問し放題（入試日まで）'}</span></li>
                </ul>
                {pack.essayOnly && <p className="mb-6 px-2 text-xs text-[#666666] leading-relaxed">{pack.tickets ? '※入試直前の仕上げに絞ったプランです。初回の面談はなく、お申し込みだけで始められます。週1回のオンライン面談と、英語・数学の学習計画のサポートは含みません。お申し込みの締切は2月7日（日）23:59です。' : '※小論文の添削に絞ったプランです。週1回のオンライン面談と、英語・数学の学習計画のサポートは含みません。'}</p>}
                {!pack.essayOnly && <p className="mb-6 px-2 text-xs text-[#666666] leading-relaxed">※12月中にお申し込みの方が対象です。1月1日からは、1月以降に始める方向けの直前期のプランの受付に切り替わります。</p>}
                {pack.essayOnly && !pack.tickets && <p className="mb-6 px-2 text-xs text-[#800000] font-bold leading-relaxed">※無料体験あり：面談のあと、「日本の論点」の記事をもとに答案を書いていただき、書き直しを含めて3回添削します。</p>}
                {pack.tickets ? (
                  <Link href="/apply" className="mt-auto">
                    <Button className="w-full rounded-full bg-[#800000] hover:bg-[#C5A059] text-white h-16 text-base font-bold transition-colors shadow-md whitespace-normal leading-snug">
                      {pack.name}に申し込む
                    </Button>
                  </Link>
                ) : (
                <a href="#contact-form" onClick={handleSmoothScroll} className="mt-auto">
                  <Button className="w-full rounded-full bg-[#800000] hover:bg-[#C5A059] text-white h-16 text-base font-bold transition-colors shadow-md whitespace-normal leading-snug">
                    {pack?.tickets ? '無料の個別面談を予約する' : '無料で「個別面談 ＆ お試し添削」を体験する'}
                  </Button>
                </a>
                )}
              </div>
            </div>
          )}

          <div className={`grid gap-8 lg:gap-12 items-stretch ${pack?.tickets ? 'max-w-xl mx-auto' : 'md:grid-cols-2'} ${pack ? 'mt-10' : 'mt-16'}`}>
            
            {/* Plan 1 */}
            <div className="flex flex-col bg-white border border-[#800000]/30 rounded-3xl shadow-xl overflow-hidden relative h-full">
              <div className="bg-[#800000] text-white px-6 py-8 text-center flex flex-col items-center justify-center min-h-[180px]">
                {!pack && (
                  <span className="inline-block bg-white text-[#800000] text-xs font-bold px-4 py-1.5 rounded-full tracking-widest shadow-sm mb-4">
                    【本年度 新規受入 残り{remainingSeats}名】
                  </span>
                )}
                {pack && (
                  <span className="inline-block bg-white/15 text-white text-xs font-bold px-4 py-1.5 rounded-full tracking-widest mb-4">
                    来年度（{pack.nextExamYear}年度入試）向け
                  </span>
                )}
                <h4 className="text-xl md:text-2xl font-bold tracking-wide font-serif leading-snug">月額サブスクリプションプラン</h4>
                <p className="text-white/80 text-sm mt-3 font-medium">{pack ? `${pack.nextExamYear}年度入試に向けて、今から早めに始めたい方` : 'SFC一般入試（小論文）を本気で完成させたい方'}</p>
              </div>

              <div className="flex-1 flex flex-col p-8 md:p-12">
                <div className="mb-8 text-center border-b border-slate-100 pb-8">
                  <p className="text-[#666666] text-sm mb-3 font-medium tracking-widest">月額料金</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-5xl md:text-6xl font-bold text-[#800000] font-serif">{yen(monthlyFee)}</span>
                    <span className="text-xl font-bold text-[#800000] whitespace-nowrap">円 / 月</span>
                  </div>
                  <p data-nosnippet className="text-sm text-[#800000] mt-3 font-bold">別途 初回入塾金 {yen(ENROLLMENT_FEE)}円</p>
                </div>

                <div className="mb-8 bg-[#FAF9F6] py-3 rounded-xl border border-slate-100 flex items-center justify-center gap-2">
                  <Check className="w-4 h-4 text-[#800000]" />
                  <span className="text-sm font-bold text-[#333333]">追加講習費・教材費 一切不要</span>
                </div>

                <ul className="space-y-5 mb-10 flex-1 px-2">
                  <li className="flex items-center gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#800000] shrink-0" />
                    <span className="text-base text-[#333333] font-medium">過去問徹底添削 <span className="font-bold text-[#800000]">無制限</span></span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#800000] shrink-0" />
                    <span className="text-base text-[#333333] font-medium">塾長オンライン面談（週1回）</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#800000] shrink-0" />
                    <span className="text-base text-[#333333] font-medium">{pack ? '入試までの学習戦略・スケジュール管理' : '直前期の学習戦略・スケジュール管理'}</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#800000] shrink-0" />
                    <span className="text-base text-[#333333] font-medium">塾長直通LINE 質問し放題（解約まで）</span>
                  </li>
                </ul>
                {pack?.essayOnly && <p className="-mt-4 mb-8 px-2 text-xs text-[#666666] leading-relaxed">※来年度（{pack.nextExamYear}年度入試）に向けてご検討の方は、面談のあとに1週間の無料体験（3回の提出まで）をご利用いただけます。{pack.tickets ? '今年度の入試を受ける方は対象外です。' : ''}</p>}

                <div className="flex flex-col gap-5 mt-auto">
                  <a href="#contact-form" onClick={handleSmoothScroll}>
                    <Button className="w-full rounded-full bg-[#800000] hover:bg-[#C5A059] text-white h-16 text-base font-bold transition-colors shadow-md group whitespace-normal leading-snug">
                      無料で「個別面談 ＆ お試し添削」を体験する
                    </Button>
                  </a>

                </div>
              </div>
            </div>

            {/* Plan 2 */}
            {!pack?.tickets && (
            <div className="flex flex-col bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden relative h-full">
              <div className="bg-slate-100 text-[#002147] px-6 py-8 text-center flex flex-col items-center justify-center min-h-[180px]">
                <h4 className="text-xl md:text-2xl font-bold tracking-wide font-serif leading-snug">単発プラン（5回分）</h4>
                <p className="text-[#666666] text-sm mt-3 font-medium">{pack?.essayOnly ? '国立大学志望でSFCを併願する方・他塾と併用したい方' : '他塾と併用・伸び悩みを解消したい方'}</p>
              </div>

              <div className="flex-1 flex flex-col p-8 md:p-12">
                <div className="mb-8 text-center border-b border-slate-100 pb-8">
                  <p className="text-[#666666] text-sm mb-3 font-medium tracking-widest">チケット料金（5回）</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-5xl md:text-6xl font-bold text-[#002147] font-serif">{yen(TICKET_FEE)}</span>
                    <span className="text-xl font-bold text-[#002147]">円</span>
                  </div>
                  <p className="text-sm text-[#002147] mt-3 font-bold">入塾金不要</p>
                </div>

                <div className="mb-8 bg-[#FAF9F6] py-3 rounded-xl border border-slate-100 flex items-center justify-center gap-2 opacity-80">
                  <Check className="w-4 h-4 text-[#666666]" />
                  <span className="text-sm font-bold text-[#666666]">追加講習費・教材費 一切不要</span>
                </div>

                <ul className="space-y-6 mb-12 flex-1 px-2 opacity-90">
                  <li className="flex items-center gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#002147] shrink-0" />
                    <span className="text-base text-[#333333] font-medium">お好きな過去問・テーマを5回分添削</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#002147] shrink-0" />
                    <span className="text-base text-[#333333] font-medium">塾長による丁寧な赤ペンフィードバック</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#002147] shrink-0" />
                    <span className="text-base text-[#333333] font-medium">LINEでの質疑応答（該答案件について）</span>
                  </li>
                </ul>
                {pack?.essayOnly && !pack.tickets && <p className="-mt-8 mb-8 px-2 text-xs text-[#666666] leading-relaxed">※単発プランには無料体験はありません。</p>}

                <div className="flex flex-col gap-5 mt-auto">
                  <a href="#contact-form" onClick={handleSmoothScroll}>
                    <Button variant="outline" className="w-full rounded-full border-2 border-slate-200 text-[#002147] hover:border-[#002147] hover:bg-transparent h-16 text-base font-bold transition-colors whitespace-normal leading-snug">
                      {pack?.essayOnly ? '無料の個別面談を予約する' : '無料で「個別面談 ＆ お試し添削」を体験する'}
                    </Button>
                  </a>

                </div>
              </div>
            </div>
            )}

          </div>
        </div>
      </section>

      {/* Essay Method Section */}
      <section className="py-24 md:py-32 px-4 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-4xl mx-auto text-center bg-[#FAF9F6] p-12 md:p-20 rounded-3xl border border-slate-200 shadow-sm">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[#002147] font-serif mb-8 tracking-wide">
            佐藤塾の小論文指導とは
          </h2>
          <p className="text-base md:text-lg text-[#666666] leading-loose mb-12 max-w-2xl mx-auto font-medium">
            慶應SFC合格に欠かせない「問いを立てる力」を、塾長がどのように指導しているか。そのメソッドを公開しています。
          </p>
          <Link href="/guide/essay" className="inline-block w-full md:w-auto">
            <Button className="w-full md:w-auto rounded-full bg-[#002147] text-white font-bold px-12 py-7 h-auto text-base md:text-lg transition-colors duration-300 hover:bg-[#800000] shadow-md">
              小論文指導メソッドを読む
            </Button>
          </Link>
  </div>
  </section>


  
  {/* SFC Guides Section */}
      <section className="py-24 md:py-32 px-4" style={{ backgroundColor: '#002147' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 md:mb-20">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white font-serif tracking-widest mb-6">
              SFC対策 完全ガイド
            </h2>
            <p className="text-white/70 text-base md:text-lg max-w-2xl mx-auto leading-loose font-medium">
              佐藤塾が積み重ねてきた「小論文」と「AO入試」の攻略メソッドを、すべて無料で公開しています。ぜひ読んでみてください。
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            <Link href="/guide/essay/articles" className="group block h-full">
              <div className="bg-transparent border border-white/20 rounded-3xl p-8 md:p-12 hover:border-[#C5A059] transition-colors duration-300 h-full flex flex-col">
                <h3 className="text-2xl font-bold text-white font-serif mb-6 group-hover:text-[#C5A059] transition-colors pb-4 border-b border-white/20 inline-block w-fit">
                  小論文 対策ガイド
                </h3>
                <div className="flex-1">
                  <p className="text-white/80 mb-10 leading-loose text-base md:text-lg mt-4 font-medium">
                    「何を書けばいいかわからない」を抜け出して、SFCの教授をうなずかせる文章の組み立て方と、資料の読み解き方を解説します。
                  </p>
                </div>
                <div className="flex items-center text-[#C5A059] font-bold mt-auto font-serif text-base tracking-widest">
                  <span>記事一覧を読む</span>
                  <ArrowRight className="w-5 h-5 ml-4 group-hover:translate-x-2 transition-transform" />
                </div>
              </div>
            </Link>

            <Link href="/ao-guide" className="group block h-full">
              <div className="bg-transparent border border-white/20 rounded-3xl p-8 md:p-12 hover:border-[#C5A059] transition-colors duration-300 h-full flex flex-col">
                <h3 className="text-2xl font-bold text-white font-serif mb-6 group-hover:text-[#C5A059] transition-colors pb-4 border-b border-white/20 inline-block w-fit">
                  AO入試 対策ガイド
                </h3>
                <div className="flex-1">
                  <p className="text-white/80 mb-10 leading-loose text-base md:text-lg mt-4 font-medium">
                    目立つ実績がなくても大丈夫。自分だけの研究テーマの見つけ方から、志望理由書やポートフォリオの作り方まで解説します。
                  </p>
                </div>
                <div className="flex items-center text-[#C5A059] font-bold mt-auto font-serif text-base tracking-widest">
                  <span>ガイドを読む</span>
                  <ArrowRight className="w-5 h-5 ml-4 group-hover:translate-x-2 transition-transform" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section id="contact-form" className="py-24 md:py-32 px-4 bg-[#FAF9F6] border-b border-[#E5E7EB] scroll-mt-20">
        <div className="max-w-2xl mx-auto">
          
          {/* AO Notice Block */}
          <div className="mb-16 bg-white border border-[#002147]/20 p-6 rounded-2xl text-center shadow-sm">
            <p className="text-[#333333] text-sm md:text-base font-medium leading-relaxed">
              <span className="text-[#800000] font-bold">【お知らせ】</span><br />
              今年度のAO入試対策は受付を終了いたしました。<br />
              現在は<strong className="text-[#002147]">「一般入試（小論文）対策」</strong>に特化して指導を行っております。
            </p>
          </div>

          <SectionTitle>
            {pack?.tickets ? <>無料の個別面談に申し込む</> : <>無料の個別面談 ＆<br className="md:hidden"/> 「お試し添削」に申し込む</>}
          </SectionTitle>

          <div className="mt-10 max-w-xl mx-auto bg-white border border-[#C5A059]/40 rounded-2xl px-5 py-5 text-center shadow-sm">
            <p className="text-sm md:text-base font-bold text-[#002147] mb-3">申込から面談確定まで、メールの返信待ちはありません</p>
            <ol className="flex flex-col sm:flex-row sm:items-center sm:justify-center gap-2 sm:gap-3 text-sm text-[#333333] font-medium">
              <li><span className="font-bold text-[#800000] mr-1">1.</span>フォーム送信（約1分）</li>
              <li className="hidden sm:block text-[#C5A059]">→</li>
              <li><span className="font-bold text-[#800000] mr-1">2.</span>その場で面談日時を選ぶ</li>
              <li className="hidden sm:block text-[#C5A059]">→</li>
              <li><span className="font-bold text-[#800000] mr-1">3.</span>予約確定（Meetリンクをメール送付）</li>
            </ol>
          </div>

          <div className="bg-white border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-3xl overflow-hidden mt-16">
            <div className="p-8 md:p-12">
              {isSubmitted ? (
                <div id="booking-complete" className="text-center py-6 md:py-10">
                  <div className="w-20 h-20 bg-[#002147]/5 text-[#002147] rounded-full flex items-center justify-center mx-auto mb-5">
                    <Check className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-[#002147] mb-5 font-serif">お申し込みが完了しました！</h3>
                  <div className="max-w-md mx-auto mb-10 p-6 bg-[#FAF9F6] border border-[#C5A059]/40 rounded-xl">
                    <p className="text-sm font-bold text-[#002147] mb-3">面談の日時は、今すぐお選びいただけます</p>
                    <p className="text-sm text-[#333333] leading-relaxed mb-4">
                      保護者の方のご同席が必須です。ご都合のよい日時をお選びください。
                    </p>
                    <a
                      href={BOOKING_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
                          (window as any).gtag('event', 'booking_click', { event_category: 'Contact' })
                        }
                      }}
                      className="inline-block rounded-full bg-[#800000] hover:bg-[#C5A059] text-white px-8 py-3 font-bold transition-colors"
                    >
                      面談の日時を選ぶ
                    </a>
                  </div>
                  <p className="text-[#333333] leading-loose mb-10 text-base md:text-lg border-y border-slate-100 py-6 font-medium">
                    個別面談へのお申し込みありがとうございます。<br />
                    受付完了のメールをお送りしました。
                  </p>
                  <div className="text-left max-w-md mx-auto mb-10">
                    <p className="text-sm font-bold text-[#002147] mb-4 tracking-wider">今後の流れ</p>
                    <ol className="space-y-3 text-sm md:text-base text-[#333333] leading-relaxed">
                      <li><span className="font-bold text-[#800000] mr-2">1.</span>上のボタンから面談の日時をお選びください（合う日がない場合はメールでご相談ください）</li>
                      <li><span className="font-bold text-[#800000] mr-2">2.</span>オンラインで無料の個別面談（現状と志望をお伺いし、学習プランをご提案します）</li>
                      <li><span className="font-bold text-[#800000] mr-2">3.</span>{pack?.tickets ? '（来年度に向けて月額プランをご検討の方のみ）' : pack?.essayOnly ? '（直前添削プラン・月額プランをご検討の方。単発プランは対象外）' : ''}「お試し添削」（3回の提出、または1週間のどちらか早いほうまで）で指導内容をご体験いただきます</li>
                      <li><span className="font-bold text-[#800000] mr-2">4.</span>ご納得いただけた場合のみ、ご入塾となります</li>
                    </ol>
                  </div>
                  <p className="text-sm text-[#666666] font-medium">
                    ※受付完了のメールが届かない場合は、迷惑メールフォルダをご確認のうえ、お手数ですが再度お申し込みください。
                  </p>
                </div>
              ) : (
                <form className="space-y-8" onSubmit={handleFormSubmit}>
                  {formError && (
                    <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
                      <p className="text-sm text-red-700 font-bold">{formError}</p>
                    </div>
                  )}

                  <div className="mb-10 p-6 md:p-8 bg-[#FAF9F6] border border-[#C5A059]/40 rounded-xl">
                    <h4 className="font-bold text-[#800000] mb-3 font-serif">📝 {pack?.tickets ? '面談の流れ' : '面談およびお試し添削の流れ'}</h4>
                    <p className="text-sm text-[#333333] leading-relaxed font-medium">
                      {pack?.essayOnly && !pack.tickets ? <>面談で現状と志望をお伺いし、入試までに直すべき点と、合うプランをご提案します。「直前添削プラン」をご検討の方は、面談のあとに無料体験として、<strong>「日本の論点」の記事をもとに答案を書いていただき、書き直しを含めて3回</strong>添削します。「単発プラン（5回分）」には無料体験はありません。来年度（{pack.nextExamYear}年度入試）に向けて「月額サブスクリプションプラン」をご検討の方は、1週間の無料体験（3回の提出まで）をご利用いただけます。無理な勧誘は一切しません。</> : pack?.essayOnly ? <>面談で現状と志望をお伺いし、入試までに直すべき点と、合うプランをご提案します。無理な勧誘は一切しません。<span className="block mt-2 text-xs text-[#666666]">※来年度（{pack.nextExamYear}年度入試）に向けて「月額サブスクリプションプラン」をご検討の方は、面談のあとに<strong>「要約＋意見」のミニ小論文の無料添削</strong>（3回の提出、または1週間のどちらか早いほうまで）をご体験いただけます。今年度の入試を受ける方は対象外です。</span>{pack?.tickets && !pack.closed && <span className="block mt-2 text-xs text-[#800000] font-bold">※今年度の入試を受ける方は、面談なしの「{pack.name}（{pack.tickets}回分）」を<Link href="/apply" className="underline">申込ページ</Link>からお申し込みください（2月7日まで）。</span>}</> : <>面談で現状をヒアリング後、<strong>「要約＋意見」のミニ小論文の無料添削</strong>を行います（3回の提出、または1週間のどちらか早いほうまで）。無理な勧誘は一切しません。まずはプロとの壁打ちとしてご利用ください。</>}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#002147] mb-3">
                      お名前 <span className="text-[#800000]">*</span>
                    </label>
                    <Input
                      placeholder="佐藤 太郎"
                      className="rounded-xl border border-slate-300 focus:border-[#002147] focus:ring-1 h-14 bg-white text-base px-4"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#002147] mb-3">
                      メールアドレス <span className="text-[#800000]">*</span>
                    </label>
                    <Input
                      type="email"
                      placeholder="example@email.com"
                      className="rounded-xl border border-slate-300 focus:border-[#002147] focus:ring-1 h-14 bg-white text-base px-4"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#002147] mb-3">
                      電話番号 <span className="text-[#800000]">*</span>
                    </label>
                    <Input
                      placeholder="09012345678"
                      className="rounded-xl border border-slate-300 focus:border-[#002147] focus:ring-1 h-14 bg-white text-base px-4"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#002147] mb-3">
                      入力する人 <span className="text-[#800000]">*</span>
                    </label>
                    <div className="flex gap-6">
                      {[{ v: 'student', l: '生徒本人' }, { v: 'guardian', l: '保護者' }].map((o) => (
                        <label key={o.v} className="flex items-center gap-2 text-base text-[#333333] cursor-pointer">
                          <input
                            type="radio"
                            name="respondent"
                            value={o.v}
                            checked={formData.respondent === o.v}
                            onChange={(e) => setFormData({ ...formData, respondent: e.target.value })}
                            required
                            className="w-5 h-5 accent-[#002147]"
                          />
                          {o.l}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#002147] mb-3">
                      学年（受験する方） <span className="text-[#800000]">*</span>
                    </label>
                    <div className="relative">
                      <select
                        className="w-full h-14 px-4 border border-slate-300 rounded-xl bg-white text-[#333333] focus:border-[#002147] focus:outline-none focus:ring-1 focus:ring-[#002147] text-base appearance-none cursor-pointer"
                        value={formData.grade}
                        onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                        required
                      >
                        <option value="">学年を選択してください</option>
                        <option value="高校3年生">高校3年生</option>
                        <option value="高校2年生">高校2年生</option>
                        <option value="高校1年生">高校1年生</option>
                        <option value="既卒">既卒（浪人）</option>
                        <option value="その他">その他</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#666666]">
                        <ArrowDown className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#002147] mb-3">
                      検討中のプラン <span className="text-[#800000]">*</span>
                    </label>
                    <div className="relative">
                      <select
                        className="w-full h-14 px-4 border border-slate-300 rounded-xl bg-white text-[#333333] focus:border-[#002147] focus:outline-none focus:ring-1 focus:ring-[#002147] text-base appearance-none cursor-pointer"
                        value={formData.plan}
                        onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                        required
                      >
                        <option value="">プランを選択してください</option>
{pack && !pack.tickets && <option value="pack">{`${pack.name}（${pack.start}スタート）`}</option>}
{!pack?.tickets && <option value="ticket">単発プラン（5回分）</option>}
<option value="monthly">{pack ? `月額サブスクリプションプラン（来年度・${pack.nextExamYear}年度入試向け）` : '月額サブスクリプションプラン'}</option>
                        <option value="undecided">まだ決めていない（面談後に相談したい）</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#666666]">
                        <ArrowDown className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#002147] mb-3">
                      現在の状況やご相談（任意）
                    </label>
                    <Textarea
                      placeholder="「小論文を書いたことがない」「英語の成績が伸び悩んでいる」など、SFC合格に向けて不安なことがあればご自由にお書きください。塾長が直接お答えします。"
                      className="rounded-xl border border-slate-300 focus:border-[#002147] focus:ring-1 min-h-[180px] bg-white p-4 text-base leading-loose"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                  </div>

                  <div className="pt-8 mt-12 border-t border-slate-200">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full rounded-full bg-[#800000] hover:bg-[#C5A059] text-white min-h-[72px] h-auto px-4 text-base sm:text-lg md:text-xl font-bold whitespace-normal transition-all duration-300 group shadow-md hover:shadow-lg hover:-translate-y-1"
                    >
                      <span className="flex items-center justify-center gap-1 sm:gap-3 font-serif tracking-wide sm:tracking-widest">
                        {isLoading ? '送信中...' : '無料の個別面談に申し込む'}
                        {!isLoading && <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />}
                      </span>
                    </Button>
                    <p className="text-sm text-center text-[#666666] mt-6 font-medium tracking-wide">
                      ※送信後すぐに面談の日時を選べます（担当者からの返信を待つ必要はありません）
                    </p>
                  </div>

                  <p className="text-xs text-center text-[#999999] pt-4 font-medium">
                    送信いただいた情報は、お客様へのサービス提供のため、安全に管理されます。
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 md:py-32 px-4 bg-white scroll-mt-20">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[#002147] font-serif tracking-widest">よくある質問</h2>
          </div>

          <div className="space-y-2">
            {homeFaqs.map((faq) => (
              <details key={faq.question} className="group border-b border-slate-200 pb-2">
                <summary className="flex items-center justify-between cursor-pointer py-6 hover:opacity-70 transition-opacity list-none">
                  <span className="font-bold text-[#002147] text-base md:text-lg leading-relaxed">
                    {faq.question}
                  </span>
                  <span className="text-[#C5A059] text-2xl font-bold group-open:hidden ml-6 flex-shrink-0">＋</span>
                  <span className="text-[#C5A059] text-2xl font-bold hidden group-open:block ml-6 flex-shrink-0">－</span>
                </summary>
                <div
                  {...(faq.noSnippet ? { 'data-nosnippet': true } : {})}
                  className="pt-2 pb-8 text-[#666666] leading-loose text-base font-medium"
                >
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
      <FloatingCTA />
    </div>
  )
}
