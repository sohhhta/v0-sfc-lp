import { Resend } from 'resend'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { FINAL_PLAN, FINAL_PLAN_PRICE_WITH_TAX, finalPlanStatus, ageOn } from '@/lib/final-plan'
import { yen } from '@/lib/pricing'

// 2月の「最後の仕上げプラン（5回分）」の申込（初回面談なし）。塾長へ通知し、申込者へ受付のメールを返す。
// 決済のご案内と、18歳未満の方の保護者への確認メールは、塾長が送る（自動では送らない）。

const FROM_ADDRESS = '佐藤塾 <noreply@mail.sfc-satojuku.com>'
const ADMIN_ADDRESS = 'sohta0116@gmail.com'

const esc = (v: string) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const text = (max: number) => z.string().trim().min(1).max(max)
const Schema = z.object({
  name: text(100),
  kana: text(100),
  email: z.string().trim().email().max(200),
  phone: text(40),
  birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  grade: text(40),
  faculty: text(40),
  pastAnswers: z.string().max(20000).optional().default(''),
  concerns: text(5000),
  guardianName: z.string().max(100).optional().default(''),
  guardianRelation: z.string().max(20).optional().default(''),
  guardianEmail: z.string().max(200).optional().default(''),
  guardianPhone: z.string().max(40).optional().default(''),
  guardianConsent: z.boolean().optional().default(false),
  agree: z.literal(true),
})

export async function POST(request: NextRequest) {
  if (finalPlanStatus() !== 'open') {
    return NextResponse.json({ error: '現在はお申し込みを受け付けていません' }, { status: 403 })
  }
  const parsed = Schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: '入力内容をご確認ください' }, { status: 400 })
  }
  const f = parsed.data
  const age = ageOn(f.birth)
  if (age === null) return NextResponse.json({ error: '生年月日を正しく入力してください' }, { status: 400 })
  const minor = age < 18
  if (minor) {
    const guardianEmailOk = z.string().email().safeParse(f.guardianEmail).success
    if (!f.guardianName || !f.guardianRelation || !guardianEmailOk || !f.guardianPhone || !f.guardianConsent) {
      return NextResponse.json({ error: '18歳未満の方は、保護者の方の情報と同意が必要です' }, { status: 400 })
    }
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('RESEND_API_KEY is not set')
    return NextResponse.json({ error: 'メール送信の設定が完了していません' }, { status: 500 })
  }
  const resend = new Resend(apiKey)
  const plan = `${FINAL_PLAN.name}（${FINAL_PLAN.tickets}回分）`
  const row = (k: string, v: string) => `<p><strong style="color:#002147;">${k}:</strong> ${esc(v)}</p>`

  const admin = await resend.emails.send({
    from: FROM_ADDRESS,
    to: ADMIN_ADDRESS,
    replyTo: f.email,
    subject: `【佐藤塾】${plan}の申込（面談なし）- ${f.name}様${minor ? '（18歳未満・保護者の確認が必要）' : ''}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color:#002147;">「${esc(plan)}」の申込がありました</h2>
        ${minor ? '<p style="color:#800000;font-weight:bold;">18歳未満です。保護者の方へ確認のメールを送り、同意の返信を受けてから決済のご案内をしてください。</p>' : ''}
        ${row('お名前', `${f.name}（${f.kana}）`)}${row('メール', f.email)}${row('電話', f.phone)}
        ${row('生年月日', `${f.birth}（${age}歳）`)}${row('学年', f.grade)}${row('志望学部', f.faculty)}
        ${minor ? row('保護者', `${f.guardianName}（${f.guardianRelation}） ${f.guardianEmail} ${f.guardianPhone} 同意：はい`) : ''}
        <h3 style="color:#800000;">困っている点</h3><div style="white-space:pre-wrap;background:#f9f9f9;padding:12px;">${esc(f.concerns)}</div>
        <h3 style="color:#800000;">過去の答案</h3><div style="white-space:pre-wrap;background:#f9f9f9;padding:12px;">${esc(f.pastAnswers || '（入力なし）')}</div>
        <p style="font-size:12px;color:#666;">利用規約と特定商取引法に基づく表記に同意済み。最終確認画面を経て送信されています。</p>
      </div>`,
  })
  if (admin.error) {
    console.error('Resend error:', admin.error)
    return NextResponse.json({ error: 'メール送信に失敗しました' }, { status: 500 })
  }

  try {
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: f.email,
      replyTo: ADMIN_ADDRESS,
      subject: `【佐藤塾】「${plan}」のお申し込みを受け付けました`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.8; color: #333; max-width: 560px;">
          <p>${esc(f.name)} 様</p>
          <p>佐藤塾の「${esc(plan)}」にお申し込みいただき、ありがとうございます。お申し込みを受け付けました。</p>
          <p>料金：${yen(FINAL_PLAN.price)}円（税抜）／${yen(FINAL_PLAN_PRICE_WITH_TAX)}円（税込）${FINAL_PLAN.systemFee > 0 ? `。このほか決済のシステム利用料${yen(FINAL_PLAN.systemFee)}円` : ''}</p>
          <p>${minor ? 'まず、保護者の方に塾長からメールで同意の確認をいたします。ご返信をいただいたあと、' : 'このあと、'}会費ペイの決済ページをメールでお送りします。決済を確認したら、LINEのご案内をお送りし、1回目の答案の提出から始めます。</p>
          <p>ご不明な点は、このメールにそのままご返信ください。</p>
          <hr style="border:none;border-top:1px solid #ddd;margin:20px 0;" />
          <p style="font-size:12px;color:#666;">このメールは申込フォームから自動送信されています。</p>
        </div>`,
    })
  } catch (e) {
    console.error('Auto-reply error:', e)
  }

  return NextResponse.json({ success: true })
}
