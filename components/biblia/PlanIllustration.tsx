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
 case 12:return <><g transform="translate(86 56)"><Rays r={31} n={16}/><path d="M0 21Q-27 8 1-28Q0-12 11-5Q22 10 0 21ZM0 21V30"/></g><path d="M44 82Q80 92 154 81Q182 114 142 133H94Q76 112 44 82ZM73 104H162M87 120H154M104 133L88 146H151L133 133M161 94C210 44 216 126 154 117M99 86Q123 58 145 83"/></>
 case 13:return <><path d="M29 113Q117 132 211 109L183 140H61ZM112 30V119M105 44L49 103H105ZM121 30Q178 51 187 102Q148 95 121 108ZM121 42Q155 60 172 94M40 150Q60 140 80 150T120 150T160 150T200 150"/><circle cx="61" cy="49" r="15"/></>
 case 14:return <><path d="M56 145V74A64 55 0 0 1 184 74V145H56ZM69 145V75A51 43 0 0 1 171 75V145M69 75H171M69 75L124 54V158L69 145M81 81L113 71V143L81 136ZM131 132L161 104L171 115M137 91H165M28 146H56M184 146H212"/><circle cx="104" cy="110" r="3"/></>
 case 15:return <><path d="M47 36Q109 76 179 30Q205 24 199 46Q191 58 181 45M120 51L127 71M102 52Q80 15 47 27L59 44L32 53L59 69L47 83Q85 85 102 52ZM66 43L100 52M151 51Q182 59 190 89Q159 89 151 51Z"/>{[5,4,3,2,1].map((n,k)=>Array.from({length:n},(_,j)=><circle key={j} cx={120+(j-(n-1)/2)*21} cy={79+k*18} r="10"/>))}</>
 case 16:return <>{[-28,0,28].map(a=><g key={a} transform={`translate(120 151) rotate(${a})`}><path d="M0 0V-106Q-13-120 0-133Q13-120 0-106M0-16Q-22-22-26-54Q-6-42 0-16"/>{[0,1,2,3].map(n=><path key={n} transform={`translate(0 ${-48-15*n})`} d="M0 0Q-16 0-16-20Q0-15 0 0Q16 0 16-20Q0-15 0 0"/>)}</g>)}</>
 case 17:return <><path d="M24 105Q120 127 216 105Q201 132 137 136L165 153H75L103 136Q39 132 24 105ZM114 116V69H126V116M71 59Q120 69 169 59Q120 89 71 59ZM120 59C120 14 51 13 48 90M120 59C120 14 189 13 192 90M120 43Q92 7 77 39M120 43Q148 7 163 39M48 97V103M192 97V103"/></>
 case 18:return <><ellipse cx="120" cy="114" rx="99" ry="34"/><path d="M38 103C36 25 196 16 202 103Q118 150 38 103ZM39 93Q112 134 201 93M60 63Q87 58 98 86M97 48Q127 49 139 77M143 48Q164 52 174 72M70 29L60 17M119 27V12M170 31L182 18"/></>
 case 19:return <><path d="M53 124L32 52L84 91L120 34L156 91L208 52L187 124ZM53 124V139H187V124M66 112H174M120 73L132 89L120 105L108 89Z"/>{[[30,44],[120,26],[210,44],[81,102],[159,102]].map(([x,y])=><circle key={x} cx={x} cy={y} r="6"/>)}</>
 case 20:return <><path d="M59 149V47C59 12 108 16 108 43C108 63 85 61 88 46M93 132Q73 118 86 103Q83 79 109 81Q121 59 142 79Q165 67 176 92Q194 115 174 130Q156 148 139 134Q117 148 93 132ZM104 136V151H114V139M151 137V151H161V135M151 95Q171 81 192 95Q196 126 172 128Q150 124 151 95ZM153 97Q128 90 143 111L153 105M192 97Q216 90 202 111L191 105M164 106H166M181 106H183M170 116H176M35 153H205"/></>
 case 21:return <path d="M32 147L67 117H173L208 147H32ZM70 117V73L120 35L170 73V117M49 78L120 23L191 78M104 117V83H136V117M80 83H94V97H80ZM146 83H160V97H146ZM53 129H105L84 147M143 117L162 136H195M123 147L134 136M25 99L44 82M198 83L215 99"/>
 case 22:return <><g transform="translate(120 76)"><path d="M-35 0A35 35 0 0 1 35 0"/>{Array.from({length:11},(_,k)=><path key={k} transform={`rotate(${k*15-75})`} d="M0-44V-61"/>)}</g><path d="M18 65L72 98L120 76L176 95L217 62M30 114L72 98M176 95L211 116M120 79C175 111 56 98 54 154H157C83 114 194 105 120 79M38 143L47 133M192 143L180 129"/></>
 case 23:return <><path d="M22 139L43 74L80 43L139 32L182 65L214 139ZM69 139V99A41 41 0 0 1 151 99V139M80 139V99A30 30 0 0 1 140 99V139M88 117L127 108L139 119L105 128ZM50 82L71 69M94 47L119 43"/><circle cx="178" cy="119" r="34" fill="currentColor" fillOpacity=".1"/><circle cx="178" cy="119" r="27"/></>
 case 24:return <><g transform="translate(120 73)"><Rays n={28} r={50}/><path d="M0-58L10-15L42-38L18-7L69 0L18 8L38 36L8 16L0 81L-8 16L-38 36L-18 8L-69 0L-18-7L-42-38L-10-15Z"/></g><path d="M22 146L44 127L66 146V157H28V142M63 139L85 118L104 139V157H67M142 157V132L162 112L183 132V157ZM181 140L199 125L217 140V157H181"/></>
 case 25:return <><circle cx="120" cy="40" r="19"/><circle cx="120" cy="40" r="10"/><path d="M114 59V136Q68 127 61 100L77 98L46 78L40 116L51 106Q64 140 120 156Q176 140 189 106L200 116L194 78L163 98L179 100Q172 127 126 136V59M80 71H160V81H80ZM44 150Q59 140 79 150M161 150Q181 140 196 150"/></>
 case 26:return <>{[49,121].map(x=><g key={x} transform={`translate(${x} 0)`}><path d="M0 147V62A35 35 0 0 1 70 62V147ZM10 137V64A25 25 0 0 1 60 64V137Z"/>{[67,80,93,106,119].map(y=><path key={y} d={`M19 ${y}h8m6 0h17`}/>)}</g>)}</>
 case 27:return <><ellipse cx="120" cy="35" rx="40" ry="9"/><path d="M80 35C115 79 18 84 92 150H148C222 84 125 79 160 35M89 57H151M78 77Q120 90 162 77M69 100Q120 115 171 100M80 135Q120 145 160 135M72 91L87 101L103 90L120 104L137 90L153 101L168 91M64 151H176"/></>
 case 28:return <>{[0,1].map(k=><g key={k} transform={k?'translate(239 181) rotate(180)':''}><path d="M40 61Q90 10 167 61L201 36Q189 61 201 86L167 61Q90 112 40 61ZM79 39Q102 60 79 83M95 35Q112 13 136 43M109 55L133 62L108 72M53 64H41"/><circle cx="64" cy="56" r="3"/></g>)}</>
 case 29:return <><path d="M32 117Q120 104 208 117M120 111Q132 78 110 47M119 68Q66 77 48 25Q106 17 119 68ZM120 94Q126 37 195 43Q183 100 120 94ZM120 94L172 59M119 68L75 38M120 112L103 141L86 150M120 112L132 130L154 140M120 112L118 151M110 131L90 127M132 130L133 148M47 132H67M167 130H186"/></>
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
