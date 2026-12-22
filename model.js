function grams(text) {
  const words = text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const counts = new Map();
  for (const word of words) {
    for (let i=0; i<word.length; i++) {
      for (const size of [2,3]) {
        if (i+size>word.length) continue;
        const token = word.slice(i,i+size);
        counts.set(token,(counts.get(token)||0)+1);
      }
    }
  }
  return counts;
}

function train(rows) {
  const docs = rows.map(row => ({...row, bag:grams(row.text)}));
  const df = new Map();
  for (const {bag} of docs)
    for (const term of bag.keys()) df.set(term,(df.get(term)||0)+1);

  function vector(bag) {
    const v = new Map();
    let norm = 0;
    for (const [term,n] of bag) {
      const weight = (1+Math.log(n))*(1+Math.log((docs.length+1)/((df.get(term)||0)+1)));
      v.set(term,weight);
      norm += weight*weight;
    }
    for (const [term,w] of v) v.set(term,w/Math.sqrt(norm));
    return v;
  }
  const index = docs.map(({bag,...row}) => ({...row,v:vector(bag)}));
  return text => {
    const query = vector(grams(text));
    const hits = index.map(({v,...row}) => {
      const shared = [...v.keys()].filter(t=>query.has(t));
      const contribution = t=>query.get(t)*v.get(t);
      const score = shared.reduce((sum,t)=>sum+contribution(t),0);
      return {...row,score,shared:shared.sort((a,b)=>contribution(b)-contribution(a))};
    }).filter(h=>h.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
    const votes = new Map();
    for (const h of hits) votes.set(h.label,(votes.get(h.label)||0)+h.score);
    const ranked = [...votes].sort((a,b)=>b[1]-a[1]);
    const uncertain = !hits.length || hits[0].score<0.12 ||
      ranked[0][1]-(ranked[1]?.[1]||0)<0.04;
    return {label:uncertain ? null : ranked[0][0], hits};
  };
}
if (typeof module !== "undefined") module.exports = {train,grams};
