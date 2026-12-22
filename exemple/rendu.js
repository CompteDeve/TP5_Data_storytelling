// Illustration de mise en page sur un instantané fixe du RGPH 2023.
// Les deux indices de couleur sont déjà présents dans chaque géométrie.
const $=s=>document.querySelector(s)
const fmt=(v,n=2)=>v.toLocaleString('fr-FR',{minimumFractionDigits:n,maximumFractionDigits:n})
const palette=['#e2f3ed','#a5dfcd','#55b6b3','#257b96','#163858']
const limites=[[18.12,22.064,26.008,29.952,33.896,37.84],[18.12,19.418,22.542,24.772,30.3,37.84]]
const rayon=d3.scaleSqrt([0,140000],[0,29])
export async function afficher(recit){
 const geo=rembobinerPourD3(await d3.json('instantane.geojson'))
 const ville=f=>f.properties.adm1_name.startsWith('Nouakchott')
 const zoom={...geo,features:geo.features.filter(ville)}
 const titres=recit?['1 · Chômage','2 · Emploi','3 · Occupation']:['Intervalles égaux','Quantiles']
 $('#link').href=recit?'partie1.html':'partie2.html'
 $('#link').textContent=recit?'← CARTE':'RÉCIT →'
 titres.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>dessin(i);$('nav').append(b)})
 function dessin(i){
  document.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  const m=recit?i:0,k=recit?0:i
  const champ=['taux_chomage_14_64','occupes_14_64','taux_occupation_14_64'][m]
  const val=p=>m===1?fmt(p[champ],0):fmt(p[champ])+' %'
  $('h1').textContent=['Le chômage est deux fois plus élevé en Adrar qu’en Inchiri','Nouakchott Sud compte près de 138 000 personnes en emploi','En Inchiri, plus de la moitié des 14–64 ans travaillent'][m]
  $('#sub').textContent=['Part des chômeurs parmi les actifs de 14 à 64 ans, en % • Mauritanie, 2023','Personnes en emploi de 14 à 64 ans, en nombre • Mauritanie, 2023','Part des personnes en emploi parmi tous les 14–64 ans, en % • Mauritanie, 2023'][m]
  $('#note').textContent=['Le taux national est de 26,43 %. Il porte sur les actifs, y compris les personnes en recherche d’emploi.','La surface des disques représente les effectifs. Les trois wilayas de la capitale sont détaillées dans le carton.','Le taux national d’occupation est de 36,22 %. Son dénominateur inclut les inactifs.'][m]
  const teinte=d3.scaleSequential([28,57],d3.interpolateBuGn)
  const color=p=>m===1?'#e5ecec':m===2?teinte(p[champ]):palette[p.classes[k]]
  const bounds=limites[k]
  $('#key').innerHTML=m===1?'<h2>Personnes en emploi</h2><svg viewBox="0 0 300 84">'+[10000,50000,130000].map((v,j)=>'<circle fill="#116965" cx="'+(48+98*j)+'" cy="32" r="'+rayon(v)+'"/><text text-anchor="middle" x="'+(48+98*j)+'" y="80">'+fmt(v,0)+'</text>').join('')+'</svg>':m===2?'<h2>Occupation • échelle continue</h2><div style="height:18px;background:linear-gradient(to right,'+d3.range(28,58).map(teinte).join(',')+')"></div><div style="display:flex;justify-content:space-between"><span>28 %</span><span>57 %</span></div>':'<h2>'+['Intervalles égaux','Quantiles'][k]+' · chômage (%)</h2><small>Bornes en % • nombre de wilayas à droite</small>'+palette.map((c,j)=>'<div class="key"><i style="background:'+c+'"></i>['+fmt(bounds[j],3)+' – '+fmt(bounds[j+1],3)+(j===4?']':'[')+'<b>'+geo.features.filter(f=>f.properties.classes[k]===j).length+'</b></div>').join('')
  function carte(id,fc,extent){
   const svg=d3.select(id);svg.selectAll('*').remove()
   const chemin=d3.geoPath(d3.geoEqualEarth().fitExtent(extent,fc))
   for(const f of fc.features){
    const p=f.properties
    svg.append('path').attr('d',chemin(f)).attr('stroke','#718e96').attr('stroke-width',0.8).attr('fill',color(p)).append('title').text(p.adm1_name+' · '+val(p))
    if(m===1&&(id==='#city'||!ville(f))){
     const [x,y]=chemin.centroid(f)
     svg.append('circle').attr('cx',x).attr('cy',y).attr('r',rayon(p[champ])).attr('fill','#116965').attr('opacity',.78).attr('stroke','white')
    }
   }
   function annotation(f,x,y,nom){
    const [a,b]=chemin.centroid(f)
    svg.append('path').attr('d','M'+a+','+b+'L'+(x-6)+','+(y-5)).attr('stroke','#ae4823').attr('stroke-width',1.6)
    svg.append('circle').attr('cx',a).attr('cy',b).attr('r',3).attr('fill','#ae4823')
    ;[nom,val(f.properties)].forEach((t,j)=>svg.append('text').attr('x',x).attr('y',y+j*21).attr('stroke','white').attr('stroke-width',5).attr('paint-order','stroke').text(t))
   }
   if(id==='#city') ['Nord','Ouest','Sud'].forEach((n,j)=>annotation(fc.features.find(f=>f.properties.adm1_name.endsWith(n)),164,17+j*45,n))
   else {
    annotation(fc.features.find(f=>f.properties.adm1_name==='Adrar'),465,146,'Adrar')
    annotation(fc.features.find(f=>f.properties.adm1_name==='Inchiri'),21,179,'Inchiri')
   }
  }
  carte('#map',geo,[[55,12],[570,472]])
  carte('#city',zoom,[[4,5],[140,132]])
 }
 dessin(0)
}
