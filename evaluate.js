const {train} = require("./model");
const {samples} = require("./data");
const results = samples.map(({text,label},i)=>{
  const classify = train(samples.filter((_,j)=>i!==j));
  return {text,label,prediction:classify(text).label};
});
const correct = results.filter(r=>r.label===r.prediction).length;
const skipped = results.filter(r=>!r.prediction).length;
console.log("# 逐题留一验证\n");
console.log(`共 ${results.length} 题，正确 ${correct}，误判 ${results.length-correct-skipped}，未分类 ${skipped}。未分类按未命中计入总数。\n`);
console.log("每轮删除当前题，重新计算其余题目的文档频率。样本来自同一自编题库，仅供调试。\n");
console.log("| 题目 | 标注 | 预测 |\n|---|---|---|");
for(const r of results) console.log(`| ${r.text} | ${r.label} | ${r.prediction || "待确认"} |`);
