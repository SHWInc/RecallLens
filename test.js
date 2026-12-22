const {train,grams} = require("./model");
const {samples,topics} = require("./data");
const assert = require("node:assert/strict");
const test = require("node:test");
const predict = train(samples);
test("normalizes width and case",()=>assert.deepEqual(grams("ＡＢＣ"),grams("abc")));
test("no duplicate prompts",()=>assert.equal(new Set(samples.map(x=>x.text)).size,samples.length));
test("abstain on empty and unrelated input",()=>{
  for(const s of ["","！","今天下雨吗"]) assert.equal(predict(s).label,null);
});
test("ambiguous evidence",()=>assert.equal(train([{text:"木板",label:"A"},{text:"木板",label:"B"}])("木板").label,null));
test("cosine ranking and bounds",()=>{
  for(const row of samples){
    const {hits}=predict(row.text);
    assert.ok(Math.abs(hits[0].score-1)<1e-10);
    assert.ok(hits.length<=3 && hits.every((h,i)=>h.score>0 && (!i || hits[i-1].score>=h.score)));
  }
});
test("unseen queries",()=>{
  const queries=["求抛物线在给定区间上的最小值","对数函数的真数有什么限制","利用诱导公式化简负角","滑块滑上水平传送带后，摩擦力方向如何判断？","小木块何时滑离长木板","如何用隔离法求细线张力"];
  queries.forEach((s,i)=>assert.equal(predict(s).label,topics[i][0]));
});
