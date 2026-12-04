const housingSort=new Intl.Collator('ru',{sensitivity:'base',numeric:true,ignorePunctuation:true});
const housingKey=name=>name.replace(/^(?:(?:жк|ак|жилой комплекс|апарт-комплекс|апартаментный комплекс|апарт-отель|клубный дом)\s+)+/iu,'').replace(/^[«"„]+/u,'');
const housingRegions=[
  {id:'crimea',name:'Крым',projects:housingProjects},
  {id:'north-caucasus',name:'Курорты Северного Кавказа',projects:[]},
  {id:'krasnodar',name:'Курорты Краснодарского края',projects:[]},
  {id:'altai',name:'Курорты Алтая',projects:[]}
];
const housingNorm=text=>text.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[«»"]/g,'');
function housingUrl(region,city='',project=''){
  return 'buildings/'+region.id+(city?'/'+encodeURIComponent(city):'')+(project?'/'+project:'');
}
function housingCatalog(key='',city='',project=''){
  if(!key)return title('Новостройки','Выберите регион')+'<div class="stack">'+housingRegions.map(r=>link(r.name+(r.projects.length?'':' · пока без объектов'),housingUrl(r))).join('')+'</div>';
  const region=housingRegions.find(r=>r.id===key);
  if(!region)return housingView(decodeURIComponent(key),city);
  if(!region.projects.length)return link('‹ Все регионы','buildings','back')+title(region.name,'Новостройки')+'<p>В этом разделе пока нет комплексов.</p>';
  return housingView(decodeURIComponent(city),project,false,region);
}
function housingView(city='',id='',overlay=false,region=housingRegions[0]){
  const housingCities=[...new Set(region.projects.map(item=>item.city))].sort(housingSort.compare);
  const go=(label,c='',p='',cls='button')=>overlay?
    '<button type="button" class="'+cls+'" data-city="'+esc(c)+'" data-project="'+esc(p)+'">'+esc(label)+'</button>':
    link(label,housingUrl(region,c,p),cls);
  const items=region.projects.filter(x=>x.city===city);
  const project=items.find(x=>x.id===id);
  if(project){
    const pairs=[['Корпуса и этажность',project.scale],['Инфраструктура',project.infra],['Управление',project.mgmt]].filter(([,v])=>v);
    const description=project.summary||pairs.map(([label,value])=>label+' — '+value).join('. ')||'Описание в таблице пока не заполнено.';
    return go('‹ '+city,city,'','back')+title(project.name,city)+
      '<article class="card reading"><p>'+esc(description)+'</p>'+
      (project.site?'<p><a class="button primary" href="'+esc(project.site)+'" target="_blank" rel="noopener noreferrer">Открыть сайт из таблицы</a></p>':'<p class="muted">Официальный сайт в таблице не указан.</p>')+
      (pairs.length?'<details><summary>Характеристики</summary>'+pairs.map(([k,v])=>'<p><b>'+esc(k)+'</b><br>'+esc(v)+'</p>').join('')+'</details>':'')+
      (project.note?'<details><summary>Что уточнить</summary><p>'+esc(project.note)+'</p></details>':'')+'</article>';
  }
  const inCity=items.length>0;
  const byName=(a,b)=>housingSort.compare(housingKey(a.name),housingKey(b.name))||housingSort.compare(a.city,b.city);
  const row=(text,c,id='',sub='')=>'<div class="housing-row" data-match="'+esc(housingNorm(text+' '+sub))+'">'+go(text,c,id,'button')+(sub?'<small>'+esc(sub)+'</small>':'')+'</div>';
  const allProjects=[...(inCity?items:region.projects)].sort(byName);
  return (inCity?go('‹ Все города','','','back'):overlay?'':link('‹ Все регионы','buildings','back'))+title(inCity?city:region.name,inCity?'Комплексов в таблице · '+items.length:'Справочник брокера')+
    '<label class="field">'+(inCity?'Найти комплекс':'Найти город или комплекс')+'<input type="search" data-housing-search></label>'+
    (!inCity?'<h2 data-city-heading>Города и посёлки</h2><div class="grid">'+housingCities.map(c=>row(c,c)).join('')+'</div>':'')+
    '<section data-project-results '+(inCity?'':'hidden')+'><h2>Комплексы</h2><div class="grid">'+allProjects.map(x=>row(x.name,x.city,x.id,inCity?'':x.city)).join('')+'</div></section><p data-no-hits hidden>Совпадений нет.</p>';
}
document.addEventListener('input',event=>{
  if(!event.target.matches('[data-housing-search]'))return;
  const root=event.target.closest('main,dialog'),q=housingNorm(event.target.value.trim());
  const projects=root.querySelector('[data-project-results]'),heading=root.querySelector('[data-city-heading]');
  if(heading)projects.hidden=!q;
  let visible=0;
  for(const row of root.querySelectorAll('.housing-row')){
    row.hidden=!row.dataset.match.includes(q);
    if(!row.hidden&&!row.closest('[hidden]'))visible++;
  }
  if(heading)heading.hidden=!heading.nextElementSibling.querySelector('.housing-row:not([hidden])');
  root.querySelector('[data-no-hits]').hidden=visible>0;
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
