import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {io} from 'socket.io-client'
const socket=io({path:'/api/socket',addTrailingSlash:false,transports:['websocket']}),names=['Duque','Capitão','Assassino','Condessa','Embaixador'],desc=['Receba até 4 moedas do tesouro','Roube até 2 moedas do alvo','Pague 4 moedas para tirar uma carta do alvo','Bloqueie o Assassino','Compre uma carta, devolva uma e ganhe 1 moeda','Ganhe 2 moedas e acrescente 1 ao tesouro','Pague 8 moedas para retirar uma carta sem bloqueio']
function App(){
 const [online,setOnline]=useState(socket.connected)
 const [r,set]=useState(null),[msg,notice]=useState(''),[name,N]=useState(''),[code,C]=useState(''),[size,S]=useState(3),[target,T]=useState(-1),[now,tick]=useState(Date.now())
 useEffect(()=>{
 socket.on('state',x=>{set(x);notice('');tick(Date.now())})
 socket.on('notice',notice)
 socket.on('connect',()=>{setOnline(true);notice('')})
 socket.on('connect_error',()=>{setOnline(false);notice('Servidor de salas indisponível. Tentando novamente…')})
 socket.on('disconnect',()=>{setOnline(false);set(null);notice('Conexão perdida. Tentando reconectar…')})
 setOnline(socket.connected)
 const timer=setInterval(()=>tick(Date.now()),500)
 return ()=>clearInterval(timer)
 },[])
 const {players:a,turn,me,claim,winner}=r||{},mine=a?.[me],victims=a?.map((x,i)=>i).filter(i=>i!==me&&a[i].count>0)||[],victim=victims.includes(target)?target:victims[0]
 const ready=r?.waiting?.includes(me),move=k=>socket.emit('move',r.seq,k,victim)
 const label=k=>k===5?'Trabalhar':k===6?'Exílio':names[k]+(mine.hand.includes(k)?' · Sua carta':' · Blefe')
 const title=turn==null?'Reúna o conselho':winner!=null?a[winner].name+' venceu!':({
 turn:turn===me?'Sua vez de agir':'Vez de '+a[turn].name,
 guard:'Bloquear '+names[r.action]+' ou aceitar?',
 react:a[r.actor].name+' declarou '+names[r.role]+(r.target!=null?' contra '+a[r.target].name:''),
 counter:a[r.actor].name+' bloqueou com '+names[r.role],
 lose:ready?'Escolha a carta que vai perder':'Revelando uma carta',
 swap:ready?'Qual carta devolver?':'Troca de cartas'
 })[r.phase]
 const enter=code=>socket.emit('enter',{name,code})
 return <main className={r?'room':''}><header><strong>城</strong> CONSELHO DAS SOMBRAS {r&&<button onClick={()=>socket.emit('leave')}>Sair</button>}</header>
 {!r?<section><small>策略　 /　 JOGO DE BLEFE</small><h1>Muralha</h1>
 <p>Assuma uma identidade. Engane o conselho.<br/>Seja o último a manter sua influência.</p>
 <label>Seu nome<input placeholder="Viajante" maxLength={16} value={name} onChange={e=>N(e.target.value)}/></label>
 <button className="red" disabled={!online} onClick={()=>enter('')}>{online?'Criar sala ou jogar com bots →':'Conectando ao servidor…'}</button>
 <div className="row"><input aria-label="Código da sala" inputMode="numeric" placeholder="Código da sala" value={code} onChange={e=>C(e.target.value.replace(/\D/g,'').slice(0,6))}/><button disabled={!online||code.length!==6} onClick={()=>enter(code)}>Entrar</button></div></section>:
 <article><small>SALA　{r.code}</small>
 <h2>{title}</h2>
 <div className="row players">{a.map((x,i)=><div key={i} className={turn===i?'active':''}>{x.name}{i===me?' • você':x.bot?' • IA':''}<b>{turn==null?'Pronto':x.coins+' moedas · '+(r.phase==='swap'&&i===turn?x.count-1:x.count)+' carta(s)'}</b>{x.dead?.map(k=>names[k]).join(", ")}</div>)}</div>
 {turn==null||winner!=null?r.host===me?<><p>Compartilhe o código com seus amigos. Bots ocupam as vagas restantes ao iniciar.</p><label>Total de jogadores<select value={Math.max(size,a.length)} onChange={e=>S(+e.target.value)}>{[2,3,4,5,6].filter(n=>n>=a.length).map(n=><option key={n}>{n}</option>)}</select></label>
 <button className="red" onClick={()=>socket.emit('start',Math.max(size,a.length))}>{turn==null?'Iniciar partida':'Jogar novamente'}</button></>:<p>Aguardando o anfitrião iniciar.</p>:
 <>
 <p>Tesouro · {r.bank} moedas　{Math.max(0,Math.ceil((r.until-now)/1000))} s</p>
 <div className="hands">{mine.hand.map((id,k)=><div className="card" key={k} style={{backgroundImage:'linear-gradient(transparent,#100e0b),url(/art/'+['duque','capitao','assassino','condessa','embaixador'][id]+'.jpg)'}}><em>{['領','海','忍','華','使'][id]}</em>{names[id]}</div>)}</div>
 {ready?<div className="moves">
 {r.phase==='turn'?<>
 <label>Alvo de roubo, ataque ou exílio<select value={victim} onChange={e=>T(+e.target.value)}>{victims.map(i=><option key={i} value={i}>{a[i].name} · {a[i].coins} moedas</option>)}</select></label>
 {[5,0,1,2,4,6].map(k=><button key={k} disabled={k===0&&!r.bank||k===1&&!a[victim].coins||k===2&&mine.coins<4||k===6&&mine.coins<8} onClick={()=>move(k)}>{label(k)}<span>{desc[k]}</span></button>)}</>:['lose','swap'].includes(r.phase)?mine.hand.map((id,k)=><button key={k} onClick={()=>move(k)}>{r.phase==='lose'?'Revelar ':'Devolver '}{names[id]}</button>):<>
 {r.phase==='guard'?(r.action===2?[3]:[1,4]).map(k=><button key={k} onClick={()=>move(k)}>Bloquear · {label(k)}</button>):<button className="red" onClick={()=>move(-2)}>Contestar {names[r.role]}</button>}
 <button onClick={()=>move(-1)}>{r.phase==='guard'?'Aceitar ação':'Passar'}</button></>}
 </div>:<p>{mine.count?'Aguarde a decisão dos demais.':'Você foi eliminado. Acompanhe o restante da partida.'}</p>}
 <small>HISTÓRICO</small>{r.log.slice(0,6).map((x,i)=><div className="log" key={i}>{x}</div>)}</>}
 </article>}
 {msg&&<p role="alert">{msg}</p>}
 <details><summary>Como jogar</summary><p>Cada pessoa começa com duas cartas secretas e duas moedas. Existem três cópias de cada papel. Quem perder as duas cartas sai e devolve as moedas ao tesouro. Vence a última pessoa com cartas.</p>
 <p>Declare um papel mesmo sem a carta. Se alguém contestar, quem mentiu perde uma carta e a declaração falha. Se for verdade, o desafiante perde uma carta e quem provou o papel troca a carta por outra do baralho. O custo de uma ação nunca é devolvido.</p>
 <p>Depois das contestações, o alvo pode bloquear um roubo com Capitão ou Embaixador e um ataque com Condessa. Bloqueios também podem ser contestados. Se o tempo acabar, o jogo decide automaticamente. Nas contestações, o silêncio vale como passar.</p>
 {names.map((x,i)=><p key={x}>{x} · {desc[i]}</p>)}</details></main>
}
createRoot(document.getElementById('root')).render(<App/>)

