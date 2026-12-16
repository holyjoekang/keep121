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
  },
  {
    "name": "업무카드_분류표.xlsx",
    "size": 8426,
    "sha256": "4dd176d10c8ee23f4c58dee08ce950a5ab55b81e96bfe7a98dce02ff31929793",
    "sources": [
      "files/task-list.xlsx"
    ]
  },
  {
    "name": "경로B_회신초안.docx",
    "size": 40661,
    "sha256": "1d318419c6b8ae854247bad1abae515b72f52a3ebbafa9c96b916036846dd1c4",
    "sources": [
      "files/reply-b.docx"
    ]
  },
  {
    "name": "근거표.xlsx",
    "size": 12611,
    "sha256": "52cfe5fdd581d6bf39d2c52baacba0372c1df5316639186fced4cf04b9627a23",
    "sources": [
      "files/evidence.xlsx"
    ]
  },
  {
    "name": "문서4_율현전자_메일.docx",
    "size": 37060,
    "sha256": "5f6066a0d21d3d69af462b6f7a7eff4b97405329cb4de98987733b091d11c58b",
    "sources": [
      "files/yulhyun.docx"
    ]
  },
  {
    "name": "경로B_회신초안_율현전자.docx",
    "size": 38225,
    "sha256": "b708dcb6f8ab9ebaff0668947c5c5260df644a50252e073340caf821bc860353",
    "sources": [
      "files/yulhyun-reply.docx"
    ]
  },
  {
    "name": "규칙후보.xlsx",
    "size": 6840,
    "sha256": "f53ec926cda38fccc80b7b45cb62df087a9e30e0ce627cd4d330acfbeefa04c8",
    "sources": [
      "files/checklist.xlsx"
    ]
  },
  {
    "name": "문서5_하늘유통_메일.docx",
    "size": 36974,
    "sha256": "709291d707cae4ca7f8fef54d899108817e9c914ac83ef83f3303dc70ac58b39",
    "sources": [
      "files/haneul.docx"
    ]
  },
  {
    "name": "문서1_해솔전자_메일.docx",
    "size": 37167,
    "sha256": "dd5f84c4c246863e35f52924c80c6e3a49e66f4f9ae3bb2019a15ef1db73cdef",
    "sources": [
      "files/haesol.docx"
    ]
  },
  {
    "name": "차별화비교표_예비.xlsx",
    "size": 6934,
    "sha256": "e85b9bf5f6807693d1980d129187965d734d5f6e09ae18b8bbdbcf72803dfca1",
    "sources": [
      "files/matrix-initial.xlsx"
    ]
  },
  {
    "name": "제안목차.md",
    "size": 6926,
    "sha256": "d074846aed18bd9da6837300e87e4cc9d1fe8a2ec873738c21afb47c7b9272d2",
    "sources": [
      "files/proposal.md"
    ]
  },
  {
    "name": "차별화비교표.xlsx",
    "size": 9554,
    "sha256": "903acb3ddd1ab50491cdc69c1481bd500527235045d6f9c361080dcdc71d954d",
    "sources": [
      "files/matrix.xlsx"
    ]
  },
  {
    "name": "미래온_ExecutiveSummary.docx",
    "size": 38930,
    "sha256": "1a4f3d02277a8694dd618f3affd22a24de1188c85323cf0691314eb02bb05c18",
    "sources": [
      "files/executive-summary.docx"
    ]
  },
  {
    "name": "문서5_하늘유통_회신초안.md",
    "size": 5150,
    "sha256": "5c2c855cdc6383eb81a4a70298797a8d58f4af7d785fda0531fcd7d1a9c3471f",
    "sources": [
      "files/reply-haneul.md"
    ]
  },
  {
    "name": "대시보드꾸미기.pptx",
    "size": 50479,
    "sha256": "2a485057fb8ea5dd44abdd5a66e1975c7cc7f1ed4ba78540113ce3b7fb4551cc",
    "sources": [
      "files/dashboard-design.pptx"
    ]
  },
  {
    "name": "영업실적_파이프라인_2026.xlsx",
    "size": 552716,
    "sha256": "e86350221c5a6822e93ed3ca2f3f48ed4c4b82ebae2fa50d75a19a686773602a",
    "sources": [
      "files/sales-fy26.xlsx"
    ]
  },
  {
    "name": "[삼성그룹]PPT 템플릿_16대9_Samsung블루.pptx",
    "size": 247483,
    "sha256": "80bb475658b68bcc40f84374693b097422a3d6b0042e43a24a5e0aa96db8b03b",
    "sources": [
      "files/blue-template.pptx"
    ]
  },
  {
    "name": "어제_CLAUDE.md",
    "size": 3079,
    "sha256": "78db4467f9000092fee7a0a5aa2d57ec440933fac07c07a754443e8ffc89f5c3",
    "sources": [
      "files/workspace-rules.md"
    ]
  },
  {
    "name": "예비_M10못끝낸분.zip",
    "size": 230915,
    "sha256": "18cd1c3f7e553fa043aa1263d500b2c18d778265caef6fa55110295672b5b2b2",
    "sources": [
      "files/m11-start.zip"
    ]
  },
  {
    "name": "세미나_참석명단.xlsx",
    "size": 11629,
    "sha256": "b799ed6c3fd03e194774272a44c36d5dd9bfb83212e1accab04c32bd0ada1e82",
    "sources": [
      "files/attendance.xlsx"
    ]
  },
  {
    "name": "제안준비_업무쪼개기.md",
    "size": 7234,
    "sha256": "04c22175210c2d1386ed39077ac6f454d6e89b730160bd039f127fdc1226b9c3",
    "sources": [
      "files/work-plan.md"
    ]
  },
  {
    "name": "제안팀_구성.md",
    "size": 5950,
    "sha256": "d6d90ad2df42e95970d05983717bf98c091c9de5291418fa5bc3d6f211d76362",
    "sources": [
      "files/work-roles.md"
    ]
  },
  {
    "name": "SKILL.md",
    "size": 12736,
    "sha256": "19a40258e7ad1568fb23d2339f968a9a60ac2cfdc26fe0c3a244d496812dede1",
    "sources": [
      "files/proposal-skill.md"
    ]
  },
  {
    "name": "제안팀_구성.md",
    "size": 13316,
    "sha256": "2a793500fdddc88029979e3cea13308f7391a20aba3cfda9f78da77cab73b204",
    "sources": [
      "files/proposal-roles.md"
    ]
  },
  {
    "name": "실습자료.zip",
    "size": 3580257,
    "sha256": "01857a00e92ac02c59cb5e137cb9412441d31c03e506446b07deb4f2a67f7e26",
    "sources": [
      "files/workshop-01.part",
      "files/workshop-02.part"
    ]
  },
  {
    "name": "Gong Gothic Medium.ttf",
    "size": 2114572,
    "sha256": "bfdfc4f5c1b74f4d1c0ad5db474c3050e1a6758511ce9e713f343cdd5458b545",
    "sources": [
      "files/gong-gothic-medium.ttf"
    ]
  },
  {
    "name": "영업Agent과정_교안2.zip",
    "size": 112253503,
    "sha256": "a0994e51ef850849f5fdba7421dfe360f637a90568220d1e4952b041626a61d5",
    "sources": [
      "files/instructor-v2-01.part",
      "files/instructor-v2-02.part",
      "files/instructor-v2-03.part",
      "files/instructor-v2-04.part",
      "files/instructor-v2-05.part",
      "files/instructor-v2-06.part",
      "files/instructor-v2-07.part",
      "files/instructor-v2-08.part",
      "files/instructor-v2-09.part",
      "files/instructor-v2-10.part",
      "files/instructor-v2-11.part",
      "files/instructor-v2-12.part",
      "files/instructor-v2-13.part",
      "files/instructor-v2-14.part",
      "files/instructor-v2-15.part",
      "files/instructor-v2-16.part",
      "files/instructor-v2-17.part",
      "files/instructor-v2-18.part",
      "files/instructor-v2-19.part",
      "files/instructor-v2-20.part",
      "files/instructor-v2-21.part",
      "files/instructor-v2-22.part",
      "files/instructor-v2-23.part",
      "files/instructor-v2-24.part",
      "files/instructor-v2-25.part",
      "files/instructor-v2-26.part",
      "files/instructor-v2-27.part",
      "files/instructor-v2-28.part",
      "files/instructor-v2-29.part",
      "files/instructor-v2-30.part",
      "files/instructor-v2-31.part",
      "files/instructor-v2-32.part",
      "files/instructor-v2-33.part",
      "files/instructor-v2-34.part",
      "files/instructor-v2-35.part",
      "files/instructor-v2-36.part",
      "files/instructor-v2-37.part",
      "files/instructor-v2-38.part",
      "files/instructor-v2-39.part"
    ]
  },
  {
    "name": "1일차.zip",
    "size": 77034640,
    "sha256": "30a19cdbf92dfd77706d9abefac698ba2f9d9c8e682815b62000d85c4909c4f2",
    "sources": [
      "files/day-1-update-01.part",
      "files/day-1-update-02.part",
      "files/day-1-update-03.part",
      "files/day-1-update-04.part",
      "files/day-1-update-05.part",
      "files/day-1-update-06.part",
      "files/day-1-update-07.part",
      "files/day-1-update-08.part",
      "files/day-1-update-09.part",
      "files/day-1-update-10.part",
      "files/day-1-update-11.part",
      "files/day-1-update-12.part",
      "files/day-1-update-13.part",
      "files/day-1-update-14.part",
      "files/day-1-update-15.part",
      "files/day-1-update-16.part",
      "files/day-1-update-17.part",
      "files/day-1-update-18.part",
      "files/day-1-update-19.part",
      "files/day-1-update-20.part",
      "files/day-1-update-21.part",
      "files/day-1-update-22.part",
      "files/day-1-update-23.part",
      "files/day-1-update-24.part",
      "files/day-1-update-25.part",
      "files/day-1-update-26.part",
      "files/day-1-update-27.part"
    ]
  },
  {
    "name": "영업Agent과정_교안.zip",
    "size": 96257170,
    "sha256": "8d61e6ea385f81162e06bdf687a2f5793df0020ee44177f9850c0dfc29e69b7d",
    "sources": [
      "files/instructor-v1-01.part",
      "files/instructor-v1-02.part",
      "files/instructor-v1-03.part",
      "files/instructor-v1-04.part",
      "files/instructor-v1-05.part",
      "files/instructor-v1-06.part",
      "files/instructor-v1-07.part",
      "files/instructor-v1-08.part",
      "files/instructor-v1-09.part",
      "files/instructor-v1-10.part",
      "files/instructor-v1-11.part",
      "files/instructor-v1-12.part",
      "files/instructor-v1-13.part",
      "files/instructor-v1-14.part",
      "files/instructor-v1-15.part",
      "files/instructor-v1-16.part",
      "files/instructor-v1-17.part",
      "files/instructor-v1-18.part",
      "files/instructor-v1-19.part",
      "files/instructor-v1-20.part",
      "files/instructor-v1-21.part",
      "files/instructor-v1-22.part",
      "files/instructor-v1-23.part",
      "files/instructor-v1-24.part",
      "files/instructor-v1-25.part",
      "files/instructor-v1-26.part",
      "files/instructor-v1-27.part",
      "files/instructor-v1-28.part",
      "files/instructor-v1-29.part",
      "files/instructor-v1-30.part",
      "files/instructor-v1-31.part",
      "files/instructor-v1-32.part",
      "files/instructor-v1-33.part",
      "files/instructor-v1-34.part"
    ]
  },
  {
    "name": "DESIGN-claude.md",
    "size": 34778,
    "sha256": "8ab0131ba2d0afa3a1c584d9abe24d38e257eb897447c07ac1b5c840370ed4cd",
    "sources": [
      "files/design-claude.md"
    ]
  },
  {
    "name": "DESIGN-airbnb.md",
    "size": 31709,
    "sha256": "aed88795f18368b53e3ed45dc043f076bce8211280b409b8a780903575d4b085",
    "sources": [
      "files/design-airbnb.md"
    ]
  },
  {
    "name": "DESIGN-ferrari.md",
    "size": 25558,
    "sha256": "3c9dcf6ef3c271aa2ee69416ed9226a1e28b237c05b40edc1950a2dbc40ecd92",
    "sources": [
      "files/design-ferrari.md"
    ]
  }
];
  const order=[13,12,11,10,9,8,7,6,5,4,3,2,1,0,16,15,14,19,18,17,20];
  const status=document.querySelector('#getStatus');
  let busy=false, timer;
  const reader=document.querySelector('#reader'), readerNote=document.querySelector('#readStatus');
  function message(s){status.textContent=s;status.hidden=reader.open;if(reader.open)readerNote.textContent=s}
  async function load(index){
    const file=files[index];
    const chunks=[];
    for (const url of file.sources) {
      if(file.sources.length>8)message(file.name+' · '+(chunks.length+1)+' / '+file.sources.length);
      const response=await fetch(url);
      if(!response.ok)throw Error('file');
      chunks.push(await response.arrayBuffer());
    }
    const blob=new Blob(chunks,{type:file.name.endsWith('.zip')?'application/zip':'application/octet-stream'});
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
      message('파일을 확인하지 못했습니다. 네트워크 연결을 확인하고 다시 시도해 주세요.');
    }finally{
      busy=false;document.querySelectorAll('[data-file]').forEach(b=>b.disabled=false);
      timer=setTimeout(()=>{status.hidden=true},5500);
    }
  });
})();
