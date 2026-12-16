/**
 * Header chung của mọi màn (giống layouts/header bên web, Figma dải navy gradient): nút ‹ (nếu có `onBack`),
 * tiêu đề, nút Tìm kiếm và Thông báo (có số chưa đọc). Phủ cả vùng thanh trạng thái, tự chừa tai thỏ.
 * Navigator đặt headerShown: false; màn nào cũng render <AppHeader> ở đầu.
 *
 * @example <AppHeader title="Hồ sơ doanh nghiệp" onBack={router.back} />
 */
import { Pressable, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors, headerGradient } from '@/styles/theme'

/** Số thông báo chưa đọc MẪU (web: DEMO_NOTIFICATION_COUNT) tới khi có API thông báo. */
const DEMO_NOTIFICATION_COUNT = 3

type Props = {
  title: string
  /** Có thì hiện nút ‹ (vd router.back, hoặc lùi trang trong WebView). */
  onBack?: () => void
  /** Ẩn nút Tìm kiếm / Thông báo (vd màn Thông báo). */
  hideActions?: boolean
}

export function AppHeader({ title, onBack, hideActions }: Props) {
  const insets = useSafeAreaInsets()
  return (
    <LinearGradient
      colors={headerGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={{ paddingTop: insets.top }}
    >
      <View className="h-14 flex-row items-center gap-1 px-2">
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={8} className="h-10 w-10 items-center justify-center" accessibilityLabel="Quay lại">
            <Ionicons name="chevron-back" size={24} color={colors.white} />
          </Pressable>
        ) : (
          <View className="w-2" />
        )}
        <Text numberOfLines={1} className="flex-1 text-[17px] font-semibold text-white">
          {title}
        </Text>
        {!hideActions && (
          <>
            <Pressable hitSlop={8} className="h-10 w-10 items-center justify-center" accessibilityLabel="Tìm kiếm">
              <Ionicons name="search" size={22} color={colors.white} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/thong-bao')}
              hitSlop={8}
              className="h-10 w-10 items-center justify-center"
              accessibilityLabel={`Thông báo (${DEMO_NOTIFICATION_COUNT} chưa đọc)`}
            >
              <Ionicons name="notifications-outline" size={22} color={colors.white} />
              {DEMO_NOTIFICATION_COUNT > 0 && (
                <View className="absolute right-1 top-1 h-4 min-w-4 items-center justify-center rounded-full bg-alert px-1">
                  <Text className="text-[10px] font-bold text-white">{DEMO_NOTIFICATION_COUNT}</Text>
                </View>
              )}
            </Pressable>
          </>
        )}
      </View>
    </LinearGradient>
  )
}
