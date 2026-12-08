import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, TouchEvent } from 'react';
import { Icon } from './Icon';
import type { IconName } from './Icon';

const Coins = ({ size = 18 }: { size?: number }) => <Icon name="coins" size={size} />;
const Search = ({ size = 18 }: { size?: number }) => <Icon name="search" size={size} />;

type Item = {
  slug: string;
  name_vi: string;
  name_en: string;
  category: string;
  tier: string;
  cost: number;
  icon_url: string;
  search_text?: string;
  stats_vi: string;
  effects_vi: string;
  passive_vi: string;
  active_vi: string;
  passive_segments?: string;
  active_segments?: string;
  combine_cost?: number;
  components?: BuildNode[];
  upgrades?: Item[];
};
type BuildNode = Pick<Item, 'slug' | 'name_vi' | 'name_en' | 'cost' | 'icon_url'> & {
  quantity: number;
  components: BuildNode[];
  combine_cost: number;
};
type EffectSegment = {
  text?: string;
  type: string;
  color?: string;
  variants?: { role: string; label: string; value: string }[];
};
type Detail = Item & {
  stats_en: string;
  effects_en: string;
  passive_en: string;
  active_en: string;
  passive_segments: string;
  active_segments: string;
  combine_cost: number;
  components: BuildNode[];
  upgrades: Item[];
};
const categoryLabels: Record<string, string> = {
  boots: 'Giày',
  defense: 'Phòng thủ',
  magic: 'Phép thuật',
  physical: 'Vật lý',
  support: 'Hỗ trợ',
  other: 'Khác',
  'retired wild rift': 'Bị loại bỏ',
};
const tierLabels: Record<string, string> = {
  basic: 'Cơ bản',
  intermediate: 'Trung cấp',
  upgraded: 'Nâng cấp',
  'auto-upgrade': 'Tự nâng cấp',
};
const categoryIcon: Record<string, IconName> = {
  boots: 'footprints',
  defense: 'shield',
  magic: 'sparkles',
  physical: 'swords',
  support: 'heart-pulse',
};
const tierOrder: Record<string, number> = {
  upgraded: 1,
  'auto-upgrade': 2,
  intermediate: 3,
  basic: 4,
};
const normalizeSearch = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();
const exactLabel = (labels: Record<string, string>, query: string) =>
  Object.entries(labels).find(([, label]) => normalizeSearch(label) === query)?.[0];
const matchesSearch = (item: Item, query: string) => {
  const normalizedQuery = normalizeSearch(query).trim();
  if (!normalizedQuery) return true;
  const category = exactLabel(categoryLabels, normalizedQuery);
  if (category) return item.category === category;
  const tier = exactLabel(tierLabels, normalizedQuery);
  if (tier) return item.tier === tier;
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const haystack = normalizeSearch(item.search_text || [item.name_vi, item.name_en].join(' '));
  return terms.every((term) => haystack.includes(term));
};

