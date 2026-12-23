const P=[[1,'Very important'],[2,'Important'],[3,'Less important'],[4,'Negligible']];
const S=['open','done','cancelled'],DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const f=(key,label,type='text',o={})=>({key,label,type,...o});
const title=f('title','Title','text',{required:true}),name=f('name','Name','text',{required:true});
const sel=(k,l,options,o)=>f(k,l,'select',{options,...o});
const ref=(k,l,table,o)=>f(k,l,'ref',{table,...o});
export {DAYS};
export const SCHEMA={
 tasks:['Task',[title,sel('area','Area',['personal','academic']),sel('priority','Priority',P,{def:2}),f('due_date','Due (blank = backlog)','date'),f('minutes','Minutes','number'),ref('subject_id','Subject','subjects'),ref('goal_id','Goal','goals'),ref('milestone_id','Milestone','milestones'),sel('status','Status',S)]],
 goals:['Goal',[title,sel('category','Category',['Professional skills','Technical skills','Communication','Entrepreneurship','Creative development','Fitness','Personal growth','Academic','Project','Other'],{def:'Personal growth'}),sel('horizon','Type',['open','yearly','monthly']),ref('parent_id','Part of yearly goal','goals',{filter:g=>g.horizon==='yearly'}),f('why','Why it matters','area'),f('success','Success looks like','area'),f('description','Description','area'),f('start_date','Start','date'),f('deadline','Deadline (optional)','date'),sel('status','Status',['active','paused','done','cancelled']),f('notes','Notes and links','area')]],
 milestones:['Milestone',[title,ref('goal_id','Goal','goals',{required:true}),f('due_date','Target date','date'),sel('status','Status',S)]],
 academic_items:['Academic item',[title,sel('kind','Kind',['assignment','exam','practical','project']),ref('subject_id','Subject','subjects'),f('due_date','Date due','date'),sel('priority','Priority',P,{def:2}),sel('status','Status',S),f('notes','Notes','area'),f('link','Link','url')]],
 subjects:['Subject',[name,ref('semester_id','Semester','semesters')]],
 semesters:['Semester',[name,f('start_date','Start','date'),f('end_date','End','date')]],
 timetable_slots:['Timetable slot',[title,sel('weekday','Day',DAYS.map((d,i)=>[i,d]),{def:1}),f('starts','Starts','time',{required:true}),f('ends','Ends','time',{required:true}),sel('kind','Kind',['class','lab','break','lunch','travel','personal'])]],
 weekly_reviews:['Review',[f('week_of','Week of','date',{required:true}),f('completed','What got done','area'),f('unfinished','What is unfinished','area'),f('changes','What to change','area')]]
};
