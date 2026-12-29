"use client";
import {useState,useEffect,useRef} from "react";
import {Bookmark,Search,MapPin,ChevronDown,ArrowLeft,ArrowRight,Share2,Newspaper,X,ExternalLink} from "lucide-react";
import {formatDistanceToNow} from "date-fns";
import Art from "./art";

type Story={title:string;source:string;topic:string;district:string;time:number;summary:string;url:string};
const all="Tamil Nadu";
export default function Home(){
 const [news,setNews]=useState<Story[]>([]),[saved,setSaved]=useState<Story[]>([]);
 const [only,toggle]=useState(false),[search,show]=useState(false);
 const [area,region]=useState(all),[topic,filter]=useState("All"),[q,query]=useState("");
 const [status,message]=useState("Loading headlines…");
 const [list,open]=useState<Story[]>([]),[index,move]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null),start=useRef(0);
 const [notice,tell]=useState("");
 useEffect(()=>{
 queueMicrotask(()=>{try{setSaved(JSON.parse(localStorage.getItem("namma.saved")||"[]"))}catch{}})
 async function refresh(){
 try{
 const data=await (await fetch(process.env.NEXT_PUBLIC_FEED_URL || "/api/news")).json();
 if(!data.length)throw Error();
 setNews(data);message("");
 }catch{message("Couldn’t refresh headlines. Showing available stories.")}
 }
 refresh();const timer=setInterval(refresh,600000);return ()=>clearInterval(timer);
 },[]);
 const rows=only?saved:news;
 const visible=rows.filter(s=>(area===all||s.district===area)&&(topic==="All"||topic===s.topic)&&[s.title,s.source,s.district].join(" ").toLowerCase().includes(q.toLowerCase()));
 function reset(){region(all);filter("All");query("");show(false)}
 function change(i:number){if(i>=0&&i<list.length){move(i);tell("");dialog.current?.scrollTo(0,0)}}
 function save(s:Story){
 const on=saved.some(a=>a.url===s.url);
 return <button className="save" aria-label={on?"Remove bookmark":"Bookmark story"} aria-pressed={on} onClick={()=>{
 const next=on?saved.filter(a=>a.url!==s.url):[s,...saved];
 setSaved(next);try{localStorage.setItem("namma.saved",JSON.stringify(next))}catch{alert("Bookmarks are available for this session only.")}
 }}><Bookmark size={19} fill={on?"currentColor":"none"}/></button>
 }
 const story=list[index];
 function meta(s:Story){return <small>{s.source} · {formatDistanceToNow(s.time,{addSuffix:true})}</small>}
 return <>
 <header><div><button className="brand" onClick={()=>{toggle(false);reset()}}><Newspaper/>Namma<span>News</span></button>
 <button aria-label="Search" onClick={()=>{show(!search);query("")}}>{search?<X/>:<Search/>}</button>
 <button aria-label="Saved stories" aria-pressed={only} onClick={()=>{toggle(!only);reset()}}><Bookmark fill={only?"currentColor":"none"}/></button></div></header>
 <main>
 {search&&<input autoFocus type="search" placeholder="Search headlines, places, publishers" value={q} onChange={e=>query(e.target.value)}/>}
 <section><h1>{only?"Saved stories":"Top stories"}</h1><label><MapPin size={17}/>{area}<ChevronDown size={16}/><select aria-label="District" value={area} onChange={e=>region(e.target.value)}>{Array.from(new Set([all,area,...rows.map(s=>s.district).sort()])).map(d=><option key={d}>{d}</option>)}</select></label></section>
 <nav>{["All","Local","Politics","Transport","Weather","Education","Sports"].map(t=><button key={t} aria-pressed={topic===t} onClick={()=>filter(t)}>{t}</button>)}</nav>
 {!only&&status&&<p role="status">{status}</p>}
 {!visible.length&&(only||!status)&&<p>{only&&!saved.length?"Tap the bookmark on a story to save it here.":"No matches."} <button onClick={()=>{toggle(false);reset()}}>View all news</button></p>}
 <div className="grid">{visible.map((s,i)=><article key={s.url}>
 <button className="card" onClick={()=>{open(visible);move(i);tell("");dialog.current?.showModal()}}>
 <div className="art"><Art seed={i}/></div>
 <div className="copy"><b>{s.topic} · {s.district}</b><h2>{s.title}</h2>{meta(s)}</div></button>{save(s)}
 </article>)}</div>
 </main>
 <dialog ref={dialog} onClose={()=>open([])} onKeyDown={e=>{if(e.key==="ArrowRight")change(index+1);if(e.key==="ArrowLeft")change(index-1)}}
 onTouchStart={e=>start.current=e.touches[0].clientY} onTouchEnd={e=>{
 const d=start.current-e.changedTouches[0].clientY,el=e.currentTarget;
 if(d>70&&el.scrollTop+el.clientHeight>=el.scrollHeight-2)change(index+1);
 if(d< -70&&el.scrollTop===0)change(index-1)
 }}>
 {story&&<>
 <section><button aria-label="Close reader" onClick={()=>dialog.current?.close()}><X/></button>{index+1} / {list.length}{save(story)}</section>
 <div className="art"><Art seed={index+12000}/></div>
 <div className="reader"><b>{story.topic} · {story.district}</b><h2>{story.title}</h2>{meta(story)}
 {story.summary&&<p>{story.summary}</p>}
 <section><a href={story.url} target="_blank" rel="noopener noreferrer">Read original <ExternalLink size={16}/></a>
 <button aria-label="Share" onClick={async()=>{try{if(navigator.share)await navigator.share({title:story.title,url:story.url});else{await navigator.clipboard.writeText(story.url);tell("Link copied")}}catch{tell("Sharing cancelled or unavailable")}}}><Share2/></button></section>{notice}
 <section><button disabled={!index} onClick={()=>change(index-1)}><ArrowLeft/> Previous</button><button disabled={index===list.length-1} onClick={()=>change(index+1)}>Next <ArrowRight/></button></section></div></>}
 </dialog></>
}
