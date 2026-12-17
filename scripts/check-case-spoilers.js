// 症例問題のネタバレ検査: node scripts/check-case-spoilers.js [cases.jsのパス]
// 各症例の spoiler.terms(最終診断を示す語)が、spoiler.revealStep より前の設問の info・問題文・選択肢、title、presentation に出ていないかを調べる。
// revealStep の設問で info が診断を明かしていない場合は、問題文に出さず、選択肢でも1つまでとする。
const c=require(require("path").resolve(process.argv[2]||"cases.js"));let bad=0;
for(const x of c){const sp=x.spoiler;if(!sp||!Array.isArray(sp.terms)||!sp.terms.length||!(sp.revealStep>=1&&sp.revealStep<=x.steps.length)){console.log("NO_SPOILER",x.id);bad++;continue}
const has=t=>sp.terms.filter(w=>String(t||"").toLowerCase().includes(w.toLowerCase()));
const err=m=>{console.log("LEAK",x.id,m);bad++};
for(const f of ["title","presentation"]) if(has(x[f]).length) err(f+": "+has(x[f]));
x.steps.forEach((s,i)=>{const n=i+1;
 if(n<sp.revealStep){if(has(s.info).length)err("step"+n+" info: "+has(s.info));if(has(s.question).length)err("step"+n+" question");s.options.forEach((o,k)=>{if(has(o).length)err("step"+n+" option"+(k+1)+": "+o)})}
 if(n===sp.revealStep&&!has(s.info).length){if(has(s.question).length)err("step"+n+" question names dx before info reveals it");const m=s.options.filter(o=>has(o).length).length;if(m>1)err("step"+n+": dx appears in "+m+" options (max 1)")}
 if(n<sp.revealStep)s.options.forEach((o,k)=>{if(/(否定|除外)(でき|して|的|され)|鑑別から(外|除)/.test(o))console.log("  要確認(否定・除外の言い回し。診断を指していないか見直す)",x.id,"step"+n,"opt"+(k+1)+":",o)});
});}
console.log(bad?"NG "+bad:"OK");process.exit(bad?1:0);
