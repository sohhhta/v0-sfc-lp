'use client'

import React from 'react';
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Check, ArrowRight, PenTool, FileSearch, BrainCircuit, MessageSquare, LightbulbOff } from 'lucide-react'
import { ArticleNavigation } from '@/components/article-ui';
import { phrase } from '@/lib/phrase';

const ESSAY_ARTICLES = [
  { href: '/guide/logic-writing', label: '実践編', title: '合格点に届かない理由とロジカルライティング', desc: '設問の把握・論理的な構成・体系的な解答の手順' },
  { href: '/guide/time-management', label: '時間配分編', title: 'SFC小論文の120分をどう使うか', desc: '最初の40分で作る構成メモと、書き切るための時間配分' },
  { href: '/guide/data-reading', label: '資料読解編', title: '膨大な資料から使えるデータを見抜く', desc: '主張を補強するエビデンスだけを素早く抜き出す読み方' },
  { href: '/guide/tech-society', label: '頻出テーマ編', title: 'テクノロジーと社会問題の攻略法', desc: 'SFCで最も頻出するテーマへのアプローチの型' },
  { href: '/guide/past-exams', label: '過去問演習編', title: '白紙から合格答案を組み立てる思考プロセス', desc: '過去問を「解く」のではなく「分析する」進め方' },
]

// 【SEO最適化】H3だった見出しをH2に変更し、検索エンジンが文書構造を正しく理解できるように修正
function SectionTitle({ children, subtitle }: { children: React.ReactNode; subtitle?: string }) {
  return (
    <div className="text-center mb-10">
      <div className="flex items-center justify-center gap-6 mb-6">
        <div className="h-px w-16 bg-[#002147]" />
        <div className="w-2 h-2 bg-[#002147] rotate-45" />
        <div className="h-px w-16 bg-[#002147]" />
      </div>
      <h2 className="text-3xl md:text-4xl font-bold text-primary font-serif tracking-[0.08em]">
        {children}
      </h2>
      {subtitle && (
        <p className="text-muted-foreground mt-4 text-lg">{subtitle}</p>
      )}
      <div className="flex items-center justify-center gap-6 mt-6">
        <div className="h-px w-16 bg-[#002147]" />
        <div className="w-2 h-2 bg-[#002147] rotate-45" />
        <div className="h-px w-16 bg-[#002147]" />
      </div>
    </div>
  )
}

