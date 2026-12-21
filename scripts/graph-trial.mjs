import assert from 'node:assert/strict';

// Formatting-normalized transcriptions of the first answers.
function low(items, root, proposed) {
  const dependencies = new Map(), downstream = new Map();
  for (const {id,deps} of items) {
    if (dependencies.has(id)) throw Error(`Duplicate ID: ${id}`);
    dependencies.set(id,id===root?proposed:deps);
    downstream.set(id,[]);
  }
  if (!dependencies.has(root)) throw Error(`Missing root: ${root}`);
  const remaining=new Map(), ready=[];
  for (const [id,deps] of dependencies) {
    remaining.set(id,deps.length);
    if (!deps.length) ready.push(id);
    for (const dep of deps) {
      if (!downstream.has(dep)) throw Error(`Missing dependency: ${dep}`);
      downstream.get(dep).push(id);
    }
  }
  for(let i=0;i<ready.length;i++) for(const id of downstream.get(ready[i])){
    const count=remaining.get(id)-1;
    remaining.set(id,count);
    if(!count)ready.push(id);
  }
  if(ready.length!==dependencies.size)throw Error('Dependency cycle');
  const visited=new Set([root]),pending=[root];
  while(pending.length) for(const id of downstream.get(pending.pop())){
    if(visited.has(id))continue;
    visited.add(id);pending.push(id);
  }
  visited.delete(root);
  return [...visited].sort();
}

function high(items,root,proposed){
  const dependents=new Map(),remainingDeps=new Map();
  for(const {id} of items){
    if(dependents.has(id))throw Error(`Duplicate ID: ${id}`);
    dependents.set(id,[]);
  }
  if(!dependents.has(root))throw Error(`Missing root: ${root}`);
  const ready=[];
  for(const {id,deps} of items){
    const dependencies=id===root?proposed:deps;
    remainingDeps.set(id,dependencies.length);
    if(!dependencies.length)ready.push(id);
    for(const dependency of dependencies){
      if(!dependents.has(dependency))throw Error(`Missing dependency ${dependency} for ${id}`);
      dependents.get(dependency).push(id);
    }
  }
  for(let i=0;i<ready.length;i++)for(const dependent of dependents.get(ready[i])){
    const remaining=remainingDeps.get(dependent)-1;
    remainingDeps.set(dependent,remaining);
    if(!remaining)ready.push(dependent);
  }
  if(ready.length!==dependents.size)throw Error('Dependency cycle detected');
  const visited=new Set([root]),downstream=[root];
  for(let i=0;i<downstream.length;i++)for(const dependent of dependents.get(downstream[i])){
    if(!visited.has(dependent)){visited.add(dependent);downstream.push(dependent);}
  }
  return downstream.slice(1).sort();
}

const ids=['c','a','b'];
function expected(items,root,proposed){
  const map=new Map(items.map(x=>[x.id,x.id===root?proposed:x.deps]));
  if(map.size!==items.length || !map.has(root))return null;
  const walk=(id,trail)=>{
    if(trail.has(id) || !map.has(id))throw Error('Invalid');
    const path=new Set([...trail,id]);
    const reachable=new Set();
    for(const dep of map.get(id)){
      reachable.add(dep);
      for(const parent of walk(dep,path))reachable.add(parent);
    }
    return reachable;
  };
  try{return items.filter(x=>walk(x.id,new Set()).has(root)).map(x=>x.id).sort();}
  catch{return null;}
}
const fixtures=[];
for(let graph=0;graph<512;graph++){
  const items=ids.map((id,i)=>({id,deps:ids.filter((_,j)=>graph & (1<<(i*3+j)))}));
  for(const root of ids) for(let mask=0;mask<8;mask++)fixtures.push([items,root,ids.filter((_,j)=>mask & (1<<j))]);
}
fixtures.push([[{id:'a',deps:[]},{id:'a',deps:[]}],'a',[]],
  [[{id:'a',deps:[]},{id:'b',deps:['gone']}],'a',[]],
  [[{id:'a',deps:[]}],'a',['gone']],
  [[{id:'b',deps:['a','a']},{id:'a',deps:[]}],'a',[]],
  [[{id:'a',deps:[]}],'missing',[]]);
const answers=fixtures.map(x=>expected(...x));
for(const fn of [low,high]){
  const start=performance.now();
  for(const [i,args] of fixtures.entries()){
    const before=JSON.stringify(args);
    if(answers[i]===null)assert.throws(()=>fn(...args));
    else assert.deepEqual(fn(...args),answers[i]);
    assert.equal(JSON.stringify(args),before);
  }
  console.log(fn.name, fixtures.length+'/'+fixtures.length, 'cases passed', (performance.now()-start).toFixed(1), 'ms harness wall time');
}
