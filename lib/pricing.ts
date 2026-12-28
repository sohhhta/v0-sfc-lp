import { effectiveMonth, DECEMBER_RELEASE_AT } from './season'
import { FINAL_PLAN, finalPlanStatus } from './final-plan'

/**
 * 料金（サイトの料金表の数字のもと）。金額はすべて税抜（11/29 塾長が決定。料金プランの見出しの下に税抜表記である旨を書く）。
 *
 * 月額プランは 88,000円 → 98,000円（11/28 塾長が決定）。12月版の公開に合わせ、2026/11/29 0:00（日本時間）から（11/29 塾長が決定）。
 * 11月までに申し込んだ人は、これまでどおり 88,000円の月額＋入塾金（塾長の方針）。
 */
export const ENROLLMENT_FEE = 50_000
export const MONTHLY_FEE_OLD = 88_000
export const MONTHLY_FEE_NEW = 98_000
export const TICKET_FEE = 98_000
/** 月額の改定日時。12月版の公開（11/29、塾長の決定）に合わせる */
export const PRICE_CHANGE_AT = DECEMBER_RELEASE_AT

/** 確認用に SEASON_MONTH を付けてビルドしたときは、11月以外なら改定後として表示する */
function isAfterPriceChange(now: Date): boolean {
  if (process.env.SEASON_MONTH) return effectiveMonth(now) !== 11
  return now.getTime() >= PRICE_CHANGE_AT.getTime()
}

export function getMonthlyFee(now: Date = new Date()): number {
  return isAfterPriceChange(now) ? MONTHLY_FEE_NEW : MONTHLY_FEE_OLD
}

/**
 * 直前期パック（今年度の一般入試を受ける人向け。入試日まで・入塾金込みの総額、税抜）
 *
 * 総額 ＝ 88,000円 × 始めた月から入試月（2月）までの月数 ＋ 入塾金
 * （11月までに月額プランで申し込んだ人と同じ総額。先に申し込んだ人が損をしないため）
 * 12月 314,000円・2月 138,000円。1月は直前添削プランとして198,000円（12/25 塾長の決定）。12月・1月・2月だけ料金表に出る。
 *
 * 12/6 塾長の決定：今年度の受付は直前期パックのみ。月額サブスクリプションプランは
 * 来年度の入試（12〜2月なら2028年度入試）に向けたプランと定義し、パックと月額の比較（「○%お得」）は出さない。
 */
const PACK_MONTHS: Partial<Record<number, { name: string; months: number; start: string; period: string; essayOnly: boolean; total?: number; tickets?: number }>> = {
  12: { name: '直前期パック', months: 3, start: '12月', period: '12月〜2月', essayOnly: false },
  // 12/25 塾長の決定：1月（1/1 0:00から）は「直前添削プラン」。小論文の添削に絞り、週1回の面談と英語・数学の学習計画はなし。198,000円（税抜）
  1: { name: '直前添削プラン', months: 2, start: '1月', period: '1月〜2月', essayOnly: true, total: 198_000 },
  // 12/28 塾長の決定：2月（2/1 0:00から）は直前添削プランと単発プランを1つにまとめ、「最後の仕上げ」の5回分の添削プランだけにする。79,800円（税抜の扱い。税込かは塾長に確認中）。入塾金なし
  // 12/28 塾長の決定（続き）：2/7 23:59 申込締切、初回面談なし（申込ページ /apply から申し込む）。2/8以降は今年度向けの受付終了の案内を出す
  2: { name: FINAL_PLAN.name, months: 1, start: '2月', period: '2月', essayOnly: true, total: FINAL_PLAN.price, tickets: FINAL_PLAN.tickets },
}

export type Pack = {
  /** プラン名（12月：直前期パック、1月以降：直前添削プラン） */
  name: string
  start: string
  period: string
  months: number
  /** 小論文の添削のみ（週1回の面談と、英語・数学の学習計画のサポートは対象外） */
  essayOnly: boolean
  total: number
  /** 添削の回数（2月の「最後の仕上げプラン」は5回）。ないときは入試日まで無制限。回数制のプランは入塾金なしで、単発プランの枠は出さない */
  tickets?: number
  /** 申込を締め切ったあと（2/8以降）。今年度向けのカードの代わりに受付終了の案内を出す */
  closed?: boolean
  /** 今年度の入試の年度（例：2027年2月の入試＝2027年度入試） */
  examYear: number
  /** 月額サブスクリプションプランの対象となる来年度の入試の年度（例：2028） */
  nextExamYear: number
}

/** 次に来る慶應SFCの一般入試（2月）の年度。3月〜12月は翌年、1〜2月はその年（日本時間の暦で判定） */
export function upcomingExamYear(now: Date = new Date()): number {
  const [y, m] = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric' })
    .format(now)
    .split('/')
    .map(Number)
    .reverse()
  return m >= 3 ? y + 1 : y
}

export function getPack(now: Date = new Date()): Pack | null {
  const p = PACK_MONTHS[effectiveMonth(now)]
  if (!p) return null
  const total = p.total ?? MONTHLY_FEE_OLD * p.months + ENROLLMENT_FEE
  const examYear = upcomingExamYear(now)
  const closed = p.tickets ? finalPlanStatus(now) === 'closed' : false
  return { ...p, total, examYear, nextExamYear: examYear + 1, closed }
}

export const yen = (n: number) => n.toLocaleString('ja-JP')
