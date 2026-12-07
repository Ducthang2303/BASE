/**
 * State dùng chung "đang tải" (tương đương LoaderService bên quân huấn).
 * Bộ đếm số request đang chạy + danh sách listener. axiosClient (interceptor) gọi show()/hide(),
 * GlobalLoader đọc qua useSyncExternalStore(subscribe, isLoading).
 * Mẫu này dùng lại được cho state chung khác mà không cần thư viện state management.
 */

let loadingCount = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

export const loaderService = {
  show(): void {
    loadingCount++
    emit()
  },
  hide(): void {
    loadingCount = Math.max(0, loadingCount - 1)
    emit()
  },
  /** Lưới an toàn: show()/hide() gọi tay bị lệch thì overlay không kẹt mãi. */
  reset(): void {
    loadingCount = 0
    emit()
  },
  isLoading: (): boolean => loadingCount > 0,
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
