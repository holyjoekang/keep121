'use strict';
(() => {
  const files=[
  {
    "name": "M10실습용_못끝낸분.zip",
    "size": 4414,
    "sha256": "1887de4a570995568f0ba5df0c0fd47efd63a4b111642ebb2733b7af818cc7af",
    "sources": [
      "files/m10-ready.zip"
    ]
  },
  {
    "name": "M8_시작.zip",
    "size": 3436,
    "sha256": "f102571c8b66e7eafb271d912cbab74f681358dd74879d3ce37505eb3f13dd72",
    "sources": [
      "files/m08-ready.zip"
    ]
  },
  {
    "name": "M7_자료.zip",
    "size": 283359,
    "sha256": "ea8686f602d90d71451f791f0fac402444da3647698fdad85f501ab7032660b2",
    "sources": [
      "files/m07-proposal.zip"
    ]
  },
  {
    "name": "대외AM팀_4분기연간_성과보고_사업부장용_시안_v2.html",
    "size": 38671,
    "sha256": "635f3b240f29dec93b7394bfb958f516b05c0029976bf359404bc5c046852199",
    "sources": [
      "files/m06-sales-report.html.txt"
    ]
  },
  {
    "name": "파이프라인_대시보드_예비.html",
    "size": 56831,
    "sha256": "67b3cddc1bc4b25b3a78a65ab862fbedc375a1b65972403d3dd7402571a95cc8",
    "sources": [
      "files/m04-pipeline.html.txt"
    ]
  },
  {
    "name": "M4-2_데이터,데시보드.zip",
    "size": 25285,
    "sha256": "0036759d68b6d7bc64c8fead8f4566f721f83729c374e7870a0815c8cc168891",
    "sources": [
      "files/m04-data.zip"
    ]
  },
  {
    "name": "미래온참고.zip",
    "size": 103491,
    "sha256": "9a526ac99f663b6fb37d3a7bc24b7dbe501f877f99934a9036835ac6c2647528",
    "sources": [
      "files/m04-reference.zip"
    ]
  },
  {
    "name": "미래온_01.원본.zip",
    "size": 104716,
    "sha256": "6a204a8fd66a8c9761e65f8d514184d7b25fd12970ca52d465a70feb018a464e",
    "sources": [
      "files/m04-source.zip"
    ]
  },
  {
    "name": "02참고자료.zip",
    "size": 19032,
    "sha256": "4714721d2fe75df86f9c389e2286f850c8198ae03751975da5da3e62221af73e",
    "sources": [
      "files/m03-reference.zip"
    ]
  },
  {
    "name": "01.원본메일.zip",
    "size": 104716,
    "sha256": "b74cc5eb2b35c3649c46f9fcaa56b230d411f47abf005b78fa4f5b46050891b6",
    "sources": [
      "files/m03-source.zip"
    ]
  },
  {
    "name": "사내자료.zip",
    "size": 19050,
    "sha256": "95422af4c36c79d2eaa834db9bc82794e7c805ddd5751a041bd6b8ff36b5577d",
    "sources": [
      "files/m02-reference.zip"
    ]
  },
  {
    "name": "M2_채팅.코드.zip",
    "size": 102019,
    "sha256": "7e7ef48a1e0689c68d3205a9041ba194efeb2add2456e2b630008b2bce1552a9",
    "sources": [
      "files/m02-mail.zip"
    ]
  },
  {
    "name": "M1.세미나회신.zip",
    "size": 16514,
    "sha256": "4de8256eabaaaa705d965c72fb33abf218a421cb2642c03db9f255af89f0e2a8",
    "sources": [
      "files/m01-seminar.zip"
    ]
  },
  {
    "name": "영업Agent강의안.zip",
    "size": 22827361,
    "sha256": "6f7b143505908ed63b8c87e58adabd2e85260085e8b963c1f99dededafe0e7e3",
    "sources": [
      "files/slides-1.part",
      "files/slides-2.part",
      "files/slides-3.part",
      "files/slides-4.part",
      "files/slides-5.part",
      "files/slides-6.part",
      "files/slides-7.part",
      "files/slides-8.part"
    ]
  },
  {
    "name": "삼성디자인_양식.zip",
    "size": 15391,
    "sha256": "2ebe5b9cf11fca27fd8baf8c26de3b38c6a5f0060fb0946e7cca6747f8f16839",
    "sources": [
      "files/m10-layouts.zip"
    ]
  },
  {
    "name": "미래온_제안준비현황_대시보드(사내용).html",
    "size": 14766,
    "sha256": "1c6ef7a304bb328d3f918658e9fae3e5a243b4befad3f6b543597bc4dbdca0ea",
    "sources": [
      "files/m10-dashboard.html.txt"
    ]
  },
  {
    "name": "미래온_사전제안요약서_발송본.html",
    "size": 22944,
    "sha256": "c890e95f1514e21ecc4f4b395b413ca198a47f8ca908a3bbef13cd5714b8662f",
    "sources": [
      "files/m10-proposal.html.txt"
    ]
  },
  {
    "name": "누리생명_제안준비현황_대시보드(사내용).html",
    "size": 26001,
    "sha256": "5f0d6aaf4db5ea5c05ba096ec8de8c0ee85f17ed0558ce8291e386caf6da2a0f",
    "sources": [
      "files/m11-dashboard.html.txt"
    ]
  },
  {
    "name": "누리생명_사전제안요약서_발송본.html",
    "size": 51890,
    "sha256": "67d6965bd3adaf7b9b438a8262504f7ad1c644c15fdbb64194cf07accb24f67e",
    "sources": [
      "files/m11-proposal.html.txt"
    ]
  },
  {
    "name": "M11_누리생명.zip",
    "size": 180534,
    "sha256": "47dab31756c60fd4d2b9f97f6146ad9b01f6c3986c00f120e4f91cf8adef0aea",
    "sources": [
      "files/m11-input.zip"
    ]
  },
  {
    "name": "네온스트라이크_Wide.html",
    "size": 78988,
    "sha256": "d4d32d02f6e73a85ba2e4cd1868cf28264edbfe13f0552df465a94b886ebdda7",
    "sources": [
      "files/game-wide.html.txt"
    ]
  }
];
  const order=[13,12,11,10,9,8,7,6,5,4,3,2,1,0,16,15,14,19,18,17,20];
  const status=document.querySelector('#getStatus');
  let busy=false, timer;
  function message(s){status.textContent=s;status.hidden=false}
  async function load(index){
    const file=files[index];
    const chunks=[];
    for (const url of file.sources) {
      const response=await fetch(url);
      if(!response.ok)throw Error('file');
      chunks.push(await response.arrayBuffer());
    }
    const blob=new Blob(chunks,{type:file.name.endsWith('.zip')?'application/zip':'text/html'});
    if(blob.size!==file.size)throw Error('length');
    const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
    if(actual!==file.sha256)throw Error('checksum');
    return blob;
  }
  // Store the original bytes without recompressing office documents and existing ZIPs.
  const table=Array.from({length:256},(_,x)=>{
    for(let i=0;i<8;i++)x=(x>>>1)^((x&1)?0xedb88320:0);
    return x>>>0;
  });
  function crc32(bytes){
    let v=-1;
    for(let i=0;i<bytes.length;i++)v=(v>>>8)^table[(v^bytes[i])&255];
    return (v^-1)>>>0;
  }
  function header(size){
    const bytes=new Uint8Array(size), v=new DataView(bytes.buffer);
    return {bytes,word:(i,n)=>v.setUint16(i,n,true),long:(i,n)=>v.setUint32(i,n,true)};
  }
  async function bundle(){
    const data=[],directory=[],enc=new TextEncoder();
    let offset=0,centralSize=0;
    const date=((2026-1980)<<9)|(12<<5)|17;
    for(const [n,index] of order.entries()){
      message('원본 파일을 확인하고 있습니다 · '+(n+1)+' / '+order.length);
      const file=files[index], payload=await load(index),name=enc.encode(file.name);
      const crc=crc32(new Uint8Array(await payload.arrayBuffer()));
      const h=header(30);
      h.long(0,0x04034b50);h.word(4,20);h.word(6,0x800);h.word(12,date);
      h.long(14,crc);h.long(18,file.size);h.long(22,file.size);h.word(26,name.length);
      data.push(h.bytes,name,payload);
      const d=header(46);
      d.long(0,0x02014b50);d.word(4,20);d.bytes.set(h.bytes.subarray(4),6);d.long(42,offset);
      directory.push(d.bytes,name);
      offset+=30+name.length+file.size;centralSize+=46+name.length;
    }
    const end=header(22);end.long(0,0x06054b50);
    end.word(8,order.length);end.word(10,order.length);end.long(12,centralSize);end.long(16,offset);
    return new Blob([...data,...directory,end.bytes],{type:'application/zip'});
  }
  document.addEventListener('click',async e=>{
    const button=e.target.closest('button[data-file]');
    if(!button||busy)return;
    clearTimeout(timer);
    const k=button.dataset.file,group=k==='all';
    const name=group?'KeepSignal_Agent_20261216-17.zip':files[k].name;
    busy=true;
    document.querySelectorAll('[data-file]').forEach(b=>b.disabled=true);
    try{
      message('파일을 확인하고 있습니다 · '+name);
      const blob=group?await bundle():await load(k);
      const link=document.createElement('a');
      const url=URL.createObjectURL(blob);
      link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      message('다운로드를 요청했습니다 · '+name);
    }catch{
      message('파일을 확인하지 못했습니다. 새로고침 후 다시 받거나 원본 패들렛을 이용하세요.');
    }finally{
      busy=false;document.querySelectorAll('[data-file]').forEach(b=>b.disabled=false);
      timer=setTimeout(()=>{status.hidden=true},5500);
    }
  });
})();
