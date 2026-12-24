'use client'
import React, { useEffect, useState } from 'react'
import { Modal } from 'antd'
import { CalendarDays, ChevronLeft, ChevronRight, BedDouble, Palette } from 'lucide-react'
import type { Lang } from './data'

type Workshop = {id:number; titleFa:string; titleEn:string; date:string; time:string; active:boolean}
type Stay = {id:number; name:string; price:number; capacity:number}
const move=(s:string,n:number)=>new Date(Date.parse(s+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)
function today() {
  const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())
  return ['year','month','day'].map(k=>p.find(x=>x.type===k)!.value).join('-')
}
function format(s:string,fa:boolean,options:Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(fa?'fa-IR':'en-GB',{...options,calendar:fa?'persian':'gregory',timeZone:'UTC'}).format(new Date(s+'T00:00:00Z'))
}
function dayNumber(s:string,fa:boolean) {
  return Number(new Intl.DateTimeFormat('en-US',{day:'numeric',calendar:fa?'persian':'gregory',timeZone:'UTC'}).format(new Date(s+'T00:00:00Z')))
}
function first(s:string,fa:boolean) {return move(s,1-dayNumber(s,fa))}
export function TravelCalendar({lang,onBook}:{lang:Lang; onBook:(id:number,start:string,end:string,guests:number)=>void}) {
  const fa=lang==='fa', t=(a:string,b:string)=>fa?a:b
  const [open,setOpen]=useState(false), [filter,setFilter]=useState<'all'|'workshops'|'stays'>('all')
  const [selected,setSelected]=useState(today), [month,setMonth]=useState(()=>first(today(),fa))
  const [end,setEnd]=useState(()=>move(today(),1)), [guests,setGuests]=useState(1)
  const [workshops,setWorkshops]=useState<Workshop[]>([]), [rooms,setRooms]=useState<Stay[]>([])
  const [loading,setLoading]=useState(false), [error,setError]=useState(false)
  useEffect(()=>{setMonth(first(selected,fa))},[fa])
  useEffect(()=>{
    if (!open) return
    const c=new AbortController()
    setLoading(true);setError(false);setRooms([])
    fetch('/api/travel-calendar?start='+selected+'&end='+end,{signal:c.signal})
      .then(r=>{if(!r.ok) throw Error();return r.json()})
      .then(d=>{setWorkshops(d.workshops);setRooms(d.rooms)})
      .catch(e=>{if(e.name!=='AbortError') setError(true)})
      .finally(()=>{if(!c.signal.aborted) setLoading(false)})
    return ()=>c.abort()
  },[open,selected,end])
  let count=1
  while(count<32 && dayNumber(move(month,count),fa)!==1) count++
  const offset=(new Date(month+'T00:00:00Z').getUTCDay()+1)%7
  const changeMonth=(n:number)=>setMonth(n>0?move(month,count):first(move(month,-1),fa))
  const choose=(s:string)=>{setSelected(s);setEnd(move(s,1))}
  const dayNames=fa?['ش','ی','د','س','چ','پ','ج']:['Sa','Su','Mo','Tu','We','Th','Fr']
  const upcoming=workshops.filter(w=>w.date>=selected)
  return <>
    <button className="icon-btn calendar-trigger" title={t('تقویم سفر','Travel calendar')} aria-label={t('تقویم سفر','Travel calendar')} onClick={()=>setOpen(true)}><CalendarDays size={19}/><span>{t('تقویم سفر','Travel calendar')}</span></button>
    <Modal open={open} onCancel={()=>setOpen(false)} footer={null} centered width={820} title={t('تقویم سفر تالش','Talesh travel calendar')} className="travel-modal">
      <div className="travel-filters" aria-label={t('فیلتر تقویم','Calendar filters')}>
        {([['all',t('همه','All')],['workshops',t('کارگاه‌ها','Workshops')],['stays',t('اقامتگاه‌ها','Stays')]] as const).map(([key,label])=><button key={key} className={filter===key?'chosen':''} onClick={()=>setFilter(key)}>{label}</button>)}
      </div>
      <div className="travel-layout">
        <div className="travel-month">
          <div className="calendar-nav">
            <button onClick={()=>changeMonth(-1)} aria-label={t('ماه قبل','Previous month')}>{fa?<ChevronRight size={18}/>:<ChevronLeft size={18}/>}</button>
            <b>{format(month,fa,{month:'long',year:'numeric'})}</b>
            <button onClick={()=>changeMonth(1)} aria-label={t('ماه بعد','Next month')}>{fa?<ChevronLeft size={18}/>:<ChevronRight size={18}/>}</button>
          </div>
          <div className="calendar-grid">
            {dayNames.map(x=><span className="weekday" key={x}>{x}</span>)}
            {Array.from({length:offset},(_,i)=><span key={'b'+i}/>)}
            {Array.from({length:count},(_,i)=>{
              const s=move(month,i), event=workshops.some(w=>w.date===s)
              return <button key={s} disabled={s<today()} className={'day '+(selected===s?'selected-day':'')} onClick={()=>choose(s)} aria-label={format(s,fa,{day:'numeric',month:'long',year:'numeric'})}>
                {dayNumber(s,fa).toLocaleString(fa?'fa-IR':'en-US')}{event && filter!=='stays' && <i className="event-dot"/>}
              </button>
            })}
          </div>
          <small className="travel-hint">{t('نقطه طلایی نشان‌دهنده کارگاه است.','Gold dots indicate workshops.')}</small>
        </div>
        <div className="travel-results">
          <b>{format(selected,fa,{day:'numeric',month:'long',year:'numeric'})}</b>
          {error && <p role="alert">{t('دریافت اطلاعات ناموفق بود. تاریخ دیگری انتخاب کنید.','Could not load results. Select another date.')}</p>}
          {loading && <p>{t('در حال دریافت…','Loading…')}</p>}
          {!loading && !error && <>
            {filter!=='stays' && <section><h3><Palette size={17}/>{t('کارگاه‌های پیش رو','Upcoming workshops')}</h3>
              {upcoming.length ? upcoming.map(w=><button className="travel-result" key={w.id} onClick={()=>{choose(w.date);setMonth(first(w.date,fa))}}>
                <strong>{fa?w.titleFa:w.titleEn}</strong><small>{format(w.date,fa,{day:'numeric',month:'short',year:'numeric'})} · <bdi>{w.time}</bdi></small>
              </button>):<p>{t('کارگاهی از این تاریخ ثبت نشده است.','No workshops scheduled from this date.')}</p>}
            </section>}
            {filter!=='workshops' && <section><h3><BedDouble size={17}/>{t('اقامتگاه‌های آزاد','Available stays')}</h3>
              <label className="travel-field">{t('تاریخ خروج','Check-out')}<input type="date" value={end} min={move(selected,1)} max={move(selected,90)} onChange={e=>{if(e.target.value>selected) setEnd(e.target.value)}}/></label>
              <label className="travel-field">{t('تعداد مهمان','Guests')}<input type="number" min={1} max={100} value={guests} onChange={e=>setGuests(Math.max(1,Number(e.target.value)))}/></label>
              {rooms.filter(r=>r.capacity>=guests).map(r=><button className="travel-result" key={r.id} onClick={()=>{onBook(r.id,selected,end,guests);setOpen(false)}}>
                <strong>{r.name}</strong><small>{t('انتخاب و رزرو','Select and book')} · {r.price.toLocaleString(fa?'fa-IR':'en-US')} {t('تومان / شب','toman / night')}</small>
              </button>)}
              {!rooms.some(r=>r.capacity>=guests) && <p>{t('اقامتگاه متناسب با این بازه پیدا نشد.','No matching stays for this range.')}</p>}
            </section>}
          </>}
        </div>
      </div>
    </Modal>
  </>
}

