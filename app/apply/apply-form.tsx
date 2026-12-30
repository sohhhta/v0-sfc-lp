'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FINAL_PLAN, FINAL_PLAN_TAX, FINAL_PLAN_PRICE_WITH_TAX, FINAL_PLAN_TERMS, ageOn } from '@/lib/final-plan'
import { yen } from '@/lib/pricing'

type Form = {
  name: string
  kana: string
  email: string
  phone: string
  birth: string
  grade: string
  faculty: string
  pastAnswers: string
  concerns: string
  guardianName: string
  guardianRelation: string
  guardianEmail: string
  guardianPhone: string
  guardianConsent: boolean
  agree: boolean
}

const EMPTY: Form = {
  name: '', kana: '', email: '', phone: '', birth: '', grade: '', faculty: '', pastAnswers: '', concerns: '',
  guardianName: '', guardianRelation: '', guardianEmail: '', guardianPhone: '', guardianConsent: false, agree: false,
}

const FACULTIES = ['総合政策学部', '環境情報学部', '両方']
const GRADES = ['高校3年生', '高校卒業生（既卒）', 'その他']
const RELATIONS = ['父', '母', 'その他']

const label = 'block text-sm font-bold text-[#002147] mb-2'
const req = <span className="text-[#800000]">*</span>
const box = 'bg-white border border-slate-200 rounded-2xl p-6 md:p-8'

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 py-3 border-b border-slate-100 text-sm">
      <dt className="font-bold text-[#002147]">{k}</dt>
      <dd className="text-[#333333] whitespace-pre-wrap break-words">{v}</dd>
    </div>
  )
}

