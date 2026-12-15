# Scaffold Oracle DB-first

Entity và mapping của schema `AED` nằm trong project này. Khi DBA cung cấp DDL và chuỗi kết nối, scaffold vào `Entities/` và cập nhật `ApplicationDbContext`; không tạo hoặc chạy migration từ ứng dụng.

Mỗi bảng chỉ có một API nghiệp vụ được cấp quyền ghi. Không đưa logic nghiệp vụ vào project `netcore.Entities`.
