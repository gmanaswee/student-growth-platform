const pad=n=>String(n).padStart(2,'0');
export const today=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const utc=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};
export const daysUntil=(date,from=today())=>Math.round((utc(date)-utc(from))/864e5);
export const countdown=d=>{const n=daysUntil(d);return n===0?'Due today':n>0?`${n} day${n>1?'s':''} left`:`${-n} day${n<-1?'s':''} past`};
export const ratio=rows=>{const r=rows.filter(x=>x.status!=='cancelled');return {done:r.filter(x=>x.status==='done').length,total:r.length}};
