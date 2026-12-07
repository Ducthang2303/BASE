export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

export function removeEmptyFields(
  obj: Record<string, unknown>
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== null && v !== undefined && v !== ''
    )
  )
}

/** Parse "DD/MM/YYYY" hoặc "DD/MM/YYYY HH:mm" */
export function parseDdMmYyyyHhMm(value: string): Date | null {
  if (!value?.trim()) return null
  const [datePart, timePart] = value.trim().split(' ')
  const parts = datePart.split('/')
  if (parts.length < 3) return null
  const [d, m, y] = parts.map(Number)
  if (isNaN(d) || isNaN(m) || isNaN(y)) return null
  const [h, min] = timePart ? timePart.split(':').map(Number) : [0, 0]
  return new Date(y, m - 1, d, h || 0, min || 0)
}

/** Ngày/hạn kết thúc phải sau ngày bắt đầu (so sánh cả giờ nếu có). */
export function isEndAfterStart(start: string, end: string): boolean {
  const startDt = parseDdMmYyyyHhMm(start)
  const endDt = parseDdMmYyyyHhMm(end)
  if (!startDt || !endDt) return false
  return endDt > startDt
}

export function isEndOnOrBeforeStart(start: string, end: string): boolean {
  const startDt = parseDdMmYyyyHhMm(start)
  const endDt = parseDdMmYyyyHhMm(end)
  if (!startDt || !endDt) return false
  return endDt <= startDt
}
