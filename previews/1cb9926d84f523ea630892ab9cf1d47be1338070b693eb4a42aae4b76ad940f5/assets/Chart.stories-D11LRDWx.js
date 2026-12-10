const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CRTQoU7Y.js","assets/iframe-Cb9KsXKd.js","assets/preload-helper-AcoD96tr.js","assets/iframe-By0ERAqS.css","assets/useTimeout-DRNr5yRG.js","assets/memoTheme-B4XABbqV.js","assets/ChartsWrapper-Bju2F_sw.js","assets/useForkRef-WuetZUe1.js","assets/Typography-CV6jYJdD.js","assets/createSimplePaletteValueFilter-bm0fmN_7.js","assets/index-gBgmEnsK.js","assets/getThemeProps-B9z9OPKZ.js","assets/index-BSFU2p7z.js","assets/index-DFau7r_O.js","assets/useThemeProps-CwVkJpKb.js","assets/useThemeProps-C7vQfQlX.js","assets/Popper-CHqCPA-z.js","assets/Portal-IUO_K9yQ.js","assets/getReactElementRef-Y1pI21r7.js","assets/useSlotProps-BVcUklcv.js","assets/mergeSlotProps-DAkJCDtn.js","assets/useTheme-CEwmnujA.js","assets/IconButton-D4ATXACp.js","assets/ButtonBase-BqGMddgh.js","assets/CircularProgress-C8wMgBkr.js","assets/Button-BEOHeG4h.js","assets/ownerWindow-DhLi7QRT.js","assets/ChartsGrid-N-8tEvNz.js","assets/index-BCZuKier.js","assets/useItemHighlightedGetter-C-GHDqSa.js","assets/index-CT7_b4NF.js"])))=>i.map(i=>d[i]);
import{L as t,G as r}from"./iframe-Cb9KsXKd.js";import{_ as x}from"./preload-helper-AcoD96tr.js";import{u as M}from"./useTheme-BDJ-YFiz.js";import{e as v}from"./memoTheme-B4XABbqV.js";import{B as z}from"./Box-Dc1oWxwR.js";import{S as D}from"./Skeleton-BEYIQkNN.js";const O=320,g=["var(--chart-1)","var(--chart-2)","var(--chart-3)","var(--chart-4)","var(--chart-5)"],V={bar:{hasAxes:!0,padding:"1rem 0.5rem 0.5rem",backgroundColor:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--radius)"},line:{hasAxes:!0,padding:"1rem 0.5rem 0.5rem",backgroundColor:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--radius)"},pie:{hasAxes:!1,padding:"1rem",backgroundColor:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--radius)"}},R=v(z)(({type:e="bar"})=>({width:"100%",position:"relative",overflow:"hidden",...V[e]})),H=v(D)({borderRadius:"var(--radius)",transform:"none",backgroundColor:"var(--muted-foreground)"}),j=v("span")({position:"absolute",width:1,height:1,padding:0,margin:-1,overflow:"hidden",clip:"rect(0,0,0,0)",whiteSpace:"nowrap",borderWidth:0}),U=t.lazy(()=>x(async()=>{const{BarChart:e}=await import("./index-CRTQoU7Y.js");return{BarChart:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27])).then(({BarChart:e})=>({default:e}))),W=t.lazy(()=>x(async()=>{const{LineChart:e}=await import("./index-BCZuKier.js");return{LineChart:e}},__vite__mapDeps([28,1,2,3,4,6,7,5,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,29])).then(({LineChart:e})=>({default:e}))),F=t.lazy(()=>x(async()=>{const{PieChart:e}=await import("./index-CT7_b4NF.js");return{PieChart:e}},__vite__mapDeps([30,1,2,3,4,6,7,5,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,29])).then(({PieChart:e})=>({default:e}))),J=()=>null,k=e=>{const{type:o,series:u,xAxis:a,yAxis:f,title:I,description:b,showLegend:C=!0,height:m=O,loading:E=!1,sx:L}=e,h=M().typography.caption.fontSize,S=t.useId(),A=t.useId(),y=t.useMemo(()=>C?void 0:{legend:J},[C]),_=t.useMemo(()=>a?.labels?[{scaleType:"band",data:a.labels,label:a.title,tickLabelStyle:{fontSize:h}}]:void 0,[a,h]),w=t.useMemo(()=>f?.title?[{label:f.title,tickLabelStyle:{fontSize:h}}]:void 0,[a,h]),T=t.useMemo(()=>u.map((i,s)=>({data:i.data,label:i.label,color:i.color??g[s%g.length]})),[u]),q=t.useMemo(()=>[{data:u[0]?.data.map((i,s)=>({id:s,value:i,label:a?.labels?.[s]??`Item ${s+1}`,color:g[s%g.length]}))??[]}],[u,a]),P=r.jsx(R,{type:o,sx:L,"data-testid":"chart-skeleton",children:r.jsx(H,{variant:"rectangular",width:"100%",height:m})});return E?P:r.jsxs(R,{type:o,role:"img","aria-labelledby":S,"aria-describedby":b?A:void 0,sx:L,"data-testid":"chart",children:[r.jsx(j,{id:S,children:I}),b&&r.jsx(j,{id:A,children:b}),r.jsxs(t.Suspense,{fallback:P,children:[o==="bar"&&r.jsx(U,{series:T,xAxis:_,yAxis:w,height:m,slots:y}),o==="line"&&r.jsx(W,{series:T,xAxis:_,yAxis:w,height:m,slots:y}),o==="pie"&&r.jsx(F,{series:q,height:m,slots:y})]})]})};k.__docgenInfo={description:"",methods:[],displayName:"Chart",props:{type:{required:!0,tsType:{name:"union",raw:"'bar' | 'line' | 'pie'",elements:[{name:"literal",value:"'bar'"},{name:"literal",value:"'line'"},{name:"literal",value:"'pie'"}]},description:""},series:{required:!0,tsType:{name:"Array",elements:[{name:"ChartSeriesItem"}],raw:"ChartSeriesItem[]"},description:""},xAxis:{required:!1,tsType:{name:"ChartAxisConfig"},description:""},yAxis:{required:!1,tsType:{name:"ChartAxisConfig"},description:""},title:{required:!0,tsType:{name:"string"},description:""},description:{required:!1,tsType:{name:"string"},description:""},showLegend:{required:!1,tsType:{name:"boolean"},description:""},height:{required:!1,tsType:{name:"number"},description:""},loading:{required:!1,tsType:{name:"boolean"},description:""},sx:{required:!1,tsType:{name:"SxProps",elements:[{name:"Theme"}],raw:"SxProps<Theme>"},description:""}}};const N=["bar","line","pie"],G={title:"component-catalog/Chart",component:k,decorators:[e=>r.jsx("div",{style:{padding:"2rem",display:"flex",justifyContent:"center",alignItems:"center",minHeight:"100vh",width:"100%",maxWidth:800,margin:"0 auto"},children:r.jsx("div",{style:{width:"100%"},children:r.jsx(e,{})})})],argTypes:{type:{control:"select",options:N},height:{control:"number"},showLegend:{control:"boolean"},loading:{control:"boolean"}}},B=["Jan","Feb","Mar","Apr","May"],n={args:{type:"bar",title:"Monthly Revenue",description:"Revenue in USD from January to May",series:[{data:[180,320,240,280,210],label:"Revenue"}],xAxis:{labels:B},showLegend:!0}},d={args:{type:"line",title:"Weekly Visitors",description:"Unique visitor count per week",series:[{data:[100,150,130,200,170],label:"Visitors"}],xAxis:{labels:B},showLegend:!0}},l={args:{type:"pie",title:"Product Distribution",description:"Share of total sales per product category",series:[{data:[300,180,120]}],xAxis:{labels:["Product A","Product B","Product C"]},showLegend:!0}},c={args:{type:"bar",title:"Loading chart",series:[],loading:!0,height:320}},p={args:{...n.args,title:"Revenue (no legend)",showLegend:!1}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'bar',
    title: 'Monthly Revenue',
    description: 'Revenue in USD from January to May',
    series: [{
      data: [180, 320, 240, 280, 210],
      label: 'Revenue'
    }],
    xAxis: {
      labels: monthLabels
    },
    showLegend: true
  }
}`,...n.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'line',
    title: 'Weekly Visitors',
    description: 'Unique visitor count per week',
    series: [{
      data: [100, 150, 130, 200, 170],
      label: 'Visitors'
    }],
    xAxis: {
      labels: monthLabels
    },
    showLegend: true
  }
}`,...d.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'pie',
    title: 'Product Distribution',
    description: 'Share of total sales per product category',
    series: [{
      data: [300, 180, 120]
    }],
    xAxis: {
      labels: ['Product A', 'Product B', 'Product C']
    },
    showLegend: true
  }
}`,...l.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'bar',
    title: 'Loading chart',
    series: [],
    loading: true,
    height: 320
  }
}`,...c.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    ...Bar.args,
    title: 'Revenue (no legend)',
    showLegend: false
  }
}`,...p.parameters?.docs?.source}}};const $=["Bar","Line","Pie","Loading","BarNoLegend"],te=Object.freeze(Object.defineProperty({__proto__:null,Bar:n,BarNoLegend:p,Line:d,Loading:c,Pie:l,__namedExportsOrder:$,default:G},Symbol.toStringTag,{value:"Module"}));export{n as B,te as C,d as L,l as P,c as a};
