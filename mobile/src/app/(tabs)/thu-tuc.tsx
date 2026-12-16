/**
 * Tab Thủ tục: màn native (TTHC màn gốc theo kiến trúc). Link /thu-tuc-hanh-chinh trong WebView cũng mở tab này.
 */
import { View } from 'react-native'
import { AppHeader } from '@/layouts/header/AppHeader'
import { NativePlaceholder } from '@/shared/components/ui/NativePlaceholder'

export default function ProceduresTab() {
  return (
    <View className="flex-1">
      <AppHeader title="Thủ tục hành chính" />
      <NativePlaceholder
        icon="document-text-outline"
        title="Thủ tục hành chính"
        description="Tra cứu thủ tục, nộp hồ sơ và Eform Renderer (React Native) sẽ làm native tại đây."
      />
    </View>
  )
}
