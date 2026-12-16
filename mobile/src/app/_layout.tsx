/**
 * Layout gốc (Expo Router): nạp CSS toàn app (NativeWind), bọc GluestackUIProvider, Stack chứa nhóm tab và các màn
 * native mở chồng lên tab (Hồ sơ của tôi, Tài khoản, Thông báo, Đang phát triển).
 * Header do từng màn tự vẽ (layouts/header/AppHeader), nên Stack tắt header.
 */
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { GluestackUIProvider } from '@/shared/components/ui/gluestack-ui-provider'
import '@/styles/global.css'

export default function RootLayout() {
  return (
    // Provider của gluestack-ui: overlay (Actionsheet, Select) và toast. App chỉ có giao diện sáng.
    <GluestackUIProvider mode="light">
      {/* Chữ thanh trạng thái màu sáng: nằm trên dải header navy. */}
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </GluestackUIProvider>
  )
}
