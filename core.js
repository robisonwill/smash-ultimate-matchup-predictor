/* The same effective-offense formula used by compare_characters in the notebook. */
(function (root) {
  'use strict';
  function compare(a, b) {
    for (const row of [a,b]) {
      if (!row || !Number.isFinite(row.Offense_Score) || !Number.isFinite(row.Non_Attack_Score) || row.Offense_Score < 0 || row.Non_Attack_Score <= 0) throw new Error('Invalid saved character scores.');
    }
    const ea=a.Offense_Score/b.Non_Attack_Score, eb=b.Offense_Score/a.Non_Attack_Score;
    const pct=ea+eb===0?50:ea/(ea+eb)*100;
    return {Character:a.Character,Opponent:b.Character,Character_Advantage_Pct:pct,Opponent_Advantage_Pct:100-pct,Winner:Math.abs(pct-50)<=1e-9?'Tie':pct>50?a.Character:b.Character,Margin_Pct:Math.abs(2*pct-100)};
  }
  function againstRoster(a, rows) {
    const results=rows.filter(b=>b.Character!==a.Character).map(b=>compare(a,b));
    const wins=results.filter(r=>r.Winner===a.Character).length, ties=results.filter(r=>r.Winner==='Tie').length;
    return {results:results.sort((a,b)=>b.Character_Advantage_Pct-a.Character_Advantage_Pct),summary:{Wins:wins,Losses:results.length-wins-ties,Ties:ties,Favorable_Pct:results.length?(wins+0.5*ties)/results.length*100:0}};
  }
  const api={compare,againstRoster};
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  root.SmashModel=api;
})(globalThis);
