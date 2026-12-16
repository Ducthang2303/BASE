/**
 * Khung tạm cho màn native chưa làm (Thủ tục, Thông báo, Tài khoản...): tiêu đề, mô tả màn sẽ có gì.
 * Thay bằng màn thật khi làm; giữ để điều hướng và luồng web → native chạy thử được ngay.
 */
import { StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors } from '@/styles/theme'

type Props = {
  icon: React.ComponentProps<typeof Ionicons>['name']
  title: string
  description: string
}

export function NativePlaceholder({ icon, title, description }: Props) {
  return (
    <View style={styles.wrap}>
      <Ionicons name={icon} size={44} color={colors.primary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{description}</Text>
      <Text style={styles.badge}>Màn native, đang phát triển</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10, backgroundColor: colors.background },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, color: colors.muted, textAlign: 'center' },
  badge: { marginTop: 8, fontSize: 13, color: colors.primary, backgroundColor: '#e6f0fa', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, overflow: 'hidden' },
})
