const Ascent = (() => {
  const $=id=>document.getElementById(id);
  const pad=n=>String(n).padStart(2,'0');
  function emblem(index){
    const sides=index+3;
    const paths=Array.from({length:sides},(_,i)=>'<path transform="rotate('+360*i/sides+')" d="M0 -34 L11 -13 0 -7 -5 -17 Z M0 -28 V-14"/>').join('');
    return '<svg viewBox="-46 -46 92 92" aria-hidden="true"><circle r="41" stroke-dasharray="1 5"/><circle r="36" stroke-dasharray="38 18"/><g>'+paths+'</g><path d="M0 -6 6 0 0 6 -6 0Z" fill="currentColor"/></svg>';
  }
  function show(floors,style,progress,qa,failed,cleared,time,focus,enabled,launch){
    const total=floors.length,done=progress.cleared.length;
    const root=$('labTower'),list=$('labFloors');
    const final=cleared===total;
    root.classList.toggle('summit',final);
    root.querySelector('h1').textContent=final?'GENESIS':'TOWER SELECT';
    $('labTowerClass').textContent=style+'   /   '+pad(done)+' · '+total+'F'+(qa?' / QA NO SAVE':'')+(failed?' / 保存不可':'');
    const note=$('labTowerNote');
    note.textContent=cleared?(final?'✦  '+total+'階突破  /  ':pad(cleared)+'F  CLEARED   /   ')+time.toFixed(1)+' s':'階層を選択   /   クリア済みの階には再挑戦できます';
    note.classList.toggle('success',!!cleared);
    list.replaceChildren();
    const nav=document.createElement('nav'),banner=document.createElement('div'),rows=document.createElement('div');
    nav.setAttribute('aria-label','区画選択');banner.className='sector';rows.className='floorRows';
    list.append(nav,banner,rows);
    function select(index){
      const [label,color,ja]=(index<6?Tower.sectors[index]:Bestiary.sectors[index-6]);
      root.style.setProperty('--sector',color);
      for(const [j,button] of Array.from(nav.children).entries())button.setAttribute('aria-pressed',j===index);
      banner.innerHTML=emblem(index)+'<div><small>SECTOR '+pad(index+1)+'　/　'+ja+'</small><b>'+label+'</b></div><strong>'+pad(index*5+1)+'–'+pad(Math.min(total,index*5+5))+'F</strong>';
      rows.replaceChildren();
      floors.slice(index*5,index*5+5).forEach((f,i)=>{
        const n=index*5+i+1,b=document.createElement('button'),best=progress.best[n],passed=progress.cleared.includes(n);
        b.className='labFloor';b.disabled=!enabled(n);b.dataset.clear=String(passed);b.dataset.floor=n;
        b.innerHTML='<strong>'+pad(n)+'<i>F</i></strong><span><b>'+f.name+'</b><em>'+(f.hint||Tower.lessons[n-1])+'</em></span><small>'+(passed?(best==null?'CLEAR':'✓ '+best.toFixed(1)+'s'):b.disabled?'LOCK':'GO  ›')+'</small>';
        b.onclick=()=>launch(n);rows.append(b);
      });
    }
    for(let i=0;i<Math.ceil(total/5);i++){
      const b=document.createElement('button');
      b.textContent=pad(i*5+1)+'–'+pad(Math.min(total,i*5+5));b.onclick=()=>select(i);nav.append(b);
    }
    select(Math.floor((Math.min(total,focus||(cleared||done)+1)-1)/5));
    root.scrollTop=0;
  }
  return {show};
})();
