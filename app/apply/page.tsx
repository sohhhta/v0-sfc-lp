import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { FINAL_PLAN, finalPlanStatus } from '@/lib/final-plan'
import ApplyForm from './apply-form'

// 受付の開始（2/1 0:00）と締切（2/7 23:59）に合わせて表示を変えるため、5分ごとに作り直す
export const revalidate = 300

export const metadata: Metadata = {
  title: 'お申し込み｜慶應SFC専門塾 佐藤塾',
  robots: { index: false },
}

export default function ApplyPage() {
  const status = finalPlanStatus()
  // 1月中は79,800円を出さない（12/28 塾長）。受付前はページごと出さない
  if (status === 'before') notFound()

  return (
    <main className="bg-[#FAF9F6] min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-2xl mx-auto">
        <p className="text-xs font-bold tracking-widest text-[#800000] mb-2 text-center">今年度（2027年度入試）向け・初回面談なし</p>
        <h1 className="text-2xl md:text-3xl font-bold font-serif text-[#002147] text-center mb-8">
          「{FINAL_PLAN.name}（{FINAL_PLAN.tickets}回分）」のお申し込み
        </h1>
        {status === 'closed' ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <p className="text-base text-[#333333] leading-relaxed mb-6">
              今年度（2027年度入試）に向けたお申し込みは、2月7日で締め切りました。
              来年度（2028年度入試）に向けたご相談は、月額サブスクリプションプランで受け付けています。
            </p>
            <Link href="/#pricing" className="text-[#800000] font-bold underline">料金プランを見る</Link>
          </div>
        ) : (
          <ApplyForm />
        )}
      </div>
    </main>
  )
}
