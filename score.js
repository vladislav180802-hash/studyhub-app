export const levels=['A1','A2','B1','B2','C1','C2'];
export const roundHalf=n=>Math.max(0,Math.min(9,Math.round(n*2)/2));
// IELTS publishes average anchors, not a complete universal conversion table.
// This interpolation is a rough practice-only model; endpoints are assumptions.
const anchors={reading:[[0,0],[15,5],[23,6],[30,7],[35,8],[40,9]],listening:[[0,0],[16,5],[23,6],[30,7],[35,8],[40,9]]};
export function rawBand(skill,raw){if(!anchors[skill]||!Number.isInteger(raw)||raw<0||raw>40)throw Error('Invalid raw score');const a=anchors[skill];for(let i=1;i<a.length;i++){if(raw<=a[i][0]){let [x0,y0]=a[i-1],[x1,y1]=a[i];return roundHalf(y0+(raw-x0)*(y1-y0)/(x1-x0));}}return 9;}
export function criterionBand(values){if(values.length!==4||values.some(v=>!Number.isFinite(v)||v<0||v>9||v*2%1!==0))return null;return roundHalf(values.reduce((a,b)=>a+b,0)/4);}
export function writingBand(a,b){const x=criterionBand(a),y=criterionBand(b);return x===null||y===null?null:roundHalf((x+2*y)/3);}
export function overallBand(values){return values.length===4&&values.every(v=>Number.isFinite(v)&&v>=0&&v<=9)?roundHalf(values.reduce((a,b)=>a+b,0)/4):null;}
export function nextLevel(level,correct){return Math.max(0,Math.min(5,level+(correct?1:-1)));}
export function skillLevel(items){if(!items.length)return null;const estimates=items.map(x=>Math.max(0,Math.min(5,x.level+(x.correct?0.5:-0.5))));return Math.max(0,Math.min(5,Math.round(estimates.reduce((a,b)=>a+b,0)/estimates.length)));}
export function diagnosticSummary(items){const skills={};for(const skill of ['grammar','vocabulary','reading','listening','writing','speaking']){const group=items.filter(x=>x.skill===skill);skills[skill]=skillLevel(group);}const checked=Object.values(skills).filter(x=>x!==null);return {skills,overall:checked.length?Math.round(checked.reduce((a,b)=>a+b,0)/checked.length):null};}
