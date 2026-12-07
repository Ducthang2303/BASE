import React from 'react';
import { Link } from 'react-router';
import { Typography } from 'antd';

const { Title, Paragraph } = Typography;

// Hiển thị bởi ErrorBoundary gốc khi status 404; meta noindex do root.tsx trả về
const Page404: React.FC = () => (
  <section>
    <Title level={1}>404 — Không tìm thấy trang</Title>
    <Paragraph>Trang bạn tìm không tồn tại hoặc đã bị xoá.</Paragraph>
    <Link to="/">Về trang chủ</Link>
  </section>
);

export default Page404;
