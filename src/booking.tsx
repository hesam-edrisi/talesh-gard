'use client'
import React, { useEffect, useState } from 'react'
import { Button, Input, Select, Alert, Switch, Table } from 'antd'
import { CalendarDays, ShieldCheck, LogOut, Play } from 'lucide-react'
import type { Lang } from './data'
import { AvailabilityCalendar, BlockManager } from './calendar'
import { WorkshopManager } from './travel-calendar'

type Room = { id: number; name: string; price: number; capacity: number; active: number | boolean; ownerId?: number | null }
type Booking = { id: number; code: string; room_name: string; guest: string; phone: string; start: string; end: string; guests: number; total: number; status: string }
type PublicData = { rooms: Room[]; youtube: string; telegram: string; paymentMode?: string }
type AdminData = PublicData & { bookings: Booking[]; role?: string; managers?: {id:number; username:string}[] }
type ManualCard = {number:string; owner:string; whatsapp:string}
const tr = (lang: Lang, fa: string, en: string) => lang === 'fa' ? fa : en
async function api<T>(path: string, data?: object): Promise<T> {
  const r = await fetch('/api/' + path, data === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  })
  const result = await r.json()
  if (!r.ok) throw new Error(result.error || 'error')
  return result
}
const latin = (s: string) => s.replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) - (c >= '۰' && c <= '۹' ? 1776 : 1632)))
function errorText(lang: Lang, code: string) {
  const messages: Record<string, [string, string]> = {
    conflict: ['این اقامتگاه در این بازه رزرو شده است.', 'This room is already reserved for those dates.'],
    credentials: ['نام کاربری یا رمز عبور نادرست است.', 'Incorrect username or password.'],
    setup: ['رمز مدیر در تنظیمات سرور تعریف نشده است.', 'The server administrator password is not configured.'],
    rate: ['تعداد تلاش‌ها زیاد است. کمی بعد دوباره تلاش کنید.', 'Too many attempts. Please try later.'],
    auth: ['نشست پایان یافته است. دوباره وارد شوید.', 'Session expired. Please sign in again.'],
    invalid: ['اطلاعات واردشده را بررسی کنید.', 'Please check the entered details.']
  }
  const m = messages[code] || ['ارتباط با سرور برقرار نشد.', 'Could not connect to the server.']
  return m[lang === 'fa' ? 0 : 1]
}
export function BookingSection({ lang, target }: { lang: Lang; target?: {id:number;start:string;end:string;guests:number;version:number}|null }) {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loaded, setLoaded] = useState(false)
  const [room, setRoom] = useState<number>()
  const [form, setForm] = useState({ guest: '', phone: '', start: '', end: '', guests: 1 })
  const [message, setMessage] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [paymentMode, setPaymentMode] = useState('off')
  const [pay, setPay] = useState(false)
  const [receipt, setReceipt] = useState<{code:string; total:number; card:ManualCard} | null>(null)
  const [telegram, setTelegram] = useState('')
  const [copied, setCopied] = useState(false)
  const [revision,setRevision] = useState(0)
  const [paymentResult, setPaymentResult] = useState<string | null>(null)
  useEffect(()=>{
    if (target) {setRoom(target.id);setForm(f=>({...f,start:target.start,end:target.end,guests:target.guests}));setMessage('')}
  },[target])
  const t = (fa: string, en: string) => tr(lang, fa, en)
  useEffect(() => { api<PublicData>('public').then(d => {setRooms(d.rooms); setPaymentMode(d.paymentMode || 'off'); setTelegram(d.telegram || '')}).catch(() => setMessage('network')).finally(() => setLoaded(true)) }, [])
  useEffect(() => { setPaymentResult(new URLSearchParams(window.location.search).get('payment')) }, [])
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMessage(''); setCode(''); setReceipt(null); setCopied(false); setBusy(true)
    try {
      const result = await api<{code: string; total:number; paymentUrl?:string; manualCard?:ManualCard}>('bookings', { ...form, phone: latin(form.phone), room, pay })
      if (result.paymentUrl) { window.location.assign(result.paymentUrl); return }
      if (result.manualCard) setReceipt({code:result.code,total:result.total,card:result.manualCard})
      setRevision(v=>v+1)
      setCode(result.code)
      setForm({ guest: '', phone: '', start: '', end: '', guests: 1 })
    } catch (e) { setMessage((e as Error).message) } finally { setBusy(false) }
  }
  return <section className="booking-section section-shell" id="booking">
    <div className="eyebrow section-eyebrow"><span className="tiny-line"/>{t('اقامتگاه‌ها', 'Accommodation')}</div>
    <h2>{t('رزرو آنلاین اقامتگاه', 'Book a stay online')}</h2>
    <p className="booking-intro">{t('تاریخ سفر را انتخاب کنید و درخواست رزرو بفرستید. تأیید نهایی با مدیر اقامتگاه است.', 'Choose your dates and submit a request. The accommodation manager will confirm it.')}</p>
    {message && <Alert type="error" showIcon message={errorText(lang, message)} />}
    {paymentResult && <Alert showIcon type={paymentResult === 'success' ? 'success' : 'warning'} message={paymentResult === 'success' ? t('پرداخت تأیید شد.', 'Payment verified.') : t('وضعیت پرداخت نیاز به بررسی دارد. با پشتیبانی تماس بگیرید.', 'Please contact support to check the payment status.')}/>}
    {code && !receipt && <Alert type="success" showIcon message={t('درخواست ثبت شد. کد پیگیری', 'Request submitted. Reference code') + ' ' + code} />}
    {receipt && <div className="manual-payment">
      <h3>{t('درخواست ثبت شد · پرداخت کارت‌به‌کارت', 'Request received · Bank transfer')}</h3>
      <p>{t('کد پیگیری', 'Reference')} <b dir="ltr">{receipt.code}</b></p>
      <p>{t('مبلغ', 'Amount')} <b>{receipt.total.toLocaleString(lang)} {t('تومان','toman')}</b></p>
      <p>{t('صاحب کارت', 'Cardholder')} <b>{receipt.card.owner}</b></p>
      <p dir="ltr" className="card-number">{receipt.card.number.replace(/(.{4})/g,'$1 ').trim()}</p>
      <div className="manual-actions">
        <Button onClick={async () => { try { await navigator.clipboard.writeText(receipt.card.number); setCopied(true) } catch { setMessage('network') } }}>{copied ? t('کپی شد','Copied') : t('کپی شماره کارت','Copy card number')}</Button>
        {receipt.card.whatsapp && <a className="outline-btn" href={'https://wa.me/' + receipt.card.whatsapp + '?text=' + encodeURIComponent(t('رسید رزرو ', 'Booking receipt ') + receipt.code)} target="_blank" rel="noreferrer">{t('ارسال رسید در واتس‌اپ','Send receipt on WhatsApp')}</a>}
        {telegram && <a className="outline-btn" href={telegram} target="_blank" rel="noreferrer">{t('ارسال رسید در تلگرام','Send receipt on Telegram')}</a>}
      </div>
      <p>{t('کد پیگیری و تصویر رسید را در پیام‌رسان ارسال کنید. رزرو پس از بررسی واریز بانکی توسط مدیر تأیید می‌شود. مهلت نگهداری اولیه ۳۰ دقیقه است.', 'Send your reference and receipt image in the messenger. The manager confirms after checking the bank transfer. The initial hold lasts 30 minutes.')}</p>
    </div>}
    {loaded && rooms.length === 0 && <div className="booking-empty">{t('در حال حاضر اقامتگاهی برای رزرو آنلاین ثبت نشده است.', 'No rooms are currently available for online booking.')}</div>}
    {rooms.length > 0 && <form className="booking-form" onSubmit={submit}>
      <label>{t('اقامتگاه', 'Accommodation')}<select required value={room ?? ''} onChange={e => setRoom(Number(e.target.value))}><option value="">{t('انتخاب کنید', 'Select')}</option>{rooms.map(r => <option key={r.id} value={r.id}>{r.name} · {r.price.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US')} {t('تومان / شب', 'toman / night')}</option>)}</select></label>
      {room && <AvailabilityCalendar lang={lang} room={room} revision={revision} onStart={start=>setForm(f=>({...f,start,end:''}))}/>}
      <label>{t('نام مهمان', 'Guest name')}<input required minLength={2} maxLength={100} value={form.guest} onChange={e => setForm({...form, guest: e.target.value})}/></label>
      <label>{t('شماره تماس', 'Phone number')}<input required type="tel" dir="ltr" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}/></label>
      <label>{t('تعداد مهمان', 'Guests')}<input required type="number" min={1} max={rooms.find(r => r.id === room)?.capacity ?? 100} value={form.guests} onChange={e => setForm({...form, guests: Number(e.target.value)})}/></label>
      <label>{t('ورود', 'Check-in')}<input required type="date" value={form.start} onChange={e => setForm({...form, start: e.target.value})}/></label>
      <label>{t('خروج', 'Check-out')}<input required type="date" min={form.start || undefined} value={form.end} onChange={e => setForm({...form, end: e.target.value})}/></label>
      {paymentMode !== 'off' && paymentMode !== 'manual' && <label>{t('روش ثبت', 'Booking method')}<select value={pay ? 'pay' : 'request'} onChange={e => setPay(e.target.value === 'pay')}><option value="request">{t('درخواست و تأیید مدیر', 'Request and manager approval')}</option><option value="pay">{paymentMode === 'sandbox' ? t('پرداخت آزمایشی زرین‌پال', 'ZarinPal test payment') : t('پرداخت آنلاین زرین‌پال', 'Pay with ZarinPal')}</option></select></label>}
      <Button type="primary" htmlType="submit" loading={busy} icon={<CalendarDays size={17}/>}>{t('ثبت درخواست رزرو', 'Submit booking request')}</Button>
    </form>}
  </section>
}
export function YoutubeLink({ url }: { url: string }) {
  return url ? <a href={url} target="_blank" rel="noreferrer"><Play size={18}/> YouTube</a> : null
}
export function Admin() {
  const [lang, setLang] = useState<Lang>('fa')
  const t = (fa: string, en: string) => tr(lang, fa, en)
  const [data, setData] = useState<AdminData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [login, setLogin] = useState({ username: '', password: '' })
  const emptyRoom = { id: 0, name: '', price: 0, capacity: 1, active: 1 }
  const [room, setRoom] = useState<Room>(emptyRoom)
  const [youtube, setYoutube] = useState('')
  const [telegram, setTelegram] = useState('')
  const [manager, setManager] = useState({username:'',password:''})
  async function refresh() {
    const d = await api<AdminData>('admin')
    setData(d); setYoutube(d.youtube); setTelegram(d.telegram || '')
  }
  useEffect(() => {
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
  }, [lang])
  useEffect(() => { refresh().catch(() => {}).finally(() => setLoading(false)) }, [])
  async function action(path: string, payload: object, done?: () => void) {
    setError(''); setBusy(true)
    try { await api(path, payload); await refresh(); done?.() }
    catch (e) { setError((e as Error).message); if ((e as Error).message === 'auth') setData(null) }
    finally { setBusy(false) }
  }
  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setError(''); setBusy(true)
    try { await api('login', login); await refresh(); setLogin({username:'', password:''}) }
    catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  async function logout() {
    try { await api('logout', {}); setData(null); setError('') } catch { setError('network') }
  }
  return <main className="admin-shell">
    <div className="admin-top"><a href="/">{t('بازگشت به سایت', 'Back to website')}</a><Button onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>{lang === 'fa' ? 'English' : 'فارسی'}</Button></div>
    <h1><ShieldCheck size={28}/>{t('پنل مدیریت تالش‌گرد', 'Talesh Gard administration')}</h1>
    {error && <Alert type="error" showIcon message={errorText(lang, error)} />}
    {loading ? <p>…</p> : !data ? <form className="admin-login" onSubmit={signIn}>
      <label>{t('نام کاربری', 'Username')}<Input required autoComplete="username" value={login.username} onChange={e => setLogin({...login, username:e.target.value})}/></label>
      <label>{t('رمز عبور', 'Password')}<Input.Password required autoComplete="current-password" value={login.password} onChange={e => setLogin({...login, password:e.target.value})}/></label>
      <Button type="primary" htmlType="submit" loading={busy}>{t('ورود مدیر', 'Admin sign in')}</Button>
    </form> : <>
      <Button onClick={logout} icon={<LogOut size={16}/>}>{t('خروج', 'Sign out')}</Button>
      <section className="admin-panel"><h2>{t('مدیریت رزروها', 'Bookings')}</h2>
        <div className="admin-stats">{(['awaitingReceipt','pending','confirmed','cancelled'] as const).map((s,i) => <div key={s}><b>{data.bookings.filter(b => b.status === s).length}</b><span>{[t('بررسی واریز','Check transfer'),t('در انتظار','Pending'),t('تأیید شده','Confirmed'),t('لغو شده','Cancelled')][i]}</span></div>)}</div>
        <Table<Booking> rowKey="id" dataSource={data.bookings} scroll={{x: 780}} pagination={{ pageSize: 10 }} columns={[
          {title:t('کد','Code'), dataIndex:'code'}, {title:t('مهمان','Guest'), dataIndex:'guest'},
          {title:t('تماس','Phone'), dataIndex:'phone'}, {title:t('اقامتگاه','Room'), dataIndex:'room_name'},
          {title:t('بازه','Dates'), render: (_, b) => <span dir="ltr">{b.start} – {b.end}</span>},
          {title:t('مبلغ (تومان)','Total (toman)'), render: (_, b) => b.total.toLocaleString(lang)},
          {title:t('وضعیت','Status'), render: (_, b) => <Select value={b.status} disabled={busy} style={{minWidth:140}} onChange={status => { if (status === 'confirmed' && !window.confirm(t('آیا واریز را در حساب بانکی بررسی کرده‌اید؟','Have you checked the bank account for this transfer?'))) return; action('status',{id:b.id,status,bankChecked:status === 'confirmed'}) }} options={[
            ...(b.status === 'awaitingReceipt' ? [{value:'awaitingReceipt',label:t('بررسی واریز','Check transfer'),disabled:true}] : []),
            ...(b.status !== 'awaitingReceipt' ? [{value:'pending',label:t('در انتظار','Pending')}] : []),{value:'confirmed',label:t('تأیید','Confirm')},{value:'cancelled',label:t('لغو','Cancel')}
          ]}/>}
        ]}/>
      </section>
      <section className="admin-panel"><h2>{t('مدیریت اقامتگاه‌ها','Rooms')}</h2>
        <div className="room-list">{data.rooms.map(r => <button key={r.id} onClick={() => setRoom(r)}>{r.name} · {r.active ? t('فعال','Active') : t('غیرفعال','Inactive')}</button>)}</div>
        <form className="booking-form" onSubmit={e => {e.preventDefault(); action('rooms', room, () => setRoom(emptyRoom))}}>
          <label>{t('نام اقامتگاه','Room name')}<Input required value={room.name} onChange={e => setRoom({...room,name:e.target.value})}/></label>
          <label>{t('قیمت هر شب (تومان)','Price per night (toman)')}<Input type="number" required min={1} value={room.price || ''} onChange={e => setRoom({...room,price:Number(e.target.value)})}/></label>
          <label>{t('ظرفیت','Capacity')}<Input type="number" required min={1} max={100} value={room.capacity} onChange={e => setRoom({...room,capacity:Number(e.target.value)})}/></label>
          {room.id > 0 && <label>{t('فعال','Active')}<Switch checked={!!room.active} onChange={v => setRoom({...room,active:v ? 1 : 0})}/></label>}
          {data.role === 'ADMIN' && <label>{t('مدیر اقامتگاه','Room manager')}<select value={room.ownerId || ''} onChange={e => setRoom({...room,ownerId:Number(e.target.value) || null})}><option value="">{t('بدون مدیر','Unassigned')}</option>{data.managers?.map(m => <option key={m.id} value={m.id}>{m.username}</option>)}</select></label>}
          <Button type="primary" htmlType="submit" loading={busy}>{t('ذخیره اقامتگاه','Save room')}</Button>
          {room.id > 0 && <Button onClick={() => setRoom(emptyRoom)}>{t('اقامتگاه جدید','New room')}</Button>}
        </form>
      </section>
      <BlockManager lang={lang} rooms={data.rooms}/>
      {data.role === 'ADMIN' && <WorkshopManager lang={lang}/>}
      {data.role === 'ADMIN' && <section className="admin-panel"><h2>{t('حساب مدیران اقامتگاه','Room managers')}</h2>
        <div className="room-list">{data.managers?.map(m => <span key={m.id}>{m.username}</span>)}</div>
        <form className="admin-login" onSubmit={e => {e.preventDefault(); action('managers',manager,()=>setManager({username:'',password:''}))}}>
          <label>{t('نام کاربری','Username')}<Input required value={manager.username} onChange={e=>setManager({...manager,username:e.target.value})}/></label>
          <label>{t('رمز حداقل ۱۲ نویسه','Password, at least 12 characters')}<Input.Password required minLength={12} value={manager.password} onChange={e=>setManager({...manager,password:e.target.value})}/></label>
          <Button type="primary" htmlType="submit" loading={busy}>{t('ساخت حساب مدیر','Create manager')}</Button>
        </form>
      </section>}
      {data.role !== 'MANAGER' && <section className="admin-panel"><h2>{t('شبکه‌های اجتماعی', 'Social channels')}</h2><form className="admin-login" onSubmit={e => {e.preventDefault(); action('settings',{youtube,telegram})}}>
        <label>{t('لینک کانال یوتیوب','YouTube channel URL')}<Input dir="ltr" type="url" value={youtube} onChange={e => setYoutube(e.target.value)} placeholder="https://www.youtube.com/@channel"/></label>
        <label>{t('لینک تلگرام','Telegram URL')}<Input dir="ltr" type="url" value={telegram} onChange={e => setTelegram(e.target.value)} placeholder="https://t.me/channel"/></label>
        <Button type="primary" htmlType="submit" loading={busy}>{t('ذخیره','Save')}</Button>
      </form></section>}
    </>}
  </main>
}
