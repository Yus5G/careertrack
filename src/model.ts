export const statuses=['Wishlist','Applied','Interview','Offer','Rejected','Withdrawn'] as const;
export type Status=typeof statuses[number];
export type Draft={company:string;role:string;status:Status;location:string;link:string;applied_date:string;deadline:string;notes:string};
export type Application=Draft&{id:string;demo:number;created_at:string;updated_at:string};
export const empty:Draft={company:'',role:'',status:'Wishlist',location:'',link:'',applied_date:'',deadline:'',notes:''};
export function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export const formatDate=(date:string)=>date?new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'—';
export function upcoming(rows:Application[]){return rows.filter(r=>r.deadline&&!['Rejected','Withdrawn'].includes(r.status)).sort((a,b)=>a.deadline.localeCompare(b.deadline))}
export const counts=(rows:Application[])=>statuses.map(status=>({status,n:rows.filter(r=>r.status===status).length}));
