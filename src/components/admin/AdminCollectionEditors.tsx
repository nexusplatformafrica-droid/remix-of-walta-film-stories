import { useRef } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useSiteContent } from '@/components/site-content/SiteContentProvider';
import { makeContentId, type FilmContent, type NewsContent, type PhotoContent, type SiteContent } from '@/lib/site-content';
import { EditorHeading, Field, ImageField, TextAreaField, ToggleField, readImageFile } from './AdminFields';

function move<T>(list: T[], index: number, delta: number) {
  const next = [...list];
  const target = index + delta;
  const a = next[index];
  const b = next[target];
  if (a === undefined || b === undefined) return list;
  next[index] = b;
  next[target] = a;
  return next;
}

function RowActions({ index, length, visible, onMove, onToggle, onDelete }: { index: number; length: number; visible: boolean; onMove: (d: number) => void; onToggle: () => void; onDelete: () => void }) {
  return <div className="admin-row-actions">
    <Button type="button" variant="ghost" size="icon" aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUp /></Button>
    <Button type="button" variant="ghost" size="icon" aria-label="Move down" disabled={index === length - 1} onClick={() => onMove(1)}><ArrowDown /></Button>
    <Button type="button" variant="ghost" size="icon" aria-label={visible ? 'Hide' : 'Show'} onClick={onToggle}>{visible ? <Eye /> : <EyeOff />}</Button>
    <Button type="button" variant="ghost" size="icon" className="admin-delete-button" aria-label="Delete" onClick={() => { if (window.confirm('Delete this item from the draft?')) onDelete(); }}><Trash2 /></Button>
  </div>;
}

export function GalleryEditor() {
  const { content, updateSection } = useSiteContent();
  const g = content.gallery;
  const input = useRef<HTMLInputElement>(null);
  const set = (value: Partial<SiteContent['gallery']>) => updateSection('gallery', { ...g, ...value });
  const setPhoto = (id: string, patch: Partial<PhotoContent>) => set({ photos: g.photos.map(p => p.id === id ? { ...p, ...patch } : p) });
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const added: PhotoContent[] = [];
    for (const file of Array.from(files)) {
      try { added.push({ id: makeContentId('photo'), src: await readImageFile(file), title: file.name.replace(/\.[^.]+$/, ''), category: 'Behind the scenes', wide: false, feature: false, visible: true }); }
      catch (error) { toast.error(error instanceof Error ? error.message : 'Image could not be added.'); }
    }
    if (added.length) { set({ photos: [...added, ...g.photos] }); toast.success(`${added.length} photo(s) added.`); }
    if (input.current) input.current.value = '';
  };
  return <section>
    <EditorHeading eyebrow="Public page" title="Gallery" description={`${g.photos.length} photos · ${g.photos.filter(p => p.visible).length} visible. Reorder, hide, retitle or add photos.`} action={<>
      <input ref={input} className="admin-sr-file" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Upload gallery photos" onChange={e => void upload(e.target.files)} />
      <Button type="button" className="admin-primary-button" onClick={() => input.current?.click()}><ImagePlus />ADD PHOTOS</Button>
    </>} />
    <div className="admin-form-grid">
      <Field label="Eyebrow" value={g.eyebrow} onChange={v => set({ eyebrow: v })} />
      <Field label="Heading" value={g.title} onChange={v => set({ title: v })} />
      <TextAreaField label="Introduction" value={g.intro} onChange={v => set({ intro: v })} rows={2} />
      <TextAreaField label="Note under the photos" value={g.note} onChange={v => set({ note: v })} rows={2} />
    </div>
    <div className="admin-photo-grid">{g.photos.map((p, i) => <article key={p.id} className={`admin-photo-card${p.visible ? '' : ' is-hidden'}`}>
      <img src={p.src} alt="" loading="lazy" />
      <Field label="Title" value={p.title} onChange={v => setPhoto(p.id, { title: v })} />
      <label className="admin-field"><span>Category</span><select value={p.category} onChange={e => setPhoto(p.id, { category: e.target.value as PhotoContent['category'] })}>{(['Behind the scenes', 'Film stills', 'Press'] as const).map(c => <option key={c}>{c}</option>)}</select></label>
      <div className="admin-photo-flags">
        <ToggleField label="Wide" checked={p.wide} onChange={v => setPhoto(p.id, { wide: v })} />
        <ToggleField label="Cover" checked={p.feature} onChange={v => set({ photos: g.photos.map(x => ({ ...x, feature: x.id === p.id ? v : v ? false : x.feature })) })} />
      </div>
      <RowActions index={i} length={g.photos.length} visible={p.visible} onMove={d => set({ photos: move(g.photos, i, d) })} onToggle={() => setPhoto(p.id, { visible: !p.visible })} onDelete={() => set({ photos: g.photos.filter(x => x.id !== p.id) })} />
    </article>)}</div>
  </section>;
}