export default function ApplyForm() {
  const [f, setF] = useState<Form>(EMPTY)
  const [step, setStep] = useState<'input' | 'confirm' | 'done'>('input')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const age = ageOn(f.birth)
  const minor = age !== null && age < 18
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value })

  const toConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (age === null) return setError('生年月日を正しく入力してください')
    if (minor && (!f.guardianName || !f.guardianRelation || !f.guardianEmail || !f.guardianPhone || !f.guardianConsent))
      return setError('18歳未満の方は、保護者の方の情報と同意が必要です')
    if (!f.agree) return setError('利用規約と特定商取引法に基づく表記への同意が必要です')
    setStep('confirm')
    window.scrollTo({ top: 0 })
  }

  const submit = async () => {
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || '送信に失敗しました')
      setStep('done')
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : '送信に失敗しました')
    } finally {
      setSending(false)
    }
  }

  if (step === 'done') {
    return (
      <div className={box}>
        <h2 className="text-xl font-bold font-serif text-[#002147] mb-4 text-center">お申し込みを受け付けました</h2>
        <p className="text-sm md:text-base text-[#333333] leading-relaxed mb-4">受付完了のメールをお送りしました。今後の流れは次のとおりです。</p>
        <ol className="space-y-2 text-sm md:text-base text-[#333333] leading-relaxed list-decimal pl-5">
          {minor && <li>保護者の方に、塾長からメールで同意の確認をします。ご返信をいただいてから次に進みます。</li>}
          <li>会費ペイの決済ページをメールでお送りします。3日以内にお支払いください。</li>
          <li>決済を確認したら、LINEのご案内をお送りします。1回目の答案の提出から始めます。</li>
        </ol>
        <p className="text-xs text-[#666666] mt-6">※メールが届かない場合は、迷惑メールフォルダをご確認ください。</p>
      </div>
    )
  }

  const price = (
    <>
      {yen(FINAL_PLAN.price)}円（税抜）／{yen(FINAL_PLAN_PRICE_WITH_TAX)}円（税込。消費税{yen(FINAL_PLAN_TAX)}円）
      {FINAL_PLAN.systemFee > 0 && <>
        <br />このほか、決済のシステム利用料{yen(FINAL_PLAN.systemFee)}円
      </>}
      <br />入塾金はかかりません
    </>
  )

  if (step === 'confirm') {
    return (
      <div className="space-y-6">
        <div className={box}>
          <h2 className="text-lg font-bold text-[#800000] mb-2">お申し込み内容の最終確認</h2>
          <p className="text-sm text-[#333333] mb-4">まだお申し込みは確定していません。内容をご確認のうえ、下のボタンを押してください。</p>
          <dl>
            <Row k="プラン" v={`${FINAL_PLAN.name}（${FINAL_PLAN.tickets}回分）`} />
            <Row k="内容" v={`${FINAL_PLAN_TERMS.content}\n${FINAL_PLAN_TERMS.counting}\n${FINAL_PLAN_TERMS.notIncluded}`} />
            <Row k="料金" v={price} />
            <Row k="お支払い" v={FINAL_PLAN_TERMS.payment} />
            <Row k="提供の時期" v={FINAL_PLAN_TERMS.period} />
            <Row k="申込の期限" v={FINAL_PLAN.closesLabel} />
            <Row k="取消し・解約" v={FINAL_PLAN_TERMS.cancel} />
          </dl>
        </div>
        <div className={box}>
          <h3 className="text-base font-bold text-[#002147] mb-2">ご入力内容</h3>
          <dl>
            <Row k="お名前" v={`${f.name}（${f.kana}）`} />
            <Row k="メール" v={f.email} />
            <Row k="電話番号" v={f.phone} />
            <Row k="生年月日" v={`${f.birth}（${age}歳）`} />
            <Row k="学年" v={f.grade} />
            <Row k="志望学部" v={f.faculty} />
            <Row k="過去の答案" v={f.pastAnswers || '（入力なし）'} />
            <Row k="困っている点" v={f.concerns} />
            {minor && <Row k="保護者の方" v={`${f.guardianName}（${f.guardianRelation}）\n${f.guardianEmail}\n${f.guardianPhone}\n申込に同意する：はい`} />}
          </dl>
        </div>
        {error && <p className="text-sm text-red-700 font-bold">{error}</p>}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button type="button" variant="outline" onClick={() => setStep('input')} className="h-14 sm:w-40">入力に戻る</Button>
          <Button type="button" onClick={submit} disabled={sending} className="flex-1 h-14 bg-[#800000] hover:bg-[#600000] text-white font-bold whitespace-normal leading-snug">
            {sending ? '送信中…' : 'この内容で申し込む（申込が確定します）'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={toConfirm} className="space-y-6">
      <div className={box}>
        <dl className="text-sm text-[#333333] space-y-2">
          <div><span className="font-bold text-[#002147]">内容：</span>{FINAL_PLAN_TERMS.content}</div>
          <div><span className="font-bold text-[#002147]">料金：</span>{yen(FINAL_PLAN.price)}円（税抜）。入塾金はかかりません</div>
          <div><span className="font-bold text-[#002147]">申込の締切：</span>{FINAL_PLAN.closesLabel}</div>
        </dl>
        <p className="text-xs text-[#666666] mt-4 leading-relaxed">初回の面談はありません。下の「過去の答案」と「困っている点」をもとに、1回目の添削から始めます。</p>
      </div>

      <div className={`${box} space-y-5`}>
        <div><label className={label}>お名前 {req}</label><Input required value={f.name} onChange={set('name')} placeholder="佐藤 太郎" className="h-12" /></div>
        <div><label className={label}>ふりがな {req}</label><Input required value={f.kana} onChange={set('kana')} placeholder="さとう たろう" className="h-12" /></div>
        <div><label className={label}>メールアドレス {req}</label><Input required type="email" value={f.email} onChange={set('email')} className="h-12" /></div>
        <div><label className={label}>電話番号 {req}</label><Input required type="tel" value={f.phone} onChange={set('phone')} className="h-12" /></div>
        <div>
          <label className={label}>生年月日 {req}</label>
          <Input required type="date" value={f.birth} onChange={set('birth')} className="h-12" />
          <p className="text-xs text-[#666666] mt-1">18歳未満の方は、保護者の方の同意が必要です。</p>
        </div>
        <div>
          <label className={label}>学年 {req}</label>
          <select required value={f.grade} onChange={set('grade')} className="w-full h-12 border border-slate-200 rounded-md px-3 bg-white text-sm">
            <option value="">選んでください</option>
            {GRADES.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>志望学部 {req}</label>
          <select required value={f.faculty} onChange={set('faculty')} className="w-full h-12 border border-slate-200 rounded-md px-3 bg-white text-sm">
            <option value="">選んでください</option>
            {FACULTIES.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>過去の答案（任意）</label>
          <textarea value={f.pastAnswers} onChange={set('pastAnswers')} rows={4} className="w-full border border-slate-200 rounded-md p-3 text-sm" placeholder="最近書いた答案の本文を貼るか、Googleドライブなどのリンクを入れてください。ファイルは、お申し込みのあとLINEで送っていただくこともできます。" />
        </div>
        <div>
          <label className={label}>困っている点 {req}</label>
          <textarea required value={f.concerns} onChange={set('concerns')} rows={4} className="w-full border border-slate-200 rounded-md p-3 text-sm" placeholder="例：時間内に書き終わらない、図表の読み取りが苦手、など" />
        </div>
      </div>

      {minor && (
        <div className={`${box} space-y-5 border-[#800000]/40`}>
          <p className="text-sm font-bold text-[#800000]">18歳未満の方は、保護者の方の情報と同意をご入力ください</p>
          <div><label className={label}>保護者の方のお名前 {req}</label><Input value={f.guardianName} onChange={set('guardianName')} className="h-12" /></div>
          <div>
            <label className={label}>続柄 {req}</label>
            <select value={f.guardianRelation} onChange={set('guardianRelation')} className="w-full h-12 border border-slate-200 rounded-md px-3 bg-white text-sm">
              <option value="">選んでください</option>
              {RELATIONS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div><label className={label}>保護者の方のメールアドレス {req}</label><Input type="email" value={f.guardianEmail} onChange={set('guardianEmail')} className="h-12" /></div>
          <div><label className={label}>保護者の方の電話番号 {req}</label><Input type="tel" value={f.guardianPhone} onChange={set('guardianPhone')} className="h-12" /></div>
          <label className="flex items-start gap-3 text-sm text-[#333333]">
            <input type="checkbox" checked={f.guardianConsent} onChange={set('guardianConsent')} className="mt-1 w-4 h-4" />
            <span>私は申込者の保護者として、申込者が佐藤塾の「{FINAL_PLAN.name}（{FINAL_PLAN.tickets}回分）」（{yen(FINAL_PLAN.price)}円・税抜／{yen(FINAL_PLAN_PRICE_WITH_TAX)}円・税込）を申し込むことに同意します。</span>
          </label>
          <p className="text-xs text-[#666666]">お申し込みのあと、塾長から保護者の方へ確認のメールをお送りします。</p>
        </div>
      )}

      <div className={box}>
        <label className="flex items-start gap-3 text-sm text-[#333333]">
          <input type="checkbox" checked={f.agree} onChange={set('agree')} className="mt-1 w-4 h-4" />
          <span>
            <Link href="/apply/terms" target="_blank" className="text-[#800000] underline">利用規約</Link>と
            <Link href="/legal/tokushoho" target="_blank" className="text-[#800000] underline">特定商取引法に基づく表記</Link>を読み、同意します。{req}
          </span>
        </label>
      </div>

      {error && <p className="text-sm text-red-700 font-bold">{error}</p>}
      <Button type="submit" className="w-full h-14 bg-[#800000] hover:bg-[#600000] text-white font-bold">入力内容を確認する</Button>
    </form>
  )
}
