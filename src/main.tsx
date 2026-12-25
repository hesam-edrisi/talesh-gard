'use client'
import React, { useEffect, useState } from 'react'
import { ConfigProvider, Modal, Button, Drawer, theme } from 'antd'
import { Compass, Phone, Menu, MapPin, ArrowUpRight, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Route, Camera, Landmark, Palette, BedDouble, Trees, BriefcaseBusiness, Hand, Utensils, Footprints, Languages } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { assetPath, labels, places, type Lang, type Place, type Category } from './data'
import { BookingSection } from './booking'
import { Contact } from './contact'
import { TravelCalendar } from './travel-calendar'
import { WeatherBadge } from './weather'
import { ThemeIcon } from './header-icons'

const mapsUrl = (query: string) => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(query)
function MapAction({ destination, lang, prominent = false }: { destination: string; lang: Lang; prominent?: boolean }) {
  return <a className={'map-action' + (prominent ? ' map-action-prominent' : '')} href={mapsUrl(destination)} target="_blank" rel="noreferrer" aria-label={lang === 'fa' ? 'مسیریابی در گوگل مپ' : 'Get directions in Google Maps'}>
    <span className="map-action-icon" aria-hidden="true"><Route size={17} strokeWidth={1.9}/></span>
    <span>{prominent ? lang === 'fa' ? 'مسیریابی در گوگل مپ' : 'Directions in Google Maps' : lang === 'fa' ? 'مسیریابی' : 'Directions'}</span><ArrowUpRight className="map-action-external" size={14} aria-hidden="true"/>
  </a>
}
const phone = '09358023011'
const photoCredits: Record<string, { author: string; license: string }> = {
  'Moh.m (13).jpg': { author: 'Moh.mnazari', license: 'by-sa/4.0' },
  'Moh.m (11).jpg': { author: 'Moh.mnazari', license: 'by-sa/4.0' },
  'Gisoum-forest-2.JPG': { author: 'Pesare amol', license: 'by-sa/3.0' },
  'ForestParkGysum.JPG': { author: 'Far-gh', license: 'by-sa/4.0' },
  'Salasaal Castle.jpg': { author: 'M. Aqarabi', license: 'by-sa/4.0' },
  'Marian Bath House.jpg': { author: 'M.Aqarabi', license: 'by-sa/4.0' },
  '000سوباتان2.jpg': { author: 'آرش روحی پور', license: 'by-sa/3.0' },
  'Gilan - Talesh - panoramio.jpg': { author: 'Alireza Javaheri', license: 'by/3.0' },
}
const slides = [
  { image: assetPath('/images/gisoom-green.jpg'), place: 'gisoom', credit: 'Far-gh' },
  { image: assetPath('/images/talesh.jpg'), place: 'talesh', credit: 'Alireza Javaheri' },
  { image: assetPath('/images/hill13.jpg'), place: 'subatan', credit: 'Moh.m (13).jpg' },
]
function Mark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M5 31 17 13l8 12 5-8 13 19M8 35c9-4 19-4 32 1M13 29l5-7 5 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="34" cy="10" r="3" fill="currentColor"/></svg></span>
}
export default function App() {
  const [lang, setLang] = useState<Lang>('fa')
  const [dark, setDark] = useState(false)
  const [headerScrolled, setHeaderScrolled] = useState(false)
  const [slide, setSlide] = useState(0)
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [selected, setSelected] = useState<Place | null>(null)
  const [drawer, setDrawer] = useState(false)
  const [bookingTarget,setBookingTarget] = useState<{id:number;start:string;end:string;guests:number;version:number}|null>(null)
  const [credits, setCredits] = useState(false)
  const [active, setActive] = useState('home')
  const [youtube, setYoutube] = useState('')
  const [telegram, setTelegram] = useState('https://t.me/HesamEdrisi')
  const t = labels[lang]
  const rtl = lang === 'fa'
  const Arrow = rtl ? ArrowLeft : ArrowRight
  useEffect(() => {
    setLang(localStorage.getItem('language') === 'en' ? 'en' : 'fa')
    setDark(localStorage.getItem('theme') === 'dark')
    fetch('/api/public').then(r => r.json()).then(d => { setYoutube(d.youtube || ''); setTelegram(d.telegram || 'https://t.me/HesamEdrisi') }).catch(() => {})
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('language', lang)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [lang, dark, rtl])
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setSlide(current => (current + 1) % slides.length), 5500)
    return () => window.clearInterval(timer)
  }, [slide])
  useEffect(() => {
    const updateHeader = () => setHeaderScrolled(window.scrollY > 36)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [])
  const categories: { key: Category | 'all'; label: string; icon: typeof Compass }[] = [
    { key: 'all', label: t.all, icon: Compass }, { key: 'nature', label: t.nature, icon: Trees },
    { key: 'history', label: t.history, icon: Landmark }, { key: 'culture', label: t.culture, icon: Palette },
    { key: 'stay', label: t.stay, icon: BedDouble },
  ]
  const nav: { label: string; id: string; category?: Category }[] = [
    { label: t.home, id: 'home' }, { label: t.explore, id: 'explore' },
    { label: t.history, id: 'history' },
    { label: t.culture, id: 'culture' },
    { label: lang === 'fa' ? 'کارگاه‌ها' : 'Experiences', id: 'workshops' },
    { label: t.stay, id: 'booking' },
    { label: t.invest, id: 'invest' }
  ]
  function navigate(id: string, category?: Category) {
    if (id === 'explore') setFilter(category ?? 'all')
    setActive(id === 'explore' && category === 'stay' ? 'stay' : id)
    setDrawer(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  function step(n: number) { setSlide(s => (s + n + slides.length) % slides.length) }
  const heroMap = slides[slide].place === 'talesh' ? 'Talesh Gilan Iran' : places.find(p => p.id === slides[slide].place)?.map ?? 'Talesh Iran'
  const slideNames = [places[1].name[lang], rtl ? 'چشم‌انداز تالش' : 'Talesh landscape', places[0].name[lang]]
  return <ConfigProvider direction={rtl ? 'rtl' : 'ltr'} theme={{ algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm, token: { colorPrimary: '#176b52', borderRadius: 12, fontFamily: 'inherit' } }}>
    <div className="site" id="home">
      <header className={'header' + (headerScrolled ? ' header-scrolled' : '')}>
        <div className="header-inner flex items-center">
          <a className="brand" href="#home" onClick={e => { e.preventDefault(); navigate('home') }}><Mark/><span><strong>{t.brand}</strong><small>{t.tagline}</small></span></a>
          <nav className="desktop-nav" aria-label={t.menu}>
            {nav.map(n => <button key={n.label} className={active === n.id && (n.category === 'stay' ? filter === 'stay' : true) ? 'active' : ''} onClick={() => navigate(n.id, n.category)}>{n.label}</button>)}
          </nav>
          <div className="header-actions">
            <WeatherBadge lang={lang}/>
            <button className={'icon-btn theme-btn '+(dark?'theme-night':'theme-day')} title={t.theme} aria-label={t.theme} aria-pressed={dark} onClick={() => setDark(!dark)}><ThemeIcon dark={dark}/></button>
            <button className="icon-btn language-toggle" title={rtl?'Switch to English':'تغییر زبان به فارسی'} aria-label={rtl?'Switch to English':'تغییر زبان به فارسی'} onClick={()=>setLang(l=>l==='fa'?'en':'fa')}><Languages size={22} strokeWidth={1.8}/></button>
            <button className="contact-btn" aria-label={t.contact} onClick={() => navigate('contact')}><Phone size={16}/><span>{t.contact}</span></button>
            <button className="icon-btn mobile-menu" aria-label={t.menu} onClick={() => setDrawer(true)}><Menu size={22}/></button>
          </div>
        </div>
      </header>
      <main>
        <section className="hero-wrap" aria-label={t.slides}>
          <div className="hero" style={{ backgroundImage: `linear-gradient(${rtl ? '270deg' : '90deg'}, rgba(10,35,28,.83) 0%, rgba(14,42,32,.49) 36%, rgba(15,40,31,.08) 75%), linear-gradient(0deg,rgba(9,26,19,.40),transparent 40%), url("${slides[slide].image}")` }}>
            <div className="story-progress" aria-hidden="true">{slides.map((item, i) => <span key={item.place} className="story-progress-track"><i className={i < slide ? 'story-progress-done' : i === slide ? 'story-progress-active' : ''}/></span>)}</div>
            <div className="hero-content">
              <div className="eyebrow hero-eyebrow"><span className="tiny-line"/>{t.heroTag}</div>
              <h1>{t.heroTitle}</h1>
              <p>{t.heroText}</p>
              <div className="hero-buttons">
                <button className="primary-btn" onClick={() => navigate('explore')}><Compass size={19}/>{t.discover}<Arrow size={17}/></button>
                <a className="glass-btn" href={mapsUrl(heroMap)} target="_blank" rel="noreferrer"><MapPin size={18}/>{t.route}</a>
              </div>
            </div>
            <div className="hero-bottom">
              <div className="hero-location"><span className="pin-box"><MapPin size={19}/></span><span><small>{rtl ? 'نمای چشم‌انداز' : 'Landscape view'}</small><b>{slideNames[slide]}</b></span></div>
              <div className="slider-controls">
                <div className="dots">{slides.map((s, i) => <button key={s.place} className={slide === i ? 'current' : ''} aria-label={t.slides + ' ' + (i + 1)} onClick={() => setSlide(i)}/>)}</div>
                <button aria-label={rtl ? 'تصویر قبل' : 'Previous image'} onClick={() => step(-1)}>{rtl ? <ChevronRight size={19}/> : <ChevronLeft size={19}/>}</button>
                <button aria-label={rtl ? 'تصویر بعد' : 'Next image'} onClick={() => step(1)}>{rtl ? <ChevronLeft size={19}/> : <ChevronRight size={19}/>}</button>
              </div>
            </div>
          </div>
        </section>
        <section className="explore section-shell" id="explore">
          <div className="section-heading">
            <div><div className="eyebrow section-eyebrow"><span className="tiny-line"/>{t.sectionTag}</div><h2>{t.sectionTitle}</h2><p>{t.sectionText}</p></div>
            <div className="filter-list" aria-label={t.explore}>
              {categories.map(({ key, label, icon: Icon }) => <button key={key} className={filter === key ? 'chosen' : ''} onClick={() => setFilter(key)}><Icon size={16}/>{label}</button>)}
            </div>
          </div>
          <div className="cards grid">
            {places.filter(p => filter === 'all' || p.category === filter).map(p => <article className="place-card" key={p.id}>
              <button className="card-image" onClick={() => setSelected(p)} aria-label={p.name[lang]}><img src={p.image} alt={p.name[lang]} loading="lazy"/><span className="category-tag">{categories.find(c => c.key === p.category)?.label}</span></button>
              <div className="card-body"><h3>{p.name[lang]}</h3><p>{p.description[lang]}</p><div className="card-actions"><button className="detail-link" onClick={() => setSelected(p)}>{p.map ? t.details : rtl ? 'جزئیات' : 'Details'}<Arrow size={16}/></button>{p.map && <MapAction destination={p.map} lang={lang}/>}</div></div>
            </article>)}
          </div>
        </section>
        <section className="story section-shell" id="history">
          <img src={assetPath('/images/lisar-castle-real.jpg')} alt={places[2].name[lang]} loading="lazy"/>
          <div><div className="eyebrow section-eyebrow"><span className="tiny-line"/>{t.history}</div><h2>{t.historyTitle}</h2><p>{t.historyText}</p>
            <p>{rtl ? 'هشتپر در سده نوزدهم محل اقامت خان‌های کرگان‌رود بود. در دوره رضاشاه، با شکل‌گیری تقسیمات اداری تازه، هشتپر به مرکز شهرستان طوالش تبدیل شد.' : 'In the 19th century, Hashtpar was the residence of the Karganrud khans. During Reza Shah’s reign, it became the administrative centre of Talesh county.'}</p>
            <div className="story-actions"><a className="detail-link" href="https://www.iranicaonline.org/articles/hastpar/" target="_blank" rel="noreferrer">{rtl ? 'منبع تاریخچه' : 'Historical source'} <ArrowUpRight size={15}/></a>
            <button className="outline-btn story-btn" onClick={() => navigate('explore', 'history')}><Landmark size={17}/>{t.history}<Arrow size={16}/></button></div></div>
        </section>
        <section className="culture-section section-shell" id="culture">
          <div className="eyebrow section-eyebrow"><span className="tiny-line"/>{t.culture}</div>
          <h2>{rtl ? 'فرهنگ زنده تالشی' : 'Living Taleshi culture'}</h2>
          <div className="culture-grid">
            {(rtl ? [
              ['صنایع دستی', 'بافته‌های پشمی، نمدمالی و سبدبافی از هنرهای سنتی منطقه هستند. خرید از هنرمندان محلی به حفظ این مهارت‌ها کمک می‌کند.'],
              ['زبان و موسیقی', 'زبان تالشی و موسیقی محلی بخشی از میراث شفاهی مردم این منطقه‌اند.'],
              ['خوراک محلی', 'در سفر به گیلان، خوراک‌هایی مانند میرزاقاسمی و باقلاقاتق را در کنار غذاهای محلی میزبانان تجربه کنید.']
            ] : [
              ['Handicrafts', 'Wool weaving, felt making and basketry are traditional crafts. Buying from local artisans helps sustain these skills.'],
              ['Language & music', 'The Taleshi language and local music are part of the region’s oral heritage.'],
              ['Local food', 'Discover Gilan dishes such as mirza ghasemi and baghala ghatogh alongside your host’s local specialties.']
            ]).map(([title, description], i) => <article key={title}>{i === 0 ? <Palette/> : i === 1 ? <Trees/> : <Compass/>}<h3>{title}</h3><p>{description}</p></article>)}
          </div>
        </section>
        <section className="workshops section-shell" id="workshops">
          <div className="eyebrow section-eyebrow"><span className="tiny-line"/>{rtl ? 'تجربه محلی' : 'Local experiences'}</div>
          <h2>{rtl ? 'کارگاه‌های تجربه‌گرا' : 'Hands-on workshops'}</h2>
          <p className="booking-intro">{rtl ? 'با هنر و زندگی محلی تالش از نزدیک آشنا شوید. برای زمان، هزینه و ظرفیت با ما هماهنگ کنید.' : 'Get closer to local arts and everyday life in Talesh. Contact us for dates, prices and availability.'}</p>
          <div className="culture-grid">
            {(rtl ? [
              ['بافت و صنایع دستی', 'آشنایی با بافته‌های پشمی و تمرین مقدماتی سبدبافی با راهنمایی هنرمندان محلی.'],
              ['آشپزی محلی', 'تجربه آماده‌سازی غذاهای گیلانی و آشنایی با مواد اولیه بومی.'],
              ['گردش همراه راهنمای محلی', 'شناخت چشم‌اندازهای روستایی و آداب منطقه در یک گردش پیاده‌روی.']
            ] : [
              ['Weaving & crafts', 'Explore wool textiles and try introductory basketry with local artisans.'],
              ['Local cooking', 'Try preparing Gilan dishes and discover regional ingredients.'],
              ['Guided village walk', 'Explore rural landscapes and local traditions on a guided walk.']
            ]).map(([title, description], i) => {
              const Icon = [Hand, Utensils, Footprints][i]
              const photo = [assetPath('/images/talysh-portrait.jpg'), assetPath('/images/local-food-spread.jpg'), assetPath('/images/asalem-walk.jpg')][i]
              const source = ['Talysh girl from Tulu village of Astara.jpg', 'Zeytoon Parvardeh, Kashk-e Bademjan, Borani Bademjan, and Mirza Ghasemi with Lavash Bread.jpg', 'Asalem to Khalkhal road - panoramio.jpg'][i]
              const author = ['Unknown · Public domain', 'Darafsh · CC BY-SA 4.0', 'Farid Atar · CC BY 3.0'][i]
              return <article className="workshop-card" key={title}>
                <img className={i===0?'talysh-craft-photo':''} src={photo} alt={i===0?(rtl?'عکس آرشیوی دختر تالشی در حال بافت، روستای تولو':'Archival photograph of a Talysh girl knitting in Tulu village'):title} loading="lazy"/>
                <div className="workshop-card-body"><Icon size={20}/><h3>{title}</h3><p>{description}</p>
                  <a className="detail-link listing-link" href={'tel:' + phone}><Phone size={15}/>{rtl ? 'هماهنگی کارگاه' : 'Enquire about workshop'}</a>
                  <a className="workshop-credit" href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(source)} target="_blank" rel="noreferrer">{i===0?(rtl?'عکس آرشیوی تولو، آستارای جمهوری آذربایجان':'Archive · Tulu, Astara, Azerbaijan'):i===1?(rtl?'عکس برش‌خورده از سفره غذا':'Cropped food photograph'):(rtl ? 'عکس نمونه' : 'Sample photo')} · {author}</a>
                  <a className="workshop-credit" href={i === 0 ? 'https://creativecommons.org/publicdomain/mark/1.0/' : i===1?'https://creativecommons.org/licenses/by-sa/4.0/':'https://creativecommons.org/licenses/by/3.0/'} target="_blank" rel="noreferrer">{i === 0 ? 'Public Domain' : i===1?'CC BY-SA 4.0':'CC BY 3.0'}</a>
                </div>
              </article>
            })}
          </div>
        </section>
        <BookingSection lang={lang} target={bookingTarget}/>
        <section className="invest section-shell" id="invest"><div className="invest-icon"><BriefcaseBusiness size={28}/></div><div><h2>{t.investTitle}</h2><p>{t.investText}</p></div><a className="primary-btn" href={'tel:' + phone}><Phone size={18}/>{t.call}</a></section>
      </main>
      <Contact lang={lang} phone={phone} youtube={youtube} telegram={telegram} onCredits={() => setCredits(true)}/>
      <div className="calendar-footer section-shell"><span>{rtl ? 'برای دیدن رویدادها و اقامتگاه‌ها، تقویم سفر را باز کنید.' : 'Open the travel calendar to explore events and available stays.'}</span><TravelCalendar lang={lang} onBook={(id,start,end,guests)=>{setBookingTarget({id,start,end,guests,version:Date.now()});navigate('booking')}}/></div>
      <Drawer title={t.menu} placement={rtl ? 'right' : 'left'} open={drawer} onClose={() => setDrawer(false)}>
        <div className="drawer-nav">{nav.map(n => <button key={n.label} onClick={() => navigate(n.id, n.category)}>{n.label}</button>)}<button onClick={() => navigate('contact')}>{t.contact}</button></div>
      </Drawer>
      <Modal open={!!selected} title={selected?.name[lang]} onCancel={() => setSelected(null)} footer={null} centered width={560}>
        {selected && <div className="place-modal"><img src={selected.image} alt={selected.category === 'stay' ? t.location : selected.name[lang]}/>{selected.category === 'stay' && <small>{rtl ? 'تصویر نمایی از منطقه است.' : 'Image shows the surrounding region.'}</small>}{selected.id === 'bath' && <small>{rtl ? 'نور و کادر عکس اصلاح شده است.' : 'Photo adjusted for light and framing.'} · <a href="https://commons.wikimedia.org/wiki/File:Marian_Bath_House.jpg" target="_blank" rel="noreferrer">M.Aqarabi · CC BY-SA 4.0</a></small>}<p>{selected.description[lang]}</p>{selected.id === 'bath' && <a className="detail-link gallery-link" href="https://vilayar.com/places/maryan-historic-bath" target="_blank" rel="noreferrer"><Camera size={16}/>{rtl ? 'تصاویر بیشتر در ویلایار' : 'More photos on Vilayar'}<ArrowUpRight size={14}/></a>}{selected.map && <div className="qr-row"><span className="qr-frame"><QRCodeSVG value={mapsUrl(selected.map)} size={108} bgColor="#ffffff" fgColor="#102d23" marginSize={4} title={t.qr}/></span><div><b>{t.qr}</b><MapAction destination={selected.map} lang={lang} prominent/></div></div>}{selected.website && <a className="detail-link listing-link" href={selected.website} target="_blank" rel="noreferrer">{selected.id === 'blue-house' ? <bdi dir="ltr">@talesh.garden</bdi> : rtl ? 'مشاهده اطلاعات اقامتگاه' : 'View accommodation listing'} <ArrowUpRight size={16}/></a>}</div>}
      </Modal>
      <Modal open={credits} title={t.credits} onCancel={() => setCredits(false)} footer={null}>
        <div className="credits-list">{Object.entries(photoCredits).map(([file, info]) => <div key={file}><a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file)} target="_blank" rel="noreferrer">{info.author} · {file} <ArrowUpRight size={14}/></a><a className="license-link" href={'https://creativecommons.org/licenses/' + info.license + '/'} target="_blank" rel="noreferrer">CC {info.license.toUpperCase()}</a></div>)}</div>
      </Modal>
    </div>
  </ConfigProvider>
}




