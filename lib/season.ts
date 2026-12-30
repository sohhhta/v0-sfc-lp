import { finalPlanStatus } from './final-plan'
/**
 * 時期によって変わるトップページの文言（「11月からでも」など）
 *
 * 日本時間の「今の月」で自動的に切り替わります（トップページは1時間ごとに作り直し）。
 * 12/1 0:00 を過ぎると、遅くとも1時間以内に12月の文言に変わります。
 * 月を足したいときは SEASONS に1件足すだけです。登録のない月は FALLBACK を使います。
 */

export type RoadmapStep = {
  /** 丸い番号の下に出る時期のラベル（例：11月、12月前半） */
  label: string
  title: string
  /** PC版の見出しで改行を入れる位置（title をこの文字列の直後で改行） */
  breakAfter?: string
  body: string
}

export type SeasonCopy = {
  /** 「11月から」「12月から」など。見出し・タイトルに入る */
  start: string
  /** トップの大見出し1行目。省略時は「{start}でも、絶対に間に合わせる。」 */
  heroHeadline?: string
  /** トップの大見出しの下の文（行ごと）。省略時は通常の文 */
  heroSub?: string[]
  /** ページのタイトル（検索結果・SNSに出る） */
  metaTitle: string
  /** 検索結果・SNSに出る説明文 */
  metaDescription: string
  /** 学習計画の見本の見出し（例：11月第2週） */
  weeklyPlanLabel: string
  /** 中間の申込ボタンの上の見出し */
  ctaQuestion: string
  /** ロードマップの導入文の2行目 */
  roadmapLead: string
  /** 英語・数学の学習計画の段落に入る、入試までの残り期間（例：「本番まで残り約2ヶ月半となる」） */
  examCountdown: string
  steps: [RoadmapStep, RoadmapStep, RoadmapStep]
}

const GENERAL_DESCRIPTION =
  '慶應SFC（総合政策・環境情報）専門のオンライン塾「佐藤塾」。「月額サブスクリプションプラン」で小論文の添削を毎日受け放題。直前期の追い込みや他学部との併願者向けに「単発プラン（5回分）」もご用意しています。完全1対1の泥臭い伴走で、逆転合格へ導きます。'

const STEP_ESSAY_PRACTICE: RoadmapStep = {
  label: '12月',
  title: '他学部の過去問を活用し、実践力を養う',
  breakAfter: '活用し、',
  body: 'SFCの過去問へ本格的に入る前に、慶應経済学部などの小論文に取り組みます。時間配分を意識し、本番に近い形式で練習することで、確かな実践力を鍛えます。',
}

const STEP_SFC_PAST: RoadmapStep = {
  label: '1月〜入試直前',
  title: 'SFCの過去問演習で、どんな出題にも対応できる力を',
  breakAfter: '過去問演習で、',
  body: '残り期間はSFCの過去問演習に集中します。同じ問題でも切り口を変えて複数の答案を作成し、あらゆるテーマに対応できる柔軟な思考力を身につけます。',
}

const NOVEMBER: SeasonCopy = {
  start: '11月から',
  metaTitle: '【11月からのSFC小論文】慶應SFC専門塾｜圧倒的添削量で逆転合格 - 佐藤塾',
  metaDescription: GENERAL_DESCRIPTION,
  weeklyPlanLabel: '11月第2週',
  ctaQuestion: '「11月からのスタートで、本当にSFCに間に合うのか？」と不安な方へ。',
  examCountdown: '本番まで残り約3ヶ月となる',
  roadmapLead: '11月以降の残り約3ヶ月で大逆転するための、極限まで無駄を省いた「冬の学習スケジュール」です。',
  steps: [
    {
      label: '11月',
      title: '基礎を固め、あなただけの「視点」を見つける',
      breakAfter: 'あなただけの',
      body: '「残り3ヶ月」という時間を考慮し、基礎固めとあなたならではの「視点（武器）」の発見を、最大毎日の超短期添削ラリーで一気に終わらせます。',
    },
    STEP_ESSAY_PRACTICE,
    STEP_SFC_PAST,
  ],
}

