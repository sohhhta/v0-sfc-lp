import { Metadata } from 'next'
import HomeClient from './home-client'
import { getSeason } from '@/lib/season'
import { getPack, getMonthlyFee } from '@/lib/pricing'

// 「11月から」などの文言、直前期パック、月額料金（12/1に改定）の表示を日本時間の月で切り替えるため、1時間ごとに作り直す
export const revalidate = 3600

export function generateMetadata(): Metadata {
  const season = getSeason()
  const title = season.metaTitle
  const description = season.metaDescription
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: "/hero.jpg", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/hero.jpg"],
    },
  }
}

export default function Page() {
  return <HomeClient season={getSeason()} pack={getPack()} monthlyFee={getMonthlyFee()} />
}
