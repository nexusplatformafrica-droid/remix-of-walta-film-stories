import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Expand, X, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { useSiteContent } from '@/components/site-content/SiteContentProvider';
import type { PhotoContent } from '@/lib/site-content';
import '@/styles/gallery.css';

type GalleryCategory = 'All' | PhotoContent['category'];

export function GalleryPage() {
  const { content } = useSiteContent();
  const g = content.gallery;
  const photos = g.photos.filter(p => p.visible);
  const categories: GalleryCategory[] = ['All', ...Array.from(new Set(photos.map(p => p.category)))];
  const [category, setCategory] = useState<GalleryCategory>('All');
  const [index, setIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const touchX = useRef<number | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const filtered = photos.filter(p => category === 'All' || p.category === category);
  const active = index === null ? undefined : filtered[index];
  const step = (d: number) => { if (index !== null && filtered.length) { setZoom(false); setIndex((index + d + filtered.length) % filtered.length); } };
  const cover = photos.find(p => p.feature) ?? photos[0];

  useEffect(() => {
    if (index === null) return;
    thumbs.current?.querySelector<HTMLElement>(`[data-thumb="${index}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  return (
    <main className="gx">
      <section className="gx-hero" aria-labelledby="gallery-title">
        {cover && <img src={cover.src} alt="" fetchPriority="high" />}
        <div className="gx-hero-copy">
          <p className="gx-eyebrow">{g.eyebrow}</p>
          <h1 id="gallery-title">{g.title}</h1>
          <p className="gx-lead">{g.intro}</p>
          <Button className="gx-btn" disabled={!photos.length} onClick={() => { setCategory('All'); setIndex(0); }}>VIEW PHOTOS <Expand /></Button>
        </div>
      </section>

      <section className="gx-body" aria-label="Photographs">
        <div className="gx-bar">
          <div className="gx-tabs" aria-label="Gallery categories">
            {categories.map(c => (
              <Button key={c} variant="ghost" className="gx-tab" aria-pressed={category === c} onClick={() => { setCategory(c); setIndex(null); }}>
                {c.toUpperCase()}
              </Button>
            ))}
          </div>
          <span className="gx-count">{filtered.length} PHOTOGRAPHS</span>
        </div>

        <div className="gx-grid">
          {filtered.map((p, i) => (
            <Button key={p.id} variant="ghost" className={`gx-tile${p.wide ? ' is-wide' : ''}`} onClick={() => setIndex(i)} aria-label={`View ${p.title}`}>
              <img src={p.src} alt={p.title} loading="lazy" />
            </Button>
          ))}
        </div>
        <p className="gx-note">{g.note}</p>
      </section>

      <Dialog open={active !== undefined} onOpenChange={o => { if (!o) { setIndex(null); setZoom(false); } }}>
        <DialogContent
          className="gx-lightbox"
          onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
          onTouchStart={e => { touchX.current = e.touches[0]?.clientX ?? null; }}
          onTouchEnd={e => { const start = touchX.current; const end = e.changedTouches[0]?.clientX; touchX.current = null; if (start === null || end === undefined || zoom) return; if (end - start > 50) step(-1); if (start - end > 50) step(1); }}
        >
          <header className="gx-lb-top">
            <div className="gx-lb-title">
              <DialogTitle>{active?.title}</DialogTitle>
              <DialogDescription>{active?.category} · {index === null ? 0 : index + 1} of {filtered.length}</DialogDescription>
            </div>
            <div className="gx-lb-tools">
              <Button variant="ghost" className="gx-lb-icon" aria-label={zoom ? 'Zoom out' : 'Zoom in'} onClick={() => setZoom(z => !z)}>{zoom ? <ZoomOut /> : <ZoomIn />}</Button>
              {active && <a className="gx-lb-icon" href={active.src} download aria-label="Download photograph"><Download /></a>}
              <DialogClose asChild><Button variant="ghost" className="gx-lb-icon" aria-label="Close viewer"><X /></Button></DialogClose>
            </div>
          </header>
          <div className={`gx-lb-stage${zoom ? ' is-zoomed' : ''}`} onDoubleClick={() => setZoom(z => !z)}>
            {active && <img key={active.id} src={active.src} alt={active.title} />}
            <Button variant="ghost" className="gx-lb-arrow is-prev" aria-label="Previous photograph" onClick={() => step(-1)}><ChevronLeft /></Button>
            <Button variant="ghost" className="gx-lb-arrow is-next" aria-label="Next photograph" onClick={() => step(1)}><ChevronRight /></Button>
          </div>
          <div className="gx-lb-thumbs" ref={thumbs} aria-label="Photo thumbnails">
            {filtered.map((p, i) => (
              <button key={p.id} type="button" data-thumb={i} className={`gx-lb-thumb${i === index ? ' is-active' : ''}`} aria-label={`Show photo ${i + 1}`} aria-current={i === index} onClick={() => { setZoom(false); setIndex(i); }}>
                <img src={p.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