const DECEMBER: SeasonCopy = {
  start: '12月から',
  // 11/30 塾長の依頼：「駆け込み先」の印象を与える
  metaTitle: '【12月からでも間に合う】慶應SFC小論文の直前対策｜慶應SFC専門塾 佐藤塾',
  metaDescription:
    '入試まで残り約2ヶ月半。12月からでも間に合う、慶應SFC（総合政策・環境情報）小論文の直前対策。塾長が1対1で、過去問の添削を入試日まで無制限に返します。直前期パックは入試日までの総額制で、追加費用はかかりません。まずは無料の個別面談と、最大3回・1週間のお試し添削へ。',
  weeklyPlanLabel: '12月第1週',
  ctaQuestion: '「12月からのスタートで、本当にSFCに間に合うのか？」と不安な方へ。',
  examCountdown: '本番まで残り約2ヶ月半となる',
  roadmapLead: '12月からの残り約2ヶ月半で大逆転するための、極限まで無駄を省いた「冬の学習スケジュール」です。',
  steps: [
    {
      label: '12月前半',
      title: '基礎を固め、あなただけの「視点」を見つける',
      breakAfter: 'あなただけの',
      body: '「残り約2ヶ月半」という時間を考慮し、基礎固めとあなたならではの「視点（武器）」の発見を、最大毎日の超短期添削ラリーで一気に終わらせます。',
    },
    { ...STEP_ESSAY_PRACTICE, label: '12月後半' },
    STEP_SFC_PAST,
  ],
}

// 12/15 塾長の方針：1月は「間に合う」ではなく、「1月の仕上げで得点を伸ばせる」ことと、その結果どんな状態になれるかを訴える
// （1月から根本的に指導し直すのは難しいため）。入試（2/17・2/18）まで約1ヶ月半
const JANUARY: SeasonCopy = {
  start: '1月から',
  heroHeadline: '1月の仕上げで、小論文の得点を伸ばす。',
  heroSub: [
    '今ある力を、本番で点になる答案へ。',
    '塾長があなたの答案に直接向き合い、',
    '入試当日、自信を持って書き切れる状態まで引き上げます。',
  ],
  metaTitle: '【1月の仕上げで得点を伸ばす】慶應SFC小論文の直前対策｜慶應SFC専門塾 佐藤塾',
  metaDescription:
    '入試まで残り約1ヶ月半。1月の仕上げで、慶應SFC（総合政策・環境情報）小論文の得点を伸ばす直前対策。失点の原因を塾長が1対1で洗い出し、初見の問題でも時間内に書き切れる状態まで引き上げます。過去問の添削は入試日まで無制限。直前添削プランは入試日までの総額制で、追加費用はかかりません。まずは無料の個別面談と、3回のお試し添削へ。',
  weeklyPlanLabel: '1月第2週',
  ctaQuestion: '「今の答案から、本番までにどこまで得点を伸ばせるのか？」と不安な方へ。',
  examCountdown: '本番まで残り約1ヶ月半となる',
  roadmapLead: '入試までの残り約1ヶ月半で、失点の原因をつぶし、本番で得点できる答案を書き切れる状態へ引き上げる「直前期の学習スケジュール」です。',
  steps: [
    {
      label: '1月前半',
      title: '失点の原因を洗い出し、点になる書き方に直す',
      breakAfter: '洗い出し、',
      body: '今の答案で点を落としている箇所を塾長が洗い出し、直すべき点を絞り込みます。最大毎日の添削ラリーで一つずつ直し、得点につながる書き方を身につけます。',
    },
    { ...STEP_SFC_PAST, label: '1月後半' },
    {
      label: '2月〜入試直前',
      title: '本番と同じ時間で、初見の問題でも書き切れる状態へ',
      breakAfter: '時間で、',
      body: '入試直前は、本番と同じ制限時間で通し演習を行います。時間配分を体に覚えさせ、初見の出題でも時間内に答案を書き切れる状態で本番を迎えます。',
    },
  ],
}

