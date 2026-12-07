// Cố định timeZone để server và client format giống nhau (tránh hydration mismatch)
const DATE_FORMATTER = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export const formatNgay = (iso: string): string => DATE_FORMATTER.format(new Date(iso));
