declare const HILLS:string
import {lake} from './lake'
import React,{useRef,useEffect,useState} from 'react'
const names=['NoteNest','CollabSphere','Hotel Intel','About','Experience','Contact']
type Point=[number,number]
export function Town({exit,visit,score}:{exit:()=>void,visit:(i:number)=>void,score:number}){
 const surface=useRef<HTMLCanvasElement>(null),view=useRef<ReturnType<typeof lake>>(null)
 const [flat,setFlat]=useState(false),[support,available]=useState(false)
 const mode=useRef(false)
 const collected=useRef(score);collected.current=score
 const ref=useRef<HTMLCanvasElement>(null),modal=useRef<HTMLDialogElement>(null)
 const [near,setNear]=useState(-1), move=useRef<(i:number)=>void>(()=>{})
 useEffect(()=>{
 const el=ref.current!,ctx=el.getContext('2d')!,panel=modal.current!
 panel.showModal()
 let W=0,H=0,S=1,Y=0,vertical=1,x=-90,z=119,face=1,time=0,last=0,id=0,step=0
 let spots:Point[]=[],route:Point[]=[],goal=-1,closest=-1
 const keys=new Set<string>()
 function resize(){
 W=el.clientWidth;H=el.clientHeight
 const ratio=Math.min(1.5,devicePixelRatio)
 el.width=W*ratio;el.height=H*ratio
 ctx.setTransform(ratio,0,0,ratio,0,0)
 S=Math.min(W/830,(H-155)/540);Y=H*.55
 vertical=Math.min(2.65,(H-185)/S/470)
 spots=[[-278,-94],[0,-138],[278,-94],[-278,129],[0,199],[278,129]]
 }
 resize()
 const gl=view.current=lake(surface.current!,el,spots,names)
 available(!!gl)
 surface.current!.onwebglcontextlost=()=>{mode.current=true;setFlat(true);available(false)}
 const distance=(a:number,b:number)=>Math.hypot(a-x,b-z)
 const valid=(a:number,b:number)=>Math.abs(a)<=355&&Math.abs(b)<=211&&Math.hypot(a/201,b/99)>1&&spots.every(([u,v],i)=>Math.abs(u-a)>58||b<v-(i===4?57:83)||b>v-16)
 // Shortest walk around the shoreline and buildings on a ten-unit grid.
 function walk(a:number,b:number,i=-1){
 const queue:Point[]=[[Math.round(x/10)*10,Math.round(z/10)*10]],parents=new Map<string,Point>()
 let best=queue[0],d=Infinity
 for(let j=0;j<queue.length;j++){
 let p=queue[j],r=Math.hypot(p[0]-a,p[1]-b)
 if(r<d){best=p;d=r}
 if(r<7)break
 for(let [u,v] of [[10,0],[-10,0],[0,10],[0,-10],[10,10],[10,-10],[-10,-10],[-10,10]]){
 const q:Point=[p[0]+u,p[1]+v]
 if(!parents.has(String(q))&&valid(...q)){parents.set(String(q),p);queue.push(q)}
 }}
 route=[];goal=i
 while(best!==queue[0]){route.unshift(best);best=parents.get(String(best))!}
 }
 move.current=i=>walk(...spots[i],i)
 function tap(e:PointerEvent){
 const a=(e.clientX-W/2)/S,b=(e.clientY-Y)/S
 const i=spots.findIndex(([u,v],index)=>Math.abs(a-u)<66&&b>v*vertical-(index===4?126:174)&&b<v*vertical+28)
 if(i>=0)move.current(i);else walk(a,b/vertical)
 }
 function key(e:KeyboardEvent){
 if(document.querySelectorAll('dialog[open]').length>1)return
 const k=e.key.toLowerCase()
 if(k==='e'&&closest>=0&&!e.repeat){visit(closest);return}
 if('123456'.includes(k)&&k.length===1){move.current(+k-1);return}
 if(['arrowleft','arrowright','arrowup','arrowdown','w','s','a','d'].includes(k)){e.preventDefault();keys.add(k);route=[];goal=-1}
 }
 const up=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase()),clear=()=>keys.clear()
 window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',clear);window.addEventListener('resize',resize);let startX=0,startY=0,prevX=0,prevY=0,drag=false
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);prevX=startX=e.clientX;prevY=startY=e.clientY;drag=false}
 el.onpointermove=e=>{if(!el.hasPointerCapture(e.pointerId)||mode.current)return
 if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)drag=true
 if(drag)gl?.rotate(e.clientX-prevX,e.clientY-prevY)
 prevX=e.clientX;prevY=e.clientY}
 el.onpointerup=e=>{if(!drag){if(gl&&!mode.current)gl.pick(e.clientX,e.clientY,walk);else tap(e)}}
 el.onwheel=e=>{e.preventDefault();if(!mode.current)gl?.zoom(Math.exp(-e.deltaY*.001))}
 const c=ctx
 function rect(a:number,b:number,w:number,h:number,col:string){c.fillStyle=col;c.fillRect(a,b,w,h)}
 function oval(a:number,b:number,w:number,h:number,col:string){c.fillStyle=col;c.beginPath();c.ellipse(a,b,w,h,0,0,Math.PI*2);c.fill()}
 function poly(col:string,...points:Point[]){c.fillStyle=col;c.beginPath();for(let p of points)c.lineTo(...p);c.closePath();c.fill()}
 // Oblique projection: depth runs up and to the right.
 function cube(a:number,b:number,w:number,h:number,d:number,col:string){
 rect(a,b-h,w,h,col)
 for(const [fill,pts] of [[col,0],['#ffffff38',0],[col,1],['#130d35aa',1]] as const){
 if(pts)poly(fill,[a+w,b],[a+w+d,b-d*.65],[a+w+d,b-d*.65-h],[a+w,b-h])
 else poly(fill,[a,b-h],[a+d,b-h-d*.65],[a+w+d,b-h-d*.65],[a+w,b-h])
 }}
 function tree(a:number,b:number,s:number){
 c.save();c.translate(a,b);c.scale(s,s)
 oval(2,0,20,6,'#100f2d66');cube(-4,0,7,22,4,'#663745')
 for(let j=0;j<4;j++){let w=37-j*8;cube(-w*.62,-14-j*13,w,16,w*.32,['#145052','#197364','#389770','#76b76d'][j])}c.restore()}
 function building(i:number,a:number,b:number){
 c.save();c.translate(a,b)
 const color=['#fa6335','#8863ef','#2993c2','#de4770','#ef9932','#39ac88'][i]
 oval(0,-19,68,18,'#130e3455')
 if(i===4){cube(-14,-18,22,26,8,'#694340');cube(-53,-43,100,32,10,'#ae623a');rect(-45,-66,84,14,'#fed48e')}
 else{
 cube(-53,-24,91,55,21,'#ffd190')
 cube(-58,-74,100,13,26,color)
 for(let j=1;j<=4;j++)cube(-58+j*10,-74-j*9,100-j*20,10,26,color)
 cube(-20,-24,25,36,3,'#543045');rect(-3,-44,4,4,'#ffb54e')
 for(let u of [-45,12]){rect(u,-62,18,22,'#642e40');rect(u+2,-60,14,17,'#fff598');rect(u+8,-60,2,18,'#a45445');rect(u,-53,18,2,'#a45445')}
 if(i===2){cube(28,-96,11,36,9,'#aa513f')}
 }
 oval(0,0,21,8,closest===i?'#ff7a47':'#ffdfa4')
 if(i<3&&!(collected.current&1<<i)){let dy=Math.sin(time*3+i)*4;poly('#ffe243',[0,-28+dy],[9,-15+dy],[0,-3+dy],[-9,-15+dy]);poly('#fff8be',[0,-28+dy],[0,-3+dy],[-9,-15+dy])}
 c.restore()}
 function draw(t:number){
 id=requestAnimationFrame(draw)
 if(t-last<25)return
 let dt=Math.min(.09,(t-last)/1000);last=t
 if(document.querySelectorAll('dialog[open]').length>1){clear();return}
 time+=dt
 const pressed=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
 let dx=pressed('d','arrowright')-pressed('a','arrowleft'),dz=pressed('s','arrowdown')-pressed('w','arrowup')
 if(gl&&!mode.current)[dx,dz]=gl.direction(dx,dz)
 let speed=dt*275
 if(route.length){dx=route[0][0]-x;dz=route[0][1]-z;speed=Math.min(speed,Math.hypot(dx,dz))}
 const length=Math.hypot(dx,dz)
 if(length){if(dx)face=Math.sign(dx);step+=dt*15
 let u=x+dx/length*speed,v=z+dz/length*speed
 if(route.length||valid(u,z))x=u
 if(route.length||valid(x,v))z=v}
 if(route.length&&distance(...route[0])<.1)route.shift()
 closest=spots.findIndex(p=>distance(...p)<36)
 setNear(closest)
 if(!route.length&&goal>=0){let dest=goal;goal=-1;if(dest===closest)visit(dest)}
 if(gl&&!mode.current){gl.frame(x,z,step,!!length,face,time,route,collected.current);return}
 const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#241937');bg.addColorStop(.4,'#a45068');bg.addColorStop(1,'#111023');c.fillStyle=bg;c.fillRect(0,0,W,H)
 let seed=783;const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let j=0;j<130;j++)rect(random()*W,random()*H*.36,2,2,'#fff4bf88')
 for(let k=0;k<3;k++)for(let a=0;a<W;a+=6){let y=H*(.17+k*.095)+Math.sin(a*.017+k*4)*31+random()*9;rect(a,y,6,H,['#723853','#442b50','#211c36'][k])}
 c.save();c.translate(W/2,Y);c.scale(S,S)
 for(let j=0;j<4;j++)oval(0,25-j*7,412,(247-j*5)*vertical,['#19152a','#5b3441','#a45446','#497351'][j])
 for(let j=0;j<530;j++){let a=random()*780-390,b=random()*430-215;if(Math.hypot(a/390,b/225)<1)rect(a,b*vertical,5,3,j%2?'#648e59':'#315e49')}
 for(let j=0;j<48;j++){let r=j/48*6.283;tree(377*Math.cos(r),212*Math.sin(r)*vertical,.45+random()*.54)}
 function road(p:Point[]){c.beginPath();for(let [a,b] of p)c.lineTo(a,b*vertical);c.lineCap='round';c.lineJoin='round';c.lineWidth=30;c.strokeStyle='#da985c';c.stroke();c.strokeStyle='#ffc275';c.lineWidth=22;c.stroke()}
 road([spots[0],spots[1],spots[2],spots[5],[90,119],[-90,119],spots[3],spots[0]])
 road([[-90,119],[-90,199],[90,199],[90,119]])
 oval(0,0,174,94*vertical,'#ecaa65');oval(0,0,167,89*vertical,'#76d9c9');oval(0,-4,157,81*vertical,'#257f92');oval(0,-7,139,68*vertical,'#236787')
 for(let j=0;j<66;j++){let a=random()*295-150,b=random()*150-75;if(Math.hypot(a/145,b/76)<1)rect(a+Math.sin(time+j)*4,b*vertical,random()*16+5,2,'#91f5ec85')}
 const boat=38*Math.sin(time*.42)
 cube(boat-21,1,36,8,9,'#de5b37');rect(boat,-39,3,33,'#502e40');poly('#fff1c4',[boat-2,-39],[boat-2,-12],[boat-23,-12])
 for(let j=0;j<route.length;j+=3)oval(route[j][0],route[j][1]*vertical,4,4,'#fff7cb')
 const objects=spots.map(([a,b],i)=>({depth:b-18,paint:()=>building(i,a,b*vertical)}))
 objects.push({depth:z,paint:()=>{
 c.save();c.translate(x,z*vertical);oval(0,0,22,7,'#28162e88')
 c.scale(face,1);let gait=length?Math.sin(step)*5:0
 for(let j of [-1,1])cube(j*8-7,-Math.max(0,j*gait),11,17,4,'#252038')
 c.translate(0,-Math.abs(gait));cube(-17,-15,29,24,7,'#ff551d');cube(-21,-32,37,31,8,'#ffae73');cube(-23,-54,41,13,9,'#241c34');cube(-20,-63,24,8,7,'#332943')
 for(let j of [-1,1]){rect(j*9-7,-52,15,12,'#201932');rect(j*9-4,-49,8,6,'#ffde9f');rect(j*9,-49,3,6,'#191428')}
 rect(-3,-38,7,2,'#622637');c.restore()}})
 objects.sort((a,b)=>a.depth-b.depth).forEach(o=>o.paint())
 c.restore()
 c.font='bold '+Math.max(11,Math.min(15,S*14))+'px Arial';c.textAlign='center'
 spots.forEach(([a,b],i)=>{
 let label=(i<3&&collected.current&1<<i?'✓ ':'')+names[i],w=c.measureText(label).width+16
 let u=W/2+a*S,v=Y+(b*vertical-(i===4?100:148))*S
 rect(u-w/2,v-14,w,25,closest===i?'#c3481b':'#171326');c.fillStyle='#fff6db';c.fillText(label,u,v+3)
 })
 }
 id=requestAnimationFrame(draw)
 return()=>{gl?.dispose();cancelAnimationFrame(id);window.removeEventListener('resize',resize);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);panel.close()}
 },[])
 return <dialog style={{backgroundImage:'url('+HILLS+')'}} ref={modal} className="town" onCancel={exit}>
 <canvas className="terrain" hidden={flat} ref={surface} aria-hidden="true"/>
 <canvas ref={ref} aria-label="Nainital town. Tap the ground to move or a building to visit."/>
 <header><strong>NAINITAL <b>◆ {score.toString(2).replaceAll('0','').length}/3</b></strong><button onClick={exit}>Exit town ×</button></header>
 {support&&<aside>{!flat&&<><button aria-label="Zoom in" onClick={()=>view.current?.zoom(1.45)}>+</button><button aria-label="Zoom out" onClick={()=>view.current?.zoom(.69)}>−</button><button aria-label="Reset camera" onClick={()=>view.current?.reset()}>↺</button></>}<button onClick={()=>{mode.current=!flat;setFlat(!flat)}}>{flat?'3D':'Map'}</button></aside>}
 <footer>{near>=0?<button className="cta" onClick={()=>visit(near)}>Enter {names[near]} ↗</button>:<span>{support&&!flat?'Drag to orbit · Tap to visit':'Tap a building to visit'}</span>}<small>WASD / Arrows · E to enter · 1–6 to travel</small></footer>
 </dialog>
}
