/* Exercise matching is shared by trainer autocomplete and personal exercise search. */
((root)=>{
  const normalize=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/[^\p{L}\p{N}]/gu,'');
  function rawScore(name,query){const a=normalize(name),b=normalize(query);if(!b)return 1;if(b.length<2)return 0;if(a===b)return 1000;if(a.includes(b))return 800+(a.startsWith(b)?50:0)-Math.min(30,a.length-b.length);const grams=new Set(Array.from({length:Math.max(0,b.length-1)},(_,i)=>b.slice(i,i+2)));const pairs=[...grams].filter(g=>a.includes(g)).length;const overlap=[...new Set(b)].filter(c=>a.includes(c)).length;return overlap>=2&&overlap===new Set(b).size?650+pairs*2:pairs?400+pairs*10:overlap>=2?100+overlap:0;}
  function score(name,query){let value=rawScore(name,query);const n=normalize(name);for(const item of root.PACEFIT_FOUNDATION||[]){if(!n.startsWith(normalize(item.name)))continue;for(const alias of item.aliases||[])value=Math.max(value,Math.min(950,rawScore(alias,query)));}return value;}
  root.PacefitExerciseSearch={normalize,score,matches:(name,query)=>score(name,query)>0};
})(typeof window==='undefined'?globalThis:window);
