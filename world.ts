export function mount(canvas:HTMLCanvasElement){
 const c=canvas.getContext('2d')!,sky=document.createElement('canvas')
 sky.width=1400;sky.height=1200
 const b=sky.getContext('2d')!;b.scale(2,2)
 let seed=80
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 let glow=b.createRadialGradient(371,245,40,371,245,350)
 ;['#ffae73','#c85d77','#623d78','#292147','#0c0b16'].forEach((v,i)=>glow.addColorStop(i/4,v))
 b.fillStyle=glow;b.fillRect(0,0,700,600)
 for(let i=0;i<174;i++){
 let x=rand()*700,y=rand()*310,s=rand()*1.6
 b.fillStyle='#ffe9ce';b.fillRect(x,y,s,s)
 if(i%14===0){b.fillRect(x-3,y,7,1);b.fillRect(x,y-3,1,7)}
 }
 let sun=b.createLinearGradient(0,83,0,366);sun.addColorStop(0,'#fff5ae');sun.addColorStop(1,'#ff6347')
 b.fillStyle=sun
 for(let y=-144;y<144;y+=3){let w=Math.round(Math.sqrt(144**2-y*y)/3)*3;if(y<5||y%18>=3+y/26)b.fillRect(365-w,236+y,w*2,3.2)}
 for(let i=0;i<27;i++){b.fillStyle='#ff9e9680';b.fillRect(rand()*640,132+rand()*156,20+rand()*81,rand()*5)}
 for(let k=0;k<4;k++){
 let ridge=0
 for(let x=0;x<700;x+=4){
 ridge=ridge*.92+rand()*10-5
 let y=Math.round((275+k*52+Math.sin(x*.024+k*4)*39+Math.sin(x*.053+k)*14+ridge)/4)*4
 b.fillStyle=['#895078','#583568','#312450','#17162d'][k];b.fillRect(x,y,4,600-y)
 if(k>1&&rand()>.52){let h=rand()*53;for(let j=0;j<h;j+=4)b.fillRect(x-j*.19,y-h+j,j*.38+1,5)}
 }}
 let mx=0,my=0,start=-2000,frame=0,last=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function look(e:PointerEvent){if(e.pointerType!='mouse')return
 let r=canvas.getBoundingClientRect();mx=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-.5)*2));my=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-.44)*2))}
 window.addEventListener('pointermove',look)
 c.scale(2,2)
 function draw(t:number){
 frame=requestAnimationFrame(draw)
 if(t-last<32||canvas.getBoundingClientRect().bottom<0)return
 last=t;seed=728
 c.drawImage(sky,0,0,700,600)
 let time=reduced?0:t/1000,jump=Math.sin(Math.min(1,(t-start)/610)*Math.PI)
 let angle=-.35+mx*.13, lift=0
 const shade=(col:number,m:number)=>'rgb('+[16,8,0].map(n=>Math.floor((col>>n&255)*m)).join(',')+')'
 function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number){
 let a=Math.cos(angle),s=Math.sin(angle)
 function pt(i:number,j:number,k:number){let u=x+i*w/2,v=z+k*d/2;return [350+u*a+v*s,425-lift-y-j*h+(-u*s+v*a)*.29]}
 let A=pt(-1,1,1),B=pt(1,1,1),C=pt(1,1,-1),D=pt(-1,1,-1)
 function face(m:number,...p:number[][]){c.fillStyle=shade(color,m);c.beginPath();for(let [u,v] of p)c.lineTo(u,v);c.closePath();c.fill()}
 face(.56,B,C,pt(1,0,-1),pt(1,0,1));face(.89,A,B,pt(1,0,1),pt(-1,0,1));face(1,A,B,C,D)
 }
 angle=-.43+mx*.045
 for(let z=-4;z<=4;z++)for(let x=-7;x<=7;x++){
 let r=(x/7.4)**2+(z/4.6)**2;if(r>1)continue
 let h=30+rand()*54+(1-r)*49
 box(x*28,-h,z*28,28.5,h-10,28.5,[0x392539,0x503041,0x282237,0x683746][Math.floor(rand()*4)])
 box(x*28,-13,z*28,28.5,13,28.5,[0xe97443,0xffa246,0xffc35e,0xc94c38][Math.floor(rand()*4)])
 }
 function pine(x:number,z:number,h:number){
 box(x,0,z,10,h*.75,10,0x583446)
 for(let j=0;j<5;j++){let w=h*(.46-j*.08);box(x,h*(.22+j*.15),z,w,h*.18,w,[0x142137,0x19394b,0x215261,0x34736c,0x50947b][j])}}
 pine(-155,-38,136);pine(-112,-73,188);pine(118,-74,156);pine(164,-23,102)
 for(let i=0;i<42;i++){let x=(rand()>.5?1:-1)*(84+rand()*81),z=rand()*100-46
 box(x,0,z,6,5+rand()*12,6,i%2?0xffdb79:0xa93432)}
 c.fillStyle='#35173380';c.beginPath();c.ellipse(350,431,88-jump*16,21,0,0,7);c.fill()
 lift=jump*51
 const ink=0x19172c,skin=0xffad72,orange=0xff5919
 for(let i of [-1,1]){
 box(i*28,0,6,46,12,65,0xffe2ba);box(i*28,11,5,45,17,62,ink);box(i*28,25,0,37,51,41,0x383452)
 box(i*28,21,24,26,6,12,0xff712a)}
 box(0,65,0,91,89,61,orange);box(0,65,32,67,24,6,0xce3918)
 for(let i of [-1,1]){box(i*59,70,i*4,29,73,53,orange);box(i*59,57,i*4,24,22,39,skin);box(i*59,73,i*4,30,12,54,0xd33a18);box(i*15,113,34,4,28,5,0xffe7cb)}
 box(0,136,0,111,26,83,0xff822f)
 lift+=Math.sin(time*2)*2
 angle=-.31+mx*.22
 box(0,158,0,146,136,116,ink)
 for(let i of [-1,1])box(i*74,173,23,17,36,27,skin)
 box(0,153,25,132,109,83,skin)
 box(0,244,0,159,46,137,0x211c32)
 ;[-65,-43,-21,1,23,45,67].forEach((x,i)=>{box(x,[218,235,245,239,228,243,221][i],66,23,41,18,0x211c32);box(x,281,3,24,[16,31,43,34,49,27,12][i],110,i%2?0x2e253d:0x372943)})
 box(0,209,73,24,7,9,ink)
 for(let i of [-1,1]){
 box(i*35,183,72,62,46,9,ink);box(i*35,190,78,49,32,5,0xffcf93)
 let blink=!reduced&&t%3850<145
 box(i*35+mx*10,197-my*6,82,13,blink?3:21,4,ink)
 if(!blink)box(i*35+mx*10-2,210-my*6,85,5,5,2,0xffffff)
 box(i*48,175,68,18,6,4,0xf36e50)}
 box(0,165,69,25,jump>.2?14:5,6,ink)
 if(jump>.2)box(0,166,73,16,5,3,0xff7365)
 angle=-.5
 for(let i=0;i<26;i++){let x=rand()*540+80,y=(rand()*430+time*19)%430;c.fillStyle='#fff19b';c.fillRect(x,506-y,3,3)}
 }
 frame=requestAnimationFrame(draw)
 return {jump:()=>{start=performance.now()},dispose:()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',look)}}
}
