import { effectiveMonth, DECEMBER_RELEASE_AT } from './season'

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
 * 12月 314,000円・1月 226,000円・2月 138,000円。12月・1月・2月だけ料金表に出る。
 *
 * 12/6 塾長の決定：今年度の受付は直前期パックのみ。月額サブスクリプションプランは
 * 来年度の入試（12〜2月なら2028年度入試）に向けたプランと定義し、パックと月額の比較（「○%お得」）は出さない。
 */
const PACK_MONTHS: Partial<Record<number, { months: number; start: string; period: string; essayOnly: boolean }>> = {
  12: { months: 3, start: '12月', period: '12月〜2月', essayOnly: false },
  // 12/15 塾長の決定：1月以降のパックは小論文に絞り、英語・数学の学習計画のサポートは対象外
  1: { months: 2, start: '1月', period: '1月〜2月', essayOnly: true },
  2: { months: 1, start: '2月', period: '2月', essayOnly: true },
}

export type Pack = {
  start: string
  period: string
  months: number
  /** 小論文のみ（英語・数学の学習計画のサポートは対象外） */
  essayOnly: boolean
  total: number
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
  const total = MONTHLY_FEE_OLD * p.months + ENROLLMENT_FEE
  const examYear = upcomingExamYear(now)
  return { ...p, total, examYear, nextExamYear: examYear + 1 }
}

export const yen = (n: number) => n.toLocaleString('ja-JP')
