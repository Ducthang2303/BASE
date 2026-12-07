import { createContext } from "react";

export interface LoadingContextType {
  // message: chữ hiển thị bên dưới vòng xoay loading (tuỳ chọn) — dùng khi cần báo tiến độ cụ thể
  // (VD: "Đã import 120/500 bản ghi") thay vì chỉ hiện vòng xoay không rõ đang làm gì. Gọi lại
  // showLoading(message) nhiều lần trong lúc đang loading để cập nhật text (không cần hideLoading
  // rồi showLoading lại).
  showLoading: (message?: string) => void;
  hideLoading: () => void;
}

export const LoadingContext = createContext<LoadingContextType | undefined>(undefined);