import assert from 'node:assert/strict';
const low = n => Number.isInteger(n) && n >= 1 && n <= 365;
const medium = n => Number.isInteger(n) && n >= 1 && n <= 365;
for(const fn of [low, medium]){
const start=performance.now();
for(const [input,expected] of [[0,false],[1,true],[365,true],[366,false],['7',false],[null,false],[2.5,false],[NaN,false],[Infinity,false],[-1,false],[true,false],[30,true]])assert.equal(fn(input),expected);
console.log(fn.name,'12/12',performance.now()-start,'ms test runtime');
}
