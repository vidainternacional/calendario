/** Láminas originales de trazo continuo, sin mapas de bits. */
function Tree({x,y,scale=1}:{x:number;y:number;scale?:number}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}>
  <path d="M-7 0Q-1-21-5-44L-22-62M7 0Q2-22 6-43L24-62M0-37V-86M0-63L-17-78M0-69L14-81M-23-62L-35-65M23-61L34-67M-15 2Q0-8 17 2"/>
  <path fill="currentColor" fillOpacity=".08" d="M-8-34C-26-29-35-37-33-46C-55-49-51-74-38-76Q-39-94-20-92Q0-119 20-93Q40-97 38-77C55-65 51-51 34-46Q32-29 8-35"/>
  {[-28,-14,0,14,28].map((n,i)=><g key={n} transform={`translate(${n} ${-75+(i%2)*21})`}><circle r="3.3" fill="currentColor"/><path d="M0-5q2-7 9-6q-3 6-9 6Z"/></g>)}
 </g>
}
function Cross(){return <path d="M-5 0V-53H-26V-63H-5V-85H5V-63H26V-53H5V0" fill="currentColor" fillOpacity=".14"/>}
function Dove(){return <path d="M-41 4Q-21 9-12-3Q-23-11-24-35Q-4-25 4-10Q14-25 32-30Q29-14 19-9Q27-14 31-8L39-7L30-3Q19 13 0 10L-27 20L-24 11Z M-16-21L-7-9M15-12L23-20M-8 4Q3 5 11-2"/>}
function Rays({n=24,r=64}:{n?:number;r?:number}){
 return <g opacity=".45" strokeWidth="1.25">{Array.from({length:n},(_,i)=><path key={i} transform={`rotate(${i*360/n})`} d={`M0 -${r}v-${i%2?5:11}`}/>)}</g>
}
function Scene({i}:{i:number}){
 switch(i){
 case 0:return <><path d="M32 71Q78 54 118 83Q156 55 204 71V143Q151 134 118 155Q76 133 32 143ZM118 83V155M26 78V151Q74 143 118 162Q167 144 211 151V78M47 53V32M37 43H57"/>
 {Array.from({length:6},(_,k)=><path key={k} transform={`translate(0 ${k*8})`} d="M45 81Q76 75 105 90M131 90Q142 84 151 83" strokeWidth="1.3"/>)}
 <circle cx="174" cy="61" r="37"/><circle cx="174" cy="61" r="31"/><path d="M154 55Q161 38 177 40M198 90L225 122Q232 124 230 115L204 85" strokeWidth="4"/></>
 case 1:return <><Tree x={65} y={150}/><Tree x={173} y={150} scale={1.1}/><path d="M58 138C94 145 89 122 66 124S50 108 73 109Q93 106 86 94M81 96L87 88L91 96Z"/><g transform="translate(118 34)"><Rays n={12} r={14}/><circle r="9"/></g></>
 case 2:return <><path d="M24 100Q120 120 216 100L190 137H51ZM50 103V78H190V103M43 78L64 59H175L197 78ZM71 59V42H169V59M61 42L83 29H159L179 42ZM39 114Q120 130 203 114M45 125Q120 138 198 125"/>{[0,1,2,3,4,5].map(k=><path key={k} d={`M${60+21*k} 86h13v11h-13Z`} fill="currentColor" fillOpacity=".25"/>)}{[143,152,161].map(y=><path key={y} d={`M18 ${y}q17-9 34 0t34 0t34 0t34 0t34 0t34 0`}/>)}{[25,44,197,217].map(x=><path key={x} d={`M${x} 29l-7 17m3 10l-7 17`}/>)}</>
 case 3:return <><path d="M21 92L120 41L219 92M31 97L120 51L209 97M46 90V150M194 90V150M120 5L124 19L137 22L124 25L120 38L116 25L103 22L116 19Z"/><circle cx="120" cy="100" r="33" strokeDasharray="2 5"/><path d="M77 110H163L149 134H91ZM91 150L145 120M149 150L95 120M95 108Q121 84 145 109M113 100Q124 102 130 109"/><circle cx="104" cy="98" r="9"/></>
 case 4:return <g transform="translate(120 91) rotate(-9)"><Rays r={65}/>{[0,60,120].map(a=><ellipse key={a} rx="72" ry="45" transform={`rotate(${a/10})`}/>)}{Array.from({length:26},(_,k)=><path key={k} transform={`scale(1 .66) rotate(${k*360/26})`} d="M-6-69L8-94L1-69L12-56L-3-64" fill="currentColor" fillOpacity=".18"/>)}</g>
 case 5:return <><g transform="translate(120 138)"><Cross/></g><path d="M28 143Q54 119 71 86Q85 102 82 140M71 85Q77 68 66 64Q50 63 56 79ZM44 126L75 112L92 123M163 147L172 84L180 84L194 147M172 87L146 58M180 87L210 51M180 110L197 69M171 110L154 73"/><circle cx="175" cy="70" r="10"/><g transform="translate(175 37) scale(.52)"><Dove/></g></>
 case 6:return <g transform="translate(120 95)"><Rays r={70}/>{[-26,26].map(x=><g key={x}><circle cx={x} r="42"/><circle cx={x} r="35"/></g>)}<path d="M-42-44L-49-57L-41-65H-21L-14-57L-26-44ZM-49-57H-14M-40-57L-32-44L-24-57M0 18C-41-8-9-25 0-9C9-25 41-8 0 18Z"/></g>
 case 7:return <><g transform="translate(120 88)"><Rays n={40} r={73}/></g><Tree x={120} y={157} scale={1.37}/><path d="M45 155Q75 139 100 152M140 152Q168 142 197 155"/></>
 case 8:return <><g transform="translate(120 61) scale(1.5)"><Dove/></g><path d="M120 88Q76 141 120 146Q164 141 120 88ZM110 121Q107 132 117 135M53 69L84 112M187 69L156 112M73 83L96 104M167 83L144 104"/>{[0,9,18].map(y=><path key={y} transform={`translate(0 ${y})`} d="M28 137Q48 128 76 137T120 146T164 137T212 137"/>)}</>
 case 9:return <><path d="M120 18Q160 40 184 39Q192 128 120 160Q48 128 56 39Q80 40 120 18ZM120 30Q148 46 174 48Q179 115 120 149Q61 115 66 48Q92 46 120 30Z"/><circle cx="112" cy="71" r="14"/><circle cx="136" cy="95" r="9"/><path d="M89 117Q89 83 112 85L125 91M98 101Q117 130 149 109Q148 148 106 125M123 116Q125 102 136 104"/></>
 case 10:return <><path d="M24 132Q54 123 82 136L118 150L161 129L214 131M26 74Q42 59 55 70Q69 34 99 59M139 48Q156 19 177 48Q212 43 216 73M64 87L51 106H65L57 124L84 96H70L80 87ZM176 87L189 106H175L183 124L156 96H170L160 87Z"/><g transform="translate(120 144)"><Cross/></g><path d="M120 13V43M93 22L105 46M147 22L135 46"/></>
 default:return <><rect x="92" y="14" width="56" height="126" rx="14"/>{['#cb5147','#d69830','#309a72'].map((c,k)=><g key={c} transform={`translate(120 ${40+k*37})`}><circle r="14" fill={c} stroke={c}/><path d="M-8-4Q-7-8 0-9" stroke="white"/><path d="M-28-10H-49L-28 9M28-10H49L28 9"/></g>)}<path d="M115 140V161H125V140M91 162H149M50 149L70 123M189 149L169 123"/></>
 }
}
export default function PlanIllustration({index,title,className}:{index:number;title:string;className:string}){
 return <svg className={className} role="img" aria-label={title} viewBox="0 0 240 184" stroke="currentColor" fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
  <circle cx="120" cy="91" r="80" fill="currentColor" opacity=".06" stroke="none"/>
  <Scene i={index}/>
  <path d="M45 170H108M132 170H195M116 170L120 166L124 170L120 174Z" strokeWidth="1.3"/>
 </svg>
}
