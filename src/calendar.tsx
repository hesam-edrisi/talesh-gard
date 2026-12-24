'use client'
import React, { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import type { Lang } from './data'
type Range = {start:string; end:string}
type Block = Range & {id:number; roomId:number}
const iso = (d:Date) => d.toISOString().slice(0,10)
const addDay = (s:string) => iso(new Date(Date.parse(s)+86400000))
const move = (s:string,n:number) => iso(new Date(Date.parse(s)+n*86400000))
function calendarDay(s:string, fa:boolean) {
  return Number(new Intl.DateTimeFormat('en-US',{calendar:fa?'persian':'gregory',timeZone:'UTC',day:'numeric'}).format(new Date(s+'T00:00:00Z')))
}
function firstDay(s:string,fa:boolean) { return move(s,1-calendarDay(s,fa)) }
function tehranToday() {
  const p = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())
  const get = (k:string) => p.find(x=>x.type===k)?.value
  return get('year')+'-'+get('month')+'-'+get('day')
}
export function AvailabilityCalendar({ lang, room, revision, onStart }: {lang:Lang; room:number; revision:number; onStart:(date:string)=>void}) {
  const fa = lang==='fa'
  const [month,setMonth] = useState(()=>firstDay(tehranToday(),fa))
  useEffect(()=>setMonth(firstDay(tehranToday(),fa)),[fa])
  const [ranges,setRanges] = useState<Range[]>([])
  const [error,setError] = useState(false)
  const [loading,setLoading] = useState(true)
  useEffect(()=>{
    const controller = new AbortController()
    setLoading(true); setError(false); setRanges([])
    fetch('/api/availability?room='+room,{signal:controller.signal}).then(async r=>{if(!r.ok) throw Error(); return r.json()})
      .then(d=>setRanges(d.ranges)).catch(e=>{if(e.name!=='AbortError') setError(true)}).finally(()=>{if(!controller.signal.aborted) setLoading(false)})
    return ()=>controller.abort()
  },[room,revision])
  const date = new Date(month+'T00:00:00Z')
  let count = 1
  while (calendarDay(move(month,count),fa)!==1 && count<32) count++
  const offset = (date.getUTCDay()+1)%7
  const shift = (n:number) => setMonth(n>0 ? move(month,count) : firstDay(move(month,-1),fa))
  const weekdays = fa ? ['ش','ی','د','س','چ','پ','ج'] : ['Sa','Su','Mo','Tu','We','Th','Fr']
  return <div className="availability-calendar">
    <h3><CalendarDays size={19}/>{fa ? 'تقویم روزهای آزاد و اشغال' : 'Availability calendar'}</h3>
    <div className="calendar-nav">
      <button type="button" onClick={()=>shift(-1)} aria-label={fa?'ماه قبل':'Previous month'}><ChevronRight size={18}/></button>
      <b>{new Intl.DateTimeFormat(fa?'fa-IR':'en-GB',{month:'long',year:'numeric',timeZone:'UTC',calendar:fa?'persian':'gregory'}).format(date)}</b>
      <button type="button" onClick={()=>shift(1)} aria-label={fa?'ماه بعد':'Next month'}><ChevronLeft size={18}/></button>
    </div>
    {loading ? <p>{fa?'در حال دریافت…':'Loading…'}</p> : error ? <p role="alert">{fa?'تقویم در دسترس نیست.':'Calendar unavailable.'}</p> : <div className="calendar-grid">
      {weekdays.map((d,i)=><span className="weekday" key={i}>{d}</span>)}
      {Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}
      {Array.from({length:count},(_,i)=>{
        const day = move(month,i)
        const busy = ranges.some(r=>r.start<=day && day<r.end), past = day<tehranToday()
        return <button type="button" key={day} className={busy?'day busy':'day'} disabled={busy||past} title={busy?(fa?'اشغال':'Unavailable'):(fa?'آزاد':'Available')} onClick={()=>onStart(day)}>{(i+1).toLocaleString(fa?'fa-IR':'en-US')}</button>
      })}
    </div>}
    <div className="calendar-legend"><span><i/> {fa?'آزاد':'Available'}</span><span><i className="busy"/> {fa?'اشغال یا بسته':'Unavailable'}</span></div>
  </div>
}
export function BlockManager({lang, rooms}:{lang:Lang; rooms:{id:number; name:string}[]}) {
  const fa = lang==='fa', t=(a:string,b:string)=>fa?a:b
  const [blocks,setBlocks]=useState<Block[]>([])
  const [room,setRoom]=useState(0), [start,setStart]=useState(''), [last,setLast]=useState('')
  const [error,setError]=useState('')
  async function load() {
    const r=await fetch('/api/blocks')
    if (!r.ok) throw Error()
    setBlocks(await r.json())
  }
  useEffect(()=>{load().catch(()=>setError(t('دریافت تقویم ناموفق بود.','Could not load calendar.')))},[lang,rooms])
  async function save(data:object) {
    setError('')
    try {
      const r=await fetch('/api/blocks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      if (!r.ok) throw Error()
      await load(); setStart(''); setLast('')
    } catch {setError(t('عملیات انجام نشد. دسترسی و تداخل تاریخ‌ها را بررسی کنید.','Could not save. Check access and date conflicts.'))}
  }
  return <section className="admin-panel">
    <h2>{t('بستن روزهای تقویم','Block calendar dates')}</h2>
    {error && <p role="alert">{error}</p>}
    <form className="booking-form" onSubmit={e=>{e.preventDefault(); if(last>=start) void save({room,start,end:addDay(last)}); else setError(t('بازه نامعتبر است.','Invalid range.'))}}>
      <label>{t('اقامتگاه','Room')}<select required value={room||''} onChange={e=>setRoom(Number(e.target.value))}><option value="">{t('انتخاب کنید','Select')}</option>{rooms.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
      <label>{t('از تاریخ','From')}<input required type="date" value={start} onChange={e=>setStart(e.target.value)}/></label>
      <label>{t('تا تاریخ (شامل این روز)','Through date')}<input required type="date" min={start} value={last} onChange={e=>setLast(e.target.value)}/></label>
      <button className="outline-btn" type="submit">{t('بستن بازه','Block dates')}</button>
    </form>
    <div className="blocked-list">{blocks.map(b=><div key={b.id}><span>{rooms.find(r=>r.id===b.roomId)?.name || b.roomId} · <bdi>{b.start} – {iso(new Date(Date.parse(b.end)-86400000))}</bdi></span><button type="button" onClick={()=>save({remove:b.id})}>{t('آزاد کردن','Unblock')}</button></div>)}</div>
  </section>
}
