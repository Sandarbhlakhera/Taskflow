const escapeRegex=(s)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

const BEFORE = '(?<![\\p{L}\\p{N}_.])';
const AFTER = '(?![\\p{L}\\p{N}_])';

export function findMentions(body,members){
    const text=body.toLowerCase();
    const firstNameCount={};
    for(const m of members){
        const first=m.name.toLowerCase().split(' ')[0];
        firstNameCount[first]=(firstNameCount[first]||0)+1;
    }

    const ids=[];
    for(const m of members){
        const full=m.name.toLowerCase();
        const first=full.split(' ')[0];
        const byFull=new RegExp(`${BEFORE}@${escapeRegex(full)}${AFTER}`, 'u');
        const byFirst=new RegExp(`${BEFORE}@${escapeRegex(first)}${AFTER}`, 'u');
        if(byFull.test(text)||(firstNameCount[first]===1&&byFirst.test(text))) ids.push(m.userId);
    }
    return ids;
}