const blind=process.argv.includes('--blind');
const {holdout}=await import(blind?'./blind.mjs':'./holdout.mjs');
import {extract} from '../extract.mjs';
import {writeFile} from 'node:fs/promises';
function evaluate(useModel) {
  let tp=0,fp=0,fn=0,tn=0,owner=0,due=0;
  const failures=[];
  for (const [i,row] of holdout.entries()){
    const [x]=extract(row.text,'2026-12-21',useModel);
    if(row.positive){
      if(x)tp++;else fn++;
      if(x?.owner===row.owner)owner++;
      if(x?.due===row.due)due++;
    } else if(x)fp++;else tn++;
    if(row.positive!==!!x || x && (row.owner!==x.owner || row.due!==x.due))
      failures.push({line:i+1,expected:row,actual:x||null});
  }
  const ratio=(a,b)=>Number((a/(b||1)).toFixed(4));
  return {tp,fp,fn,tn,precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn),
    falsePositiveRate:ratio(fp,fp+tn),owner:ratio(owner,tp+fn),due:ratio(due,tp+fn),failures};
}
const results={rules:evaluate(false),hybrid:evaluate(true)};
for(const [name,{failures,...scores}] of Object.entries(results))console.log(name,scores);
if(process.argv.includes('--save'))await writeFile(new URL('../evidence/benchmarks/'+(blind?'blind':'transfer')+'.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
