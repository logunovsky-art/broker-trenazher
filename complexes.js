const housingSort=new Intl.Collator('ru',{sensitivity:'base',numeric:true,ignorePunctuation:true});
const housingKey=name=>name.replace(/^(?:(?:жк|ак|жилой комплекс|апарт-комплекс|апартаментный комплекс|апарт-отель|клубный дом)\s+)+/iu,'').replace(/^[«"„]+/u,'');
const housingRegions=[
  {id:'crimea',name:'Крым',projects:housingProjects},
  {id:'north-caucasus',name:'Кавказские Минеральные Воды (КМВ)',projects:kmvProjects},
  {id:'krasnodar',name:'Курорты Краснодарского края',projects:kubanProjects.filter(p=>!p.skiResort||p.skiResort==='Красная Поляна')},
  {id:'caucasus-mountains',name:'Горные курорты Северного Кавказа',projects:kubanProjects.filter(p=>p.skiResort&&p.skiResort!=='Красная Поляна')},
  {id:'altai',name:'Курорты Алтая',projects:resortProjects.filter(p=>p.city!=='Шерегеш')},
  {id:'new-territories',name:'Новые территории',projects:territoryProjects},
  {id:'sheregesh',name:'Шерегеш',projects:resortProjects.filter(p=>p.city==='Шерегеш')}
];
const crimeaAreas=[
  ['south','ЮБК','Ялта|Алушта|Алупка|Бондаренково|Виноградное (г.о. Алушта)|Виноградное (г.о. Ялта)|Восход|Гаспра|Гурзуф|Кацивели|Кореиз|Курпаты|Ливадия|Массандра|Ореанда|Отрадное|Партенит|Семидворье|Симеиз|Форос'],
  ['simf','Симферополь и окрестности','Симферополь|Ана-Юрт|Белоглинка|Краснолесье|Мирное|Молодёжное|Перевальное|Перово|Чистенькое'],
  ['sevastopol','Севастополь и окрестности','Севастополь|Орловка'],
  ['west','Евпатория, Саки и западное побережье','Евпатория|Саки|Заозёрное|Мирный|Николаевка|Новофёдоровка|Прибрежное|Фрунзе|Черноморское|Штормовое'],
  ['sudak','Судак и окрестности','Судак|Весёлое|Морское'],
  ['feodosia','Феодосия и окрестности','Феодосия|Береговое|Коктебель|Курортное|Орджоникидзе|Приморский'],
  ['east','Керчь и Щёлкино','Керчь|Щёлкино'],
  ['inland','Бахчисарай, Белогорск и Джанкой','Бахчисарай|Белогорск|Джанкой']
].map(([id,name,towns])=>({id,name,towns:towns.split('|')}));
const kmvAreas=[{"id": "georgievsk", "name": "Георгиевск", "towns": ["Георгиевск"]}, {"id": "essentuki", "name": "Ессентуки и окрестности", "towns": ["Ессентуки", "Ессентукская (станица, Предгорный м.о.)"]}, {"id": "zheleznovodsk", "name": "Железноводск и окрестности", "towns": ["Железноводск", "Железноводский (посёлок, Предгорный м.о.)", "Иноземцево (посёлок, г.о. Железноводск)"]}, {"id": "kislovodsk", "name": "Кисловодск", "towns": ["Кисловодск"]}, {"id": "lermontov", "name": "Лермонтов", "towns": ["Лермонтов"]}, {"id": "minvody", "name": "Минеральные Воды", "towns": ["Минеральные Воды"]}, {"id": "pyatigorsk", "name": "Пятигорск и окрестности", "towns": ["Пятигорск", "Этока (село, Предгорный м.о.)"]}];
const kubanAreas=[...new Set(housingRegions.find(r=>r.id==='krasnodar').projects.map(p=>p.market))].sort(housingSort.compare).map(name=>({
  id:'area-'+name,name,towns:[...new Set(kubanProjects.filter(p=>p.market===name).map(p=>p.city))]
}));
const housingNorm=text=>text.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[«»"]/g,'');
// Reviewed against the project's management field, description and notes in the supplied tables.
const hotelManaged=new Set([...kubanProjects.filter(p=>p.hotel==='да').map(p=>p.id),'e5fc176da720','17c4d3260d40','08634f1a769f','a7a0d397bb98','75a973957969','5c1cdff4986c','dc44a4a1b5ec','2d9a6123e8f9','20dc0b44df5c','c5d4575a43f2']);
const firstCoast=new Set([...kubanProjects.filter(p=>p.coast==='да').map(p=>p.id),'6c1038f5fc9f','039d5d33e7df','75a973957969','701cfb628528']);
const housingSelections=new Map();
function housingUrl(region,city='',project=''){
  return 'buildings/'+region.id+(city?'/'+encodeURIComponent(city):'')+(project?'/'+project:'');
}
let personalMarketPage='';
function marketShortcut(){
  const key='broker:crimea:private-page';
  const match=location.hash.match(/^#\/buildings\/crimea\/personal\/(page_[a-f0-9]{32})$/);
  if(match){
    personalMarketPage=match[1];
    history.replaceState(null,'','#/buildings/crimea');
    try{localStorage.setItem(key,personalMarketPage)}catch{}
  }
  try{personalMarketPage=localStorage.getItem(key)||personalMarketPage}catch{}
  if(!/^page_[a-f0-9]{32}$/.test(personalMarketPage))return '';
  return '<div class="card"><a class="button primary" target="_blank" rel="noopener noreferrer" href="https://chatgpt.com/space/'+personalMarketPage+'">Крым · Рейтинг новостроек ↗</a><p>Продажи по городам и отзывы покупателей · Личная сводка в ChatGPT</p><button type="button" class="minor" data-unpin-market>Убрать с устройства</button></div>';
}
document.addEventListener('click',e=>{
  if(!e.target.closest('[data-unpin-market]'))return;
  try{localStorage.removeItem('broker:crimea:private-page')}catch{}
  personalMarketPage='';
  render();
});
function housingCatalog(key='',city='',project=''){
  const skiPlaces=['Архыз','Белокуриха','Домбай','Красная Поляна','Манжерок','Шерегеш','Эльбрус'];
  if(!key)return title('Новостройки','Выберите направление')+marketShortcut()+'<div class="stack">'+housingRegions.map(r=>link(r.name+(r.projects.length?'':' · пока без объектов'),housingUrl(r))).join('')+link('Горнолыжные курорты','buildings/ski')+'</div>';
  if(key==='ski'){
    const resort=decodeURIComponent(city);
    if(!resort)return link('‹ Все направления','buildings','back')+title('Горнолыжные курорты')+'<div class="grid">'+skiPlaces.map(name=>link(name,'buildings/ski/'+encodeURIComponent(name))).join('')+'</div>';
    const matches=housingRegions.flatMap(r=>r.projects.filter(p=>p.skiResort===resort).map(p=>({p,r}))).sort((a,b)=>housingSort.compare(housingKey(a.p.name),housingKey(b.p.name)));
    return link('‹ Горнолыжные курорты','buildings/ski','back')+title(resort,'Горнолыжные курорты')+(matches.length?'<div class="grid">'+matches.map(({p,r})=>link(p.name,housingUrl(r,p.city,p.id))).join('')+'</div>':'<p>Комплексы этого курорта пока не добавлены.</p>');
  }
  const region=housingRegions.find(r=>r.id===key);
  if(!region)return housingView(decodeURIComponent(key),city);
  if(!region.projects.length){
    const place=decodeURIComponent(city);
    if(place)return link('‹ '+region.name,housingUrl(region),'back')+title(place,region.name)+'<p>Комплексы пока не добавлены.</p>';
    return link('‹ Все регионы','buildings','back')+title(region.name,'Выберите город или курорт')+'<div class="grid">'+(region.places||[]).map(name=>link(name,housingUrl(region,name))).join('')+'</div><p>Комплексы пока не добавлены.</p>';
  }
  if(key==='crimea'&&city==='personal'&&/^page_[a-f0-9]{32}$/.test(project))city=project='';
  return (key==='crimea'?marketShortcut():'')+housingView(decodeURIComponent(city),project,false,region);
}
function housingView(city='',id='',overlay=false,region=housingRegions[0]){
  const housingCities=[...new Set(region.projects.map(item=>item.city))].sort(housingSort.compare);
  const go=(label,c='',p='',cls='button')=>overlay?
    '<button type="button" class="'+cls+'" data-city="'+esc(c)+'" data-project="'+esc(p)+'">'+esc(label)+'</button>':
    link(label,housingUrl(region,c,p),cls);
  const items=region.projects.filter(x=>x.city===city);
  const project=items.find(x=>x.id===id);
  if(project){
    const pairs=[['Регион',project.region],['Адрес',project.address],['Первая береговая линия',project.coast],[project.skiResort?'До подъёмника':'До моря',project.distance],['Застройщик',project.developer],['Тип',project.kind],['Корпуса и этажность',project.scale],['Срок и стадия по таблице',project.stage],['Стадия по источнику',project.status],['Договор и эскроу по таблице',project.scheme],['Инфраструктура',project.infra],['Управление',project.mgmt]].filter(([,v])=>v);
    const description=project.summary||pairs.map(([label,value])=>label+' — '+value).join('. ')||'Описание в таблице пока не заполнено.';
    return go('‹ '+city,city,'','back')+title(project.name,city)+
      '<article class="card reading"><p>'+esc(description)+'</p>'+
      (project.listing?'<p><a class="button primary" href="'+esc(project.listing)+'" target="_blank" rel="noopener noreferrer">Карточка МОРЕИН</a></p>':project.site?'<p><a class="button primary" href="'+esc(project.site)+'" target="_blank" rel="noopener noreferrer">Открыть сайт из таблицы</a></p>':'<p class="muted">Официальный сайт в таблице не указан.</p>')+
      (pairs.length?'<details><summary>Характеристики</summary>'+pairs.map(([k,v])=>'<p><b>'+esc(k)+'</b><br>'+esc(v)+'</p>').join('')+'</details>':'')+
      (project.source?'<details><summary>Источник и дата</summary><p>'+esc(project.source)+'</p>'+(project.references||[]).map(([label,url])=>'<p><a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+'</a></p>').join('')+'</details>':'')+(project.note?'<details><summary>Что уточнить</summary><p>'+esc(project.note)+'</p></details>':'')+'</article>';
  }
  const inCity=items.length>0;
  const areas=region.id==='crimea'?crimeaAreas:region.id==='north-caucasus'?kmvAreas:region.id==='krasnodar'?kubanAreas:[];
  const area=areas.find(a=>a.id===city);
  const parent=areas.find(a=>a.towns.includes(city));
  const top=!inCity&&!area;
  const byName=(a,b)=>housingSort.compare(housingKey(a.name),housingKey(b.name))||housingSort.compare(a.city,b.city);
  const row=(text,c,id='',sub='')=>'<div class="housing-row" data-match="'+esc(housingNorm(text+' '+sub))+'">'+go(text,c,id,'button')+(sub?'<small>'+esc(sub)+'</small>':'')+'</div>';
  const allProjects=(inCity?items:region.projects.filter(x=>!area||area.towns.includes(x.city))).slice().sort(byName);
  const scope=(overlay?'call-':'catalog-')+region.id;
  const selection=housingSelections.get(scope)||{};
  const matches=x=>(!selection.hotel||hotelManaged.has(x.id))&&(!selection.coast||firstCoast.has(x.id));
  const filtered=allProjects.filter(matches);
  const active=selection.hotel||selection.coast;
  const toggle=(key,label)=>'<label><input type="checkbox" data-housing-filter="'+key+'"'+(selection[key]?' checked':'')+'> '+label+'</label>';
  const back=area?go('‹ '+region.name,'','','back'):inCity?go('‹ '+(parent?.name||region.name),parent?.id||'','','back'):overlay?'':link('‹ Все регионы','buildings','back');
  const locations=area?housingCities.filter(c=>area.towns.includes(c)):housingCities;
  const towns='<div class="grid">'+locations.map(c=>region.id==='new-territories'?row(c,c,'',region.projects.filter(p=>p.city===c).length+' ЖК'):row(c,c)).join('')+'</div>';
  return '<section data-housing-scope="'+scope+'" data-housing-top="'+top+'">'+back+title(inCity?city:area?.name||region.name,top?(region.id==='new-territories'?'Выберите город':region.id==='north-caucasus'?'Кавказские Минеральные Воды · выберите направление':'Выберите направление'):'Комплексов · '+allProjects.length)+
    '<label class="field">'+(inCity?'Найти комплекс':'Найти город, посёлок или ЖК')+'<input type="search" data-housing-search></label>'+
    '<div class="housing-filters">'+toggle('hotel','Управление отельером')+toggle('coast','Первая береговая линия')+'</div>'+
    (top?'<section data-directions '+(active?'hidden':'')+'>'+(areas.length?'<div class="grid">'+areas.map(a=>go(a.name,a.id)).join('')+'</div>':towns)+'</section>':'')+
    (area?'<details data-towns '+(active?'hidden':'')+'><summary>Выбрать город или посёлок</summary>'+towns+'</details>':'')+
    '<section data-project-results '+(top&&!active?'hidden':'')+'><h2>Комплексы</h2><div class="grid">'+allProjects.map(x=>'<div data-hotel="'+hotelManaged.has(x.id)+'" data-coast="'+firstCoast.has(x.id)+'" '+(matches(x)?'':'hidden')+'>'+row(x.name,x.city,x.id,inCity?'':x.city)+'</div>').join('')+'</div></section><p data-no-hits '+(active&&!filtered.length?'':'hidden')+'>По выбранным условиям совпадений нет.</p></section>';

}
document.addEventListener('input',event=>{
  const root=event.target.closest('[data-housing-scope]');
  if(!root||!event.target.matches('[data-housing-search],[data-housing-filter]'))return;
  const q=housingNorm(root.querySelector('[data-housing-search]').value.trim());
  const hotel=root.querySelector('[data-housing-filter="hotel"]').checked;
  const coast=root.querySelector('[data-housing-filter="coast"]').checked;
  housingSelections.set(root.dataset.housingScope,{hotel,coast});
  const filtering=Boolean(q||hotel||coast);
  const projects=root.querySelector('[data-project-results]');
  projects.hidden=root.dataset.housingTop==='true'&&!filtering;
  for(const menu of root.querySelectorAll('[data-directions],[data-towns]'))menu.hidden=filtering;
  let count=0;
  for(const item of projects.querySelectorAll('[data-hotel]')){
    item.hidden=(hotel&&item.dataset.hotel!=='true')||(coast&&item.dataset.coast!=='true')||!item.firstElementChild.dataset.match.includes(q);
    if(!item.hidden)count++;
  }
  root.querySelector('[data-no-hits]').hidden=projects.hidden||count>0;
});
function showHousingDialog(city='',id=''){
  const dialog=document.querySelector('#housingDialog');
  dialog.querySelector('.housing-content').innerHTML=housingView(city,id,true);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-open-housing],#housingDialog [data-city]');
  if(button)showHousingDialog(button.dataset.city||'',button.dataset.project||'');
});
