// Class insignia. Each motif has a dark body, a reflective bevel and a
// small set of bright filaments, all sharing the selected class palette.
const AstraUI=(()=>{
  const art={
    SNIPE:[
      'M0 -69 Q50 -46 24 -9 L15 -3 24 9 Q50 46 0 69 L13 48 Q26 30 9 11 L2 0 9 -11 Q26 -30 13 -48Z',
      'M0 -69 Q50 -46 24 -9 L15 -3 24 9 Q50 46 0 69 Q34 37 16 12 L9 0 16 -12 Q34 -37 0 -69Z',
      'M0 -69 -27 0 0 69 M9 -57 1 -33 12 -20 M9 57 1 33 12 20 M8 -24 -3 0 8 24 M-58 0H45 M-29 -5V5',
      'M-63 0 -40 -8 -48 0 -40 8Z M-32 -5H39L44 -9H52L45 0 52 9H44L39 5H-32L-27 0Z M9 0 19 -10 29 0 19 10Z'
    ],
    MAGI:[
      'M0 -59 23 -14 0 25 -23 -14Z M-50 10 -36 33 0 40 36 33 50 10 46 39 0 59 -46 39Z',
      'M0 -59V25L-23 -14Z M0 59 46 39 50 10 59 40Z M-50 10 -36 33 0 40 -46 39Z',
      'M0 -59 -13 -14 0 25 13 -14Z M-23 -14H23 M-65 24 0 43 65 24 0 10Z M-36 -31 0 -16 36 -31 0 0Z M-44 -49 0 40 44 -49',
      'M0 -28 9 -14 0 0 -9 -14Z M-40 -46 -35 -31 -40 -14 -45 -31Z M40 -46 35 -31 40 -14 45 -31Z M0 31 7 43 0 67 -7 43Z'
    ],
    SLASH:[
      'M0 -77 13 -45 10 22 0 35 -10 22 -13 -45Z M-32 7 -9 19 0 12 9 19 32 7 23 27 9 32 6 66 0 76 -6 66 -9 32 -23 27Z',
      'M0 -77 -13 -45 -10 15 0 22Z M-32 7 -9 19 -4 28 -23 27Z M4 28 32 7 23 27Z M-5 33 0 40 0 76 -6 66Z',
      'M0 -77V12 M-8 -35 0 -49 8 -35 M-8 -18 0 -30 8 -18 M-8 -1 0 -12 8 -1 M-6 40 6 44 -6 48 6 52 -6 56 6 60 M-19 -42V4 M19 -30V12',
      'M0 -60 3 -34 0 10 -3 -34Z M-10 24 0 12 10 24 0 37Z M-10 64 0 68 10 64 0 77Z'
    ],
    SHIELD:[
      'M0 -63 50 -40 45 15 32 38 0 63 -32 38 -45 15 -50 -40Z',
      'M0 -63 -50 -40 -45 15 -32 38 0 63 -30 9 -34 -31Z M0 -45 34 -31 30 9 0 48Z M50 -40 45 15 32 38 0 63 34 18Z',
      'M0 -49 39 -34 35 10 24 30 0 48 -24 30 -35 10 -39 -34Z M0 -63V63 M-45 -37 0 6 45 -37 M-43 23 0 -16 43 23 M-60 -29 -55 8 M60 -29 55 8',
      'M0 -41 9 -13 29 -4 9 5 0 34 -9 5 -29 -4 -9 -13Z M-5 -4 0 -12 5 -4 0 4Z'
    ]
  };
  function icon(style,id){
    const [body,facet,lines,light]=art[style];
    const tilt={SNIPE:-26,MAGI:0,SLASH:43,SHIELD:0}[style];
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2=".84" y2="1">
      <stop stop-color="#fff"/><stop offset=".27" stop-color="currentColor"/><stop offset=".65" stop-color="#162342"/><stop offset="1" stop-color="currentColor"/>
    </linearGradient></defs>
    <g transform="rotate(${tilt})" stroke="currentColor" stroke-linejoin="round">
      <path d="${body}" fill="#0a1b36" stroke-width="2"/>
      <path d="${facet}" fill="url(#${id})" stroke-width=".6"/>
      <path d="${lines}" fill="none" stroke-width="1.1"/>
      <path d="${light}" fill="#f1ffff" fill-rule="evenodd"/>
    </g>`;
  }
  for(const card of document.querySelectorAll('.gateCard')){
    const style=card.querySelector('.cardName').textContent;
    card.insertAdjacentHTML('afterbegin',`<svg class="sigil" aria-hidden="true" viewBox="-82 -82 164 164">${icon(style,style+'-mini')}</svg>`);
  }
  function armament(style) {
    return `<g transform="translate(90 80)">
      <g stroke="currentColor" fill="none" class="weaponOrbit">
        <circle r="74" opacity=".62" stroke-dasharray=".9 5.56" stroke-width="4"/>
        <circle r="68" opacity=".8" stroke-dasharray="34 6 4 2 3 2 14 42"/>
        <circle r="62" opacity=".28"/>
        <path d="M-68 0 -34 -59 34 -59 68 0 34 59 -34 59Z" opacity=".32"/>
        <path d="M0 -62 7 -69 0 -76 -7 -69Z M0 62 7 69 0 76 -7 69Z" fill="currentColor"/>
      </g>
      <g class="weaponForm">${icon(style,'facet')}</g>
    </g>`;
  }
  const hud=document.querySelector('#hud'),notice=document.querySelector('#notice');
  let lastMode='',lastNotice='',lastStep=-1;
  function sync(page,loss,noticeAt,step,quiet){
    const mode=loss?'lost':page;
    if(lastMode!==mode){
      lastMode=mode;
      hud.classList.toggle('lost',loss);
      if(mode==='battle'&&!quiet)hud.animate([{opacity:0},{opacity:1}],{duration:320});
    }
    if(step!==lastStep){
      lastStep=step;
      if(step>=0&&!quiet)document.querySelector('#countNumber').animate(
        [{transform:'scale(1.48)',opacity:.1},{transform:'scale(.95)',opacity:1,offset:.36},{transform:'scale(1)'}],
        {duration:500,easing:'cubic-bezier(.12,.58,.22,1)'});
    }
    if(noticeAt!==lastNotice){
      lastNotice=noticeAt;
      if(noticeAt>0&&!quiet)notice.animate(
        [{transform:'translate(-50%,-50%) scale(1.28)',filter:'blur(4px)'},{transform:'translate(-50%,-50%) scale(1)',filter:'blur(0)'}],
        {duration:235,easing:'ease-out'});
    }
  }
  return {armament,sync};
})();
