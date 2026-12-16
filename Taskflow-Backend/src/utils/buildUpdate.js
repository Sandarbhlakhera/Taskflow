export function buildUpdate(map,data){
    const sets=[];
    const vals=[];
    for(const[key,col] of Object.entries(map)){
        if(data[key]!=undefined){
            vals.push(data[key]);
            sets.push(`${col}=$${vals.length+1}`);
        }
    }
    return {sets:sets.join(', '),vals};
}