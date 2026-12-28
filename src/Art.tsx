// Умовні технічні ілюстрації для об’єктів без фото.
const repeat = (n:number, draw:(i:number)=>React.ReactNode) => Array.from({length:n},(_,i)=>draw(i))

export function Art({index}:{index:number}) {
  const type = index % 3
  const ink = ['#36566c','#406258','#805a3e'][type]
  const shade = ['#adc4d3','#afc9be','#dec0a4'][type]
  return <svg aria-hidden="true" viewBox="0 0 400 210" style={{background:['#dbe8f0','#dcebe3','#f5e6d5'][type]}}>
    <g stroke={ink} fill="none" strokeWidth=".6" opacity=".35">
      {repeat(21,i=><path key={i} d={`M${20*i} 0v210 M0 ${20*i}h400`}/>)}
      <path d="M0 152L210 206 420 141 M-20 131L210 189 420 126 M43 34V180 M353 22V180 M20 47H380" strokeDasharray="5 4"/>
    </g>
    <g stroke={ink} strokeWidth="1.4" strokeLinejoin="round" fill="#ffffffbc">
      <path d="M20 144L180 103 380 145 211 196Z" fill={shade}/>
      {type===0 && <g>
        <path d="M48 83L108 47 194 67 194 182 48 145Z"/>
        <path d="M108 47L265 23 351 49 194 87Z" fill={shade}/>
        <path d="M194 87L351 49V140L194 182Z" fill={shade}/>
        {repeat(23,i=><path key={i} strokeWidth=".7" d={`M${50+i*6.4} ${84+i*1.6}v61 M${196+i*6.8} ${87-i*1.65}v92 M${109+i*6.8} ${47-i*1.04}l85 ${40-i*.61}`}/>)}
        <path d="M43 84L107 43 199 86V93L107 51 43 91Z M199 86L357 47V54L199 93Z"/>
        <g transform="matrix(1 .25 0 1 48 83)">
          <path d="M25 62V13H101V62Z" fill={shade}/>
          {repeat(8,i=><path key={i} d={`M25 ${16+i*6}h76`}/>)}
          <rect x="112" y="31" width="18" height="31" fill={ink}/>
        </g>
        <g transform="matrix(1 -.26 0 1 194 87)">
          {repeat(7,i=><path key={i} d={`M${6+i*22} 19h18v15h-18z m0 43h18v15h-18z`}/>)}
        </g>
      </g>}
      {type===1 && <g>
        <path d="M61 59L188 26 338 54 208 91Z"/>
        {[0,1].map(side=><g key={side} transform={side?'matrix(1 -.28 0 1 208 91)':'matrix(-1 -.218 0 1 208 91)'}>
          <rect width={side?130:147} height="92" fill={side?shade:'#f1f7f3'}/>
          {repeat(3,j=><g key={j} transform={`translate(0 ${j*28})`}>
            {repeat(side?8:9,i=><rect key={i} x={6+i*15.6} y="8" width="12" height="19" fill={side?'#eef5f1':shade}/>)}
            <path d={`M0 4h${side?130:147}`}/>
          </g>)}
        </g>)}
        <path d="M120 54L178 39 238 51 182 67Z M120 54V40L182 52V67Z M120 40L178 25 238 37 182 52Z M182 52L238 37V51L182 67Z" fill={shade}/>
        <path d="M99 159V128L158 141V172Z" fill={ink}/>
        <path d="M91 122L169 139 144 147 66 129Z M68 129V153 M144 147V170"/>
      </g>}
      {type===2 && <g>
        {[255,139].map((x,i)=><g key={x} transform={`translate(${x} ${i?64:47})`}>
          <path d="M-62 0V87A62 17 0 0 0 62 87V0" fill="#fff4e7"/>
          <path d="M20 16V103Q62 100 62 87V0Z" fill={shade} stroke="none"/>
          {repeat(4,k=><path key={k} fill="none" d={`M-62 ${21*k+4}a62 17 0 0 0 124 0`}/>)}
          <ellipse rx="62" ry="17"/>
          <ellipse cy="-11" rx="62" ry="17" fill="none"/>
          {repeat(12,k=><path key={k} d={`M${62*Math.cos(k*Math.PI/6)} ${17*Math.sin(k*Math.PI/6)}v-11`}/>)}
          <path d="M-29 15V99 M-17 16V101"/>
          {repeat(13,k=><path key={k} d={`M-29 ${18+k*6.5}l12 1`}/>)}
        </g>)}
        <path d="M163 143v18l65 16 117-34v-29l-28-6" fill="none" strokeWidth="9"/>
        <path d="M163 143v18l65 16 117-34v-29l-28-6" fill="none" stroke="#fff4e7" strokeWidth="5"/>
      </g>}
    </g>
  </svg>
}
