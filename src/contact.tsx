import React from 'react'
import { Phone, MessageCircle, ArrowUpRight } from 'lucide-react'
import type { Lang } from './data'

function SocialLogo({ name }: { name: 'instagram' | 'telegram' | 'youtube' }) {
  if (name === 'instagram') return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>
  if (name === 'telegram') return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 3.5 2.8 10.8c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.7.1.9.9.9.6 0 .9-.3 1.2-.6l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-2-1.6-1.5ZM9 13.5l10.6-6.7c.5-.3.9-.1.5.3l-8.8 7.9-.4 3.3L9 13.5Z"/></svg>
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 8.5v7l6-3.5z" fill="#e83232"/></svg>
}
export function Contact({ lang, phone, youtube, telegram, onCredits }: { lang: Lang; phone: string; youtube: string; telegram: string; onCredits: () => void }) {
  const fa = lang === 'fa'
  const channels = [
    { name: 'instagram' as const, title: 'Instagram', caption: '@talesh.garden', url: 'https://instagram.com/talesh.garden' },
    { name: 'telegram' as const, title: 'Telegram', caption: 'Telegram', url: telegram },
    { name: 'youtube' as const, title: 'YouTube', caption: 'YouTube', url: youtube }
  ]
  return <footer id="contact" className="contact-footer">
    <div className="section-shell">
      <div className="contact-heading">
        <div><div className="contact-kicker"><MessageCircle size={17}/>{fa ? 'راه‌های ارتباطی' : 'Connect with us'}</div>
          <h2>{fa ? 'تماس با تالش‌گرد' : 'Contact Talesh Gard'}</h2>
          <p>{fa ? 'برای هماهنگی سفر، رزرو، کارگاه‌ها و همکاری با ما در ارتباط باشید.' : 'Get in touch about travel, bookings, workshops and partnerships.'}</p>
        </div>
        <a className="contact-phone" href={'tel:' + phone}><span className="contact-phone-icon"><Phone size={22}/></span><span><small>{fa ? 'تماس مستقیم' : 'Call us'}</small><b dir="ltr">{phone}</b></span><ArrowUpRight size={18}/></a>
      </div>
      <div className="social-grid">{channels.map(c => {
        const inner = <><span className={'social-logo ' + c.name}><SocialLogo name={c.name}/></span><span><b>{c.title}</b><small>{c.url ? <bdi dir="ltr">{c.caption}</bdi> : fa ? 'هنوز تنظیم نشده' : 'Not configured yet'}</small></span>{c.url && <ArrowUpRight className="social-arrow" size={17}/>}</>
        return c.url ? <a key={c.name} className="social-card" href={c.url} target="_blank" rel="noreferrer">{inner}</a> : <div key={c.name} className="social-card social-disabled">{inner}</div>
      })}</div>
      <div className="contact-bottom"><span>{fa ? 'تالش‌گرد · راهنمای سفر به تالش' : 'Talesh Gard · Travel guide'}</span><button onClick={onCredits}>{fa ? 'منابع تصاویر' : 'Image credits'}</button></div>
    </div>
  </footer>
}