export function App() {
  const [catalog, setCatalog] = useState<Item[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [tier, setTier] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    fetch('/data/items-index.json')
      .then((response) => response.json())
      .then((data) => {
        setCatalog(data.items);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const filteredItems = useMemo(
    () =>
      catalog
        .filter(
          (item) =>
            (!category || item.category === category) &&
            (!tier || item.tier === tier) &&
            matchesSearch(item, search),
        )
        .sort(
          (a, b) =>
            (tierOrder[a.tier] || 99) - (tierOrder[b.tier] || 99) ||
            a.name_vi.localeCompare(b.name_vi, 'vi'),
        ),
    [catalog, search, category, tier],
  );
  const items = filteredItems.slice(0, page * 24);
  const total = filteredItems.length;
  const hasMore = items.length < total;
  useEffect(() => {
    setPage(1);
  }, [search, category, tier]);
  useEffect(() => {
    setLoadingMore(hasMore && page > 1);
    const timer = window.setTimeout(() => setLoadingMore(false), 120);
    return () => window.clearTimeout(timer);
  }, [page, hasMore]);
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading)
          setPage((value) => value + 1);
      },
      { rootMargin: '500px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading]);

  const title = useMemo(
    () => (category ? categoryLabels[category] || category : 'Tất cả trang bị'),
    [category],
  );
  const open = useCallback((slug: string) => {
    fetch(`/data/items/${slug}.json`)
      .then((response) => {
        if (!response.ok) throw new Error('not found');
        return response.json();
      })
      .then(setDetail)
      .catch(() => setDetail(null));
  }, []);
  const reset = () => {
    setSearch('');
    setCategory('');
    setTier('');
  };
  const select = (setter: (value: string) => void) => (event: ChangeEvent<HTMLSelectElement>) =>
    setter(event.target.value);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark">WR</div>
        <div>
          <div className="eyebrow">WILD RIFT DATABASE</div>
          <h1>Tra cứu trang bị</h1>
        </div>
        <div className="patch-pill">PATCH 7.3g</div>
      </header>
      <main className="content">
        <section className="hero">
          <div>
            <p className="eyebrow">ITEM ENCYCLOPEDIA</p>
            <h2>Biết rõ món đồ trước khi vào trận.</h2>
            <p className="hero-copy">
              Tìm kiếm chỉ số, nội tại và đường ghép trang bị Tốc Chiến trong một giao diện gọn cho
              điện thoại.
            </p>
          </div>
          <div className="hero-orb">✦</div>
        </section>
        <section className="toolbar">
          <label className="search-box">
            <Search size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên trang bị..."
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch('')}
                aria-label="Xóa nội dung tìm kiếm"
              >
                <Icon name="x" size={16} />
              </button>
            )}
          </label>
          <div className="filter-row">
            <select value={category} onChange={select(setCategory)}>
              <option value="">Tất cả loại</option>
              {[...new Set(catalog.map((item) => item.category))].sort().map((c) => (
                <option key={c} value={c}>
                  {categoryLabels[c] || c}
                </option>
              ))}
            </select>
            <select value={tier} onChange={select(setTier)}>
              <option value="">Tất cả bậc</option>
              {['upgraded', 'auto-upgrade', 'intermediate', 'basic']
                .filter((value) => catalog.some((item) => item.tier === value))
                .map((value) => (
                  <option key={value} value={value}>
                    {tierLabels[value] || value}
                  </option>
                ))}
            </select>
            {(search || category || tier) && (
              <button className="clear-btn" onClick={reset}>
                Xóa lọc
              </button>
            )}
          </div>
        </section>
        <div className="section-head">
          <div>
            <p className="eyebrow">CATALOG</p>
            <h2>{title}</h2>
          </div>
          <span>{total} món đồ</span>
        </div>
        {loading ? (
          <div className="loading">Đang tải trang bị...</div>
        ) : (
          <div className="item-grid">
            {items.map((item) => (
              <ItemCard key={item.slug} item={item} onClick={() => open(item.slug)} />
            ))}
          </div>
        )}
        {!loading && !items.length && <div className="empty">Không tìm thấy trang bị phù hợp.</div>}
        <div ref={sentinelRef} className="load-sentinel" aria-hidden="true">
          {loadingMore && <span>Đang tải thêm...</span>}
          {!hasMore && items.length > 0 && <span>Đã hiển thị toàn bộ trang bị</span>}
        </div>
      </main>
      {detail && <ItemDrawer item={detail} close={() => setDetail(null)} open={open} />}
    </div>
  );
}

