import { createFileRoute } from '@tanstack/react-router';
import { SocialLinks } from '@/components/portfolio/SocialLinks';
import { MapPin } from 'lucide-react';
import { PageHeading } from '@/components/portfolio/PageHeading';
import { EnquiryForm } from '@/components/portfolio/EnquiryForm';
import { pageMeta } from '@/components/portfolio/data';
import { useSiteContent } from '@/components/site-content/SiteContentProvider';
export const Route=createFileRoute('/contact')({head:()=>pageMeta('Contact','Contact Walta Gabriel Busulwa and Waltadocs Media for filmmaking, press, screenings and event bookings.'),component:Contact});
function Contact(){const {content}=useSiteContent();const {settings:st,contact:c}=content;const contactEmail=st.directEmail,studioEmail=st.studioEmail,profileUrl=st.profileUrl;return <main className="portfolio-main"><PageHeading eyebrow={c.eyebrow} title={c.title} intro={c.intro}/><section className="portfolio-section contact-layout"><div><p className="portfolio-eyebrow">Contact Walta</p><a className="contact-link" href={`mailto:${contactEmail}`}><small>DIRECT ENQUIRIES</small><strong>{contactEmail}</strong></a><a className="contact-link" href={`mailto:${studioEmail}`}><small>WALTADOCS MEDIA</small><strong>{studioEmail}</strong></a><a className="contact-link" href={`tel:${st.phone.replace(/[^+\d]/g,"")}`}><small>STUDIO PHONE</small><strong>{st.phone}</strong></a><a className="contact-link" href={profileUrl} target="_blank" rel="noreferrer"><small>OFFICIAL PROFILE</small><strong>FilmFreeway ↗</strong></a><SocialLinks /><p className="contact-location"><MapPin size={18}/> {st.location}</p></div><div><div className="section-top"><h2>{c.formTitle}</h2></div><EnquiryForm/></div></section></main>;}
