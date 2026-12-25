'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { phrase } from './phrase'
import { getPack } from './pricing'

/**
 * 12/25 塾長の決定：1月以降（直前添削プラン）は無料のお試し添削をなくし、「残りN名」も出さない。
 * ヘッダーや記事ページなど、時間ごとに作り直さないページでも1/1 0:00に切り替わるよう、ブラウザ側で判定する。
 * 最初の表示は12月の文言で、読み込み後に1月の文言へ差し替わる。
 */
export function useEssayOnlyPlan(): boolean {
  const [essayOnly, setEssayOnly] = useState(false)
  useEffect(() => {
    setEssayOnly(!!getPack()?.essayOnly)
  }, [])
  return essayOnly
}

/** 12月までは dec、1月以降（直前添削プラン）は jan を出す */
export function ByPlan({ dec, jan }: { dec: ReactNode; jan: ReactNode }) {
  return <>{phrase(useEssayOnlyPlan() ? jan : dec)}</>
}
