import React, { useId } from 'react'

export function ThemeIcon({dark}:{dark:boolean}) {
  return <svg className="theme-art" viewBox="0 0 32 32" aria-hidden="true">
    {dark ? <path fill="currentColor" d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.215.825-.003.803.401"/> :
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="16" cy="16" r="6"/>
        {Array.from({length:8},(_,i)=><path key={i} d="M16 3.5v3" transform={'rotate('+i*45+' 16 16)'}/>)}
      </g>}
  </svg>
}

export function LanguageIcon() {
  const id=useId().replace(/[^a-zA-Z0-9]/g,'')
  return <svg className="language-art" viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <linearGradient id={id+'globe'} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#75c9e9"/><stop offset=".52" stopColor="#479fc9"/><stop offset="1" stopColor="#4279b5"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke={'url(#'+id+'globe)'} strokeWidth="1.65" strokeLinecap="round">
      <circle cx="16" cy="16" r="12.1"/>
      <ellipse cx="16" cy="16" rx="5.6" ry="12.1"/>
      <path d="M4.2 16h23.6M6.3 9.4c5.6 2.1 13.8 2.1 19.4 0M6.3 22.6c5.6-2.1 13.8-2.1 19.4 0"/>
    </g>
  </svg>
}
