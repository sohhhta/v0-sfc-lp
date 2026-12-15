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

// 12/15 塾長の方針：1月は「間に合う」ではなく「仕上げる」。基礎のある受験生が、答案を本番向けに仕上げる場として訴える
// （1月から根本的に指導し直すのは難しいため）。入試（2/17・2/18）まで約1ヶ月半
const JANUARY: SeasonCopy = {
  start: '1月から',
  heroHeadline: '1月、答案を本番仕様に仕上げる。',
  heroSub: [
    '書く力の土台はあるのに、本番で点になる答案にならない。',
    '塾長があなたの答案に直接向き合い、',
    '入試当日までに合格答案へと仕上げます。',
  ],
  metaTitle: '【1月は仕上げの1ヶ月】慶應SFC小論文の直前対策｜慶應SFC専門塾 佐藤塾',
  metaDescription:
    '入試まで残り約1ヶ月半。小論文の基礎がある方が、SFCの本番で点になる答案へ仕上げるための直前対策。塾長が1対1で、過去問の添削を入試日まで無制限に返します。直前期パックは入試日までの総額制で、追加費用はかかりません。まずは無料の個別面談と、最大3回・1週間のお試し添削へ。',
  weeklyPlanLabel: '1月第2週',
  ctaQuestion: '「今の答案で、SFCの本番に通用するのか？」と不安な方へ。',
  examCountdown: '本番まで残り約1ヶ月半となる',
  roadmapLead: '入試までの残り約1ヶ月半で、今ある力を本番で点になる答案へ仕上げるための「直前期の学習スケジュール」です。',
  steps: [
    {
      label: '1月前半',
      title: '答案の癖を洗い出し、直すべき点を絞り込む',
      breakAfter: '洗い出し、',
      body: '残り期間でやることを増やすのではなく、今の答案で失点している箇所を塾長が洗い出し、直すべき点を絞り込みます。最大毎日の添削ラリーで、一つずつ確実に直します。',
    },
    { ...STEP_SFC_PAST, label: '1月後半' },
    {
      label: '2月〜入試直前',
      title: '本番と同じ時間で、答案の精度を仕上げる',
      breakAfter: '時間で、',
      body: '入試直前は、本番と同じ制限時間で通し演習を行います。時間配分を体に覚えさせ、答案の精度を最後の1日まで引き上げます。',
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

/** キーは月（1〜12） */
const SEASONS: Partial<Record<number, SeasonCopy>> = {
  11: NOVEMBER,
  12: DECEMBER,
  1: JANUARY,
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

/** 表示に使う月。確認用：環境変数 SEASON_MONTH=12 でビルドすると12月として表示できる（本番では設定しない） */
export function effectiveMonth(now: Date = new Date()): number {
  const forced = Number(process.env.SEASON_MONTH)
  if (forced >= 1 && forced <= 12) return forced
  const m = jstMonth(now)
  if (m === 11 && now.getTime() >= DECEMBER_RELEASE_AT.getTime()) return 12
  return m
}

export function getSeason(now: Date = new Date()): SeasonCopy {
  return SEASONS[effectiveMonth(now)] ?? FALLBACK
}
