const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=$('#menu'), nav=$('#nav'), modal=$('#site-dialog'), inside=$('#inside')
function collapse(){menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}
menu.onclick=()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')))
document.addEventListener('click',e=>{if(!menu.contains(e.target))collapse()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')collapse()})
function show(title){
 $('#modal-heading').textContent=title
 inside.replaceChildren()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{let r=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()}
const brands=[['Lucky Bear','lucky-bear.html','лаки бир'],['1win','1win.html','1вин 1 вин 1 win одинвин ванвин'],['Vavada','vavada.html','вавада']]
const rootURL=new URL('../',document.currentScript.src)
const savable=[...brands.map(a=>[...a,a[1].split('.')[0]]),...gamePages]
const records=[...brands,['Фриспины в казино','index.html#catalog','бонусы депозит регистрация'],['Калькулятор отыгрыша','calculator.html','оборот вейджер'],['Частые вопросы','index.html#faq','fs помощь'],...gamePages]
function render(target,items,empty){
 target.replaceChildren()
 if(!items.length){let p=document.createElement('p');p.textContent=empty;target.append(p)}
 for(let [name,path] of items){
  let a=document.createElement('a');a.textContent=name;a.href=new URL(path,rootURL).href
  a.onclick=e=>{modal.close();if($('.hero')&&path.includes('#')){e.preventDefault();let h=path.split('#')[1];location.hash=h}}
  target.append(a)
 }
}
$('#search').onclick=()=>{
 show('Поиск по справочнику')
 let input=document.createElement('input'), list=document.createElement('div')
 input.type='search';input.placeholder='Бренд, игра или раздел';input.setAttribute('aria-label',input.placeholder)
 inside.append(input,list);input.focus()
 input.oninput=()=>render(list,records.filter(r=>r.join(' ').toLowerCase().includes(input.value.toLowerCase().trim())),'Совпадений нет. Попробуйте другое название.')
 input.oninput()
}
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem('spinlist.favs')||'[]'))}catch{}
saved.delete('kent')
function refresh(){
 $('#saved i').hidden=!saved.size
 all('.save').forEach(el=>{
  let on=saved.has(el.dataset.save)
  el.setAttribute('aria-pressed',String(on))
  el.setAttribute('aria-label',(on?'Убрать из избранного ':'Сохранить ')+savable.find(r=>r[3]===el.dataset.save)[0])
 })
}
refresh()
all('.save').forEach(el=>el.onclick=()=>{
 const id=el.dataset.save
 if(saved.has(id))saved.delete(id);else saved.add(id)
 try{localStorage.setItem('spinlist.favs',JSON.stringify([...saved]))}catch{}
 refresh()
})
$('#saved').onclick=()=>{
 show('Избранное')
 render(inside,savable.filter(r=>saved.has(r[3])),'Пока пусто. Нажмите на закладку в карточке, чтобы сохранить разбор на этом устройстве.')
}
all('[data-filter]').forEach(btn=>btn.onclick=()=>{
 all('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
 all('.card').forEach(x=>x.hidden=btn.dataset.filter!=='all'&&btn.dataset.filter!==x.dataset.type)
})
const rail=$('.rail')
if(rail){
 let [prev,next]=all('.arrows button')
 function sync(){prev.disabled=rail.scrollLeft<2;next.disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<2}
 rail.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(rail);sync()
 ;[prev,next].forEach((el,i)=>el.onclick=()=>rail.scrollBy({left:(i?1:-1)*($('.tile').offsetWidth+parseFloat(getComputedStyle(rail).columnGap))*2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}))
}
if($('#calculator')){
 const inputs=all('.inputs input'),fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 function calc(){
  let valid=inputs.every(x=>x.validity.valid),[v,m,p]=inputs.map(x=>x.valueAsNumber)
  $('output').textContent=valid?fmt(v*m*100/p)+' ₽':(p===0?'Нет зачёта':'Проверьте ввод')
  $('#formula').textContent=valid?fmt(v)+' ₽ × '+fmt(m)+' ÷ '+fmt(p)+'%':(p===0?'Ставки в этой игре не учитываются.':'Сумма и вейджер от 0, зачёт больше 0 и до 100%.')
 }
 inputs.forEach(x=>x.oninput=calc)
 $('#reset').onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);calc()};calc()
}
const phaseButtons=all('[data-step]')
if(phaseButtons.length){
 const display=n=>{
  phaseButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(n===j)))
  all('.frame').forEach((el,j)=>el.hidden=n!==j)
  $('#example small').textContent='0'+(n+1)+' / 03'
 }
 phaseButtons.forEach((b,j)=>b.onclick=()=>display(j))
 display(0)
}

if(location.protocol!=='file:'){
 const clean=a=>{if(a.origin===location.origin && a.pathname.endsWith('/index.html')) a.pathname=a.pathname.slice(0,-10)}
 all('a[href]').forEach(clean)
 new MutationObserver(()=>inside.querySelectorAll('a[href]').forEach(clean)).observe(inside,{childList:true,subtree:true})
}


// Local archive previews have no web server to resolve directory indexes.
if(location.protocol==='file:'){
 const localIndex=a=>{if(a.protocol==='file:' && a.pathname.endsWith('/')) a.pathname+='index.html'}
 all('a[href]').forEach(localIndex)
 const dialog=document.querySelector('dialog:not(#age-gate)')
 if(dialog)new MutationObserver(()=>dialog.querySelectorAll('a[href]').forEach(localIndex)).observe(dialog,{childList:true,subtree:true})
}
