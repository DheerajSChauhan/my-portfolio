import {Town} from './town'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,useTransform,useMotionValue,useSpring,useReducedMotion} from 'framer-motion'
import {mount} from './world'
declare const RESUME:string
const email='dheerajsinghchauhan2004@gmail.com',github='https://github.com/DheerajSChauhan'
const projects=[
 ['NoteNest','Real-time writing workspace','Writers need one place to draft, add media and publish notes without losing edits.','A Tiptap editor supports headings, links, images and code blocks. Convex syncs edits while Clerk JWTs protect private routes. Authors can publish selected notes.','Under 300 ms sync latency · 40% higher session engagement · Zero unauthorized route access in testing','Next.js (App Router), TypeScript, Tailwind CSS, Convex, Clerk'],
 ['CollabSphere','Student collaboration platform','Students looking for teammates need to find projects and connect with peers.','React views share reusable components for discovery, networking and team formation. Passport sessions and Express middleware protect the REST API. MongoDB stores project data.','15+ reusable React components across devices','ReactJS, Node.js, Express.js, MongoDB, Passport.js, CSS'],
 ['Hotel Intelligence','Automated pricing & review scraper','Azzurro Hotels and Olympic Hotel Paddington needed daily competitor rates and guest reviews. Staff gathered both by hand.','Automated scrapers collect pricing and review data across properties. An internal web dashboard brings the results together for the operations team.','Eliminated daily manual competitor checks across multiple properties.','Python, Node.js, Web Scraping, Internal Dashboard']]
const resume=<a className="resume" download="Dheeraj-Singh-Chauhan.pdf" href={RESUME}>Download Résumé ↓</a>
declare const PORTRAIT:string
function Cover({play}:{play:()=>void}){
 const reduce=useReducedMotion()
 const a=useMotionValue(0),b=useMotionValue(0)
 const spring={stiffness:85,damping:19}
 const x=useSpring(a,spring),y=useSpring(b,spring)
 const [pulse,flash]=useState(false)
 const hero=useRef<HTMLDivElement>(null)
 function reset(){a.set(0);b.set(0)}
 return <div ref={hero} className="cover" onPointerMove={e=>{
 if(reduce||e.pointerType==='touch')return
 const r=e.currentTarget.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
 a.set((u-.5)*46);b.set((v-.5)*21)
 e.currentTarget.style.setProperty('--mx',u*100+'%');e.currentTarget.style.setProperty('--my',v*100+'%')
 }} onPointerLeave={reset}>
 <motion.div className="intro" initial={reduce?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.65}}>
 <small><i/> Available for work</small>
 <h1>Dheeraj Singh Chauhan</h1>
 <p>Full-Stack Developer &amp; Creative Technologist</p>
 <div className="actions"><a className="outlineBtn" href="#Projects">View projects ↘</a><a className="cta" href="#Contact">Get in touch ↗</a></div>
 </motion.div>
 <motion.button aria-label="Illuminate portrait" className="portrait" style={{x,y,rotateY:useSpring(useTransform(x,[-23,23],[-4,4]),spring)}} onClick={()=>{flash(true);setTimeout(()=>flash(false),750)}} animate={{scale:pulse&&!reduce?1.055:1,filter:pulse?'brightness(1.25)':'brightness(1)'}}><img draggable="false" alt="Dheeraj in a midnight blue coat" src={PORTRAIT}/></motion.button>
 <div className="glint"/>
 <div className="edge"><a href="#About">↓ &nbsp; Scroll to explore</a><button onClick={play}><span>◇</span> Explore 3D town ↗</button></div>
 </div>
}
declare const SUMMIT:string
function Horizon({play,open}:{play:()=>void,open:(id:number)=>void}){
 const reduced=useReducedMotion()
 const [paused,setPaused]=useState(false)
 const stop=!!reduced||paused
 return <footer className={'horizon'+(stop?' still':'')}>
 <div className="vista">
 <img className="summit" loading="lazy" alt="An orange-jacketed hiker overlooking the Himalayas" src={SUMMIT}/>
 <div className="flock" aria-hidden="true">{[0,1,2,3,4].map(i=><svg key={i} viewBox="0 0 36 16" style={{left:i*28,top:[22,7,16,31,19][i],width:[18,23,14,20,13][i],animationDelay:-i*.19+'s'}}><path fill="#0b2d4b" d="M0 0 Q12 2 18 10 Q23 3 36 1 Q23 6 18 15 Q12 5 0 0"/></svg>)}</div>
 <motion.div className="farewell" initial={reduced?false:{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.7}}>
 <small>Available for work</small>
 <h2>Let’s build together.</h2>
 <p>Have a role or a project in mind? Tell me what you’re working on.</p>
 <a href="#Contact">Get in touch <span>↗</span></a>
 </motion.div>
 {!reduced&&<button aria-label={paused?'Play animation':'Pause animation'} className="pause" onClick={()=>setPaused(v=>!v)}>{paused?'▶':'Ⅱ'}</button>}
 </div>
 <div className="frost" style={{backgroundImage:'url('+SUMMIT+')'}}>
 <div className="links">
 <div><a className="signature" href="#">Dheeraj Singh Chauhan</a><p>Full-Stack Developer &amp; Creative Technologist<br/>Nainital, India</p></div>
 <div><small>Explore</small><a href="#About">About</a><a href="#Experience">Experience</a><a href="#Projects">Projects</a><button onClick={play}>3D town ↗</button></div>
 <div><small>Selected work</small>{projects.map(([name],i)=><button key={name} onClick={()=>open(i)}>{name}</button>)}</div>
 <div><small>Connect</small><a href={'mailto:'+email}>Email ↗</a><a href={github}>GitHub ↗</a><a href="https://linkedin.com/in/dheerajsinghchauhan">LinkedIn ↗</a><a href={RESUME} download="Dheeraj-Singh-Chauhan.pdf">Résumé ↓</a></div>
 </div>
 <div className="copyright"><span>© {new Date().getFullYear()} Dheeraj Singh Chauhan</span><a href="#">Back to top ↑</a></div>
 </div></footer>
}

