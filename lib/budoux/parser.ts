/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * BudouX 0.11.0（https://github.com/google/budoux）の日本語の文節区切りの部分だけを取り出したもの。
 * npm の budoux は他の言語のデータも一緒に読み込まれて約460KB増えるため、必要な部分だけを置いている。
 * 変更点：TypeScript化、日本語モデルのみ、結合文字と不可視文字の処理を省略。
 */
import { model } from './model-ja'

const M = model as Record<string, Record<string, number>>
const TOTAL = Object.values(M).reduce((sum, group) => sum + Object.values(group).reduce((a, b) => a + b, 0), 0)

/** 文節の切れ目の位置（文字数）を返す */
export function parseBoundaries(text: string): number[] {
  const at = (i: number, n: number) => (i >= 0 && i + n <= text.length ? text.slice(i, i + n) : '')
  const score = (group: string, key: string) => (key && M[group]?.[key] !== undefined ? M[group][key] : 0)
  const result: number[] = []
  for (let i = 1; i < text.length; i++) {
    const s =
      score('UW1', at(i - 3, 1)) + score('UW2', at(i - 2, 1)) + score('UW3', at(i - 1, 1)) +
      score('UW4', at(i, 1)) + score('UW5', at(i + 1, 1)) + score('UW6', at(i + 2, 1)) +
      score('BW1', at(i - 2, 2)) + score('BW2', at(i - 1, 2)) + score('BW3', at(i, 2)) +
      score('TW1', at(i - 3, 3)) + score('TW2', at(i - 2, 3)) + score('TW3', at(i - 1, 3)) + score('TW4', at(i, 3))
    if (2 * s > TOTAL) result.push(i)
  }
  return result
}
