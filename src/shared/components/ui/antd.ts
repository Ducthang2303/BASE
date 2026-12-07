'use client'

/**
 * Cổng re-export component antd cho Server Component (file có 'use client').
 * Server Component KHÔNG import thẳng từ 'antd': thêm tên component vào đây rồi import từ file này.
 * Chỉ dùng component cấp cao (Card, không phải Card.Meta) từ Server Component.
 */

export { Button, Card, Tag } from 'antd'