function ItemCard({ item, onClick }: { item: Item; onClick: () => void }) {
  const icon = categoryIcon[item.category] || 'sparkles';
  return (
    <a
      className="item-card"
      href={`/items/${item.slug}`}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onClick();
      }}
    >
      <div className="item-image">
        <img loading="lazy" src={item.icon_url} alt={`${item.name_vi} icon`} />
        <span className="category-icon">
          <Icon name={icon} size={13} />
        </span>
      </div>
      <div className="card-copy">
        <strong>{item.name_vi}</strong>
        <small>
          {categoryLabels[item.category] || item.category} · {tierLabels[item.tier] || item.tier}
        </small>
        <div className="card-bottom">
          <span className="gold-cost">
            <Icon name="coins" size={13} />
            {item.cost?.toLocaleString('vi-VN')}
          </span>
          <Icon name="chevron-right" size={15} />
        </div>
      </div>
    </a>
  );
}
function ItemDrawer({
  item,
  close,
  open,
}: {
  item: Detail;
  close: () => void;
  open: (slug: string) => void;
}) {
  const touchStart = useRef<{ x: number; y: number; scrollTop: number } | null>(null);
  const closeTimer = useRef<number | null>(null);
  const [swipeOffset, setSwipeOffset] = useState({ x: 0, y: 0 });
  const [isSwiping, setIsSwiping] = useState(false);
  const animateClose = useCallback(
    (direction: 'down' | 'right') => {
      if (closeTimer.current) return;
      setIsSwiping(false);
      setSwipeOffset(
        direction === 'down' ? { x: 0, y: window.innerHeight } : { x: window.innerWidth, y: 0 },
      );
      closeTimer.current = window.setTimeout(() => {
        closeTimer.current = null;
        close();
      }, 320);
    },
    [close],
  );
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape')
        animateClose(window.matchMedia('(max-width: 800px)').matches ? 'down' : 'right');
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, [animateClose]);
  const onTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.changedTouches[0];
    touchStart.current = {
      x: touch.clientX,
      y: touch.clientY,
      scrollTop: event.currentTarget.scrollTop,
    };
    setSwipeOffset({ x: 0, y: 0 });
    setIsSwiping(false);
  };
  const onTouchMove = (event: TouchEvent<HTMLElement>) => {
    const start = touchStart.current;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (
      start.scrollTop === 0 &&
      event.currentTarget.scrollTop === 0 &&
      dy > 12 &&
      dy > Math.abs(dx) * 1.2
    ) {
      event.preventDefault();
      setIsSwiping(true);
      setSwipeOffset({ x: 0, y: Math.min((dy - 12) * 0.9, window.innerHeight) });
      return;
    }
    if (dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      setIsSwiping(true);
      setSwipeOffset({ x: Math.min(dx, window.innerWidth), y: 0 });
    }
  };
  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const closeByDown = start.scrollTop === 0 && dy > 64 && dy > Math.abs(dx) * 1.2;
    const closeByRight = dx > 80 && Math.abs(dx) > Math.abs(dy) * 1.2;
    if (closeByDown) animateClose('down');
    else if (closeByRight) animateClose('right');
    else {
      setIsSwiping(false);
      setSwipeOffset({ x: 0, y: 0 });
    }
  };
  return (
    <div
      className="overlay"
      onMouseDown={(e) =>
        e.target === e.currentTarget &&
        animateClose(window.matchMedia('(max-width: 800px)').matches ? 'down' : 'right')
      }
    >
      <aside
        className="drawer"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{
          transform: `translate(${swipeOffset.x}px,${swipeOffset.y}px)`,
          transition: isSwiping ? 'none' : 'transform 320ms cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        <div className="drawer-handle" aria-hidden="true" />
        <button
          className="close"
          onClick={() =>
            animateClose(window.matchMedia('(max-width: 800px)').matches ? 'down' : 'right')
          }
          aria-label="Đóng"
        >
          <Icon name="x" />
        </button>
        <div className="detail-header">
          <img src={item.icon_url} alt="" />
          <div>
            <p className="eyebrow">{categoryLabels[item.category] || item.category}</p>
            <h2>{item.name_vi}</h2>
            <p className="english-name">{item.name_en}</p>
            <span className="cost">
              <Icon name="coins" size={16} />
              {item.cost?.toLocaleString('vi-VN')}
            </span>
          </div>
        </div>
        <div className="detail-section">
          <h3>Chỉ số</h3>
          <div className="stats-list">
            <StatLines value={item.stats_vi} />
          </div>
        </div>
        <EffectSection title="Nội tại" value={item.passive_vi} segments={item.passive_segments} />
        <EffectSection title="Kích hoạt" value={item.active_vi} segments={item.active_segments} />
        <BuildSection
          title="Công thức ghép"
          root={{
            slug: item.slug,
            name_vi: item.name_vi,
            name_en: item.name_en,
            cost: item.cost,
            icon_url: item.icon_url,
            quantity: 1,
            components: item.components,
            combine_cost: item.combine_cost,
          }}
          open={open}
        />
        <BuildSection title="Nâng cấp thành" items={item.upgrades} open={open} />
      </aside>
    </div>
  );
}
export function ItemDetailPage({ slug }: { slug: string }) {
  const [item, setItem] = useState<Detail | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch(`/data/items/${slug}.json`)
      .then((response) => {
        if (!response.ok) throw new Error('not found');
        return response.json();
      })
      .then((found) => {
        setItem(found);
        document.title = `${found.name_vi} – Chỉ số, nội tại, công thức | Wild Rift`;
      })
      .catch(() => setError(true));
  }, [slug]);
  if (error)
    return (
      <main className="content">
        <a className="back-link" href="/items">
          ← Về danh sách trang bị
        </a>
        <div className="empty">Không tìm thấy trang bị.</div>
      </main>
    );
  if (!item)
    return (
      <main className="content">
        <div className="loading">Đang tải thông tin trang bị...</div>
      </main>
    );
  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand-mark" href="/items">
          WR
        </a>
        <div>
          <div className="eyebrow">WILD RIFT DATABASE</div>
          <h1>Chi tiết trang bị</h1>
        </div>
        <div className="patch-pill">PATCH 7.3g</div>
      </header>
      <main className="content detail-page">
        <a className="back-link" href="/items">
          ← Tất cả trang bị
        </a>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <a href="/items">Trang bị</a>
          <span>›</span>
          <a href={`/items?category=${item.category}`}>
            {categoryLabels[item.category] || item.category}
          </a>
          <span>›</span>
          <span>{item.name_vi}</span>
        </nav>
        <article className="detail-card">
          <div className="detail-header">
            <img src={item.icon_url} alt={`${item.name_vi} icon`} />
            <div>
              <p className="eyebrow">
                {categoryLabels[item.category] || item.category} ·{' '}
                {tierLabels[item.tier] || item.tier}
              </p>
              <h2>{item.name_vi}</h2>
              <p className="english-name">{item.name_en}</p>
              <span className="cost">
                <Coins size={16} />
                {item.cost?.toLocaleString('vi-VN')}
              </span>
            </div>
          </div>
          <div className="detail-section">
            <h3>Chỉ số</h3>
            <div className="stats-list">
              <StatLines value={item.stats_vi} />
            </div>
          </div>
          <EffectSection title="Nội tại" value={item.passive_vi} segments={item.passive_segments} />
          <EffectSection title="Kích hoạt" value={item.active_vi} segments={item.active_segments} />
          <BuildSection
            title="Công thức ghép"
            root={{
              slug: item.slug,
              name_vi: item.name_vi,
              name_en: item.name_en,
              cost: item.cost,
              icon_url: item.icon_url,
              quantity: 1,
              components: item.components,
              combine_cost: item.combine_cost,
            }}
            open={(next) => {
              window.location.href = `/items/${next}`;
            }}
          />
          <BuildSection
            title="Nâng cấp thành"
            items={item.upgrades}
            open={(next) => {
              window.location.href = `/items/${next}`;
            }}
          />
        </article>
      </main>
    </div>
  );
}
function StatLines({ value }: { value: string }) {
  const lines = (value || '')
    .replace(/^(Chỉ số|Stats)\s*/i, '')
    .split(/\n|,\s*/)
    .map((x) => x.trim())
    .filter(Boolean);
  return lines.length ? (
    <>
      {lines.map((line) => (
        <div className="stat-line" key={line}>
          <StatIcon text={line} />
          <span>{line}</span>
        </div>
      ))}
    </>
  ) : (
    <p>Chưa có thông tin.</p>
  );
}
function StatIcon({ text }: { text: string }) {
  const t = text.toLowerCase();
  let icon: IconName = 'gauge';
  if (t.includes('máu')) icon = 'heart';
  else if (t.includes('giáp') && !t.includes('xuyên')) icon = 'shield';
  else if (t.includes('kháng phép')) icon = 'shield-check';
  else if (t.includes('sức mạnh phép')) icon = 'wand';
  else if (t.includes('sức mạnh công')) icon = 'swords';
  else if (t.includes('hồi kỹ năng')) icon = 'timer';
  else if (t.includes('năng lượng')) icon = 'droplets';
  else if (t.includes('xuyên') || t.includes('chí mạng')) icon = 'crosshair';
  else if (t.includes('hút máu')) icon = 'heart-pulse';
  else if (t.includes('tốc độ di chuyển')) icon = 'footprints';
  return <Icon name={icon} size={16} />;
}
function splitEffectSegments(segments: EffectSegment[]) {
  const blocks: EffectSegment[][] = [[]];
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
function EffectLines({ value, segments }: { value: string; segments?: string }) {
  let parsed: EffectSegment[] = [];
  try {
    parsed = segments ? JSON.parse(segments) : [];
  } catch {
    parsed = [];
  }
  if (parsed.length)
    return (
      <>
        {splitEffectSegments(parsed).map((block, blockIndex) => (
          <p className="effect-line" key={blockIndex}>
            {block.map((segment, index) => {
              if (segment.type === 'role-variant')
                return (
                  <span className="role-variant-inline" key={index}>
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
                  key={index}
                  className={segment.type !== 'plain' ? `semantic-token ${segment.type}` : ''}
                >
                  {segment.text}
                </span>
              );
            })}
          </p>
        ))}
      </>
    );
  const lines = (value || '')
    .replace(/^(Hiệu ứng|Effects)\s*/i, '')
    .replace(/\s+(?=\*\*[^*]+\*\*:)/g, '\n')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);
  return lines.length ? (
    <>
      {lines.map((line, i) => (
        <p className="effect-line" key={`${line}-${i}`}>
          {line.replace(/\*\*/g, '')}
        </p>
      ))}
    </>
  ) : (
    <p>Chưa có thông tin.</p>
  );
}
function EffectSection({
  title,
  value,
  segments,
}: {
  title: string;
  value: string;
  segments?: string;
}) {
  if (!value) return null;
  return (
    <div className="detail-section">
      <h3>{title}</h3>
      <div className="effects-list">
        <EffectLines value={value} segments={segments} />
      </div>
    </div>
  );
}
function BuildSection({
  title,
  root,
  items,
  open,
}: {
  title: string;
  root?: BuildNode;
  items?: Item[];
  open: (slug: string) => void;
}) {
  if (root) {
    if (!root.components?.length) return null;
    return (
      <div className="detail-section">
        <h3>{title}</h3>
        <div className="recipe-tree">
          <BuildNodeView node={root} open={open} />
        </div>
      </div>
    );
  }
  if (!items?.length) return null;
  return (
    <div className="detail-section">
      <h3>{title}</h3>
      <div className="recipe-list">
        {items.map((i) => (
          <button key={i.slug} onClick={() => open(i.slug)}>
            <img loading="lazy" src={i.icon_url} alt="" />
            <span>{i.name_vi}</span>
            <Icon name="chevron-right" size={15} />
          </button>
        ))}
      </div>
    </div>
  );
}
function BuildNodeView({ node, open }: { node: BuildNode; open: (slug: string) => void }) {
  return (
    <div className="build-node-wrap">
      <button className="build-node" onClick={() => open(node.slug)}>
        <img loading="lazy" src={node.icon_url} alt="" />
        <strong>
          {node.quantity > 1 && <small className="build-node-quantity">×{node.quantity}</small>}
          {node.name_vi}
        </strong>
        <span className="build-node-cost">
          <Icon name="coins" size={13} />
          {node.cost?.toLocaleString('vi-VN')}
        </span>
        {node.combine_cost > 0 && (
          <span className="build-node-combine">+{node.combine_cost.toLocaleString('vi-VN')}</span>
        )}
      </button>
      {node.components?.length > 0 && (
        <div className="build-children">
          {node.components.map((child) => (
            <BuildNodeView key={child.slug} node={child} open={open} />
          ))}
        </div>
      )}
    </div>
  );
}
