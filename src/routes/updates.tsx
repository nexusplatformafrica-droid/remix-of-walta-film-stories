import { createFileRoute } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { PageHeading } from '@/components/portfolio/PageHeading';
import { EnquiryForm } from '@/components/portfolio/EnquiryForm';
import { pageMeta } from '@/components/portfolio/data';
import { useSiteContent } from '@/components/site-content/SiteContentProvider';
import '@/styles/updates.css';

export const Route = createFileRoute('/updates')({
  head: () => pageMeta('Updates', 'Film news, festival updates and screening or speaking booking enquiries for Walta Gabriel Busulwa.'),
  component: Events,
});


function Events() {
  const { content } = useSiteContent();
  const u = content.updates;
  const news = u.items.filter(item => item.visible);
  return <main className="portfolio-main updates-page">
    <PageHeading eyebrow={u.eyebrow} title={u.title} intro={u.intro} />
    <section className="updates-news" aria-labelledby="latest-news-title">
      <div className="section-top"><h2 id="latest-news-title">LATEST MOVIE NEWS</h2></div>
      <div className="updates-news-grid">
        {news.map(item => <article className="news-item" key={item.id}>
          <a className="news-image" href={item.href} target="_blank" rel="noreferrer" aria-label={`Read: ${item.title}`}><img src={item.image} alt={item.imageAlt} loading="lazy" /></a>
          <div className="news-byline"><span>{item.source}</span><time dateTime={item.dateTime}>{item.date}</time></div>
          <h3><a href={item.href} target="_blank" rel="noreferrer">{item.title}</a></h3>
          <p>{item.description}</p>
          <a className="news-action" href={item.href} target="_blank" rel="noreferrer">{item.action} <ArrowUpRight size={14} /></a>
        </article>)}
      </div>
    </section>
    <section className="portfolio-section updates-events" aria-labelledby="upcoming-events-title">
      <div className="section-top"><h2 id="upcoming-events-title">UPCOMING EVENTS</h2></div>
      <div className="event-empty">{u.eventsEmpty}</div>
      <p className="portfolio-eyebrow">Available for enquiries</p>
      <div className="event-layout">
        <article className="event-story"><h3>Film screenings & Q&As</h3><p>For festivals, cinemas, schools and community organisations.</p></article>
        <article className="event-story"><h3>Conversations & workshops</h3><p>Documentary practice, independent filmmaking and African / diasporic storytelling.</p></article>
      </div>
    </section>
    <section className="booking-band event-layout" id="booking"><div><p className="portfolio-eyebrow">Bring a story to your audience</p><h2>{u.bookingTitle}</h2><p>{u.bookingIntro}</p><p>Bookings are confirmed directly after discussion.</p></div><EnquiryForm booking /></section>
  </main>;
}
