/** Thông báo: màn native, nhận thông báo đẩy (FCM / APNs) theo kiến trúc. */
import { View } from 'react-native'
import { router } from 'expo-router'
import { AppHeader } from '@/layouts/header/AppHeader'
import { NativePlaceholder } from '@/shared/components/ui/NativePlaceholder'

export default function NotificationsScreen() {
  return (
    <View className="flex-1">
      <AppHeader title="Thông báo" onBack={router.back} hideActions />
      <NativePlaceholder icon="notifications-outline" title="Thông báo" description="Danh sách thông báo và thông báo đẩy (FCM, APNs)." />
    </View>
  )
}
