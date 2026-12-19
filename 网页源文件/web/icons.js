'use strict';
(() => {
const paths={
  add:'M12 5v14M5 12h14',arrow:'M4 12h15M13 6l6 6-6 6',back:'M20 12H5m6-6-6 6 6 6',
  folder:'M3 7V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zm0 2h18',
  lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  shield:'M12 2 3.5 5v6c0 5.5 4.6 9 8.5 11 3.9-2 8.5-5.5 8.5-11V5L12 2zm-4 9 3 3 5-5',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  pen:'m14.5 5.5 4 4M4 16l-1 5 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0z',
  check:'m5 12 4 4 10-10', close:'m6 6 12 12M6 18 18 6',
  dots:'M5 12h.01M12 12h.01M19 12h.01',down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
  send:'m5 11 7-7 7 7m-7-7v16',
  box:'M12 2 3 7v10l9 5 9-5V7L12 2zm0 20V12L3 7m9 5 9-5M7.5 4.5l9 5V14',
  building:'M2 21h20M4 21V5l10-3v19m0-13h6v13M8 8h2m-2 4h2m-2 4h2m7-3h.1m-.1 4h.1',
  flag:'M5 22V4c5-5 9 4 15-1v11c-6 5-10-4-15 1',
  book:'M12 6C8 3 4 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-2-10 1zm0 0v14',
  file:'M6 2h8l5 5v13q0 2-2 2H6q-2 0-2-2V4q0-2 2-2zm7 0v6h6M8 12h7m-7 4h5',
  settings:'M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11M9 4h4v4H9zm6 6h4v4h-4zm-9 6h4v4H6z',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12q2 0 2-2v-4',
  refresh:'M4 10a8.3 8.3 0 0 1 14.5-4L21 9m0 0h-6m6 0V3M20 14a8.3 8.3 0 0 1-14.5 4L3 15m0 0h6m-6 0v6',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
  chart:'M5 20v-7m7 7V4m7 16V9',
  chat:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6q0-2 2-2zm3 5h8m-8 4h5',
  grid:'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zm-5 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0zm-4-5V2m0 20v-5M2 12h5m10 0h5',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  usercheck:'M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM2 21v-2a6 6 0 0 1 6-6h3m2 4 3 3 6-7',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m3 0h.1M7 17h2m3 0h2',
  doc:'M4 4h16v16H4zm4 5h8m-8 4h8m-8 4h4',
  spark:'M10 4c0 5-2 8-7 8 5 0 7 3 7 8 0-5 2-8 7-8-5 0-7-3-7-8zm8-2v6m-3-3h6m-3 11v5m-2.5-2.5h5'
};
MJ.ico=(name,size=18)=>`<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.info}"/></svg>`;
// Contour lines follow the opposing edges of the folded Mingjing mark.
MJ.contours=`<svg class="contours" aria-hidden="true" focusable="false" viewBox="0 0 800 200" preserveAspectRatio="none" fill="none">
  <g stroke="currentColor" stroke-width=".8">
    ${Array.from({length:32},(_,k)=>`<path d="M-25 ${198+k*5} C180 ${56+k*3} 335 ${410-k*3} 552 ${214-k*2} S706 ${102-k*8} 850 ${67-k*9}"/>`).join('')}
  </g></svg>`;
// Original SVG illustration, local geometric shapes only.
MJ.figure=`<svg class="figure" viewBox="0 0 270 180" role="img" aria-label="AI 辅助绘制的方案分析示意图">
<defs><linearGradient id="jade" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#ddf5df"/><stop offset="1" stop-color="#86c6ac"/></linearGradient>
<linearGradient id="paper" x1=".15" y1="0" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e8fbef"/></linearGradient>
<pattern id="grid" width="46" height="24" patternUnits="userSpaceOnUse"><path d="M0 12 23 0 46 12 23 24Z" stroke="#a9cbbb" stroke-width=".65" fill="none"/></pattern>
</defs>
<path d="m0 93 119-66 149 72-119 77Z" fill="url(#grid)" opacity=".38"/>
<g stroke-width="1.3" stroke-linejoin="round">
<path d="M51 111 138 68 221 111 133 157Z" fill="#9ac5ae" opacity=".25"/>
<path d="m47 100 90-44 85 43v9l-90 44-85-43Z" fill="#0c7460" stroke="#075e4d"/>
<path d="m47 100 85 44 90-45-85-43Z" fill="#50a88c" stroke="#075e4d"/>
<path d="m47 86 90-45 85 44v8l-90 45-85-44Z" fill="#cae9d5" stroke="#399578"/>
<path d="m47 86 85 44 90-45-85-44Z" fill="url(#paper)" stroke="#399578"/>
<path d="M69 86 134 54M78 91 142 59M91 97l29-14" fill="none" stroke="#7bbda2" stroke-width="2"/>
<path d="M145 45v44l29 14V60Z" fill="#3d9278" stroke="#267a64"/>
<path d="m145 45 16-8 29 14-16 9Z" fill="#dff7e6" stroke="#267a64"/>
<path d="M190 51v44l-16 8V60Z" fill="#a5dac0" stroke="#267a64"/>
<path d="M114 47v44l29 14V61Z" fill="#136d5a" stroke="#0b5e4d"/>
<path d="m114 47 15-8 29 14-15 8Z" fill="#81cbab" stroke="#0b5e4d"/>
<path d="M158 53v44l-15 8V61Z" fill="url(#jade)" stroke="#0b5e4d"/>
<path d="M83 59v28l29 14V73Z" fill="#368c72" stroke="#267a64"/>
<path d="m83 59 15-8 29 14-15 8Z" fill="#dff7e6" stroke="#267a64"/>
<path d="M127 65v28l-15 8V73Z" fill="#bddfc9" stroke="#267a64"/>
<path d="m81 47 32-17 27 2 33-18m-13-1 13 1-4 12" stroke="#ffd698" fill="none" stroke-width="2.4" stroke-linecap="round"/>
<path d="M48 41v15m-7-8h14m149-13v14m-7-7h14m22 61v9m-4-5h8" fill="none" stroke="#4d9980" stroke-linecap="round"/>
<circle cx="57" cy="126" r="4" fill="#e6b973" stroke="#bd8039"/><circle cx="215" cy="69" r="3" fill="#3b876c"/>
</g></svg>`;
})();
