import { Metadata } from 'next'
import { BUSINESS, FINAL_PLAN_TERMS } from '@/lib/final-plan'

export const metadata: Metadata = {
  title: '特定商取引法に基づく表記｜慶應SFC専門塾 佐藤塾',
}

// 12/28：面談なしでWebから申し込める「最後の仕上げプラン」（通信販売）のために置く。
// 事業者の情報は lib/final-plan.ts の BUSINESS（12/28 塾長が了承）。マージは消費生活センターか弁護士の確認のあと
const ROWS: [string, string][] = [
  ['販売事業者', BUSINESS.seller],
  ['運営責任者', BUSINESS.manager],
  ['所在地', BUSINESS.address],
  ['電話番号', BUSINESS.phone],
  ['メールアドレス', BUSINESS.email],
  ['販売価格', '各プランの料金は、料金プランの欄と申込ページに記載しています（税抜表示。別に消費税がかかります）。'],
  ['商品代金以外の必要料金', '決済のシステム利用料（申込ページに記載）。インターネットの通信料はお客様のご負担です。'],
  ['支払方法・支払時期', FINAL_PLAN_TERMS.payment],
  ['役務の提供時期', FINAL_PLAN_TERMS.period],
  ['申込の撤回・解約', FINAL_PLAN_TERMS.cancel],
  ['動作環境', 'インターネットに接続できるスマートフォン・パソコン・タブレットと、LINEのアカウントが必要です。'],
]

export default function TokushohoPage() {
  return (
    <main className="bg-[#FAF9F6] min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 md:p-10">
        <h1 className="text-xl md:text-2xl font-bold font-serif text-[#002147] mb-8">特定商取引法に基づく表記</h1>
        <dl className="text-sm text-[#333333]">
          {ROWS.map(([k, v]) => (
            <div key={k} className="grid md:grid-cols-[12rem_1fr] gap-1 md:gap-4 py-4 border-b border-slate-100">
              <dt className="font-bold text-[#002147]">{k}</dt>
              <dd className="leading-relaxed">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  )
}