export default function EssayGuidePage() {
  // SEO構造化データ（JSON-LD）は維持
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "SFC小論文攻略メソッド | 慶應SFC専門対策の佐藤塾",
    "description": "慶應SFC合格に必要な「問題発見・解決能力」を測る小論文試験の全容と対策。圧倒的な資料量や配点の高さへの正しいアプローチを解説。",
    "image": "https://www.sfc-satojuku.com/hero.jpg",
    "author": {
      "@type": "Person",
      "name": "佐藤颯太"
    },
    "publisher": {
      "@type": "Organization",
      "name": "佐藤塾"
    },
    "mainEntityOfPage": "https://www.sfc-satojuku.com/guide/essay"
  };

  return phrase(
    <div className="min-h-screen bg-background text-slate-900 font-sans leading-relaxed selection:bg-[#C5A059]/30">
      {/* Google構造化データの流し込み */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative py-16 md:py-24 px-4 bg-gradient-to-b from-[#002147] to-[#003d6b]">
        <div className="max-w-5xl mx-auto text-center">
          <span className="inline-block text-xs font-bold tracking-[0.25em] text-[#C5A059] border border-[#C5A059]/50 px-5 py-2 rounded-full mb-8 uppercase">
            SFC ESSAY CONCEPT LP
          </span>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-5 md:mb-6 font-serif tracking-[0.08em]" style={{ wordBreak: 'keep-all' }}>
            SFC小論文攻略メソッド
          </h1>
          <p className="text-base md:text-lg text-white/80 max-w-2xl mx-auto leading-relaxed px-4">
            慶應SFC合格に必要な「問題発見・解決能力」を測る小論文試験。その全容と対策の大枠を解説しています。
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-16 md:py-20">

        {/* SFC小論文とは */}
        <section className="mb-20">
          {/* 【SEO最適化】自然な形で検索キーワードを注入 */}
          <SectionTitle>慶應SFC小論文とは</SectionTitle>
          <div className="bg-white border-l-4 border-[#002147] px-6 md:px-10 py-8 rounded-lg shadow-lg mb-8">
            <p className="text-base md:text-lg text-[#333333] leading-relaxed font-medium">
              SFCの小論文は、文章力ではなく<span className="text-[#800000] font-bold">「問題発見・解決能力」を測る試験</span>です。平均でも10枚以上の膨大な資料を読み解き、現代社会の複雑な課題に対し、あなた独自の具体的な解決策を提示することが求められます。
            </p>
          </div>
        </section>

        {/* SFC小論文の3つの特徴 */}
        <section className="mb-20">
          {/* 【SEO最適化】自然な形で検索キーワードを注入 */}
          <SectionTitle>SFC小論文の3つの特徴と難しさ</SectionTitle>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white border-2 border-[#002147]/30 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-bold text-[#002147] font-serif mb-4">圧倒的な資料量</h3>
              <p className="text-sm text-[#333333] leading-relaxed">
                学部によっては20ページ近い資料が出されることもあり、<span className="text-[#800000] font-bold">速読力と情報の取捨選択が必須</span>。限られた試験時間で、どの資料が最も重要かを見抜く判断力が問われます。
              </p>
            </div>

            <div className="bg-white border-2 border-[#800000]/30 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-bold text-[#800000] font-serif mb-4">配点の高さ</h3>
              <p className="text-sm text-[#333333] leading-relaxed">
                英語や数学と同じ<span className="text-[#800000] font-bold">200点満点</span>。小論文での逆転合格が最も起きやすいのがSFC。一教科の比重が極めて大きいからこそ、集中的な対策が効果的です。
              </p>
            </div>

            <div className="bg-white border-2 border-[#C5A059]/30 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-bold text-[#C5A059] font-serif mb-4">「問い」を立てる力</h3>
              <p className="text-sm text-[#333333] leading-relaxed">
                与えられた課題に答えるだけでなく、<span className="text-[#800000] font-bold">「何が真の問題なのか」を自ら定義する力</span>が最も評価されます。これがSFCで最も求められる思考力です。
              </p>
            </div>
          </div>
        </section>

        {/* 効果的な学習法 */}
        <section className="mb-20">
          {/* 【SEO最適化】自然な形で検索キーワードを注入 */}
          <SectionTitle>SFC小論文対策における効果的な学習法</SectionTitle>
          <div className="space-y-6">
            <div className="bg-[#F8F9FA] border-l-4 border-[#002147] pl-6 py-6 rounded-r-lg">
              <h4 className="text-lg font-bold text-[#002147] font-serif mb-3">小論文の基礎を固める</h4>
              <p className="text-sm text-[#333333] leading-relaxed">
                まずは、ロジカルシンキングとロジカルライティングの基礎を固めます。その他にも接続詞や体系的な記述なども学びます。<span className="font-bold">この過程を踏めるかどうかが合格に一番影響します</span>。
              </p>
            </div>

            <div className="bg-[#F8F9FA] border-l-4 border-[#800000] pl-6 py-6 rounded-r-lg">
              <h4 className="text-lg font-bold text-[#800000] font-serif mb-3">とにかく量をこなす</h4>
              <p className="text-sm text-[#333333] leading-relaxed">
                次に様々な問題に対して、自分の思考を言語化しフィードバックをもらうという工程をとにかく踏みましょう。佐藤塾ではAIによる即時フィードバックで<span className="font-bold">圧倒的な量の担保を実現します</span>。この反復サイクルが、最も効率的な学習方法です。
              </p>
            </div>

            <div className="bg-[#F8F9FA] border-l-4 border-[#C5A059] pl-6 py-6 rounded-r-lg">
              <h4 className="text-lg font-bold text-[#C5A059] font-serif mb-3">過去問の「型」を覚える</h4>
              <p className="text-sm text-[#333333] leading-relaxed">
                総合政策と環境情報の出題傾向の違いを理解し、何度も反復練習する。<span className="font-bold">1つの年度の問題でも複数の答案を作り、SFCの過去問を繰り返し解きましょう</span>。年度が違う問題でも、共通するパターンを見つけられます。
              </p>
            </div>

            <div className="bg-[#F8F9FA] border-l-4 border-[#002147] pl-6 py-6 rounded-r-lg">
              <h4 className="text-lg font-bold text-[#002147] font-serif mb-3">同じ人に長期的に指導してもらう</h4>
              <p className="text-sm text-[#333333] leading-relaxed">
                長期的に指導してもらうことで、過去の内容も踏まえ自分では気づけない「独自の視点」を磨き上げます。<span className="font-bold">佐藤塾ではAIの添削だけでなく、人間にしかできない指導を塾長自ら行うことで、AIと人間を組み合わせた指導を実現しています。</span>
              </p>
            </div>
          </div>
        </section>

        {/* 書き方のポイント */}
        <section className="mb-20">
          {/* 【SEO最適化】自然な形で検索キーワードを注入 */}
          <SectionTitle>高得点を狙う書き方のポイント</SectionTitle>
          <div className="space-y-6">
            <div className="bg-white border-2 border-[#002147] rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <h4 className="text-lg font-bold text-[#002147] font-serif mb-3">設問の意図を正確に捉える</h4>
              <p className="text-sm text-[#333333] leading-relaxed">
                出題者が何を求めているか、資料のどこにヒントがあるかを最初に見抜く。この第一段階が不正確だと、その後の論述がいくら素晴らしくても合格点に達しません。
              </p>
            </div>

            <div className="bg-white border-2 border-[#C5A059] rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <h4 className="text-lg font-bold text-[#C5A059] font-serif mb-3">小論文として成立する文を書く</h4>
              <p className="text-sm text-[#333333] leading-relaxed">
                ロジカルにライティングすることは小論文にとって最重要です。どれだけ面白い内容や独自性が高い内容を書いても論理的に書かれていないと高得点は取れません。
              </p>
            </div>

            <div className="bg-white border-2 border-[#800000] rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <h4 className="text-lg font-bold text-[#800000] font-serif mb-3">独自性と実現可能性</h4>
              <p className="text-sm text-[#333333] leading-relaxed">
                単なる理想論や一般論ではなく、技術的・社会的に実行可能かつ独自性がある解決策を提示するようにしましょう。SFCが求めているのは、現実を見据えた実践的かつ個性的な思考力です。
              </p>
            </div>
          </div>
        </section>

        {/* 対策記事の一覧（各記事への入口） */}
        <section className="mt-24">
          <SectionTitle subtitle="試験の全容をつかんだら、テーマごとの対策記事へ">SFC小論文 対策記事</SectionTitle>
          <ul className="grid gap-4 md:grid-cols-2">
            {ESSAY_ARTICLES.map((a) => (
              <li key={a.href}>
                <Link
                  href={a.href}
                  className="group flex h-full items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span>
                    <span className="block text-xs font-bold tracking-wider text-[#800000] mb-1">{a.label}</span>
                    <span className="block font-serif text-base font-bold leading-snug text-[#002147] group-hover:text-[#800000]">{a.title}</span>
                    <span className="mt-2 block text-xs leading-relaxed text-slate-500">{a.desc}</span>
                  </span>
                  <ArrowRight size={18} className="mt-1 shrink-0 text-[#800000] transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center text-sm">
            <Link href="/guide/essay/articles" className="font-bold text-[#002147] underline underline-offset-4 hover:text-[#800000]">対策記事の一覧を見る</Link>
            <span className="mx-3 text-slate-300">|</span>
            <Link href="/#pricing" className="font-bold text-[#002147] underline underline-offset-4 hover:text-[#800000]">佐藤塾の料金プランを見る</Link>
          </p>
        </section>

        {/* リンク案内カード (既存の強い導線を維持) */}
        <section className="mt-24 mb-10">
          <div className="bg-[#800000]/5 border-2 border-[#800000]/20 rounded-2xl p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#800000] text-white flex items-center justify-center flex-shrink-0">
                <PenTool size={22} />
              </div>
              <div className="text-left">
                <span className="text-xs font-bold text-[#800000] tracking-wider uppercase block mb-1">RECOMMENDED ARTICLE</span>
                <h4 className="text-lg md:text-xl font-bold text-[#002147] font-serif">
                  【実践編】合格点に届かない理由とロジカルライティング
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  採点官に評価される文章の書き方をステップバイステップで詳しく解説。
                </p>
              </div>
            </div>
            <Link href="/guide/logic-writing" className="w-full md:w-auto">
              <Button className="bg-[#800000] hover:bg-[#600000] text-white font-bold w-full md:w-auto px-6 py-4 flex items-center justify-center gap-2 whitespace-nowrap">
                この記事を読む <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </section>

      </main>

      {/* CTA Section */}
      <section className="py-16 md:py-20 px-4 bg-gradient-to-r from-[#800000] to-[#600000]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white font-serif mb-4">
            小論文対策で迷ったら、まずは無料相談
          </h2>
          <p className="text-base text-white/80 mb-8 leading-relaxed">
            あなたの現在地を診断し、SFC合格までの道筋を塾長が直接ご提案します。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/#contact-form">
              <Button className="bg-[#C5A059] hover:bg-[#9d8a42] text-[#002147] font-bold px-10 py-6 h-auto w-full sm:w-auto">
                無料で塾長に相談する
              </Button>
            </Link>

          </div>
        </div>
      </section>
    </div>
  )
}
