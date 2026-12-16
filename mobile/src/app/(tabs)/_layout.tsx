/**
 * Tab đáy native, cùng 5 mục với tab đáy của web trên điện thoại (src/layouts/header/MobileTabBar.tsx):
 * Trang chủ, Tin tức, Hỗ trợ DN là WebView (3 màn theo kiến trúc); Thủ tục và Thêm là màn native.
 * Trong WebView, web ẩn tab đáy của nó (class in-app) nên không bị hai thanh tab.
 */
import type { ColorValue } from 'react-native'
import { Tabs } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors } from '@/styles/theme'

type IconName = React.ComponentProps<typeof Ionicons>['name']

// color kiểu ColorValue (có thể null) theo kiểu của Tabs; Ionicons nhận string nên ép về string.
const icon =
  (name: IconName) =>
  ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} size={size} color={String(color)} />

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        // Header do từng màn tự vẽ (AppHeader, dải navy theo Figma), không dùng header mặc định của tab.
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trang chủ', tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="tin-tuc" options={{ title: 'Tin tức', tabBarIcon: icon('newspaper-outline') }} />
      <Tabs.Screen name="thu-tuc" options={{ title: 'Thủ tục', tabBarIcon: icon('document-text-outline') }} />
      <Tabs.Screen name="ho-tro" options={{ title: 'Hỗ trợ DN', tabBarIcon: icon('briefcase-outline') }} />
      <Tabs.Screen name="them" options={{ title: 'Thêm', tabBarIcon: icon('menu-outline') }} />
    </Tabs>
  )
}
