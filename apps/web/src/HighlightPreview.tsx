import { useEffect, useState } from 'react';
import { Icon } from './Icon';

type Segment = {
  text?: string;
  type: string;
  color?: string;
  variants?: { role: string; label: string; value: string }[];
};
type PreviewEffect = { type: string; raw: string; segments: Segment[]; review_status: string };
type PreviewItem = { slug: string; name_vi: string; effects: PreviewEffect[] };
type Preview = {
  summary: { items: number; items_with_highlights: number; highlight_tokens: number };
  items: PreviewItem[];
};

const labels: Record<string, string> = {
  'physical-scaling': 'SMCK / sát thương vật lý',
  'ability-power-scaling': 'SMPT / sức mạnh phép thuật',
  'health-scaling': 'Máu',
  'armor-scaling': 'Giáp',
  'magic-resist-scaling': 'Kháng phép',
  'tenacity-scaling': 'Độ bền',
  'slow-resist-scaling': 'Kháng làm chậm',
  'attack-speed-scaling': 'Tốc độ đánh',
  'movement-speed-scaling': 'Tốc độ di chuyển',
  'ability-haste-scaling': 'Điểm hồi kỹ năng',
  'mana-scaling': 'Năng lượng',
  'ultimate-haste-scaling': 'Tốc độ tối thượng',
  'critical-damage-scaling': 'Tổng sát thương chí mạng',
  'bonus-damage-scaling': 'Sát thương cộng thêm',
  'role-variant': 'Biến thể cận chiến / đánh xa',
};

function SegmentView({ segment }: { segment: Segment }) {
  if (segment.type === 'role-variant')
    return (
      <span className="role-variant-inline">
        {segment.variants?.map((variant, variantIndex) => (
          <span className="role-value-wrap" key={variant.role}>
            {variantIndex > 0 && <b className="role-separator">/</b>}
            {variant.role === 'melee' ? (
              <span className="role-value melee">
                <Icon name="swords" size={13} />
                {variant.value}
              </span>
            ) : (
              <span className="role-value ranged">
                <Icon name="crosshair" size={13} />
                {variant.value}
              </span>
            )}
          </span>
        ))}
      </span>
    );
  return (
    <span
      className={segment.type !== 'plain' ? `semantic-token ${segment.type}` : ''}
      title={segment.type !== 'plain' ? labels[segment.type] : undefined}
    >
      {segment.text}
    </span>
  );
}
function splitEffectSegments(segments: Segment[]) {
  const blocks: Segment[][] = [[]];
  segments.forEach((segment) => {
    if (segment.type !== 'plain' || !segment.text) {
      blocks[blocks.length - 1].push(segment);
      return;
    }
    const parts = segment.text.split(/(?=(?:Duy nhất|Độc nhất)\s*[–-])/gi);
    parts.forEach((part, index) => {
      if (index > 0 && blocks[blocks.length - 1].length) blocks.push([]);
      if (part) blocks[blocks.length - 1].push({ ...segment, text: part });
    });
  });
  return blocks.filter((block) => block.length);
}

export function HighlightPreview() {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [query, setQuery] = useState('');
  useEffect(() => {
    fetch('/effect_highlights_preview.json')
      .then((r) => r.json())
      .then(setPreview);
  }, []);
  if (!preview)
    return (
      <main className="highlight-preview">
        <p>Đang tải bản preview...</p>
      </main>
    );
  const items = preview.items.filter(
    (item) => !query || item.name_vi.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <main className="highlight-preview">
      <div className="highlight-preview-head">
        <div>
          <p className="eyebrow">REVIEW ONLY · CHƯA CẬP NHẬT</p>
          <h1>Preview màu ngữ nghĩa hiệu ứng</h1>
          <p>
            Kiểm tra cách hệ thống nhận diện SMCK, SMPT, máu và các chỉ số trước khi áp dụng vào
            database hoặc giao diện chính.
          </p>
        </div>
        <a href="/">Về trang chính</a>
      </div>
      <div className="highlight-preview-summary">
        <span>{preview.summary.items} trang bị</span>
        <span>{preview.summary.items_with_highlights} có highlight</span>
        <span>{preview.summary.highlight_tokens} token</span>
      </div>
      <label className="highlight-search">
        Tìm trang bị{' '}
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ví dụ: Bình Minh"
        />
      </label>
      <section className="highlight-legend">
        {Object.entries(labels).map(([type, label]) => (
          <span key={type}>
            <i className={`semantic-dot ${type}`} />
            {label}
          </span>
        ))}
      </section>
      <section className="highlight-list">
        {items.map((item) =>
          item.effects.map((effect) => (
            <article className="highlight-card" key={`${item.slug}-${effect.type}`}>
              <h2>
                {item.name_vi} <small>{effect.type === 'passive' ? 'Nội tại' : 'Kích hoạt'}</small>
              </h2>
              <div className="highlight-text">
                {splitEffectSegments(effect.segments).map((block, blockIndex) => (
                  <p key={blockIndex}>
                    {block.map((segment, index) => (
                      <SegmentView
                        key={`${index}-${segment.text ?? segment.type}`}
                        segment={segment}
                      />
                    ))}
                  </p>
                ))}
              </div>
              <div className="highlight-tokens">
                {effect.segments
                  .filter((segment) => segment.type !== 'plain')
                  .map((segment, index) =>
                    segment.type === 'role-variant' ? (
                      <span key={`${index}-${segment.type}`} className="token-chip role-chip">
                        ⚔ Cận chiến: {segment.variants?.[0]?.value} / 🎯 Đánh xa:{' '}
                        {segment.variants?.[1]?.value}
                      </span>
                    ) : (
                      <span
                        key={`${index}-${segment.text}`}
                        className={`token-chip ${segment.type}`}
                      >
                        {segment.text} · {labels[segment.type]}
                      </span>
                    ),
                  )}
              </div>
            </article>
          )),
        )}
      </section>
    </main>
  );
}
