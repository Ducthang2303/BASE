/**
 * Bản nháp hồ sơ lưu trên trình duyệt, theo từng thủ tục (chưa có API lưu nháp).
 * - Tờ khai (bước 1): localStorage.
 * - Tệp đính kèm (bước 2): IndexedDB, vì localStorage không chứa được file.
 * Khi có backend: thay các hàm trong file này bằng lời gọi API.
 */

/**
 * Công tắc bắt buộc nhập / kiểm tra ở ba bước nộp hồ sơ (ô bắt buộc, tờ khai, mã xác nhận).
 * Đang tắt vì mới làm giao diện; đổi thành true để bật lại (luật kiểm tra vẫn giữ trong các form).
 */
export const REQUIRE_VALIDATION: boolean = false

export const draftKey = (slug: string) => `ho-so-nhap:${slug}`
/** Có giá trị khi tờ khai đã qua kiểm tra hợp lệ ở bước 1. */
export const declaredKey = (slug: string) => `ho-so-da-ke-khai:${slug}`

/** Tệp theo mã thành phần hồ sơ. */
export type AttachedFiles = Record<string, File>

const STORE = 'files'

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('ho-so-dinh-kem', 1)
    open.onupgradeneeded = () => open.result.createObjectStore(STORE)
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction(STORE, mode)
      const request = action(tx.objectStore(STORE))
      tx.oncomplete = () => {
        db.close()
        resolve(request.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}

export async function loadFiles(slug: string): Promise<AttachedFiles> {
  return (await run<AttachedFiles | undefined>('readonly', (store) => store.get(slug))) ?? {}
}

export function saveFiles(slug: string, files: AttachedFiles) {
  return run('readwrite', (store) => store.put(files, slug))
}