export function UpdatesEditor() {
  const { content, updateSection } = useSiteContent();
  const u = content.updates;
  const set = (value: Partial<SiteContent['updates']>) => updateSection('updates', { ...u, ...value });
  const setItem = (id: string, patch: Partial<NewsContent>) => set({ items: u.items.map(n => n.id === id ? { ...n, ...patch } : n) });
  const add = () => {
    const today = new Date();
    set({ items: [{ id: makeContentId('news'), image: u.items[0]?.image ?? '', imageAlt: 'News photo', date: today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), dateTime: today.toISOString().slice(0, 10), source: 'Walta Doc Production', title: 'New story', description: 'Write a short summary of this story.', href: 'https://', action: 'READ STORY', visible: true }, ...u.items] });
  };
  return <section>
    <EditorHeading eyebrow="Public page" title="Updates" description="Manage news stories, the events note and the booking band." action={<Button type="button" className="admin-primary-button" onClick={add}><Plus />ADD STORY</Button>} />
    <div className="admin-form-grid">
      <Field label="Eyebrow" value={u.eyebrow} onChange={v => set({ eyebrow: v })} />
      <Field label="Heading" value={u.title} onChange={v => set({ title: v })} />
      <TextAreaField label="Introduction" value={u.intro} onChange={v => set({ intro: v })} rows={2} />
      <TextAreaField label="Events note" value={u.eventsEmpty} onChange={v => set({ eventsEmpty: v })} rows={2} />
      <Field label="Booking heading" value={u.bookingTitle} onChange={v => set({ bookingTitle: v })} />
      <TextAreaField label="Booking introduction" value={u.bookingIntro} onChange={v => set({ bookingIntro: v })} rows={3} />
    </div>
    <div className="admin-repeat-grid">{u.items.map((n, i) => <article key={n.id} className={`admin-repeat-card${n.visible ? '' : ' is-hidden'}`}>
      <RowActions index={i} length={u.items.length} visible={n.visible} onMove={d => set({ items: move(u.items, i, d) })} onToggle={() => setItem(n.id, { visible: !n.visible })} onDelete={() => set({ items: u.items.filter(x => x.id !== n.id) })} />
      <Field label="Title" value={n.title} onChange={v => setItem(n.id, { title: v })} />
      <Field label="Source" value={n.source} onChange={v => setItem(n.id, { source: v })} />
      <Field label="Date shown" value={n.date} onChange={v => setItem(n.id, { date: v })} />
      <Field label="Story link" type="url" value={n.href} onChange={v => setItem(n.id, { href: v })} />
      <Field label="Button text" value={n.action} onChange={v => setItem(n.id, { action: v })} />
      <TextAreaField label="Summary" value={n.description} onChange={v => setItem(n.id, { description: v })} rows={3} />
      <ImageField label="Story image" value={n.image} onChange={v => setItem(n.id, { image: v })} />
    </article>)}</div>
  </section>;
}

export function FilmsEditor() {
  const { content, updateSection } = useSiteContent();
  const films = content.films;
  const set = (next: FilmContent[]) => updateSection('films', next);
  const setFilm = (id: string, patch: Partial<FilmContent>) => set(films.map(f => f.id === id ? { ...f, ...patch } : f));
  const add = () => set([{ id: makeContentId('film'), slug: `new-film-${films.length + 1}`, title: 'New film', year: 'SOON', category: 'Upcoming', credit: '', description: 'Describe this film.', image: films[0]?.image ?? '', link: content.settings.profileUrl, released: false, visible: true }, ...films]);
  return <section>
    <EditorHeading eyebrow="Collection" title="Films" description="Titles, years, credits, descriptions, artwork and links for every film." action={<Button type="button" className="admin-primary-button" onClick={add}><Plus />ADD FILM</Button>} />
    <div className="admin-repeat-grid">{films.map((f, i) => <article key={f.id} className={`admin-repeat-card${f.visible ? '' : ' is-hidden'}`}>
      <RowActions index={i} length={films.length} visible={f.visible} onMove={d => set(move(films, i, d))} onToggle={() => setFilm(f.id, { visible: !f.visible })} onDelete={() => set(films.filter(x => x.id !== f.id))} />
      <Field label="Title" value={f.title} onChange={v => setFilm(f.id, { title: v })} />
      <Field label="Year" value={f.year} onChange={v => setFilm(f.id, { year: v })} />
      <label className="admin-field"><span>Type</span><select value={f.category} onChange={e => setFilm(f.id, { category: e.target.value as FilmContent['category'], released: e.target.value !== 'Upcoming' })}>{(['Documentary', 'Fiction', 'Upcoming'] as const).map(c => <option key={c}>{c}</option>)}</select></label>
      <Field label="Credit" value={f.credit} required={false} onChange={v => setFilm(f.id, { credit: v })} />
      <Field label="Watch / info link" type="url" value={f.link} onChange={v => setFilm(f.id, { link: v })} />
      <TextAreaField label="Description" value={f.description} onChange={v => setFilm(f.id, { description: v })} rows={4} />
      <ImageField label="Artwork" value={f.image} onChange={v => setFilm(f.id, { image: v })} />
    </article>)}</div>
  </section>;
}
