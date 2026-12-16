/**
 * Trạng thái rỗng: icon tròn + tiêu đề + mô tả (Figma "Doanh nghiệp chưa có thông tin giới thiệu").
 */
import Ionicons from '@expo/vector-icons/Ionicons'
import { Text, View } from 'react-native'
import { colors } from '@/styles/theme'

type Props = {
  icon?: React.ComponentProps<typeof Ionicons>['name']
  title: string
  description?: string
}

export function EmptyState({ icon = 'document-text-outline', title, description }: Props) {
  return (
    <View className="items-center gap-2 px-6 py-10">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-brand-soft">
        <Ionicons name={icon} size={26} color={colors.primary} />
      </View>
      <Text className="text-center text-base font-semibold text-ink">{title}</Text>
      {description && <Text className="text-center text-sm text-sub">{description}</Text>}
    </View>
  )
}
