/**
 * 2月の「最後の仕上げプラン（5回分）」の申込（初回面談なし）に使う決まりごと。
 *
 * 12/28 塾長の決定：2/1 0:00 公開、申込締切 2/7、初回面談なし、79,800円（税抜）。
 * 12/28 塾長の決定：数え方・解約と返金・一括払い・LINE質問の範囲・保護者の確認はおすすめ案のとおり。システム利用料は取らない。
 * 【要記入】は塾長の回答待ち。公開（マージ）前に必ず埋め、消費生活センターか弁護士の確認を受けます。
 * 面談なしでWebだけで契約するため、特定商取引法の「通信販売」として、表記ページと最終確認画面を置きます。
 */

import { effectiveMonth } from './season'

export const FINAL_PLAN = {
  name: '最後の仕上げプラン',
  tickets: 5,
  /** 税抜 */
  price: 79_800,
  /** 会費ペイのシステム利用料。12/28 塾長の決定：このプランでは取らない（決済のときに会費ペイの共通設定を切り替えて戻す） */
  systemFee: 0,
  /** 受付開始（日本時間 2/1 0:00） */
  opensAt: new Date('2027-02-01T00:00:00+09:00'),
  /** 申込締切（日本時間 2/7 23:59:59） */
  closesAt: new Date('2027-02-08T00:00:00+09:00'),
  closesLabel: '2027年2月7日（日）23:59',
  /** 提供の終わり（今年度の一般入試の最終日） */
  endsLabel: '2027年2月18日（木）',
} as const

export const FINAL_PLAN_TAX = Math.round(FINAL_PLAN.price * 0.1)
export const FINAL_PLAN_PRICE_WITH_TAX = FINAL_PLAN.price + FINAL_PLAN_TAX

/**
 * 受付の状態。2月（表示上の月）の締切前だけ 'open'。
 * 表示上の月は effectiveMonth（確認用の SEASON_MONTH にも従う）。確認用：FINAL_PLAN_FORCE=closed で締切後の表示を見られる（本番では設定しない）
 */
export function finalPlanStatus(now: Date = new Date()): 'before' | 'open' | 'closed' {
  if (process.env.FINAL_PLAN_FORCE === 'closed') return 'closed'
  const m = effectiveMonth(now)
  if (m === 2) return now.getTime() >= FINAL_PLAN.closesAt.getTime() ? 'closed' : 'open'
  if (m >= 3 && m <= 10) return 'closed'
  return 'before'
}

/** 申込日時点の満年齢（生年月日は YYYY-MM-DD、日本時間の日付で数える） */
export function ageOn(birth: string, now: Date = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth)
  if (!m) return null
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const [ny, nm, nd] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(now)
    .split('-')
    .map(Number)
  let age = ny - y
  if (nm < mo || (nm === mo && nd < d)) age -= 1
  return age >= 0 && age < 120 ? age : null
}

/** 契約の条件。申込ページ、最終確認画面、利用規約、特商法の表記で同じ文言を使う */
export const FINAL_PLAN_TERMS = {
  content: `小論文の添削${FINAL_PLAN.tickets}回（過去問・テーマは自由）と、添削した答案についてのLINEでの質問対応`,
  counting: '答案1通の提出と返却で1回と数えます。書き直した答案の提出も1回です。',
  period: `決済の確認後（18歳未満の方は、保護者の方の同意を確認したあと）にLINEでご案内し、すぐに始めます。提供は${FINAL_PLAN.endsLabel}までで、使い切れなかった回数はこの日で終わります。`,
  payment: '一括払い。お申し込みの確認後にメールでお送りする会費ペイの決済ページから、クレジットカードでお支払いください（決済ページのご案内から3日以内）。',
  // 12/28 塾長の決定（おすすめ案のとおり）：解約と返金の条件
  cancel:
    '決済の前は、メールでご連絡いただければいつでも取り消せます。決済のあと、1回目の答案を提出する前に解約された場合は、全額を返金します。1回目の答案を提出したあとは、返金はありません。',
  notIncluded: '初回の面談、週1回のオンライン面談、英語・数学の学習計画のサポートは含みません。',
} as const

/**
 * 特定商取引法に基づく表記に載せる事業者の情報。
 * 【要記入】は塾長に入れていただく項目（推測では書かない）。全部埋まるまでマージしない。
 */
export const BUSINESS = {
  seller: '佐藤塾（屋号）　【要記入：事業者の氏名】',
  manager: '【要記入：運営責任者の氏名】',
  address: '請求があれば遅滞なく開示します',
  phone: '請求があれば遅滞なく開示します',
  email: '【要記入：お問い合わせ用のメールアドレス】',
} as const
