import Link from "next/link";
import Image from "next/image";
import { LayoutGrid, Clock } from "lucide-react";
import { ByPlan } from '@/lib/plan-season'
import { phrase } from "@/lib/phrase";

// 記事全体のレイアウト幅を一元管理するコンテナ
export function ArticleContainer({ children }: { children: React.ReactNode }) {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 text-[1rem] sm:text-[1.0625rem] leading-[1.9] sm:leading-[1.85]">
      {children}
    </article>
  )
}

// 本文中のハイライト（重要箇所の強調）
export const Highlight = ({ children }: { children: React.ReactNode }) => (
  <span className="bg-gradient-to-b from-transparent from-60% to-[#C5A059]/30 to-60% font-bold text-[#002147]">
    {children}
  </span>
);

// 記事の見出し（紺の縦線＋金の下線の重厚なデザイン、アンカー対応）
export const ArticleH2 = ({
  id,
  children,
}: {
  id?: string;
  children: React.ReactNode;
}) => (
  <h2
    id={id}
    className="scroll-mt-24 text-[1.35rem] sm:text-2xl md:text-3xl font-bold text-[#002147] leading-[1.45] sm:leading-snug mt-14 sm:mt-16 mb-6 sm:mb-8 pl-4 border-l-4 border-[#002147] relative after:content-[''] after:absolute after:-bottom-3 after:left-0 after:w-16 after:h-[3px] after:bg-[#C5A059]"
  >
    {children}
  </h2>
);

// 記事冒頭の目次
export const TableOfContents = ({
  items,
}: {
  items: { id: string; label: string }[];
}) => (
  <nav
    aria-label="目次"
    className="bg-slate-50 border border-slate-200 rounded-xl p-6 md:p-8 mb-12"
  >
    <p className="text-sm font-bold text-[#002147] tracking-wide mb-4 pb-3 border-b border-slate-200">
      目次
    </p>
    <ol className="flex flex-col gap-3">
      {items.map((item, index) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className="flex items-start gap-3 text-slate-700 hover:text-[#800000] transition-colors leading-relaxed"
          >
            <span className="shrink-0 text-[#C5A059] font-bold text-sm mt-0.5">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-sm md:text-base">{phrase(item.label)}</span>
          </a>
        </li>
      ))}
    </ol>
  </nav>
);

// 記事末尾の著者紹介ボックス
export const AuthorBox = () => phrase(
  <section className="flex flex-col sm:flex-row gap-5 items-center sm:items-start bg-slate-50 border border-slate-200 rounded-xl p-6 md:p-8 mt-16">
    <Image
      src="/og-image.png"
      alt="塾長 佐藤颯太"
      width={96}
      height={96}
      priority
      quality={90}
      className="w-24 h-24 rounded-full object-cover border-4 border-[#C5A059] shrink-0"
    />
    <div className="text-center sm:text-left">
      <p className="text-xs font-bold text-[#C5A059] tracking-wide mb-1">
        この記事を書いた人
      </p>
      <p className="text-lg font-bold text-[#002147] mb-2">塾長 佐藤颯太</p>
      <p className="text-sm text-slate-600 leading-relaxed">
        慶應SFC専門塾「佐藤塾」塾長。2人に1人が合格する独自の「AI伴走指導」を確立。
        単なる受験テクニックではなく、生徒一人ひとりの「未来へのオーナーシップ」を引き出す教育を信条とする。
      </p>
    </div>
  </section>
);

// 記事間ナビゲーション（前の記事・一覧に戻る・次の記事の3点配置）
export function ArticleNavigation({
  prev,
  next,
  back,
}: {
  prev?: { title: string; href: string }
  next?: { title: string; href: string }
  back?: { title: string; href: string }
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 py-8 md:py-10 border-t border-gray-200 mt-12 items-center">
      {/* 前の記事 */}
      <div className="flex justify-start order-2 md:order-1">
        {prev && (
          <Link href={prev.href} className="group flex flex-col text-left">
            <span className="text-xs font-bold text-[#C5A059] mb-1">前の記事</span>
            <span className="text-[#002147] font-bold group-hover:text-[#800000] transition-colors line-clamp-2">
              {phrase(prev.title)}
            </span>
          </Link>
        )}
      </div>

      {/* 一覧に戻る */}
      <div className="flex justify-center order-1 md:order-2">
        {back && (
          <Link href={back.href} className="inline-flex items-center justify-center px-6 py-3 border border-gray-200 rounded-full text-sm font-bold text-[#002147] hover:bg-slate-50 transition-colors whitespace-nowrap group">
            <LayoutGrid size={16} className="mr-2 text-[#C5A059] group-hover:text-[#800000] transition-colors" />
            {back.title}
          </Link>
        )}
      </div>

      {/* 次の記事 */}
      <div className="flex justify-end order-3 md:order-3 text-right">
        {next && (
          <Link href={next.href} className="group flex flex-col items-end text-right">
            <span className="text-xs font-bold text-[#C5A059] mb-1">次の記事</span>
            <span className="text-[#002147] font-bold group-hover:text-[#800000] transition-colors line-clamp-2">
              {phrase(next.title)}
            </span>
          </Link>
        )}
      </div>
    </div>
  )
}

