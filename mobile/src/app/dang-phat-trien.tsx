/** Màn dự phòng: web báo mở màn native mà app chưa có trong bảng nativeHrefFor (core/constants/app-bridge.ts). */
import { View } from 'react-native'
import { router } from 'expo-router'
import { AppHeader } from '@/layouts/header/AppHeader'
import { NativePlaceholder } from '@/shared/components/ui/NativePlaceholder'

export default function ComingSoonScreen() {
  return (
    <View className="flex-1">
      <AppHeader title="Đang phát triển" onBack={router.back} />
      <NativePlaceholder icon="construct-outline" title="Chức năng đang phát triển" description="Màn này sẽ có trong phiên bản sau của ứng dụng." />
    </View>
  )
}
