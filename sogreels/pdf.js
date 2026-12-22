// Druckt HTML zu PDF. Aufruf durch bauen.py
const {chromium}=require('playwright');(async()=>{const l=JSON.parse(process.argv[2]),mail=process.argv[3],b=await chromium.launch(),p=await b.newPage();
for(const [q,z,fuss] of l){await p.goto('file://'+q);await p.evaluate(()=>document.fonts.ready);
const f=`<div style="width:100%;margin:0 18mm 0 25mm;font:9px sans-serif;color:#0D1B2A"><div style="text-align:center;padding-bottom:4px"><span class="pageNumber"></span></div><div style="border-top:1px solid #C89A27;padding-top:7px;display:flex;justify-content:space-between"><b>Jörg Hesse</b><span style="border-left:1px solid #C89A27;border-right:1px solid #C89A27;padding:0 24px">${mail}</span><b>8×8-ResonanzSystem</b></div></div>`;
await p.pdf({path:z,preferCSSPageSize:true,printBackground:true,displayHeaderFooter:fuss,headerTemplate:'<span></span>',footerTemplate:f})}await b.close()})();
