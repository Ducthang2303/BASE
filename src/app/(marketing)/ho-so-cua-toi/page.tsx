/**
 * Trang "/ho-so-cua-toi" (Figma "Tra cứu hồ sơ của tôi"; bấm một hồ sơ mở "Chi tiết hồ sơ").
 * Dữ liệu mẫu (core/services/dossiers.ts) vì chưa có đăng nhập và API.
 * Trang riêng của người dùng: noIndex, không đưa vào sitemap.
 */

import { ProfileOutlined } from '@/shared/components/ui/icons'
import { dossierDetail, getDossiers } from '@/core/services/dossiers'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { DossierList } from '@/features/dossiers/DossierList'

export const metadata = buildMetadata({
  title: 'Hồ sơ của tôi',
  description: 'Tra cứu và theo dõi các hồ sơ đã tạo và đã gửi.',
  path: '/ho-so-cua-toi',
  noIndex: true,
})

export default async function MyDossiersPage() {
  const dossiers = await getDossiers()

  return (
    <div className="dossiers">
      <DossierList initialDossiers={dossiers} detail={dossierDetail}>
        <header className="dossiers-banner">
          <span aria-hidden>
            <ProfileOutlined />
          </span>
          <div>
            <h1>Hồ sơ của tôi</h1>
            <p>Tra cứu và theo dõi các hồ sơ đã tạo và đã gửi.</p>
          </div>
        </header>
      </DossierList>
    </div>
  )
}
