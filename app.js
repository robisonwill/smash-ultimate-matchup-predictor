'use strict';
(() => {
  const rows=globalThis.SMASH_DATA, model=globalThis.SmashModel;
  const $=id=>document.getElementById(id), red='#c3343d',blue='#326cb3',green='#20805c',gray='#8b94a1';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=v=>v.toFixed(4), pct=v=>v.toFixed(1)+'%';
  if (!Array.isArray(rows) || rows.length<2 || !model) { $('data-status').textContent='Saved data failed to load. Reload the page.'; return; }
  const byName=new Map(rows.map(r=>[r.Character,r]));
  $('data-status').textContent=`${rows.length} characters · Saved data · No scraping`;
  const card=r=>`<img class="portrait" src="${esc(r.portrait)}" alt="${esc(r.Character)} portrait"><h2>${esc(r.Character)}</h2>${r.Custom_Character?'<p class="legend">Custom character · Hardcoded stats</p>':''}<dl class="stats"><div><dt>Average DPS</dt><dd>${num(r['Average DPS'])}</dd></div><div><dt>Offensive power</dt><dd>${num(r.Offense_Score)}</dd></div><div><dt>Non-attack power</dt><dd>${num(r.Non_Attack_Score)}</dd></div></dl>`;
  for (const id of ['fighter-a','fighter-b','roster-character']) $(''+id).innerHTML=rows.map(r=>`<option>${esc(r.Character)}</option>`).join('');
  $('fighter-a').value='Mario';$('fighter-b').value='Luigi';$('roster-character').value='Mario';
  const selection=id=>byName.get($(id).value);
  function updateDuel(){ $('card-a').innerHTML=card(selection('fighter-a'));$('card-b').innerHTML=card(selection('fighter-b'));$('duel-results').replaceChildren(); }
  function updateRoster(){ $('roster-card').innerHTML=card(selection('roster-character'));$('roster-results').replaceChildren(); }
  for(const id of ['fighter-a','fighter-b']) $(id).addEventListener('change',updateDuel);
  $('roster-character').addEventListener('change',updateRoster);
  $('swap').addEventListener('click',()=>{ const a=$('fighter-a').value;$('fighter-a').value=$('fighter-b').value;$('fighter-b').value=a;updateDuel(); });
  for(const mode of ['duel','roster']) $(mode+'-tab').addEventListener('click',()=>{for(const name of ['duel','roster']) {$(name+'-tab').classList.toggle('active',name===mode);$(name+'-tab').setAttribute('aria-pressed',String(name===mode));$(name+'-panel').hidden=name!==mode;}});
  function legend(items){return `<div class="legend">${items.map(([name,color])=>`<span><i class="dot" style="background:${color}"></i>${esc(name)}</span>`).join('')}</div>`;}
  function bars(title,labels,series){
    const max=Math.max(1.4,...series.flatMap(s=>s.values))*1.14,w=500,h=290,top=18,bottom=52,left=42,right=12,plotH=h-top-bottom,plotW=w-left-right;
    let svg='';for(let i=0;i<=4;i++){const v=max*i/4,y=top+plotH-v/max*plotH;svg+=`<line class="grid" x1="${left}" y1="${y}" x2="${w-right}" y2="${y}"/><text x="${left-7}" y="${y+4}" text-anchor="end">${v.toFixed(1)}</text>`;}
    const y1=top+plotH-plotH/max;svg+=`<line class="benchmark" x1="${left}" y1="${y1}" x2="${w-right}" y2="${y1}"/>`;
    labels.forEach((label,i)=>{const group=plotW/labels.length,barW=Math.min(44,group*.28),cx=left+group*(i+.5);series.forEach((s,j)=>{const value=s.values[i],height=value/max*plotH,x=cx+(j-(series.length-1)/2)*(barW+4)-barW/2,y=top+plotH-height;svg+=`<rect x="${x}" y="${y}" width="${barW}" height="${height}" rx="2" fill="${s.color}"><title>${esc(s.name)} — ${esc(label)}: ${value.toFixed(4)}</title></rect><text class="value" text-anchor="middle" x="${x+barW/2}" y="${y-6}">${value.toFixed(2)}</text>`;});svg+=`<text text-anchor="middle" x="${cx}" y="${h-25}">${esc(label)}</text>`;});
    return `<article class="chart"><h3>${esc(title)}</h3><svg role="img" aria-label="${esc(title)}" viewBox="0 0 ${w} ${h}">${svg}</svg>${legend(series.map(s=>[s.name,s.color]))}<p>Normalized scores. Dashed line = roster benchmark of 1.</p></article>`;
  }
  $('start-duel').addEventListener('click',()=>{
    const a=selection('fighter-a'),b=selection('fighter-b');
    if(a.Character===b.Character){$('duel-results').innerHTML='<p class="warning" role="alert">Choose two different characters for a duel.</p>';return;}
    const r=model.compare(a,b),winner=byName.get(r.Winner),p=r.Character_Advantage_Pct;
    $('duel-results').innerHTML=`<div class="result-banner">${winner?`<img class="winner-portrait" src="${esc(winner.portrait)}" alt="${esc(winner.Character)}">`:''}<h2>${r.Winner==='Tie'?'Even matchup':`Predicted winner: ${esc(r.Winner)}`}</h2><p>Margin: ${r.Margin_Pct.toFixed(1)} percentage points</p><div class="advantage"><span style="width:${p}%;background:${red}">${pct(p)}</span><span style="width:${100-p}%;background:${blue}">${pct(100-p)}</span></div>${legend([[a.Character,red],[b.Character,blue]])}<p>Model-based matchup advantages, not validated win probabilities.</p></div><div class="charts">${bars('Character Power Comparison',['Offense','Non-attack'],[{name:a.Character,color:red,values:[a.Offense_Score,a.Non_Attack_Score]},{name:b.Character,color:blue,values:[b.Offense_Score,b.Non_Attack_Score]}])}${bars('Non-Attack Category Comparison',['Survivability','Mobility','Defense','Utility'],[a,b].map((r,i)=>({name:r.Character,color:i?blue:red,values:['Survivability_Score','Mobility_Score','Defense_Score','Utility_Score'].map(k=>r[k])})))}</div>`;
  });
  let currentResults=[];
  function donut(s){
    const total=s.Wins+s.Losses+s.Ties,values=[s.Wins,s.Losses,s.Ties],colors=[green,red,gray],circ=2*Math.PI*72;let offset=0;
    const segments=values.map((v,i)=>{const len=v/total*circ;const path=`<circle cx="140" cy="110" r="72" fill="none" stroke="${colors[i]}" stroke-width="28" stroke-dasharray="${len} ${circ-len}" stroke-dashoffset="${-offset}" transform="rotate(-90 140 110)"><title>${['Wins','Losses','Ties'][i]}: ${v}</title></circle>`;offset+=len;return path;}).join('');
    return `<article class="chart"><h3>Roster Performance</h3><svg role="img" aria-label="${s.Wins} wins, ${s.Losses} losses, ${s.Ties} ties" viewBox="0 0 500 230">${segments}<text x="140" y="108" text-anchor="middle" style="font-size:28px;font-weight:750;fill:#192130">${total}</text><text x="140" y="130" text-anchor="middle">matchups</text>${values.map((v,i)=>`<rect x="265" y="${62+i*42}" width="10" height="10" fill="${colors[i]}"/><text x="285" y="${72+i*42}">${['Wins','Losses','Ties'][i]}: ${v} (${pct(v/total*100)})</text>`).join('')}</svg><p>Each opponent is compared once. Ties count as half a favorable matchup.</p></article>`;
  }
  function bestWorst(results){
    const selected=[...results.slice(0,5),...results.slice(-5)].filter((r,i,all)=>all.findIndex(x=>x.Opponent===r.Opponent)===i),height=selected.length*31+52;
    return `<article class="chart"><h3>Five Best & Five Worst Matchups</h3><svg role="img" aria-label="Best and worst matchup advantage percentages" viewBox="0 0 500 ${height}"><line class="benchmark" x1="340" y1="8" x2="340" y2="${height-30}"/>${selected.map((r,i)=>{const p=r.Character_Advantage_Pct,y=i*31+10;return `<text x="175" y="${y+15}" text-anchor="end">${esc(r.Opponent)}</text><rect x="185" y="${y}" height="22" width="${p*3.1}" rx="2" fill="${r.Winner==='Tie'?gray:p>50?green:red}"><title>${esc(r.Opponent)}: ${pct(p)}</title></rect><text class="value" x="${190+p*3.1}" y="${y+15}">${pct(p)}</text>`;}).join('')}<text x="185" y="${height-5}">0%</text><text x="340" y="${height-5}" text-anchor="middle">50%</text><text x="495" y="${height-5}" text-anchor="end">100%</text></svg><p>Advantage for the selected character. Dashed line = even matchup.</p></article>`;
  }
  $('analyze-roster').addEventListener('click',()=>{
    const a=selection('roster-character'),{results,summary:s}=model.againstRoster(a,rows);currentResults=results;
    $('roster-results').innerHTML=`<div class="summary">${[['Wins',s.Wins],['Losses',s.Losses],['Ties',s.Ties],['Favorable matchups',pct(s.Favorable_Pct)]].map(([label,v])=>`<div class="metric"><strong>${v}</strong><span>${label}</span></div>`).join('')}</div><div class="charts">${donut(s)}${bestWorst(results)}</div><div class="table-box"><div class="table-heading"><h3>${esc(a.Character)} vs. the roster</h3><button id="download-results" class="secondary">Download results CSV</button></div><div class="table-scroll"><table><caption class="legend">${results.length} opponents, sorted by matchup advantage</caption><thead><tr><th>Opponent</th><th>Advantage</th><th>Predicted result</th></tr></thead><tbody>${results.map(r=>`<tr class="${r.Winner==='Tie'?'':r.Winner===a.Character?'favorable':'unfavorable'}"><td>${esc(r.Opponent)}</td><td>${pct(r.Character_Advantage_Pct)}</td><td>${r.Winner==='Tie'?'Tie':r.Winner===a.Character?'Win':'Loss'}</td></tr>`).join('')}</tbody></table></div></div>`;
    $('download-results').addEventListener('click',()=>{const quote=s=>'"'+String(s).replace(/"/g,'""')+'"';const keys=Object.keys(currentResults[0]);const csv=[keys.map(quote).join(','),...currentResults.map(r=>keys.map(k=>quote(r[k])).join(','))].join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download=a.Character.replace(/[^a-z0-9]/gi,'_')+'_matchups.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  });
  updateDuel();updateRoster();
})();
