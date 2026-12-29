import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FINAL_PLAN, FINAL_PLAN_TAX, FINAL_PLAN_PRICE_WITH_TAX, FINAL_PLAN_TERMS, finalPlanStatus } from '@/lib/final-plan'
import { yen } from '@/lib/pricing'

export const revalidate = 300

export const metadata: Metadata = {
  title: '利用規約｜慶應SFC専門塾 佐藤塾',
  robots: { index: false },
}

// 規約の文言（12/28 塾長がおすすめ案で了承。消費生活センターか弁護士の確認前）。会費ペイに登録する規約と同じ内容にする
const ARTICLES: [string, string][] = [
  ['第1条（対象）', `この規約は、佐藤塾（以下「当塾」）の「${FINAL_PLAN.name}（${FINAL_PLAN.tickets}回分）」（以下「本プラン」）に適用します。`],
  ['第2条（内容）', `${FINAL_PLAN_TERMS.content}を提供します。${FINAL_PLAN_TERMS.counting}${FINAL_PLAN_TERMS.notIncluded}`],
  ['第3条（料金）', `${yen(FINAL_PLAN.price)}円（税抜）、消費税${yen(FINAL_PLAN_TAX)}円、合計${yen(FINAL_PLAN_PRICE_WITH_TAX)}円（税込）です。${FINAL_PLAN.systemFee > 0 ? `このほか、決済のシステム利用料${yen(FINAL_PLAN.systemFee)}円がかかります。` : ''}入塾金はかかりません。`],
  ['第4条（支払い）', FINAL_PLAN_TERMS.payment],
  ['第5条（申込と契約の成立）', `申込ページの最終確認画面で申し込んだ時点で申込とし、当塾が申込の受付をメールでお知らせした時点で契約が成立します。申込者が18歳未満の場合は、保護者の方の同意を当塾が確認するまで、決済と指導を始めません。申込の締切は${FINAL_PLAN.closesLabel}です。`],
  ['第6条（提供の時期と期間）', FINAL_PLAN_TERMS.period],
  ['第7条（取消し・解約と返金）', FINAL_PLAN_TERMS.cancel],
  ['第8条（答案の扱い）', '提出された答案は、添削と指導の改善のためにだけ使い、本人の同意なく外部に公開しません。'],
  ['第9条（禁止事項）', '添削の内容や教材を、当塾の許可なく第三者に配布・公開することを禁じます。'],
  ['第10条（規約の変更）', '規約を変えるときは、事前にメールまたはLINEでお知らせします。'],
]

export default function TermsPage() {
  if (finalPlanStatus() === 'before') notFound()
  return (
    <main className="bg-[#FAF9F6] min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 md:p-10">
        <h1 className="text-xl md:text-2xl font-bold font-serif text-[#002147] mb-8">利用規約（{FINAL_PLAN.name}）</h1>
        <div className="space-y-6 text-sm text-[#333333] leading-relaxed">
          {ARTICLES.map(([h, b]) => (
            <section key={h}>
              <h2 className="font-bold text-[#002147] mb-1">{h}</h2>
              <p>{b}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
