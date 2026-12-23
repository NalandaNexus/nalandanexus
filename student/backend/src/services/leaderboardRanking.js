export function rankEnrolled(enrollments,sums,{offset=0,limit=20,requestingUserId}={}){
 const points=new Map(sums.map(row=>[String(row._id),row.points]));
 const ids=[...new Set(enrollments.map(e=>String(e.userId)))];
 const ranked=ids.map(userId=>({userId,points:points.get(userId)||0})).sort((a,b)=>b.points-a.points||a.userId.localeCompare(b.userId));
 const entries=ranked.slice(offset,offset+limit).map((e,i)=>({...e,rank:offset+i+1}));
 const index=requestingUserId==null?-1:ranked.findIndex(e=>e.userId===String(requestingUserId));
 return {entries,total:ranked.length,currentUserEntry:index<0?null:{...ranked[index],rank:index+1}};
}
