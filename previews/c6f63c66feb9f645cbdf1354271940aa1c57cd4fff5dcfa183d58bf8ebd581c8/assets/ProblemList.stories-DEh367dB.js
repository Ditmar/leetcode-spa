import{H as j,P as A,B as r,d as M,c as k,l as F,G as e}from"./iframe-DDynTu2i.js";import{c as O}from"./createSvgIcon-CKkRVNf1.js";import{f as H}from"./mappers-C2afMZWT.js";import{C as _}from"./CheckCircleOutline-BPhqnbmN.js";import{R as $}from"./RadioButtonUnchecked-OwJOFlqb.js";import{g as D,b as E,c as U,e as d,r as N,m as z}from"./memoTheme-1fuxNnJN.js";import{B as p}from"./Box-CAF3ktcn.js";import{L as V}from"./ListItemButton-UhmLxyZv.js";import{u as K}from"./useTheme-D2v4cNYL.js";import{u as X}from"./index-B49gSIgv.js";import{T as m}from"./Typography-DjemRQq6.js";import{L as G}from"./List-DZd0j-Bo.js";import{c as J}from"./createSimplePaletteValueFilter-bm0fmN_7.js";import{B as q}from"./ButtonBase-DkToyduM.js";import{D as Q}from"./Drawer-C3uFaX8i.js";function Y(t){return D("MuiFab",t)}const B=E("MuiFab",["root","primary","secondary","extended","circular","focusVisible","disabled","colorInherit","sizeSmall","sizeMedium","sizeLarge","info","error","warning","success"]),Z=t=>{const{color:o,variant:s,classes:i,size:c}=t,n={root:["root",s,`size${k(c)}`,o==="inherit"?"colorInherit":o]},l=U(n,Y,i);return{...i,...l}},ee=d(q,{name:"MuiFab",slot:"Root",shouldForwardProp:t=>N(t)||t==="classes",overridesResolver:(t,o)=>{const{ownerState:s}=t;return[o.root,o[s.variant],o[`size${k(s.size)}`],s.color==="inherit"&&o.colorInherit,o[k(s.size)],o[s.color]]}})(z(({theme:t})=>({...t.typography.button,minHeight:36,transition:t.transitions.create(["background-color","box-shadow","border-color"],{duration:t.transitions.duration.short}),borderRadius:"50%",padding:0,minWidth:0,width:56,height:56,zIndex:(t.vars||t).zIndex.fab,boxShadow:(t.vars||t).shadows[6],"&:active":{boxShadow:(t.vars||t).shadows[12]},color:t.vars?t.vars.palette.grey[900]:t.palette.getContrastText?.(t.palette.grey[300]),backgroundColor:(t.vars||t).palette.grey[300],"&:hover":{backgroundColor:(t.vars||t).palette.grey.A100,"@media (hover: none)":{backgroundColor:(t.vars||t).palette.grey[300]},textDecoration:"none"},[`&.${B.focusVisible}`]:{boxShadow:(t.vars||t).shadows[6]},variants:[{props:{size:"small"},style:{width:40,height:40}},{props:{size:"medium"},style:{width:48,height:48}},{props:{variant:"extended"},style:{borderRadius:48/2,padding:"0 16px",width:"auto",minHeight:"auto",minWidth:48,height:48}},{props:{variant:"extended",size:"small"},style:{width:"auto",padding:"0 8px",borderRadius:34/2,minWidth:34,height:34}},{props:{variant:"extended",size:"medium"},style:{width:"auto",padding:"0 16px",borderRadius:40/2,minWidth:40,height:40}},{props:{color:"inherit"},style:{color:"inherit"}}]})),z(({theme:t})=>({variants:[...Object.entries(t.palette).filter(J(["dark","contrastText"])).map(([o])=>({props:{color:o},style:{color:(t.vars||t).palette[o].contrastText,backgroundColor:(t.vars||t).palette[o].main,"&:hover":{backgroundColor:(t.vars||t).palette[o].dark,"@media (hover: none)":{backgroundColor:(t.vars||t).palette[o].main}}}}))]})),z(({theme:t})=>({[`&.${B.disabled}`]:{color:(t.vars||t).palette.action.disabled,boxShadow:(t.vars||t).shadows[0],backgroundColor:(t.vars||t).palette.action.disabledBackground}}))),te=j.forwardRef(function(o,s){const i=A({props:o,name:"MuiFab"}),{children:c,className:n,color:l="default",component:u="button",disabled:g=!1,disableFocusRipple:I=!1,focusVisibleClassName:C,size:a="large",variant:R="circular",...L}=i,h={...i,color:l,component:u,disabled:g,disableFocusRipple:I,size:a,variant:R},y=Z(h);return r.jsx(ee,{className:M(y.root,n),component:u,disabled:g,focusRipple:!I,focusVisibleClassName:M(y.focusVisible,C),ownerState:h,ref:s,...L,classes:y,children:c})}),re=O(r.jsx("path",{d:"M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5m0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5m0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5M7 19h14v-2H7zm0-6h14v-2H7zm0-8v2h14V5z"})),oe=O(r.jsx("path",{d:"M7 11v2h10v-2zm5-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8"})),se={solved:"success",attempted:"warning",unsolved:"disabled"},ae={easy:"success",medium:"warning",hard:"error"},b=[{id:"550e8400-e29b-41d4-a716-446655440001",slug:"two-sum",number:1,title:"Two Sum",difficulty:"easy",tags:["arrays","hash-table"],acceptanceRate:49.2,status:"solved"},{id:"550e8400-e29b-41d4-a716-446655440002",slug:"add-two-numbers",number:2,title:"Add Two Numbers",difficulty:"medium",tags:["linked-list","math","recursion"],acceptanceRate:41.8,status:"attempted"},{id:"550e8400-e29b-41d4-a716-446655440003",slug:"longest-substring-without-repeating-characters",number:3,title:"Longest Substring Without Repeating Characters",difficulty:"medium",tags:["hash-table","string","sliding-window"],acceptanceRate:33.9,status:"unsolved"},{id:"550e8400-e29b-41d4-a716-446655440004",slug:"median-of-two-sorted-arrays",number:4,title:"Median of Two Sorted Arrays",difficulty:"hard",tags:["arrays","binary-search","divide-and-conquer"],acceptanceRate:38.2,status:"unsolved"},{id:"550e8400-e29b-41d4-a716-446655440005",slug:"valid-parentheses",number:5,title:"Valid Parentheses",difficulty:"easy",tags:["string","stack"],acceptanceRate:40.1,status:"unsolved"},{id:"550e8400-e29b-41d4-a716-446655440006",slug:"merge-two-sorted-lists",number:6,title:"Merge Two Sorted Lists",difficulty:"easy",tags:["linked-list","recursion"],acceptanceRate:62.3,status:"unsolved"}],ie={solved:_,attempted:oe,unsolved:$},ne={solved:"Solved",attempted:"Attempted",unsolved:"Unsolved"};function le(t){const o={fontSize:`${e.dimensions.statusIconSize}px`},s=F.useCallback(n=>{const l=ie[n],u=se[n],g=ne[n];return F.createElement(l,{color:u,sx:o,"aria-label":g})},[]),i=F.useCallback(n=>ae[n],[]),c=F.useCallback(n=>n===t,[t]);return{getStatusIcon:s,getDifficultyColor:i,isSelected:c}}const de=d(p)(()=>({width:e.dimensions.containerWidth,height:e.dimensions.containerHeight,backgroundColor:e.colors.background,borderRight:`${e.dimensions.borderRightWidth} solid ${e.colors.border}`,...e.layout.container})),ce=d(p)(()=>({height:e.dimensions.headerHeight,padding:e.dimensions.headerPadding,borderBottom:`${e.dimensions.headerBorderBottomWidth} solid ${e.colors.border}`,display:"flex",alignItems:"flex-start",flexShrink:0,backgroundColor:e.colors.background})),pe=d(p)(()=>({...e.layout.listWrapper,...e.layout.hideScrollbar})),me=d(V,{shouldForwardProp:t=>t!=="isSelected"})(({isSelected:t})=>({height:e.dimensions.itemHeight,borderBottom:`${e.dimensions.itemBorderBottomWidth} solid ${e.colors.border}`,backgroundColor:t?e.colors.selectedBackground:e.colors.itemBackground,borderLeft:t?`${e.dimensions.selectedBorderLeftWidth} solid ${e.colors.selectedBorderColor}`:`${e.dimensions.selectedBorderLeftWidth} solid transparent`,paddingLeft:t?e.dimensions.selectedPaddingLeft:e.dimensions.itemPaddingX,paddingRight:e.dimensions.itemPaddingX,paddingTop:0,paddingBottom:0,gap:e.dimensions.iconTextGap,...e.layout.itemButton,"&:hover":{backgroundColor:t?e.colors.selectedBackground:"rgba(239,246,255,0.55)"},"&.Mui-focusVisible":{outline:`2px solid ${e.colors.selectedBorderColor}`,outlineOffset:"-2px"}})),ue=d(p)(()=>({display:"flex",alignItems:"center",justifyContent:"center",width:e.dimensions.statusIconSize,height:e.dimensions.statusIconSize,flexShrink:0})),ge=d(p)(()=>({...e.layout.textColumn,gap:e.dimensions.rowGap})),be=d(p)(()=>({...e.layout.inlineRow,gap:e.dimensions.rowGap,lineHeight:e.typography.problemTitle.lineHeight})),he=d(p)(()=>({...e.layout.inlineRow,gap:e.dimensions.rowGap,lineHeight:e.typography.meta.lineHeight}));function ye(t){return{easy:e.colors.easy,medium:e.colors.medium,hard:e.colors.hard}[t]}function W(t){return typeof t=="number"?`${t.toFixed(1)}%`:"--"}const T=({problems:t,selectedProblemId:o,onSelectProblem:s})=>{const i=K(),c=X(i.breakpoints.down("md")),[n,l]=j.useState(!1),{getStatusIcon:u,isSelected:g}=le(o??""),I=a=>{const R=g(a.id),L=ye(a.difficulty),h=H(a.difficulty),y=a.status??"unsolved";return r.jsxs(me,{isSelected:R,onClick:()=>{s(a.id),c&&l(!1)},"aria-current":R?"true":void 0,"aria-label":`Problem ${a.number}: ${a.title}, ${h}, ${W(a.acceptanceRate)} acceptance rate`,"data-testid":`problem-item-${a.id}`,children:[r.jsx(ue,{children:u(y)}),r.jsxs(ge,{children:[r.jsxs(be,{children:[r.jsxs(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.problemNumber.fontSize,fontWeight:e.typography.problemNumber.fontWeight,lineHeight:e.typography.problemNumber.lineHeight,letterSpacing:e.typography.problemNumber.letterSpacing,color:e.colors.problemNumber,flexShrink:0},children:[a.number,"."]}),r.jsx(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.problemTitle.fontSize,fontWeight:e.typography.problemTitle.fontWeight,lineHeight:e.typography.problemTitle.lineHeight,letterSpacing:e.typography.problemTitle.letterSpacing,color:e.colors.problemTitle,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.title})]}),r.jsxs(he,{children:[r.jsx(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,letterSpacing:e.typography.meta.letterSpacing,color:L},children:h}),r.jsx(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,color:e.colors.bullet},children:"•"}),r.jsx(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,letterSpacing:e.typography.meta.letterSpacing,color:e.colors.acceptanceRate},children:W(a.acceptanceRate)})]})]})]},a.id)},C=r.jsxs(r.Fragment,{children:[r.jsx(ce,{children:r.jsx(m,{sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.header.fontSize,fontWeight:e.typography.header.fontWeight,lineHeight:e.typography.header.lineHeight,letterSpacing:e.typography.header.letterSpacing,color:e.colors.headerText},children:"Problems"})}),r.jsx(pe,{children:r.jsx(G,{disablePadding:!0,"aria-label":"Problems list",children:t.length===0?r.jsx(p,{sx:{display:"flex",alignItems:"center",justifyContent:"center",height:i.spacing(20)},children:r.jsx(m,{sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.problemNumber.fontSize,color:e.colors.problemNumber},children:"No problems found."})}):t.map(I)})})]});return c?r.jsxs(r.Fragment,{children:[r.jsx(te,{size:"medium",color:"primary","aria-label":"Open problems list",onClick:()=>l(!0),"data-testid":"problem-list-fab",sx:{position:"fixed",bottom:i.spacing(3),left:i.spacing(3),zIndex:i.zIndex.fab},children:r.jsx(re,{})}),r.jsx(Q,{anchor:"left",open:n,onClose:()=>l(!1),"data-testid":"problem-list-drawer",PaperProps:{sx:{width:i.spacing(e.dimensions.drawerWidth),backgroundColor:e.colors.background,...e.layout.hideScrollbar}},children:C})]}):r.jsx(de,{children:C})};T.__docgenInfo={description:"",methods:[],displayName:"ProblemList",props:{problems:{required:!0,tsType:{name:"Array",elements:[{name:"Problem"}],raw:"Problem[]"},description:""},selectedProblemId:{required:!1,tsType:{name:"string"},description:""},onSelectProblem:{required:!0,tsType:{name:"signature",type:"function",raw:"(id: UUID) => void",signature:{arguments:[{type:{name:"string"},name:"id"}],return:{name:"void"}}},description:""}}};const fe={title:"pages/ProblemList",component:T,parameters:{layout:"fullscreen",docs:{description:{component:"Sidebar organism that renders a scrollable list of coding problems with status icons, difficulty labels, and acceptance rates."}}},argTypes:{problems:{table:{disable:!0}},onSelectProblem:{table:{disable:!0}},selectedProblemId:{control:"text",description:"UUID of the currently selected problem"}}},w=t=>{const[o,s]=j.useState(t.selectedProblemId);return r.jsx(T,{...t,selectedProblemId:o,onSelectProblem:s})},f={args:{problems:b,selectedProblemId:b[0].id},render:t=>r.jsx(w,{...t})},S={args:{problems:[{id:"550e8400-e29b-41d4-a716-446655440101",slug:"solved-problem",number:1,title:"Solved Problem",difficulty:"easy",tags:["arrays"],acceptanceRate:60,status:"solved"},{id:"550e8400-e29b-41d4-a716-446655440102",slug:"attempted-problem",number:2,title:"Attempted Problem",difficulty:"medium",tags:["hash-table"],acceptanceRate:45,status:"attempted"},{id:"550e8400-e29b-41d4-a716-446655440103",slug:"unsolved-problem",number:3,title:"Unsolved Problem",difficulty:"hard",tags:["dynamic-programming"],acceptanceRate:30,status:"unsolved"}],selectedProblemId:""},render:t=>r.jsx(w,{...t}),parameters:{docs:{description:{story:"Displays all three status icon states: solved (green check), attempted (amber minus), unsolved (grey circle)."}}}},x={args:{problems:b,selectedProblemId:b[2].id},render:t=>r.jsx(w,{...t}),parameters:{docs:{description:{story:"Problem 3 is pre-selected — highlighted with a blue 3.52 px left border and a light blue background (#EFF6FF)."}}}},v={args:{problems:b,selectedProblemId:b[0].id},render:t=>r.jsx(w,{...t}),parameters:{viewport:{defaultViewport:"mobile1"},docs:{description:{story:"On mobile (< 768 px) the list is hidden inside a Drawer toggled by the floating Fab button."}}}},P={args:{problems:[],selectedProblemId:""},render:t=>r.jsx(w,{...t}),parameters:{docs:{description:{story:"Empty state — rendered when the problems array is empty."}}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: MOCK_PROBLEMS[0].id
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />
}`,...f.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    problems: [{
      id: '550e8400-e29b-41d4-a716-446655440101',
      slug: 'solved-problem',
      number: 1,
      title: 'Solved Problem',
      difficulty: 'easy',
      tags: ['arrays'],
      acceptanceRate: 60.0,
      status: 'solved'
    }, {
      id: '550e8400-e29b-41d4-a716-446655440102',
      slug: 'attempted-problem',
      number: 2,
      title: 'Attempted Problem',
      difficulty: 'medium',
      tags: ['hash-table'],
      acceptanceRate: 45.0,
      status: 'attempted'
    }, {
      id: '550e8400-e29b-41d4-a716-446655440103',
      slug: 'unsolved-problem',
      number: 3,
      title: 'Unsolved Problem',
      difficulty: 'hard',
      tags: ['dynamic-programming'],
      acceptanceRate: 30.0,
      status: 'unsolved'
    }] satisfies Problem[],
    selectedProblemId: ''
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story: 'Displays all three status icon states: solved (green check), attempted (amber minus), unsolved (grey circle).'
      }
    }
  }
}`,...S.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: MOCK_PROBLEMS[2].id
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story: 'Problem 3 is pre-selected — highlighted with a blue 3.52 px left border and a light blue background (#EFF6FF).'
      }
    }
  }
}`,...x.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: MOCK_PROBLEMS[0].id
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    viewport: {
      defaultViewport: 'mobile1'
    },
    docs: {
      description: {
        story: 'On mobile (< 768 px) the list is hidden inside a Drawer toggled by the floating Fab button.'
      }
    }
  }
}`,...v.parameters?.docs?.source}}};P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  args: {
    problems: [],
    selectedProblemId: ''
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story: 'Empty state — rendered when the problems array is empty.'
      }
    }
  }
}`,...P.parameters?.docs?.source}}};const Se=["Default","AllStatuses","SelectedItem","MobileDrawer","EmptyList"],We=Object.freeze(Object.defineProperty({__proto__:null,AllStatuses:S,Default:f,EmptyList:P,MobileDrawer:v,SelectedItem:x,__namedExportsOrder:Se,default:fe},Symbol.toStringTag,{value:"Module"}));export{S as A,f as D,P as E,v as M,We as P,x as S};
