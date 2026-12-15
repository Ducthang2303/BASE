/**
 * Biểu đồ cột trang trí góc phải dải đầu trang Văn bản pháp luật (truyền vào PageHero aside).
 * @param bars Chiều cao từng cột theo % (lấy theo ảnh thiết kế từng màn).
 */
export function HeroBars({ bars }: { bars: number[] }) {
  return (
    <div className="hero-bars vb-hero-bars">
      {bars.map((h, i) => (
        <span key={i} style={{ height: `${h}%` }} />
      ))}
    </div>
  )
}
