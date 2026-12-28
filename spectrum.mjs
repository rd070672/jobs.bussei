// Static, deterministic illustration. No animation or third-party resources.
export function spectrum(){
  let seed=487
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pieces=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 520">
  <defs>
    <radialGradient id="sky" cx="75%" cy="52%" r="62%"><stop stop-color="#1d482d"/><stop offset=".42" stop-color="#102d2b"/><stop offset="1" stop-color="#050d22"/></radialGradient>
    <linearGradient id="wave"><stop stop-color="#538355" stop-opacity="0"/><stop offset=".34" stop-color="#62ae58"/><stop offset=".62" stop-color="#b6ff91"/><stop offset=".85" stop-color="#81ce69"/><stop offset="1" stop-color="#edffdc"/></linearGradient>
    <radialGradient id="halo"><stop stop-color="#f5ffff"/><stop offset=".12" stop-color="#c3ff96" stop-opacity=".95"/><stop offset=".42" stop-color="#71e565" stop-opacity=".4"/><stop offset="1" stop-color="#77c340" stop-opacity="0"/></radialGradient>
  </defs><path fill="url(#sky)" d="M0 0h1600v520H0z"/>`]
  const dot=(x,y,r,fill,opacity)=>pieces.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" opacity="${opacity.toFixed(2)}"/>`)
  for(let i=0;i<490;i++)dot(350+1250*rnd(),520*rnd(),.4+1.1*rnd(),'#c5e9af',rnd()*.56)
  for(let j=0;j<2;j++){
    const point=(u,v)=>{
      const x=490+1170*u
      const y=405-240*u+104*Math.cos(u*7.4+j*1.95)+v*(94+80*Math.sin(u*9.7+j*2.3))+v*v*28
      return [x,y]
    }
    for(let k=0;k<=40;k++){
      const v=(k-20)/20
      const line=[]
      for(let n=0;n<=88;n++){
        const [x,y]=point(n/88,v)
        line.push(x.toFixed(1)+' '+y.toFixed(1))
        if(n%2===0&&k%2===0){
          if(rnd()<.054)dot(x,y,9+rnd()*12,'url(#halo)',.88*Math.min(1,n/30))
          dot(x,y,.8+1.4*rnd(),j?'#edffdf':'#baff9f',Math.min(1,n/32)*(.25+rnd()*.67))
        }
      }
      pieces.push(`<path d="M${line.join(' ')}" stroke="url(#wave)" stroke-width="${j?.75:1}" opacity="${j?.26:.42}" fill="none"/>`)
    }
  }
  return pieces.join('')+'</svg>'
}
