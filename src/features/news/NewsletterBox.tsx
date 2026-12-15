'use client'

/**
 * Khối "Đăng ký nhận bản tin" cuối cột phải trang /tin-tuc (nền xanh đậm, ô Email, nút đỏ "Đăng ký").
 * Kiểm tra định dạng email ở client rồi báo thành công.
 * ponytail: chưa có API đăng ký bản tin; có endpoint thì khai báo trong API và gọi qua api.saveOrUpdate.
 */

import { useState } from 'react'
import { App } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function NewsletterBox() {
  const { message } = App.useApp()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  return (
    <section className="tt-newsletter" aria-labelledby="tt-newsletter-title">
      <SvgIcon name="mail-20" size={22} />
      <h2 id="tt-newsletter-title">Đăng ký nhận bản tin</h2>
      <p>Nhận thông tin mới về chính sách và cơ hội hỗ trợ doanh nghiệp.</p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (!EMAIL_RE.test(email.trim())) {
            setError('Email không hợp lệ')
            return
          }
          setError('')
          setEmail('')
          message.success('Đã đăng ký nhận bản tin')
        }}
      >
        <label htmlFor="tt-newsletter-email">Email</label>
        <input
          id="tt-newsletter-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Nhập email của bạn"
          value={email}
          aria-invalid={!!error}
          aria-describedby={error ? 'tt-newsletter-error' : undefined}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && (
          <small id="tt-newsletter-error" role="alert">
            {error}
          </small>
        )}
        <button type="submit">Đăng ký</button>
      </form>
    </section>
  )
}
