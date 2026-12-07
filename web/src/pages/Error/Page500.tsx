import React from 'react';
import { Link } from 'react-router';
import { Typography } from 'antd';

const { Title, Paragraph } = Typography;

// Hiển thị bởi ErrorBoundary gốc; meta noindex do root.tsx trả về
const Page500: React.FC = () => (
  <section>
    <Title level={1}>500 — Lỗi hệ thống</Title>
    <Paragraph>Đã có lỗi xảy ra. Vui lòng thử lại sau.</Paragraph>
    <Link to="/">Về trang chủ</Link>
  </section>
);

export default Page500;