// 本文中の強調表現（太字＋ゴールドのアンダーライン）統一ルール
export function ArticleHighlight({ children }: { children: React.ReactNode }) {
  return (
    <strong className="font-bold border-b-[3px] border-[#C5A059]/60 pb-0.5">
      {children}
    </strong>
  );
}

// 記事のファーストビュー（小論文＝白／AO＝紺背景でテーマ出し分け）
export function ArticleHeader({
  theme,
  category,
  title,
  readTime,
  author = "佐藤颯太",
}: {
  theme: "essay" | "ao";
  category: string;
  title: React.ReactNode;
  readTime: number;
  author?: string;
}) {
  const isAo = theme === "ao";

  return phrase(
    <header
      className={`mb-12 text-center ${
        isAo ? "-mx-4 px-4 sm:-mx-6 sm:px-6 pt-16 pb-20 bg-[#002147] text-white" : ""
      }`}
    >
      <div
        className={`inline-block px-4 py-1 text-xs font-bold tracking-widest mb-6 rounded-full ${
          isAo
            ? "bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/30"
            : "bg-[#C5A059]/10 text-[#C5A059]"
        }`}
      >
        {category}
      </div>
      <h1
        className={`text-3xl md:text-5xl font-bold leading-[1.3] mb-8 font-serif ${
          isAo ? "text-white" : "text-[#002147]"
        }`}
      >
        {title}
      </h1>
      <div
        className={`flex items-center justify-center text-sm space-x-6 py-4 max-w-2xl mx-auto ${
          isAo
            ? "text-slate-300 border-y border-white/10"
            : "text-gray-500 border-y border-gray-100"
        }`}
      >
        <span className="flex items-center">
          <Clock
            size={16}
            className={`mr-1.5 ${isAo ? "text-[#C5A059]" : "text-[#800000]"}`}
          />{" "}
          {readTime}分で読めます
        </span>
        <span className={`font-bold ${isAo ? "text-white" : "text-[#002147]"}`}>
          監修：{author}
        </span>
      </div>
    </header>
  );
}

// 小論文の記事の末尾CTA（無料体験と料金への導線）
export const EssayCTA = () => phrase(
  <section className="bg-[#002147] text-white rounded-2xl p-8 md:p-10 mt-16 text-center">
    <p className="text-xs font-bold tracking-widest text-[#C5A059] mb-3">慶應SFC専門塾 佐藤塾の小論文対策</p>
    <h2 className="text-xl md:text-2xl font-bold font-serif mb-4 text-white leading-snug">
      この記事の内容を、あなたの答案で確かめませんか
    </h2>
    <p className="text-sm md:text-base leading-relaxed text-white/85 mb-8">
      <ByPlan dec={<>無料体験（最大3回・1週間のお試し添削）で、塾長があなたの答案に直接赤ペンを入れます。<br className="hidden md:block" /></>} jan={<>無料の個別面談のあと、「直前添削プラン」をご検討の方は、「日本の論点」の記事をもとに書いた答案で、書き直しを含めて3回の無料添削を受けられます。<br className="hidden md:block" /></>} feb={<>無料の個別面談で、あなたの答案の課題と、入試までに直すべき点を塾長がお伝えします。<br className="hidden md:block" />来年度の入試に向けた方は、1週間の無料体験（最大3回のお試し添削）もご利用いただけます。<br className="hidden md:block" /></>} />
      オンラインなので、全国どこからでも受講できます。
    </p>
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      <Link
        href="/#contact-form"
        className="inline-block bg-[#C5A059] hover:bg-[#b38f48] text-[#002147] font-bold text-base px-8 py-4 rounded-full transition-colors shadow-lg"
      >
        <ByPlan dec="無料の個別面談＆お試し添削を申し込む" jan="無料の個別面談＆お試し添削を申し込む" feb="無料の個別面談を申し込む" />
      </Link>
      <Link
        href="/#pricing"
        className="inline-block border border-white/40 hover:bg-white/10 text-white font-bold text-base px-8 py-4 rounded-full transition-colors"
      >
        料金プランを見る
      </Link>
    </div>
  </section>
);

// 記事末尾のCTA（無料相談への導線）
export const ArticleCTA = () => phrase(
  <section className="bg-[#002147] text-white rounded-2xl p-8 md:p-10 mt-12 text-center">
    <p className="text-base md:text-lg leading-relaxed mb-6">
      SFCのAO入試は、決して「過去の経歴を競う場」ではありません。<br />
      あなたの中に眠る「問い」を、私たちと一緒に見つけ出しませんか。
    </p>
    <Link
      href="/#contact-form"
      className="inline-block bg-[#C5A059] hover:bg-[#b38f48] text-[#002147] font-bold text-base md:text-lg px-8 py-4 rounded-full transition-colors shadow-lg"
    >
      無料で塾長に相談する
    </Link>
  </section>
);
