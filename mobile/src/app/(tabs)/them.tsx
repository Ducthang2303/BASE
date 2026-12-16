/**
 * Tab Thêm: danh sách mở các màn native (Tài khoản, Hồ sơ của tôi, Thông báo), giống sheet "Thêm"
 * của tab đáy web nhưng làm native.
 */
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router, type Href } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors } from '@/styles/theme'
import { AppHeader } from '@/layouts/header/AppHeader'

const ITEMS: { href: Href; label: string; description: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { href: '/tai-khoan', label: 'Tài khoản', description: 'Đăng nhập, hồ sơ tài khoản', icon: 'person-circle-outline' },
  { href: '/ho-so-cua-toi', label: 'Hồ sơ của tôi', description: 'Tra cứu, theo dõi hồ sơ đã nộp', icon: 'folder-open-outline' },
  { href: '/thong-bao', label: 'Thông báo', description: 'Thông báo từ Cổng', icon: 'notifications-outline' },
]

export default function MoreTab() {
  return (
    <View style={styles.page}>
      <AppHeader title="Thêm" />
    <ScrollView style={styles.page} contentContainerStyle={styles.list}>
      {ITEMS.map((item) => (
        <Pressable
          key={item.label}
          onPress={() => router.push(item.href)}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
        >
          <View style={styles.icon}>
            <Ionicons name={item.icon} size={22} color={colors.primary} />
          </View>
          <View style={styles.text}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
      ))}
    </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  rowPressed: { opacity: 0.7 },
  icon: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#e6f0fa', alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  label: { fontSize: 16, fontWeight: '600', color: colors.text },
  description: { fontSize: 13, color: colors.muted },
})
