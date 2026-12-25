import { Children, cloneElement, Fragment, isValidElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { parseBoundaries } from './budoux/parser'

/**
 * 日本語の改行を「文節」の切れ目だけで行うための仕組み。
 *
 * ブラウザの標準では、日本語は単語の途中（「完全オンラ／イン」など）でも改行される。
 * CSS の word-break: auto-phrase は iPhone（Safari）で使えないため、
 * 文節の切れ目に <wbr>（改行してよい場所）を入れ、それ以外では改行しない（globals.css の .phrase）。
 *
 * 使い方：<Phrase>…</Phrase> で囲むと、中のすべての文字に効く。文言を変えても自動で追従する。
 * コンポーネントに children 以外の props で渡した文字には効かないので、そのコンポーネントの中で囲む。
 */
const JAPANESE = /[ぁ-んァ-ヶ一-龠々]/

/** 切ってはいけない場所（この文字列の途中では改行しない） */
const KEEP_TOGETHER = /小論文の得点を伸ばす。|2つの理由|単発プラン|(?:する|ける|たい)方|実績がないと|ステップ順に|急がず|残り\d+名|(?:残り)?約?\d+ヶ月半?|【[^【】]{1,9}編】|お試し添削|間に合|書けている気|もう(?=一つ|1科目)..|活動実績ゼロ|合格ライン|[A-Za-z0-9.,%〇]+/g

/** 長くて1行に入りきらないことがある語の、切ってよい場所（この直後） */
const EXTRA_BREAK_AFTER =
  /サブスクリプション(?=プラン)|ロジカル(?=ライティング)|コミュニティ(?=デザイン)|シミュレーション(?=AI)|24時間(?=SFC)|AI(?=伴走)|学部(?=合格)|名中(?=\d)|および(?=お)|ご相談(?=くだ)|なり(?=絶望)|組み立てる(?=思考)|勝負できる(?=ポートフォリオ)|】(?=.)/g

/** これより長い文節は、スマホの狭い枠に入りきらないことがあるので、カタカナの語の前後や、「〜して｜いました」のような語尾の前でも切れるようにする */
const LONG_PHRASE = 8
const WORD_START = /(?<=[ぁ-ん一-龠])(?=[ァ-ヴ])|(?<=[ァ-ヴー])(?=[一-龠])|(?<=[てで])(?=い(?:ませ|まし|たん|るん)|くれ|しま|くる)|(?<![」』）])(?=のでは|わけで|ではあり|ではなく|かもしれ|だけじゃ|ばならな|ようにな)/g

/** 閉じかっこの直後（「〜」の「は」など）は、ブラウザが改行してしまうので、切れ目でなければつなぐ（「1〜3」も同じ） */
const CLOSING = /[」』）)][ぁ-ん、。]|\d+〜\d+/g

/** 改行してよい位置（文字数）の一覧 */
export function phraseBreaks(text: string): Set<number> {
  const breaks = new Set<number>()
  const boundaries = [...parseBoundaries(text), text.length]
  let start = 0
  for (const end of boundaries) {
    if (end < text.length) breaks.add(end)
    if (end - start > LONG_PHRASE) {
      for (const m of text.slice(start, end).matchAll(WORD_START)) {
        if (m.index >= 3 && end - start - m.index >= 3) breaks.add(start + m.index)
      }
    }
    start = end
  }
  for (const m of text.matchAll(EXTRA_BREAK_AFTER)) breaks.add(m.index + m[0].length)
  for (const m of text.matchAll(KEEP_TOGETHER)) {
    for (let i = m.index + 1; i < m.index + m[0].length; i++) breaks.delete(i)
  }
  // 行の最後に「（」、行の最初に「」」「、」などが来ないようにする
  for (const i of breaks) {
    if (/[「『（(【]/.test(text[i - 1]) || /[」』）)】、。？！…ー]/.test(text[i])) breaks.delete(i)
  }
  return breaks
}

/** 切れ目のない文字のかたまりを、閉じかっこの直後で改行されない形にする */
function glueClosing(text: string): ReactNode {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(CLOSING)) {
    out.push(text.slice(last, m.index), <span key={m.index} className="whitespace-nowrap">{m[0]}</span>)
    last = m.index + m[0].length
  }
  return last === 0 ? text : [...out, text.slice(last)]
}

const INLINE_TAGS = new Set(['a', 'b', 'code', 'em', 'i', 'mark', 'small', 'span', 'strong', 'sub', 'sup', 'u'])
const SKIP_TAGS = new Set(['script', 'style', 'svg', 'select', 'option', 'textarea', 'input', 'title', 'code', 'pre'])
const BLOCK_CLASS = /(^|\s)(block|inline-block|flex|inline-flex|grid|absolute)(\s|$)/

