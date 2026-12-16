/** Hồ sơ của tôi: màn native (mở từ tab Thêm hoặc link /ho-so-cua-toi trong WebView). */
import { View } from 'react-native'
import { router } from 'expo-router'
import { AppHeader } from '@/layouts/header/AppHeader'
import { NativePlaceholder } from '@/shared/components/ui/NativePlaceholder'

export default function MyDossiersScreen() {
  return (
    <View className="flex-1">
      <AppHeader title="Hồ sơ của tôi" onBack={router.back} />
      <NativePlaceholder icon="folder-open-outline" title="Hồ sơ của tôi" description="Tra cứu, theo dõi hồ sơ đã nộp." />
    </View>
  )
}