function App(){
const [town,play]=useState(false)
const canvas=useRef<HTMLCanvasElement>(null),game=useRef<ReturnType<typeof mount>>(),dialog=useRef<HTMLDialogElement>(null)
const [index,set]=useState(0),[score,collect]=useState(0),[copied,copy]=useState(false),[menu,toggle]=useState(false),[draft,ready]=useState('')
const p=projects[index]
function open(i:number){set(i);collect(v=>v|1<<i);dialog.current?.showModal()}
useEffect(()=>{game.current=mount(canvas.current!)
function key(e:KeyboardEvent){if(!canvas.current||canvas.current.getBoundingClientRect().top>innerHeight||canvas.current.getBoundingClientRect().bottom<0||document.querySelector(".town")||dialog.current?.open||e.target!==document.body)return
if(['1','2','3'].includes(e.key))open(+e.key-1)
if(e.code==='Space'){e.preventDefault();game.current?.jump()}}
window.addEventListener('keydown',key);return()=>{game.current?.dispose();window.removeEventListener('keydown',key)}},[])
return <>
<header className="flex items-center justify-between"><a href="#" className="logo">DSC<b>.</b></a>
<nav className={menu?'show':''}>{['About','Experience','Projects','Contact'].map(x=><a key={x} href={'#'+x} onClick={()=>toggle(false)}>{x}</a>)}</nav>{resume}<button className="mobile" onClick={()=>toggle(!menu)} aria-label="Menu">{menu?'×':'☰'}</button></header>
{town&&<Town score={score} exit={()=>play(false)} visit={i=>{if(i<3)open(i);else{play(false);document.getElementById(['About','Experience','Contact'][i-3])?.scrollIntoView()}}}/>}<main>
<Cover play={()=>play(true)}/><section id="About"><div className="bio"><small>01 / About</small><h2>Behind the screen</h2><p>I’m Dheeraj Singh Chauhan, a Computer Science &amp; Engineering graduate from VIT Bhopal (8.3 CGPA) based in Nainital, India. I’ve built production React and Next.js apps, automated competitor research and created 150+ video ads for teams in India and Australia.</p>{resume}</div><div className="world">
<button className="avatar" aria-label="Make Dheeraj jump" onClick={()=>game.current?.jump()}><canvas ref={canvas} width="1400" height="1200"/></button>
{projects.map(([title],i)=><motion.button key={title} aria-label={'Collect '+title} title={title} whileHover={{scale:1.24}} whileTap={{scale:.8}} transition={{type:'spring'}} className={'gem g'+i+(score&1<<i?' got':'')} onClick={()=>open(i)}><span/>{score&1<<i?'✓':'0'+(i+1)}</motion.button>)}
<div className="hud"><b>◆ {score.toString(2).replaceAll('0','').length}/3</b> {score===7?'All projects discovered!':'Tap gems to explore projects'}</div>
</div></section>
<section id="Experience"><small>02 / Career</small><h2>Experience &amp; skills</h2>
{[['Azzurro Hotels','Full Stack Developer & Creative Video Editor','Sydney · Remote','Aug – Oct 2026'],['Formac Software Services Ltd.','Frontend Development Intern','Raipur · Remote','Dec 2025 – Mar 2026']].map(([a,b,c,d])=><article key={a}><div><h3>{a}</h3>{b}</div><div>{d}<br/>{c}</div></article>)}
<div className="flex flex-wrap gap-2 mt-8">{'C++,Python,Go,JavaScript,TypeScript,ReactJS,Next.js,Tailwind CSS,Node.js,Express.js,WebSockets,Web Scraping,MySQL,MongoDB,PostgreSQL,Redis,Vercel'.split(',').map(x=><em key={x}>{x}</em>)}</div></section>
<section id="Projects"><small>03 / Case studies</small><h2>Selected projects</h2>
{projects.map(([title,desc],i)=><button className="row" key={title} onClick={()=>open(i)}><b>0{i+1}</b><div><h3>{title}</h3>{desc}</div><b>↗</b></button>)}
<h3 className="mt-16">Creative gallery</h3><p className="text-sm">Concept frames · Scroll sideways to explore</p>
<div className="gallery flex gap-4 overflow-auto">{['✎  New note','STAY / SYD','●  Synced','150+ / CUTS','★  4.8'].map((x,i)=><motion.div whileHover={{scale:.96}} key={x}>{x}<small>{['Editor UI','Hotel ad','Status interaction','Video campaign','Review UI'][i]}</small></motion.div>)}</div></section>
<section id="Contact"><small>04 / Contact</small><h2>Let’s work together<b>.</b></h2>
<a href={'mailto:'+email}>{email}</a> <button className="text-orange-400" onClick={async()=>{try{await navigator.clipboard.writeText(email);copy(true)}catch{prompt('Copy email',email)}}}>{copied?'Copied ✓':'Copy email'}</button>
<form onChange={()=>ready('')} onSubmit={e=>{e.preventDefault();let data=new FormData(e.currentTarget);let url='mailto:'+email+'?subject='+encodeURIComponent('Portfolio enquiry from '+data.get('name'))+'&body='+encodeURIComponent(data.get('message')+'\n\n'+data.get('email'));ready(url);location.href=url}}>
<input required name="name" placeholder="Your name"/><input required name="email" type="email" placeholder="Your email"/><textarea name="message" required placeholder="Tell me about your project or role"/><button className="cta">Open email draft ↗</button>{draft&&<p>Send from your email app. If it didn’t open, copy my address above.</p>}</form>
</section>
</main><Horizon play={()=>play(true)} open={open}/>
<dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><div><button className="float-right text-3xl" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button><small>Project 0{index+1}</small><h3>{p[0]}</h3>{['Problem','Architecture','Results','Stack'].map((x,i)=><p key={x}><b>{x}</b><br/>{p[i+2]}</p>)}{index===2?<small>Private production tool</small>:<><a href={github} target="_blank" rel="noreferrer">GitHub profile ↗</a> <button disabled>Live demo pending</button></>}</div></dialog></>}
createRoot(document.getElementById('root')!).render(<App/>)

