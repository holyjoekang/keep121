// Original, fixed pigment fields. Coordinates are relative to the centre fold.
const plates = [
  ['183263 347a95 d28759', [6,46,9,24,0],[20,34,16,13,1],[28,24,7,10,0],[23,56,9,11,0],[14,67,10,9,1],[4,75,4,10,2],[32,50,5,5,2],[10,18,4,5,1]],
  ['342e41 734561 b9665e',[0,60,18,21,0],[13,50,8,16,1],[22,36,7,10,0],[16,24,4,7,2],[31,57,7,10,2],[22,73,7,9,1]],
  ['1c494c 7d9f79 448881',[4,24,10,9,0],[14,34,14,7,2],[26,40,11,6,1],[28,53,5,12,0],[10,66,14,7,1],[2,78,5,5,2]],
  ['393851 72689c b19bac',[2,33,8,23,0],[15,25,7,9,1],[16,49,9,20,2],[26,62,9,11,1],[12,73,10,10,0],[31,36,4,6,2]],
  ['272935 626175 b59a80',[8,54,9,25,0],[0,36,9,10,1],[17,61,14,8,2],[22,23,7,7,0],[29,34,8,8,1],[34,49,5,6,0]],
  ['214768 63a6ac cd8540',[2,49,7,10,2],[10,32,8,7,2],[23,41,9,23,0],[32,64,6,8,1],[16,72,7,9,1],[4,67,5,5,2]],
  ['412f58 8f495f cf8969',[0,63,5,20,0],[14,57,12,10,2],[24,51,14,8,0],[25,32,9,13,1],[9,40,7,10,1],[1,23,5,9,2]],
  ['184c54 609982 7d7968',[3,34,10,13,1],[14,21,6,5,0],[21,44,12,10,0],[13,62,7,19,2],[27,73,6,7,1],[0,68,5,7,0]],
  ['343449 6c6581 788fa3',[0,26,12,7,1],[8,43,8,16,0],[20,39,6,7,2],[17,64,9,8,2],[29,59,10,11,0],[8,81,6,5,1]],
  ['2f446c b06567 e1a44c',[1,38,9,15,0],[8,57,10,11,1],[20,71,11,5,0],[29,56,6,8,2],[24,38,6,8,1],[30,23,5,8,0],[10,20,4,5,2],[3,78,4,6,2]],
  ['1e346a 338888 db824a',[4,46,9,23,0],[15,35,12,14,1],[27,27,10,10,0],[28,44,7,6,2],[20,59,15,9,0],[11,71,7,10,1],[2,79,4,7,2],[9,16,5,4,2]]
];
export function paint(canvas,id) {
  const [colors,...fields]=plates[id];
  const rgb=colors.split(' ').map(hex=>hex.match(/../g).map(x=>parseInt(x,16)));
  let seed=7543+id*761;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const g=Float32Array.from({length:65536},()=>rand()*2-1);
  function noise(x,y) {
    const i=Math.floor(x), j=Math.floor(y), k=(i+257*j)&65535;
    let u=x-i,v=y-j;
    u*=u*(3-2*u); v*=v*(3-2*v);
    return (1-v)*(g[k]*(1-u)+g[(k+1)&65535]*u)+v*(g[(k+257)&65535]*(1-u)+g[(k+258)&65535]*u);
  }
  const size=660,ctx=canvas.getContext('2d');
  canvas.width=canvas.height=size;
  const img=ctx.createImageData(size,size), data=img.data;
  for(let y=0;y<size;y++) for(let x=0;x<size/2;x++) {
    const a=x*100/size,b=y*100/size;
    function warp(d) {
      let n=0;
      for(let s=10;s>.12;s*=.48) n+=s*.49*noise(a/s+d,b/s);
      return n;
    }
    const X=a+warp(43),Y=b+warp(21);
    let r=0,t=0,h=0,total=0;
    for(const f of fields) {
      const d=((X-f[0])/f[2])**2+((Y-f[1])/f[3])**2;
      if(d>1.8) continue;
      const w=(1.8-d)**2, c=rgb[f[4]];
      total+=w;r+=c[0]*w;t+=c[1]*w;h+=c[2]*w;
    }
    if(!total) continue;
    const grain=rand()-.5,water=noise(X*.31,Y*.31)+.55*noise(a*1.5,b*1.5)+grain*.22;
    const wet=total+water*.45, edge=wet<.55?-.21:0;
    const shade=.98+water*.24+grain*.2+edge;
    const opacity=Math.min(1,(wet-.27)*7)*(.88+noise(X*.19,Y*.19)*.28+grain*.08);
    if(opacity<=0) continue;
    for(const col of [size/2+x,size/2-1-x]) {
      const p=(y*size+col)*4;
      data[p]=r/total*shade;data[p+1]=t/total*shade;data[p+2]=h/total*shade;data[p+3]=255*opacity;
    }
  }
  ctx.putImageData(img,0,0);
  for(let i=0;i<80;i++) {
    const f=fields[i%fields.length], x=f[0]+(rand()-.5)*f[2]*3.4,y=f[1]+(rand()-.5)*f[3]*3.3;
    if(y<6||y>94||x>47) continue;
    const s=.6+rand()**4*3.2;
    ctx.fillStyle='#'+colors.split(' ')[f[4]]+'9c';
    for(const sign of [-1,1]) {
      ctx.beginPath();ctx.arc(size*(.5+sign*x/100),size*y/100,s,0,Math.PI*2);ctx.fill();
    }
  }
}
