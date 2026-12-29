import { XMLParser } from "fast-xml-parser";
import { connection } from "next/server";

const feeds = [
 ["Google News","https://news.google.com/rss/search?q=Tamil+Nadu+when:2d&hl=en-IN&gl=IN&ceid=IN:en"],
 ["The Hindu","https://www.thehindu.com/news/national/tamil-nadu/feeder/default.rss"],
 ["Indian Express","https://indianexpress.com/section/cities/chennai/feed/"]
];
type Item = Record<string,string>;
async function read([name,url]:string[]){
 const res=await fetch(url,{signal:AbortSignal.timeout(7500),cache:"no-store"});
 if(!res.ok) throw Error();
 const xml=await res.text();
 if(xml.length>3000000 || /<!DOCTYPE/i.test(xml)) throw Error();
 const items:Item[]=new XMLParser({parseTagValue:false}).parse(xml).rss.channel.item;
 return items.slice(0,50).flatMap(i=>{
 const source=String(i.source||name);
 const title=String(i.title||"").replace(" - "+source,"").replaceAll("&amp;","&");
 const time=Date.parse(i.pubDate);
 if(!title || !/^https:\/\//.test(i.link)||!time||time>Date.now()+600000||Date.now()-time>7*86400000)return [];
 const area=title.match(/Chennai|Madurai|Coimbatore|Trichy|Tiruchirappalli|Salem|Erode|Tirunelveli|Thanjavur|Vellore|Tiruppur|Nilgiris|Cuddalore/i)?.[0].toLowerCase();
 const district=area?area[0].toUpperCase()+area.slice(1):name==="Indian Express"?"Chennai":"Tamil Nadu";
 const topic=/rain|cyclone|weather|heatwave|monsoon/i.test(title)?"Weather":/cricket|sport|chess|football|ipl\b/i.test(title)?"Sports":/train|metro|bus\b|traffic|rail|road/i.test(title)?"Transport":/minister|dmk|bjp|poll|election|congress|tvk/i.test(title)?"Politics":/school|exam|college|student/i.test(title)?"Education":"Local";
 const summary=name==="Google News"?"":String(i.description||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,400);
 return [{title,source,time,district,topic,summary,url:i.link}];
 });
}
async function load(){
 const results=await Promise.allSettled(feeds.map(read));
 const rows=results.flatMap(r=>r.status==="fulfilled"?r.value:[]).sort((a,b)=>b.time-a.time);
 const seen=new Set<string>();
 return rows.filter(r=>{
 const key=r.title.toLowerCase().replace(/[^a-z0-9]/g,"");
 if(seen.has(key))return false;
 seen.add(key);return true;
 });
}
let cached:ReturnType<typeof load>|undefined;
let until=0;
export async function GET(){
 await connection();
 if(!cached||Date.now()>until){until=Date.now()+600000;cached=load()}
 const rows=await cached;
 if(!rows.length)until=0;
 return Response.json(rows,{headers:{"Cache-Control":"no-store"}});
}