export function WorkshopManager({lang}:{lang:Lang}) {
  const fa=lang==='fa', t=(a:string,b:string)=>fa?a:b
  const empty={id:0,titleFa:'',titleEn:'',date:'',time:'10:00',active:true}
  const [form,setForm]=useState(empty), [items,setItems]=useState<Workshop[]>([]), [error,setError]=useState('')
  async function load() {
    const r=await fetch('/api/workshops'); if(!r.ok) throw Error()
    setItems(await r.json())
  }
  useEffect(()=>{load().catch(()=>setError(t('دریافت برنامه ناموفق بود.','Could not load schedule.')))},[])
  async function save(data:object) {
    try {
      const r=await fetch('/api/workshops',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      if(!r.ok) throw Error()
      await load();setForm(empty);setError('')
    } catch {setError(t('ذخیره برنامه ناموفق بود.','Could not save schedule.'))}
  }
  return <section className="admin-panel">
    <h2>{t('برنامه کارگاه‌ها','Workshop schedule')}</h2>
    {error && <p role="alert">{error}</p>}
    <form className="booking-form" onSubmit={e=>{e.preventDefault();void save(form)}}>
      <label>{t('عنوان فارسی','Persian title')}<input required maxLength={120} value={form.titleFa} onChange={e=>setForm({...form,titleFa:e.target.value})}/></label>
      <label>{t('عنوان انگلیسی','English title')}<input required maxLength={120} value={form.titleEn} onChange={e=>setForm({...form,titleEn:e.target.value})}/></label>
      <label>{t('تاریخ','Date')}<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label>
      <label>{t('ساعت','Time')}<input required type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label>
      <label><span><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> {t('نمایش عمومی','Public')}</span></label>
      <button className="outline-btn">{t('ذخیره برنامه','Save schedule')}</button>
      {!!form.id && <button type="button" className="outline-btn" onClick={()=>setForm(empty)}>{t('انصراف','Cancel')}</button>}
    </form>
    <div className="blocked-list">{items.map(w=><div key={w.id}><span>{fa?w.titleFa:w.titleEn} · <bdi>{w.date} {w.time}</bdi></span>
      <button onClick={()=>setForm(w)}>{t('ویرایش','Edit')}</button>
      <button onClick={()=>{if(window.confirm(t('برنامه حذف شود؟','Delete this schedule?'))) void save({id:w.id,remove:true})}}>{t('حذف','Delete')}</button>
    </div>)}</div>
  </section>
}
