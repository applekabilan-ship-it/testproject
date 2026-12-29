const colors=[
 ["#ff9157","#ffd890","#208d94","#104158"],
 ["#8397c8","#ffb297","#525786","#242547"],
 ["#76cdd3","#ffe5a8","#36998b","#104e51"],
 ["#e77a73","#ffcf9a","#b24c50","#592840"]
];
export default function Art({seed}:{seed:number}){
 const [sky,light,water,ink]=colors[seed%4];
 const id="sky"+seed;
 return <svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice" aria-hidden>
 <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={light}/></linearGradient></defs>
 <path fill={'url(#'+id+')'} d="M0 0H600V340H0Z"/>
 <circle cx={seed%2?190:395} cy="129" r="69" fill="#fff1bc"/>
 <path fill={water} opacity=".6" d="M0 183Q135 110 250 191T600 125V300H0"/>
 {seed%3===0?<g fill={ink}>
 <path d="M423 219L434 82H461L475 219M425 82V74H469V82M434 72V51H461V72M426 51L448 33L469 51"/>
 <path fill="#ffedc4" d="M433 101H463L466 129H431M429 156H469L471 184H426M438 56H457V70H438"/>
 </g>:seed%3===1?<g fill={ink}>{Array.from({length:19},(_,i)=><rect key={i} x={i*34} y={110+i*71%87} width="32" height="120"/>)}<path d="M340 210V79L380 40V210"/></g>:
 <g fill={ink}>{[0,1,2,3,4,5,6].map(i=><path key={i} transform={'translate(423 '+(61+i*22)+') scale('+(1+i*.16)+',1)'} d="M-36 23L-26 4L-30 0H30L26 4L36 23M-10 8H10V21H-10" fillRule="evenodd"/>)}</g>}
 <path fill={water} d="M0 208H600V340H0Z"/>
 <g fill={light} opacity=".65">{Array.from({length:22},(_,i)=><rect key={i} x={i*137%575} y={214+i*17%115} height="2" width={20+i*37%89}/>)}</g>
 <path fill={ink} d="M0 340V256Q110 240 320 340M600 340V201L440 207Q545 237 600 247"/>
 <g transform={'translate('+(seed%2?310:190)+' 246)'}><path fill={ink} d="M-43 0H44L25 14H-28M0 -68H3V2H0"/><path fill="#fff0cf" d="M-4 -64L-37 -5H-4M7 -51V-6H33"/></g>
 <path stroke={ink} strokeWidth="3" fill="none" d="M90 71q12 -3 19 8q6 -12 19 -12M141 49q7 0 13 6q4 -8 13 -8M265 113q9 -3 15 5q6 -9 14 -8"/>
 </svg>
}