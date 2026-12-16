/**
 * Tiêu đề khối có vạch đỏ bên trái (giống SectionCard bên web, Figma "DOANH NGHIỆP NHỎ VÀ VỪA", "THÔNG TIN CHUNG").
 * `right`: nội dung bên phải (vd nút sắp xếp).
 */
import { Text, View } from 'react-native'

type Props = { title: string; right?: React.ReactNode; className?: string }

export function SectionTitle({ title, right, className = '' }: Props) {
  return (
    <View className={`flex-row items-center gap-2 ${className}`}>
      <View className="h-4 w-1 rounded-full bg-alert" />
      <Text className="flex-1 text-sm font-bold uppercase text-ink">{title}</Text>
      {right}
    </View>
  )
}
