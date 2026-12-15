'use client'

/**
 * Biến CSS --eform-* lấy từ theme antd (styles/theme.ts) cho các class eform-* trong globals.css.
 * CSS var của antd chỉ có trong phần tử antd, còn class eform-* là CSS riêng, nên phải gắn token
 * lên phần tử bọc ngoài để đổi theme thì e-form đổi theo.
 * Modal/Drawer render qua portal ra ngoài phần tử bọc của builder, nên phần thân của chúng cũng
 * phải gắn lại các biến này (vd AddFieldModal), nếu không các ô mất màu viền/nền.
 */
import { antdTheme } from '@/shared/components/ui/antd'

export function useThemeVars(): React.CSSProperties {
  const { token } = antdTheme.useToken()
  return {
    '--eform-primary': token.colorPrimary,
    '--eform-primary-bg': token.colorPrimaryBg,
    '--eform-primary-bg-hover': token.colorPrimaryBgHover,
    '--eform-primary-border': token.colorPrimaryBorder,
    '--eform-text': token.colorText,
    '--eform-text-secondary': token.colorTextSecondary,
    '--eform-text-tertiary': token.colorTextTertiary,
    '--eform-text-quaternary': token.colorTextQuaternary,
    '--eform-border': token.colorBorder,
    '--eform-border-secondary': token.colorBorderSecondary,
    '--eform-bg': token.colorBgContainer,
    '--eform-bg-subtle': token.colorFillQuaternary,
    '--eform-error': token.colorError,
    '--eform-warning': token.colorWarning,
    '--eform-on-primary': token.colorTextLightSolid,
  } as React.CSSProperties
}
