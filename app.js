"use strict";
const $ = id => document.getElementById(id);
const all = q => [...document.querySelectorAll(q)];
const on = (id, event, fn) => $(id).addEventListener(event, fn);
const text = (id, str) => { $(id).textContent = str; };
const num = x => x.toLocaleString("en-US");
const pct = x => x.toFixed(2) + "%";
const icons = {
  github:'<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.64 22.42c.58.1.79-.25.79-.56v-2.14c-3.21.7-3.89-1.36-3.89-1.36-.52-1.34-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.09 1.78 1.2 1.78 1.2 1.03 1.77 2.7 1.26 3.36.97.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.28-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.59.24 2.77.12 3.05a4.5 4.5 0 0 1 1.19 3.1c0 4.43-2.7 5.4-5.27 5.69.42.36.79 1.06.79 2.15v3.13c0 .31.21.66.8.55A11.5 11.5 0 0 0 12 .8Z"/>',
  out:'<path d="M6 18 18 6M7 6h11v11"/>',
  paper:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 12h8m-8 4h6"/>',
  database:'<ellipse cx="12" cy="5" rx="8.5" ry="3.2"/><path d="M3.5 5v14c0 4.2 17 4.2 17 0V5m-17 7c0 4.2 17 4.2 17 0"/>',
  play:'<circle cx="12" cy="12" r="9.5"/><path fill="currentColor" stroke="none" d="m10 7.5 7 4.5-7 4.5z"/>',
  compare:'<path d="m9 7-5 5 5 5m6-10 5 5-5 5"/>',
  left:'<path d="m14 6-6 6 6 6"/>', right:'<path d="m10 6 6 6-6 6"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  box:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5"/><rect x="7" y="8" width="10" height="8" rx="1"/>',
  palette:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18z"/>',
  slide:'<path d="m6 8-4 4 4 4m12-8 4 4-4 4M2 12h7m13 0h-7M12 3v18"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>'
};
const icon = k => `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
all("[data-icon]").forEach(el => el.innerHTML = icon(el.dataset.icon));
function segment(id, callback){
  const buttons = all("#"+id+" button");
  buttons.forEach(b => b.onclick = () => {
    buttons.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    callback(b.dataset.value);
  });
  callback(buttons.find(b => b.getAttribute("aria-pressed")==="true").dataset.value);
}
function toggle(id, fn){
  $(id).onclick = () => {
    const state = $(id).getAttribute("aria-pressed") !== "true";
    $(id).setAttribute("aria-pressed", String(state));
    fn(state);
  };
}
function menu(state){
  $("nav").classList.toggle("open", state);
  $("menu").setAttribute("aria-expanded", state);
  $("menu").setAttribute("aria-label",state?t("Close navigation", "关闭导航"):t("Open navigation", "展开导航"));
}
on("menu","click",()=>menu(!$("nav").classList.contains("open")));
on("nav","click",()=>menu(false));
const links = all("nav a");
function highlight(){
  let active = links.filter(a => $(a.hash.slice(1)).getBoundingClientRect().top < 150).pop() || links[0];
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) active = links.at(-1);
  links.forEach(a => a.classList.toggle("current", a===active));
}
window.addEventListener("scroll", highlight, {passive:true});
highlight();
const scenes = STUDY.scenes;
const englishScenes = {
  "02100": ["City junction", "Headlights illuminate the main road. Fewer than 45% of pixels are dark, so both NMS methods give the same result even at night."],
  "08901": ["Street parking", "Streetlights illuminate only part of each car. Drag the divider to the left to see how infrared reveals vehicles in the shadows."],
  "06307": ["Night parking", "Blue lights make cars hard to distinguish from shadows. The detector still misses some vehicles after combining both views."],
  "08228": ["Bus depot", "The RGB image is very dark. Lowering RGB scores lets more accurately placed infrared and fusion boxes survive suppression."],
  "07224": ["Truck queue", "Bright spots and deep shadows share this scene. A single illumination weight for the whole image cannot capture both conditions."],
  "02627": ["Tree cover", "Shadows along the road can trigger false detections. Compare standard NMS and IA-NMS in the inspector and watch the red boxes."],
  "07098": ["Crowded lot", "Each branch keeps at most 100 candidates for 142 vehicles. Lowering RGB scores reduces false positives but misses more vehicles."]
};
const sceneTitle = s => t(englishScenes[s.id][0], s.title);
let scene=0, thermalColor=true, showBoxes=true, base="ir";
const imageCache = [];
function paintThermal(){
  const s = scenes[scene];
  if (!imageCache[scene]) {
    const pic = imageCache[scene] = new Image();
    pic.onload = () => { if (s===scenes[scene]) paintThermal(); };
    pic.src = s.ir;
  }
  const img = imageCache[scene];
  const ctx = $("thermal").getContext("2d",{willReadFrequently:true});
  if(!img.naturalWidth) {ctx.clearRect(0,0,640,512);return;}
  ctx.drawImage(img,0,0);
  if(thermalColor){
    const pix = ctx.getImageData(0,0,640,512);
    const d = pix.data;
    for(let i=0;i<d.length;i+=4){
      const c=STUDY.palette[d[i]];
      d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];
    }
    ctx.putImageData(pix,0,0);
  }
}
const polygon = (points, color, cls="") => `<polygon points="${points.join(" ")}" stroke="${color}" class="${cls}" vector-effect="non-scaling-stroke"/>`;
function showStage(){
  const s = scenes[scene];
  $("visible").src = s.rgb;
  paintThermal();
  $("overlay").innerHTML = s.results.ia.filter(b=>b[0]>=.35).map(b=>polygon(b.slice(3),"#54ffdb")).join("");
  text("sceneName",sceneTitle(s));
  text("sampleId","TEST "+s.id);
  text("sceneNote",t(englishScenes[s.id][1], s.note));
  all(".thumbs button").forEach((b,i) => b.setAttribute("aria-pressed",String(i===scene)));
}
function showFrame(){
  const s = scenes[+$("scene").value];
  const threshold = +$("confidence").value / 100;
  text("confidenceValue",threshold.toFixed(2));
  const preds = s.results[$("mode").value].filter(b=>b[0]>=threshold);
  $("frame").src=s[base];
  $("results").innerHTML=($("gt").checked ? s.gt.map(g=>polygon(g.flat(),"#ffde66","truth")).join(""):"")
     +preds.map(b=>polygon(b.slice(3),b[2]?"#48ffc6":"#ff6459")).join("");
  const tp=preds.reduce((n,b)=>n+b[2],0);
  $("counts").innerHTML = [tp,preds.length-tp,s.gt.length-tp].map((x,i)=>`<div><b>${x}</b>${[t("Correct", "正确"),t("False positives", "误检"),t("Missed", "漏检")][i]}</div>`).join("");
}
function selectScene(i){
  scene = (i+scenes.length)%scenes.length;
  $("scene").value = String(scene);
  showStage();showFrame();
}
scenes.forEach((s,i)=>{
  const b=document.createElement("button");
  b.innerHTML=`<img alt="" src="${s.rgb}">`;
  b.onclick=()=>selectScene(i);
  $("thumbs").append(b);
  $("scene").add(new Option("",String(i)));
});
function labelScenes(){
  all(".thumbs button").forEach((b,i)=>{
    const s = scenes[i], title = sceneTitle(s);
    b.title = title;
    b.setAttribute("aria-label",title);
    $("scene").options[i].textContent = s.id + "　" + title;
  });
}
labelScenes();
on("prev","click",()=>selectScene(scene-1));
on("next","click",()=>selectScene(scene+1));
on("split","input",e=>{
  $("compare").style.setProperty("--cut",e.target.value+"%");
  $("compare").setAttribute("data-edge",e.target.value<18?"left":e.target.value>82?"right":"");
});
toggle("boxes",state=>{showBoxes=state;$("overlay").style.opacity=showBoxes?1:0;});
toggle("color",state=>{thermalColor=state;paintThermal();});
function expand(on){
  $("stage").classList.toggle("full",on);
  document.body.classList.toggle("locked",on);
  $("expand").innerHTML=icon(on?"close":"expand");
  $("expand").title=on?t("Exit full image", "退出完整图像"):t("Show full image", "查看完整图像");
  $("expand").setAttribute("aria-label",$("expand").title);
  if(on) $("expand").focus({preventScroll:true});
}
on("expand","click",()=>expand(!$("stage").classList.contains("full")));
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){ menu(false); if($("stage").classList.contains("full")) expand(false); }
  if(e.key==="Tab" && $("stage").classList.contains("full")){
    const ends=[$("split"),$("color")];
    if(e.target===ends[e.shiftKey?0:1]){e.preventDefault(); ends[e.shiftKey?1:0].focus();}
  }
});
on("jump","click",()=>{
  $("scene").value=scene;
  $("mode").value="ia"; $("confidence").value=35; $("gt").checked=false;
  document.querySelector('#base [data-value="ir"]').click();
});
segment("base",v=>{base=v;showFrame();});
["scene","mode","confidence","gt"].forEach(k=>on(k,"input",showFrame));
selectScene(0);
function movie(){
  $("movie").showModal();
  $("movie").querySelector("video").play().catch(()=>{});
}
$("play").onclick=$("watch").onclick=document.querySelector(".poster").onclick=movie;
on("close","click",()=>$("movie").close());
on("movie","click",e=>{if(e.target===$("movie")) $("movie").close();});
on("movie","close",()=>$("movie").querySelector("video").pause());

// The diagram is redrawn from individual graph nodes, not a figure from the PDF.
function graph(phase){
  const train = phase==="train";
  const node = (x,y,w,label,sub,c)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="60" y="-30" rx="9" stroke="${c}" stroke-opacity=".35" fill="${c}" fill-opacity=".065"/><text x="${w/2}" y="-3" fill="${c}" font-weight="650">${label}</text><text x="${w/2}" y="17" font-size="12" fill="#52627a">${sub}</text></g>`;
  const path = (d,col)=>`<path d="${d}" stroke="${col}" stroke-width="2" opacity=".68" fill="none" stroke-dasharray="6 5"/>`;
  const blue="#235cdc",orange="#b95413",purple="#7541bd",dk="#233858";
  const s=scenes[1];
  const im=(y,src)=>`<image href="${src}" x="7" y="${y-35}" width="88" height="70"/>`;
  const weightPath="M305 165H319V111H597V95"+(train?" M508 111V220H597V235 M508 183H530":"");
  const description=train?t("Training uses annotations and illumination to weight box regression in three branches", "三分支训练时用标注和光照加权回归"):t("Inference adjusts RGB scores and merges predictions from three branches", "推理时 RGB 分数校正后合并三路候选框");
  $("diagram").innerHTML=`<svg class="wide" viewBox="0 0 980 330" role="img" aria-label="${description}" text-anchor="middle" font-size="15">
    ${im(65,s.rgb)}${im(265,s.ir)}
    ${path("M95 65H146 M303 65H530 M345 65V152Q345 165 358 165H373",blue)}
    ${path("M95 265H146 M303 265H530 M345 265V178Q345 165 358 165H373",orange)}
    ${path("M486 165H530",purple)}
    ${path("M664 65H746V265H664 M664 165H789",dk)}
    ${node(146,65,157,t("RGB backbone", "RGB 主干"),"ResNet + FPN",blue)}
    ${node(146,265,157,t("IR backbone", "红外主干"),"ResNet + FPN",orange)}
    ${node(373,165,113,t("Fusion", "特征融合"),t("Concat + 1×1", "拼接 + 1×1"),purple)}
    ${node(530,65,134,t("RGB head", "RGB 检测头"),train?t("Box weight ωR", "回归权重 ωR"):t("Score × ωiv", "分数 × ωiv"),blue)}
    ${node(530,165,134,t("Fusion head", "融合检测头"),train?t("Box weight ωF", "回归权重 ωF"):t("Raw score", "分数保持"),purple)}
    ${node(530,265,134,t("IR head", "红外检测头"),train?t("Box weight ωI", "回归权重 ωI"):t("Raw score", "分数保持"),orange)}
    ${node(789,165,180,train?t("Sum three losses", "三路损失相加"):"IA-NMS",train?t("Class + weighted box loss", "分类 + 加权回归"):t("Merge, rank, suppress", "合并、排序、抑制"),dk)}
    ${train?node(125,165,180,"UAM",t("Box matching + lighting", "标注匹配 + RGB 光照"),dk):node(125,165,180,t("Lighting estimate", "光照估计"),t("RGB pixels only", "只读取 RGB 像素"),blue)}
    ${path(train?"M50 100V165H125 M50 230V165":"M50 100V165H125",dk)}
    <path d="${weightPath}" stroke="white" stroke-width="5" fill="none"/>
    ${path(weightPath,dk)}
    <text x="424" y="102" fill="${dk}" font-size="12">${train?t("Set box weights", "分配回归权重"):t("Adjust RGB scores", "调整 RGB 分数")}</text>
    <text x="880" y="226" fill="#61728b" font-size="14">${train?t("Backpropagation", "反向传播更新参数"):t("Oriented vehicle boxes", "输出车辆旋转框")}</text>
    <path d="m777 160 8 5-8 5" fill="none" stroke="${dk}" stroke-width="2"/>
  </svg>
  <svg class="narrow" viewBox="0 0 334 432" role="img" text-anchor="middle" font-size="13" aria-label="${description}">
    <image href="${s.rgb}" x="35" y="0" width="86" height="69"/>
    <image href="${s.ir}" x="213" y="0" width="86" height="69"/>
    ${path("M78 69V86 M78 146V175H53V203 M78 175H167V203",blue)}
    ${path("M256 69V86 M256 146V175H281V203 M256 175H167V203",orange)}
    ${node(10,116,136,t("RGB backbone", "RGB 主干"),"ResNet + FPN",blue)}
    ${node(188,116,136,t("IR backbone", "红外主干"),"ResNet + FPN",orange)}
    ${node(1,233,104,t("RGB head", "RGB 检测头"),train?t("Weight ωR", "权重 ωR"):t("Score × ωiv", "分数 × ωiv"),blue)}
    ${node(115,233,104,t("Fusion head", "融合检测头"),t("Concat + 1×1", "拼接 + 1×1"),purple)}
    ${node(229,233,104,t("IR head", "红外检测头"),train?t("Weight ωI", "权重 ωI"):t("Raw score", "分数保持"),orange)}
    ${path("M53 263V282H281V263 M167 263V301 M167 361V397",dk)}
    ${node(47,331,240,train?t("UAM sets box weights", "UAM 分配定位回归权重"):t("Lighting adjusts RGB scores", "光照估计调整 RGB 分数"),train?t("Box matching + lighting", "标注匹配 + RGB 光照"):t("RGB pixels only", "只读取 RGB 像素"),dk)}
    <text x="167" y="418" font-size="15" fill="${dk}" font-weight="600">${train?t("Sum losses and backpropagate", "相加三路损失，反向传播"):t("IA-NMS outputs oriented boxes", "IA-NMS 合并候选框，输出旋转框")}</text>
  </svg>`;
  text("flowText",train?t("During training, UAM uses both sets of annotations and the lighting in the RGB image to weight each object’s box regression loss. The fusion branch uses the infrared branch’s weights.", "训练时，UAM 读取两路真实标注和 RGB 光照，给每个目标的框回归损失分配权重。融合分支使用红外分支的权重。"):t("At inference, the detector uses no ground truth. It multiplies RGB scores by the illumination weight, combines predictions from all three branches and suppresses duplicate boxes in descending score order.", "推理时不再读取真实标注。用光照权重乘 RGB 预测分数，再合并三路候选框，按分数从高到低去除重复框。"));
}
segment("phase",graph);
function lab(){
  const D=+$("dark").value/100, d=+$("shift").value/100, missing=$("missing").checked;
  const iou=(1-d)/(1+d), iv=D>.45?1-D:1, wr=missing ? .1 : iv*(iou<.8?iou:1);
  $("shift").disabled=missing;
  text("dv",Math.round(D*100)+"%");text("sv",missing?t("No box", "无原框"):Math.round(d*100)+"%");
  $("moving").setAttribute("x",170*d);
  $("inter").setAttribute("x",170*d);
  $("inter").setAttribute("width",170*(1-d));
  ["moving","inter"].forEach(id=>$(id).style.opacity=missing?0:id==="inter"?.38:1);
  text("iou",missing?t("No match", "未匹配"):iou.toFixed(3));text("iv",iv.toFixed(3));text("wr",wr.toFixed(3));
  text("reason",t(missing ? "A replacement box gets a fixed weight of 0.1 regardless of lighting." :
    (iou < .8 ? "IoU is below 0.8, so both offset and lighting affect the weight." : "The boxes are aligned, so only lighting affects the weight.") +
    ` The RGB branch counts ${(wr*100).toFixed(1)}% of the original regression loss.`,
    missing?"补入框固定取 0.1，不再乘光照权重。":(iou<.8?"交并比低于 0.8，位置与光照共同降权。":"两框达到对齐阈值，只使用光照权重。")+" 同样的定位误差，RGB 分支计入 "+(wr*100).toFixed(1)+"% 的回归损失。"));
  const scores=[.94*iv,.76,.82], labels=["RGB",t("IR", "红外"),t("Fusion", "融合")], winner=scores.indexOf(Math.max(...scores));
  $("scores").innerHTML=scores.map((x,i)=>`<div class="score ${i===winner?"win":""}"><span>${labels[i]}</span><div><b style="width:${x*100}%"></b></div><strong>${x.toFixed(3)}</strong></div>`).join("");
  text("decision",t(`The raw RGB score is 0.94. After adjustment, the ${labels[winner]} box wins and suppresses the other two overlapping boxes.`,
    `RGB 原始分数为 0.94。校正后，${labels[winner]}框得分最高，另外两个重叠框被抑制。`));
}
["dark","shift","missing"].forEach(id=>on(id,"input",lab));
on("reset","click",()=>{$("dark").value=70;$("shift").value=25;$("missing").checked=false;lab();});
lab();

