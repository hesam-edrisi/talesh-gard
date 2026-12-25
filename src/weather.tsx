'use client'
import React, { useEffect, useId, useState } from 'react'
import type { Lang } from './data'

function condition(code:number, day:boolean) {
  if (code===0) return {key:day?'sun':'night',fa:day?'آفتابی':'صاف شبانه',en:day?'Sunny':'Clear night'}
  if (code<=2) return {key:'partly',fa:'نیمه‌ابری',en:'Partly cloudy'}
  if (code===3) return {key:'cloud',fa:'ابری',en:'Overcast'}
  if (code<=48) return {key:'fog',fa:'مه‌آلود',en:'Foggy'}
  if (code>=95) return {key:'storm',fa:'رعد و برق',en:'Thunderstorm'}
  if ((code>=71 && code<=77) || code===85 || code===86) return {key:'snow',fa:'برفی',en:'Snow'}
  return {key:'rain',fa:'بارانی',en:'Rain'}
}
function WeatherArt({kind,day}:{kind:string;day:boolean}) {
  const id=useId().replace(/[^a-zA-Z0-9]/g,'')
  const sun=kind==='sun' || (kind==='partly' && day)
  const moon=kind==='night' || (kind==='partly' && !day)
  const cloud=!['sun','night'].includes(kind)
  return <svg viewBox="0 0 48 48" className="weather-art" aria-hidden="true">
    <defs>
      <linearGradient id={id+'sun'} x2="0.8" y2="1"><stop stopColor="#ffe58a"/><stop offset="1" stopColor="#f49b24"/></linearGradient>
      <linearGradient id={id+'cloud'} x2="0.2" y2="1"><stop stopColor={kind==='storm'?'#a0adc8':'#f2fbff'}/><stop offset="1" stopColor={kind==='storm'?'#657799':'#91bed5'}/></linearGradient>
      <linearGradient id={id+'moon'} x2="1" y2="1"><stop stopColor="#fff2bd"/><stop offset="1" stopColor="#a7a4ec"/></linearGradient>
    </defs>
    {sun && <g className={'art-sun '+(cloud?'behind-cloud':'')}>
      <g className="sun-rays" stroke="#edac35" strokeWidth="2.3" strokeLinecap="round">
        {Array.from({length:8},(_,i)=><path key={i} d="M23 3v4" transform={'rotate('+i*45+' 23 23)'}/>)}
      </g>
      <circle cx="23" cy="23" r="12" fill={'url(#'+id+'sun)'} stroke="#e49a27" strokeWidth="1"/>
    </g>}
    {moon && <g className={'art-moon '+(cloud?'behind-cloud':'')}>
      <path d="M29 5a17 17 0 1 0 13 26A16 16 0 0 1 29 5Z" fill={'url(#'+id+'moon)'} stroke="#8985c4" strokeWidth="1.3"/>
      <path d="m37 7 1.4 3.6 3.6 1.4-3.6 1.3L37 17l-1.3-3.7L32 12l3.7-1.4Z" fill="#efcb67"/>
    </g>}
    {cloud && <g className="art-cloud">
      <path d="M13 33a8 8 0 0 1-1-16 11 11 0 0 1 20-1 8.5 8.5 0 0 1 3 17Z" fill={'url(#'+id+'cloud)'} stroke="#77a6bf" strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M16 18a8 8 0 0 1 13-2" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2" strokeLinecap="round"/>
    </g>}
    {kind==='rain' && <g className="art-rain" stroke="#459bd6" strokeWidth="2.8" strokeLinecap="round"><path d="m15 36-2 5m11-5-2 5m11-5-2 5"/></g>}
    {kind==='snow' && <g className="art-snow" fill="#73b7de"><circle cx="14" cy="39" r="2"/><circle cx="24" cy="42" r="2"/><circle cx="34" cy="38" r="2"/></g>}
    {kind==='storm' && <path className="art-bolt" d="m25 29-8 10h6l-2 7 12-13h-7l3-4Z" fill="#ffc642" stroke="#e49a20" strokeLinejoin="round"/>}
    {kind==='fog' && <path className="art-fog" d="M12 37h25M16 42h19" stroke="#91a6b3" strokeWidth="2.5" strokeLinecap="round"/>}
  </svg>
}
export function WeatherBadge({lang}:{lang:Lang}) {
  const [weather,setWeather] = useState<{temp:number; code:number; day:boolean}|null>(null)
  const [failed,setFailed] = useState(false)
  useEffect(()=>{
    let active=true
    const controller=new AbortController()
    async function refresh() {
      try {
        const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=37.8&longitude=48.9&current=temperature_2m,weather_code,is_day&timezone=Asia%2FTehran',{signal:controller.signal})
        if (!r.ok) throw Error()
        const payload=await r.json()
        const d=payload?.current
        if (typeof d?.temperature_2m!=='number' || typeof d?.weather_code!=='number') throw Error()
        if (active) {setWeather({temp:Math.round(d.temperature_2m),code:d.weather_code,day:d.is_day===1});setFailed(false)}
      } catch {if(active) {setFailed(true);setWeather(null)}}
    }
    void refresh()
    const timer=window.setInterval(refresh,15*60*1000)
    return ()=>{active=false;controller.abort();window.clearInterval(timer)}
  },[])
  const c=weather ? condition(weather.code,weather.day) : null
  const temp=weather ? weather.temp.toLocaleString(lang==='fa'?'fa-IR':'en-US')+'°C' : '—°C'
  const label=c ? (lang==='fa'?c.fa:c.en)+' · '+temp : lang==='fa'?(failed?'آب‌وهوا در دسترس نیست':'در حال دریافت آب‌وهوا'):(failed?'Weather unavailable':'Loading weather')
  const query=lang==='fa'?'دمای تالش گیلان':'weather in Talesh Gilan Iran'
  return <a className="weather weather-live" href={'https://www.google.com/search?q='+encodeURIComponent(query)} target="_blank" rel="noreferrer" title={label} aria-label={label}>
    <WeatherArt kind={c?.key || 'partly'} day={weather?.day ?? true}/>
    <span className="weather-temp" dir="ltr">{temp}</span>
  </a>
}