type Props = { children?: ReactNode; className?: string; dangerouslySetInnerHTML?: unknown }
type Piece = { text: string; breaks: number[]; glueStart?: boolean }

const isText = (node: ReactNode): node is string | number => typeof node === 'string' || typeof node === 'number'

/** 前後の文字と同じ行に続く要素か（<strong> など。文節は要素をまたいで判定する） */
function isInline(el: ReactElement<Props>): boolean {
  if (BLOCK_CLASS.test(el.props.className ?? '')) return false
  return typeof el.type === 'string' ? INLINE_TAGS.has(el.type) : el.type !== Fragment
}

/** 子要素を順番にたどる。隣り合う文字（「残り」「2」「名」など）は1つにまとめる */
function groupChildren(children: ReactNode): (string | Exclude<ReactNode, string | number>)[] {
  const groups: (string | Exclude<ReactNode, string | number>)[] = []
  const list = Array.isArray(children) ? children : [children]
  for (const child of list) {
    const last = groups.length - 1
    if (!isText(child)) groups.push(child)
    else if (typeof groups[last] === 'string') groups[last] = `${groups[last]}${child}`
    else groups.push(String(child))
  }
  return groups
}

export function phrase(root: ReactNode): ReactNode {
  // 1回目：文字を「同じ行に続くまとまり」ごとに集め、文節の切れ目を求める
  const pieces: Piece[] = []
  let run: Piece[] = []
  const endRun = () => {
    const breaks = phraseBreaks(run.map((p) => p.text).join(''))
    let start = 0
    run.forEach((piece, i) => {
      // 「<strong>「〜」</strong>は」のように、閉じかっこが前の要素の最後にある場合
      const before = run[i - 1]?.text ?? ''
      piece.glueStart = !breaks.has(start) && /[」』）)]$/.test(before) && /^[ぁ-ん、。]/.test(piece.text)
      for (let i = 0; i < piece.text.length; i++) if (breaks.has(start + i)) piece.breaks.push(i)
      start += piece.text.length
    })
    run = []
  }
  const collect = (children: ReactNode) => {
    for (const node of groupChildren(children)) {
      if (typeof node === 'string') {
        const piece = { text: node, breaks: [] }
        pieces.push(piece)
        run.push(piece)
      } else if (Array.isArray(node)) {
        collect(node)
      } else if (isValidElement<Props>(node)) {
        if (typeof node.type === 'string' && SKIP_TAGS.has(node.type)) continue
        const inline = isInline(node) || node.type === Fragment
        if (!inline) endRun()
        collect(node.props.children)
        if (!inline) endRun()
      }
    }
  }
  collect(root)
  endRun()

  // 2回目：同じ順番でたどり、切れ目に <wbr> を入れた形に作り直す
  let next = 0
  const renderText = (key?: string): ReactNode => {
    const { text, breaks, glueStart } = pieces[next++]
    if (!JAPANESE.test(text) && breaks.length === 0) return text
    const cuts = [0, ...breaks.filter((i) => i > 0), text.length]
    const startsWithBreak = breaks[0] === 0
    return (
      <span key={key} className="phrase">
        {glueStart && '\u2060'}
        {cuts.slice(0, -1).map((cut, i) => (
          <Fragment key={cut}>
            {(i > 0 || startsWithBreak) && <wbr />}
            {glueClosing(text.slice(cut, cuts[i + 1]))}
          </Fragment>
        ))}
      </span>
    )
  }
  const rebuild = (children: ReactNode, keyed: boolean): ReactNode[] =>
    groupChildren(children).map((node, i) => {
      if (typeof node === 'string') return renderText(keyed ? `text-${i}` : undefined)
      if (Array.isArray(node)) return rebuild(node, true)
      if (!isValidElement<Props>(node)) return node
      if (typeof node.type === 'string' && SKIP_TAGS.has(node.type)) return node
      if (Children.count(node.props.children) === 0) return node
      const parts = rebuild(node.props.children, false)
      const hasText = groupChildren(node.props.children).some((c) => typeof c === 'string' && JAPANESE.test(c))
      const props =
        hasText && typeof node.type === 'string'
          ? { className: [node.props.className, 'phrase'].filter(Boolean).join(' ') }
          : undefined
      return cloneElement(node, props, ...parts)
    })
  return <>{Children.toArray(rebuild(root, true))}</>
}

export function Phrase({ children }: { children: ReactNode }) {
  return phrase(children)
}