/** 登録のない月（1月以降など）。月を名指ししない文言 */
const FALLBACK: SeasonCopy = {
  start: '今から',
  metaTitle: '【直前期からのSFC小論文】慶應SFC専門塾｜圧倒的添削量で逆転合格 - 佐藤塾',
  metaDescription: GENERAL_DESCRIPTION,
  weeklyPlanLabel: '直前期のある1週間',
  ctaQuestion: '「今からのスタートで、本当にSFCに間に合うのか？」と不安な方へ。',
  examCountdown: '入試から逆算して動くべき',
  roadmapLead: '入試までの残り期間で大逆転するための、極限まで無駄を省いた「直前期の学習スケジュール」です。',
  steps: [
    {
      label: 'スタート直後',
      title: '基礎を固め、あなただけの「視点」を見つける',
      breakAfter: 'あなただけの',
      body: '残り期間を考慮し、基礎固めとあなたならではの「視点（武器）」の発見を、最大毎日の超短期添削ラリーで一気に終わらせます。',
    },
    { ...STEP_ESSAY_PRACTICE, label: '中盤' },
    { ...STEP_SFC_PAST, label: '入試直前' },
  ],
}

// 12/28 塾長の決定：2月は「最後の仕上げプラン（5回分）」だけ。ロードマップなどは共通の文言のまま、ページの説明文だけ2月向けにする
const FEBRUARY: SeasonCopy = {
  ...FALLBACK,
  start: '2月から',
  metaTitle: '【入試直前の最後の仕上げ】慶應SFC小論文の添削5回分｜慶應SFC専門塾 佐藤塾',
  metaDescription:
    '慶應SFC（総合政策・環境情報）の入試直前、最後の仕上げに。塾長が1対1で、過去問やテーマの答案を5回分添削し、本番で点になる答案に仕上げます。「最後の仕上げプラン（5回分）」は入塾金不要。まずは無料の個別面談へ。',
}

/** キーは月（1〜12） */
const SEASONS: Partial<Record<number, SeasonCopy>> = {
  11: NOVEMBER,
  12: DECEMBER,
  1: JANUARY,
  2: FEBRUARY,
}

/** 日本時間の月（1〜12） */
export function jstMonth(now: Date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', month: 'numeric' }).format(now),
  )
}

/**
 * 12月版（「12月から」の文言・直前期パック・月額98,000円）を出し始める日時。
 * 11/29 塾長の決定：直近の面談者がいなくなったため、12/1を待たずに11/29から12月版を出す。
 * この日時以降の11月は、12月として扱う。
 */
export const DECEMBER_RELEASE_AT = new Date('2026-11-29T00:00:00+09:00')

/**
 * 1月版（1月の文言と1月の料金）を出し始める日時。
 * 12/25 塾長の決定：12/29 18:00 ではなく、1/1 0:00（日本時間）に切り替える（暦どおりの月）。
 */
export const JANUARY_RELEASE_AT = new Date('2027-01-01T00:00:00+09:00')

/** 表示に使う月。確認用：環境変数 SEASON_MONTH=12 でビルドすると12月として表示できる（本番では設定しない） */
export function effectiveMonth(now: Date = new Date()): number {
  // 確認専用ブランチ（demo/january-preview）：常に1月の表示にする。マージしない
  return 1
  const forced = Number(process.env.SEASON_MONTH)
  if (forced >= 1 && forced <= 12) return forced
  const m = jstMonth(now)
  if (m === 11 && now.getTime() >= DECEMBER_RELEASE_AT.getTime()) return 12
  return m
}

export function getSeason(now: Date = new Date()): SeasonCopy {
  // 2/8以降（最後の仕上げプランの締切後）は、プラン名の入らない共通の文言に戻す
  if (effectiveMonth(now) === 2 && finalPlanStatus(now) === 'closed') return FALLBACK
  return SEASONS[effectiveMonth(now)] ?? FALLBACK
}