// Values transcribed from Table III of the journal article. First column is mAP.
const paperData = () => [
  [t("RGB baseline", "RGB 基线"),47.91,68.13,29.08,44.17,70.55,27.64],
  [t("IR baseline", "红外基线"),59.15,88.85,41.49,51.53,79.48,34.39],
  ["CMDet · CAT",62.53,89.56,47.99,58.63,80.75,35.73],
  [t("With UAM", "加入 UAM"),63.25,89.76,47.15,58.87,80.65,39.79],
  [t("Full UA-CMDet", "完整 UA-CMDet"),64.01,87.51,46.80,60.70,87.08,37.95]
];
function bars(id,rows){
  $(id).innerHTML=rows.map(([label,val])=>`<div class="bar"><span>${label}</span><div><b style="width:${val}%"></b></div><strong>${pct(val)}</strong></div>`).join("");
}
const change = v => Math.abs(v) < .005 ? "was unchanged" :
  (v > 0 ? "rose by " : "fell by ") + Math.abs(v).toFixed(2) + " percentage points";
const diff = v=>Math.abs(v)<.005?"保持不变":(v>0?"提高 ":"降低 ")+Math.abs(v).toFixed(2)+" 个百分点";
function paperBars(){
  const paper = paperData();
  const k=+$("category").value+1;
  bars("paperBars",paper.map(row=>[row[0],row[k]]));
  text("paperNote",t(`With UAM, ${k===1?"mAP":"AP for this class"} ${change(paper[3][k]-paper[2][k])}. When the detector switched from the fusion head alone to three-branch IA-NMS, it ${change(paper[4][k]-paper[3][k])}.`,
    `加入 UAM 后，${k===1?"mAP":"该类 AP"}${diff(paper[3][k]-paper[2][k])}。从只用融合头切换到三分支 IA-NMS 后，${k===1?"mAP":"该类 AP"}${diff(paper[4][k]-paper[3][k])}。`));
}
on("category","change",paperBars);paperBars();
let group;
const keys=["rgb","ir","fusion","nms","ia"];
const methodNames=()=>[t("RGB branch", "RGB 分支"),t("IR branch", "红外分支"),t("Fusion branch", "融合分支"),t("Standard NMS", "普通 NMS"),"IA-NMS"];
function localBars(){
  const methods = methodNames();
  const data=STUDY[$("training").value][group];
  const k=$("metric").value;
  const metric=$("metric").selectedOptions[0].textContent;
  bars("localBars",keys.map((key,i)=>[methods[i],data[key][k]]));
  text("size",t(`${num(data.pairs)} pairs · ${num(data.gt)} IR boxes`,
    num(data.pairs)+" 对图像　"+num(data.gt)+" 个红外标注框"));
  text("localNote",t(group==="bright" ? "Every image in this group has an illumination weight of 1. Both NMS methods rank boxes identically and produce the same results." :
    `With IA-NMS in place of standard NMS, ${k==="ap"?"AP50":metric.toLowerCase()} ${change(data.ia[k]-data.nms[k])}.`,
    group==="bright"?"本组图像的光照权重均为 1，两种 NMS 的排序与结果相同。":`相比普通 NMS，IA-NMS 的${metric==="AP50"?" AP50 ":metric}${diff(data.ia[k]-data.nms[k])}。`));
  text("errors",t(`False positives went from ${num(data.nms.fp)} to ${num(data.ia.fp)}, and missed detections went from ${num(data.nms.fn)} to ${num(data.ia.fn)}.`,
    `从普通 NMS 切换到 IA-NMS，误检数由 ${num(data.nms.fp)} 变为 ${num(data.ia.fp)}，漏检数由 ${num(data.nms.fn)} 变为 ${num(data.ia.fn)}。`));
}
segment("group",g=>{group=g;localBars();});
["training","metric"].forEach(k=>on(k,"change",localBars));
function controlNote(){
  text("controlNote",t(`With IA-NMS, full-test AP50 was ${pct(STUDY.uniform.all.ia.ap)} for uniform training weights and ${pct(STUDY.weighted.all.ia.ap)} for uncertainty weighting. Weighting did not improve AP50 in this single-seed experiment. Both runs used the same images, replacement boxes and network architecture. Only the box regression weights changed.`,
    `固定 IA-NMS 后，等权训练的全测试集 AP50 为 ${pct(STUDY.uniform.all.ia.ap)}，加权训练为 ${pct(STUDY.weighted.all.ia.ap)}。本次单种子实验没有观察到训练加权带来的提升。两组使用同一批训练图像、相同补框规则和网络结构，只改变回归权重。`));
}
controlNote();
function alignment(m){
  const n=STUDY.weighted.all.gt, a=STUDY.alignment[m], z=STUDY.zero;
  const parts=[a,n-a-z,z];
  $("alignBar").innerHTML=parts.map(x=>`<div style="width:${100*x/n}%"></div>`).join("");
  $("alignLegend").innerHTML=parts.map((x,i)=>`<span><b></b>${[t("Aligned", "对齐"),t("Overlap below threshold", "有交集但未对齐"),t("No overlap", "无交集")][i]}　${num(x)}</span>`).join("");
  text("matchNote",t(`For each infrared box, we found the RGB annotation with the highest IoU in the same image. ${pct(100*a/n)} of infrared boxes reached an IoU of at least ${(+m/100).toFixed(1)}. Zero overlap can mean either a missing annotation or a large offset. Geometry alone cannot distinguish them.`,
    `以每个红外框为基准，在同图 RGB 标注中寻找最大交并比。达到 ${(+m/100).toFixed(1)} 的占 ${pct(100*a/n)}。无交集可能来自漏标，也可能是错位，仅凭几何关系无法区分。`));
}
segment("mu",alignment);
on("copy","click",async()=>{
  const label=$("copy").querySelector("span");
  try {
    await navigator.clipboard.writeText($("bib").textContent);
    label.textContent=t("Copied", "已复制");
  } catch {
    const r=document.createRange();
    r.selectNodeContents($("bib")); const s=getSelection();
    s.removeAllRanges();s.addRange(r);
    label.textContent=document.execCommand("copy")?t("Copied", "已复制"):t("Selected for copying", "已选中，请复制");
  }
  setTimeout(()=>label.textContent=t("Copy BibTeX", "复制 BibTeX"),2200);
});

// Redraw only translated output. Keep the scene, slider values and filters intact.
window.addEventListener("ua-language", () => {
  const selected = id => $(id).querySelector('[aria-pressed="true"]').dataset.value;
  menu(false);
  labelScenes();
  showStage();
  showFrame();
  graph(selected("phase"));
  lab();
  paperBars();
  localBars();
  controlNote();
  alignment(selected("mu"));
  highlight();
});
