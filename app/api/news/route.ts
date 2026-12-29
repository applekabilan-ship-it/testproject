import { connection } from "next/server";
import { load } from "../../feeds";
let cached:ReturnType<typeof load>|undefined;
let until=0;
export async function GET(){
 await connection();
 if(!cached||Date.now()>until){until=Date.now()+600000;cached=load()}
 const rows=await cached;
 if(!rows.length)until=0;
 return Response.json(rows,{headers:{"Cache-Control":"no-store"}});
}