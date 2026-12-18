type P=[number,number,number]
type Pair=[number,number]
const {sin,cos,PI,max,min}=Math
export function lake(surface:HTMLCanvasElement,labels:HTMLCanvasElement,spots:Pair[],names:string[]){
 const g=surface.getContext('webgl',{antialias:true,alpha:true})
 if(!g)return null
 const program=g.createProgram()!
 function shader(type:number,source:string){
 const s=g!.createShader(type)!
 g!.shaderSource(s,source);g!.compileShader(s);g!.attachShader(program,s);g!.deleteShader(s)}
 shader(g.VERTEX_SHADER,`attribute vec3 point,col;
 uniform float mirror;
 varying vec3 world;
 varying float depth;
 uniform vec4 cam,screen;uniform vec2 origin;
 varying vec3 color;
 void main(){
 vec3 p=point;world=p;
 p.y=(p.y-1.)*mirror+1.;
 vec2 a=p.xz-origin;
 float u=dot(a,cam.xy),v=dot(a,vec2(-cam.y,cam.x));
 float z=screen.z-v*cam.w-p.y*cam.z;
 gl_Position=vec4(u*screen.x,(p.y*cam.w-v*cam.z)*screen.y+screen.w*z,z*1.002-20.,z);
 color=col;depth=v;
 }`)
 shader(g.FRAGMENT_SHADER,`precision highp float;
 varying vec3 color,world;varying float depth;
 uniform float water,clock;
 uniform sampler2D lakeview;
 uniform vec2 resolution;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.54);}
 void main(){
 vec3 base=color;
 if(water>.5){
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 w=vec2(uv.x*77.,uv.y*310.);
 float rip=sin(w.y+sin(w.x+clock)+2.*cos(w.x*.33+w.y*.12-clock))+sin(w.y*2.31+w.x*.3+sin(w.y*.64+clock)+cos(w.x*1.24-clock))*.52;
 rip+=.5*hash(floor(w*vec2(2.,4.))+floor(clock*3.))-.25;
 vec4 refl=texture2D(lakeview,uv+vec2(.002,.009)*rip);
 vec3 sky=mix(vec3(.91,.50,.32),vec3(.30,.44,.58),smoothstep(.04,.86,uv.x));
 base=mix(vec3(.028,.235,.27),mix(sky,refl.rgb,refl.a),.57)+.032*rip;
 base+=vec3(.6,.27,.08)*pow(max(0.,rip*.64),5.)*exp(-abs(uv.x-.30)*10.);
 }else{
 
 if(world.y<0. && depth< -570.) discard;
 if(depth>340. && world.y>0. && length(world.xz/vec2(380.,245.))>1.02)discard;
 if(abs(world.y)<.02){
 float shade=1.;
 for(int i=0;i<3;i++){
 float x=float(i-1)*278.;
 vec2 offset=world.xz-vec2(x+8.,i==1?-182.:-141.);
 shade-=.53*(1.-smoothstep(0.5,1.2,length(offset/vec2(65.,42.))));
 offset=world.xz-vec2(x+6.,i==1?153.:85.);
 shade-=.54*(1.-smoothstep(.5,1.2,length(offset/vec2(61.,40.))));
 }
 base*=shade*(.83+.08*sin(world.x*.086+cos(world.z*.25))+.04*sin(world.z*.23+world.x*.15)+.03*hash(floor(world.xz)));
 }
 float noise=hash(floor(world.xz*2.+world.y));
 base*=.92+.15*noise;
 if(color.r>.9&&color.g>.56)base=vec3(1.,.76,.40);
 else base=mix(base*vec3(.92,.89,.94),vec3(.13,.18,.28),.18+.24*smoothstep(100.,410.,-depth));
 }
 gl_FragColor=vec4(base,1.);
 }`)
 g.linkProgram(program)
 if(!g.getProgramParameter(program,g.LINK_STATUS))return null
 g.useProgram(program);g.enable(g.DEPTH_TEST)
 const loc=(name:string)=>g.getUniformLocation(program,name)
 const cam=loc('cam'),screen=loc('screen'),origin=loc('origin')
 const mirror=loc('mirror'),water=loc('water'),clock=loc('clock'),res=loc('resolution')
 const reflection=g.createTexture()
 g.bindTexture(g.TEXTURE_2D,reflection)
 for(let p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,p,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null)
 const buffer=g.createBuffer(),dynamic=g.createBuffer()
 const pos=g.getAttribLocation(program,'point'),rgb=g.getAttribLocation(program,'col')
 function bind(b:WebGLBuffer|null){
 g!.bindBuffer(g!.ARRAY_BUFFER,b)
 for(let i of [pos,rgb]){g!.enableVertexAttribArray(i);g!.vertexAttribPointer(i,3,g!.FLOAT,false,24,i===pos?0:12)}}
 let data:number[]=[]
 function tri(a:P,b:P,c:P,color:number,k=1){
 for(const v of [a,b,c])data.push(...v,(color>>16)*k/255,(color>>8&255)*k/255,(color&255)*k/255)}
 function quad(a:P,b:P,c:P,d:P,color:number,k=1){tri(a,b,c,color,k);tri(c,d,a,color,k)}
 function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,angle=0){
 const p=(i:number,j:number,k:number):P=>[x+i*w*cos(angle)/2-k*d*sin(angle)/2,y+j*h,z+k*d*cos(angle)/2+i*w*sin(angle)/2]
 const a=p(-1,0,1),b=p(1,0,1),c=p(1,0,-1),e=p(-1,0,-1),A=p(-1,1,1),B=p(1,1,1),C=p(1,1,-1),E=p(-1,1,-1)
 quad(a,b,B,A,color,.92);quad(b,c,C,B,color,.63);quad(c,e,E,C,color,.74);quad(e,a,A,E,color,.8);quad(A,B,C,E,color,1.08)}
 function ring(x:number,y:number,z:number,w:number,d:number,h:number,color:number,n=48,top=1){
 const at=(i:number,r:number):P=>[x+w*cos(i*2*PI/n)*(r?top:1),y+h*r,z+d*sin(i*2*PI/n)*(r?top:1)]
 for(let i=0;i<n;i++){quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),color,.75+.2*sin(i*2*PI/n));if(top)tri([x,y+h,z],at(i,1),at(i+1,1),color)}}
 let seed=45
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 // Forest floor and shoreline
 ring(0,-60,0,1700,1700,59.9,0x263937,96)
 ring(0,-2,0,410,273,2,0x394939,96)
 ring(0,.02,0,210,104,.45,0x938678,96)
 ring(0,.5,0,202,99,.25,0x343c40,96)
 function road(nodes:Pair[]){
 nodes.forEach(([x,z],i)=>{ring(x,.1,z,13,13,.4,0x656368,12)
 if(!i)return
 const [a,b]=nodes[i-1],l=Math.hypot(x-a,z-b),angle=Math.atan2(z-b,x-a)
 box((x+a)/2,.05,(z+b)/2,l,.4,26,0x656368,angle)
 for(let j=0;j<l-5;j+=15)box(a+(x-a)*j/l,.55,b+(z-b)*j/l,6,.13,.65,0xb7a889,angle)})}
 road([spots[0],spots[1],spots[2],spots[5],[90,119],[-90,119],spots[3],spots[0]])
 road([[-90,119],[-90,199],[90,199],[90,119]])
 const rise=(a:number,r:number)=>Math.max(0,r-1)*(.68+.18*cos(a*7)+.16*sin(a*16))*125
 function ridge(i:number,r:number):P{
 const a=i*PI/64
 return [cos(a)*403*r,rise(a,r)-.3,sin(a)*262*r]}
 for(let i=0;i<128;i++)for(let j=0;j<6;j++){
 const r=1+j*.11
 quad(ridge(i,r),ridge(i+1,r),ridge(i+1,r+.11),ridge(i,r+.11),0x1f3533,.7+rand()*.42)}
 for(let j=0;j<60;j++){
 const a=j*.10472,x=cos(a)*206,z=sin(a)*102
 if(j%4===0)ring(x,0,z,4,3,3,0x253f37,6,.5)
 }
 const waterStart=data.length/6
 ring(0,.8,0,198,96,.2,0x193951,96)
 const land=data.length/6
 function pine(x:number,z:number,h:number){
 const tone=[0x163535,0x1a3536,0x25443c,0x223936][Math.floor(rand()*4)]
 ring(x,0,z,h*.024,h*.024,h*.89,0x483631,5,.55)
 for(let j=0;j<9;j++){
 let y=h*(.16+j*.085),w=h*(.185-j*.015)
 const pt=(k:number):P=>[x+cos(k*.698+j)*w*(.6+rand()*.65),y+rand()*h*.08,z+sin(k*.698+j)*w*(.6+rand()*.65)]
 let p=pt(0)
 for(let k=1;k<=9;k++){let q=pt(k);tri(p,q,[x,y+h*.22,z],tone,.65+rand()*.62);p=q}
 }}
 function chalet(x:number,z:number,w:number,d:number,h:number,detail:boolean){
 const wall=[0xc7aea0,0xe0ceb3,0xc0b6a6,0xc59d7b,0xa0a6a1][Math.floor(rand()*5)]
 const roof=[0x763b38,0x314454,0x654440,0x305254,0x943d30][Math.floor(rand()*5)]
 box(x,0,z,w,h,d,wall)
 const ridge=h+w*.17
 for(let k of [-1,1]){
 const a=x+k*(w/2+3),b=z-d/2-3,c=z+d/2+3
 quad([a,h-1,b],[a,h-1,c],[x,ridge,c],[x,ridge,b],roof,k===1?.68:1.1)
 const f=z+k*d/2
 tri([x-w/2,h,f],[x+w/2,h,f],[x,ridge,f],wall,.84)
 box(x,h-1,f, w+4,2,4,0x452f28)
 for(let y=4;y<h-8;y+=16){
 for(let j=-w/2+7;j<w/2-3;j+=12){
 const lit=rand()>.36
 box(x+j,y,f+k*.5,6,8,1.3,lit?0xffc674:0x26303a)
 if(detail){box(x+j,y,f+k*1.3,.6,8,.5,0x4a3a37);box(x+j,y+5,f+k*1.4,6,.6,.5,0x463732)}
 }
 if(detail){
 box(x,y-4,f+k*3,w+3,1.3,8,0x423333)
 box(x,y+1,f+k*7,w,.75,.7,0x332832)
 for(let j=-w/2;j<w/2;j+=4)box(x+j,y-4,f+k*7,.55,5,.55,0x302629)
 for(let j=-d/2+8;j<d/2;j+=13)box(x+k*w/2,y,z+j,1,8,6,0xe59e57)
 }}
 }
 if(detail){
 box(x,0,z+d/2+1,8,13,2,0x382d2b)
 box(x+w*.28,h-6,z-6,5,17,6,0x734943)
 for(let j=-w/2;j<=w/2;j+=w/4)box(x+j,0,z+d/2+6,1.5,h,1.5,0x483734)
 }}
 for(let j=0;j<285;j++){
 const a=j*2.4,r=1+rand()*.55,x=cos(a)*398*r,z=sin(a)*255*r
 if(z>212&&abs(x)<212)continue
 const start=data.length
 if(j%9===0){box(x,-19,z,31,20,23,0x696162);chalet(x,z,31,23,25,false)}else pine(x,z,26+rand()*59)
 for(let n=start+1;n<data.length;n+=6)data[n]+=rise(a,r)-5}
 for(let j=0;j<36;j++){
 const a=j*.17453,x=cos(a)*364,z=sin(a)*228
 if(z>185||abs(x)<110&&z<0)continue
 chalet(x,z,28+rand()*17,27,18+rand()*24,false)}
 for(let j=0;j<32;j++){
 let x=(j%2?1:-1)*(212+rand()*34),z=rand()*138-69
 pine(x,z,17+rand()*34)}
 for(let j=0;j<24;j++){
 let x=(j%2?1:-1)*(70+rand()*149)
 pine(x,-160-rand()*67,27+rand()*52)}
 spots.forEach(([x,v],i)=>{
 const z=v-48
 if(i===4){
 box(x,0,z,66,3,34,0x815d45)
 for(let k of [-1,1])for(let l of [-1,1])box(x+k*28,2,z+l*12,2,15,2,0x59392a)
 ring(x,17,z,44,25,10,0x4c4547,8,0)
 }else{
 chalet(x,z,76,42,[42,58,49,36,25,39][i],true)
 if(i===1){box(x,48,z,19,31,21,0xd8c0a1);ring(x,79,z,18,18,26,0x443e45,4,0)
 for(let k of [-1,1])box(x,69,z+k*11,7,7,1,0xffca72)}
 }
 })
 for(let j=0;j<64;j++){
 let a=j*PI/32,x=cos(a)*204,z=sin(a)*101
 box(x,.5,z,.95,5,.95,0x372f32)
 let u=cos(a+PI/32)*204,v=sin(a+PI/32)*101
 box((x+u)/2,5,(z+v)/2,Math.hypot(u-x,v-z),.8,.8,0x372b29,Math.atan2(v-z,u-x))
 if(j%4===0){box(x,0,z,1,17,1,0x261d24);box(x,16,z,3,5,3,0xffde8b);ring(x,21,z,3,3,2,0x40282a,5,0)}
 }
 for(let j=0;j<68;j++){
 const x=rand()*650-325,z=(rand()>.5?1:-1)*(142+rand()*63)
 if(abs(x)<110||abs(x)>224)continue
 pine(x,z,9+rand()*27)}
 for(let j=0;j<5;j++){box(105+j*4,2,68,3.9,1,44,0x896245)}

 bind(buffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STATIC_DRAW)
 const count=data.length/6;data=[]
 let cached=""
 let portrait=false,yaw=.055,pitch=.33,zoom=1,ox=0,oz=0,f=0,D=0,W=0,H=0,M=0
 const ctx=labels.getContext('2d')!
 let hits:number[][]=[]
 function project(x:number,y:number,z:number){
 const u=(x-ox)*cos(yaw)+(z-oz)*sin(yaw),v=(z-oz)*cos(yaw)-(x-ox)*sin(yaw)
 let scale=f/(D-v*cos(pitch)-y*sin(pitch))
 return [W/2+u*scale,M+(v*sin(pitch)-y*cos(pitch))*scale,scale]}
 function frame(x:number,z:number,step:number,moving:boolean,face:number,t:number,route:Pair[],score:number){
 W=labels.clientWidth;H=labels.clientHeight
 if(surface.width!==labels.width||surface.height!==labels.height){surface.width=labels.width;surface.height=labels.height}
 g!.viewport(0,0,surface.width,surface.height)
 if(portrait!==(H>W*1.25)){portrait=!portrait;yaw=portrait?PI/2:.055;pitch=portrait?.88:.33;zoom=1}
 f=max(W,H)*1.28;M=H*(portrait?.53:.655)-(pitch-(portrait?.88:.33))*H*.17
 D=f/((portrait?min(W/560,(H-196)/905):min(W/864,(H-160)/410))*zoom)
 surface.parentElement!.style.backgroundPosition=(50+sin(yaw)*42)+'% '+(pitch*48)+'%'
 const follow=min(1,(zoom-1)*.9)
 ox=x*follow;oz=z*follow
 g!.uniform4f(cam,cos(yaw),sin(yaw),sin(pitch),cos(pitch))
 g!.uniform4f(screen,2*f/W,2*f/H,D,1-2*M/H)
 g!.uniform2f(origin,ox,oz)
 g!.clear(g!.COLOR_BUFFER_BIT|g!.DEPTH_BUFFER_BIT)
 bind(buffer)
 g!.uniform2f(res,surface.width,surface.height);g!.uniform1f(clock,t)
 const key=[W,H,ox,oz,yaw,pitch,zoom].join(",")
 if(cached!==key){cached=key
 g!.uniform1f(mirror,-1);g!.uniform1f(water,0)
 g!.drawArrays(g!.TRIANGLES,land,count-land)
 g!.copyTexImage2D(g!.TEXTURE_2D,0,g!.RGBA,0,0,surface.width,surface.height,0)}
 g!.clear(g!.COLOR_BUFFER_BIT|g!.DEPTH_BUFFER_BIT)
 g!.uniform1f(mirror,1)
 g!.drawArrays(g!.TRIANGLES,0,waterStart);g!.drawArrays(g!.TRIANGLES,land,count-land)
 g!.uniform1f(water,1);g!.drawArrays(g!.TRIANGLES,waterStart,land-waterStart);g!.uniform1f(water,0)
 for(let j=0;j<6;j++){
 const a=sin(t*.16+j*5)*98,b=cos(t*.18+j*3)*46
 ring(a,1,b,16,5,3,[0x924330,0x276377,0xa36b3d][j%3],10,1.1)
 ring(a,4,b,14,4,.3,0x553328,10)
 for(let k of [-1,1])box(a+k*5,4.3,b,2,1,8,0xd39c62)
 if(j%2){box(a,4,b,.6,20,.6,0x513328);tri([a,24,b],[a,7,b],[a-11,7,b],j===3?0xbf5237:0xf3dcc1)}
 }
 route.forEach(([a,b],i)=>{if(i%3===0)box(a,2,b,5,2,5,0xfff7bf)})
 spots.forEach(([a,b],i)=>{if(i<3&&!(score&1<<i)){
 const y=20+sin(t*3+i)*4
 ring(a,y,b,5,5,7,0xffef51,5,0);ring(a,y,b,5,5,-7,0xff9f22,5,0)}})
 const playerStart=data.length;ring(x,1.2,z,17,11,.2,0x553d45,12)
 const gait=moving?sin(step)*5:0
 for(let k of [-1,1]){box(x+k*7,2+max(0,k*gait),z,11,15,15,0x29233f);box(x+k*15,16,z-k*gait,8,17,12,0xff6229)}
 const y=abs(gait)*.55
 box(x,15+y,z,26,22,20,0xff5214);box(x,36+y,z,34,26,28,0xffac68)
 box(x,55+y,z,39,12,32,0x251931);box(x-6,66+y,z,20,6,27,0x372643)
 box(x,37+y,z-12,35,22,7,0x231934)
 for(let k of [-1,1]){box(x+k*8,42+y,z+15,15,11,3,0x25182e);box(x+k*8,44+y,z+17,10,7,2,0xffcc92);box(x+k*8+face,45+y,z+19,4,6,2,0x131025)}
 for(let j=playerStart;j<data.length;j+=6){data[j]=x+(data[j]-x)*.38;data[j+1]*=.42;data[j+2]=z+(data[j+2]-z)*.38}
 bind(dynamic);g!.bufferData(g!.ARRAY_BUFFER,new Float32Array(data),g!.DYNAMIC_DRAW);g!.drawArrays(g!.TRIANGLES,0,data.length/6);data=[]
 ctx.clearRect(0,0,W,H);ctx.textAlign='center';ctx.font='bold '+(W<600?11:14)+'px Arial'
 hits=[]
 spots.forEach(([a,b],i)=>{
 const [u,v,s]=project(a,[73,119,78,65,43,70][i],b-46)
 if(s<=0)return
 const label=(score&1<<i?'✓ ':'')+names[i],w=ctx.measureText(label).width+20
 const [bx,by]=project(a,0,b-33)
 hits.push([u,v,w,i,bx,by,s])
 ctx.fillStyle='#151125ee';ctx.beginPath();ctx.roundRect(u-w/2,v-14,w,26,8);ctx.fill();ctx.fillStyle='#fff4da';ctx.fillText(label,u,v+4)
 })
 const [px,py]=project(x,35,z)
 ctx.fillStyle='#fff4ac';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-6,py-8);ctx.lineTo(px+6,py-8);ctx.fill()
 }
 function pick(x:number,y:number,walk:(a:number,b:number,i?:number)=>void){
 const hit=hits.find(([u,v,w])=>Math.abs(x-u)<w/2+4&&Math.abs(y-v)<18)||hits.find(([u,v,w,i,bx,by,s])=>Math.abs(x-bx)<58*s&&y>v&&y<by+35*s)
 if(hit){const i=hit[3];walk(...spots[i],i);return}
 const r=(y-M)/f,v=D*r/(sin(pitch)+r*cos(pitch)),u=(x-W/2)*(D-v*cos(pitch))/f
 walk(ox+u*cos(yaw)-v*sin(yaw),oz+u*sin(yaw)+v*cos(yaw))}
 return {frame,pick,rotate:(dx:number,dy:number)=>{yaw+=dx*.007;pitch=max(.22,min(1.33,pitch+dy*.006))},
 zoom:(m:number)=>{zoom=max(1,min(W<600?4:2.4,zoom*m))},
 reset:()=>{zoom=1;yaw=portrait?PI/2:.055;pitch=portrait?.88:.33},
 direction:(u:number,v:number)=>[u*cos(yaw)-v*sin(yaw),u*sin(yaw)+v*cos(yaw)],
 dispose:()=>{g.deleteTexture(reflection);g.deleteBuffer(buffer);g.deleteBuffer(dynamic);g.deleteProgram(program)}}
}
const abs=Math.abs

