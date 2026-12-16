/** Tài khoản: màn native đăng nhập / hồ sơ tài khoản (link /login trong WebView mở màn này). */
import { View } from 'react-native'
import { router } from 'expo-router'
import { AppHeader } from '@/layouts/header/AppHeader'
import { NativePlaceholder } from '@/shared/components/ui/NativePlaceholder'

export default function AccountScreen() {
  return (
    <View className="flex-1">
      <AppHeader title="Tài khoản" onBack={router.back} />
      <NativePlaceholder
        icon="person-circle-outline"
        title="Tài khoản"
        description="Đăng nhập; token sẽ được truyền cho WebView để web biết người dùng là ai."
      />
    </View>
  )
}
