import{L as j,V as W,G as r,g as M,f as k,o as L,K as e}from"./iframe-LNy0zfLE.js";import{c as H}from"./createSvgIcon-D_Fo2v71.js";import{f as A}from"./mappers-BzqycE_L.js";import{C as _}from"./CheckCircleOutline-BAl2jlfx.js";import{R as D}from"./RadioButtonUnchecked-B16cqjyz.js";import{R as $,S as E,D as U,M as b}from"./ProblemList.constants-CkeL75cc.js";import{g as N,b as V,c as K,e as d,r as X,m as z}from"./memoTheme-WmkUx5Pl.js";import{B as p}from"./Box-BxDaz5yT.js";import{L as G}from"./ListItemButton-B2e5N20g.js";import{u as J}from"./useTheme-RtUS8Z2r.js";import{u as q}from"./index-De_WmFbD.js";import{T as m}from"./Typography-CdC26-ZD.js";import{L as Q}from"./List-DDLmNHxh.js";import{c as Y}from"./createSimplePaletteValueFilter-bm0fmN_7.js";import{B as Z}from"./ButtonBase-C17wscGa.js";import{D as ee}from"./Drawer-DtMtop3V.js";function te(t){return N("MuiFab",t)}const O=V("MuiFab",["root","primary","secondary","extended","circular","focusVisible","disabled","colorInherit","sizeSmall","sizeMedium","sizeLarge","info","error","warning","success"]),re=t=>{const{color:o,variant:s,classes:n,size:c}=t,i={root:["root",s,`size${k(c)}`,o==="inherit"?"colorInherit":o]},l=K(i,te,n);return{...n,...l}},oe=d(Z,{name:"MuiFab",slot:"Root",shouldForwardProp:t=>X(t)||t==="classes",overridesResolver:(t,o)=>{const{ownerState:s}=t;return[o.root,o[s.variant],o[`size${k(s.size)}`],s.color==="inherit"&&o.colorInherit,o[k(s.size)],o[s.color]]}})(z(({theme:t})=>({...t.typography.button,minHeight:36,transition:t.transitions.create(["background-color","box-shadow","border-color"],{duration:t.transitions.duration.short}),borderRadius:"50%",padding:0,minWidth:0,width:56,height:56,zIndex:(t.vars||t).zIndex.fab,boxShadow:(t.vars||t).shadows[6],"&:active":{boxShadow:(t.vars||t).shadows[12]},color:t.vars?t.vars.palette.grey[900]:t.palette.getContrastText?.(t.palette.grey[300]),backgroundColor:(t.vars||t).palette.grey[300],"&:hover":{backgroundColor:(t.vars||t).palette.grey.A100,"@media (hover: none)":{backgroundColor:(t.vars||t).palette.grey[300]},textDecoration:"none"},[`&.${O.focusVisible}`]:{boxShadow:(t.vars||t).shadows[6]},variants:[{props:{size:"small"},style:{width:40,height:40}},{props:{size:"medium"},style:{width:48,height:48}},{props:{variant:"extended"},style:{borderRadius:48/2,padding:"0 16px",width:"auto",minHeight:"auto",minWidth:48,height:48}},{props:{variant:"extended",size:"small"},style:{width:"auto",padding:"0 8px",borderRadius:34/2,minWidth:34,height:34}},{props:{variant:"extended",size:"medium"},style:{width:"auto",padding:"0 16px",borderRadius:40/2,minWidth:40,height:40}},{props:{color:"inherit"},style:{color:"inherit"}}]})),z(({theme:t})=>({variants:[...Object.entries(t.palette).filter(Y(["dark","contrastText"])).map(([o])=>({props:{color:o},style:{color:(t.vars||t).palette[o].contrastText,backgroundColor:(t.vars||t).palette[o].main,"&:hover":{backgroundColor:(t.vars||t).palette[o].dark,"@media (hover: none)":{backgroundColor:(t.vars||t).palette[o].main}}}}))]})),z(({theme:t})=>({[`&.${O.disabled}`]:{color:(t.vars||t).palette.action.disabled,boxShadow:(t.vars||t).shadows[0],backgroundColor:(t.vars||t).palette.action.disabledBackground}}))),se=j.forwardRef(function(o,s){const n=W({props:o,name:"MuiFab"}),{children:c,className:i,color:l="default",component:u="button",disabled:g=!1,disableFocusRipple:w=!1,focusVisibleClassName:C,size:a="large",variant:F="circular",...R}=n,h={...n,color:l,component:u,disabled:g,disableFocusRipple:w,size:a,variant:F},y=re(h);return r.jsx(oe,{className:M(y.root,i),component:u,disabled:g,focusRipple:!w,focusVisibleClassName:M(y.focusVisible,C),ownerState:h,ref:s,...R,classes:y,children:c})}),ae=H(r.jsx("path",{d:"M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5m0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5m0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5M7 19h14v-2H7zm0-6h14v-2H7zm0-8v2h14V5z"})),ne={solved:_,attempted:$,unsolved:D},ie={solved:"Solved",attempted:"Attempted",unsolved:"Unsolved"};function le(t){const o={fontSize:`${e.dimensions.statusIconSize}px`},s=L.useCallback(i=>{const l=ne[i],u=E[i],g=ie[i];return L.createElement(l,{color:u,sx:o,"aria-label":g})},[]),n=L.useCallback(i=>U[i],[]),c=L.useCallback(i=>i===t,[t]);return{getStatusIcon:s,getDifficultyColor:n,isSelected:c}}const de=d(p)(()=>({width:e.dimensions.containerWidth,height:e.dimensions.containerHeight,backgroundColor:e.colors.background,borderRight:`${e.dimensions.borderRightWidth} solid ${e.colors.border}`,...e.layout.container})),ce=d(p)(()=>({height:e.dimensions.headerHeight,padding:e.dimensions.headerPadding,borderBottom:`${e.dimensions.headerBorderBottomWidth} solid ${e.colors.border}`,display:"flex",alignItems:"flex-start",flexShrink:0,backgroundColor:e.colors.background})),pe=d(p)(()=>({...e.layout.listWrapper,...e.layout.hideScrollbar})),me=d(G,{shouldForwardProp:t=>t!=="isSelected"})(({isSelected:t})=>({height:e.dimensions.itemHeight,borderBottom:`${e.dimensions.itemBorderBottomWidth} solid ${e.colors.border}`,backgroundColor:t?e.colors.selectedBackground:e.colors.itemBackground,borderLeft:t?`${e.dimensions.selectedBorderLeftWidth} solid ${e.colors.selectedBorderColor}`:`${e.dimensions.selectedBorderLeftWidth} solid transparent`,paddingLeft:t?e.dimensions.selectedPaddingLeft:e.dimensions.itemPaddingX,paddingRight:e.dimensions.itemPaddingX,paddingTop:0,paddingBottom:0,gap:e.dimensions.iconTextGap,...e.layout.itemButton,"&:hover":{backgroundColor:t?e.colors.selectedBackground:"rgba(239,246,255,0.55)"},"&.Mui-focusVisible":{outline:`2px solid ${e.colors.selectedBorderColor}`,outlineOffset:"-2px"}})),ue=d(p)(()=>({display:"flex",alignItems:"center",justifyContent:"center",width:e.dimensions.statusIconSize,height:e.dimensions.statusIconSize,flexShrink:0})),ge=d(p)(()=>({...e.layout.textColumn,gap:e.dimensions.rowGap})),be=d(p)(()=>({...e.layout.inlineRow,gap:e.dimensions.rowGap,lineHeight:e.typography.problemTitle.lineHeight})),he=d(p)(()=>({...e.layout.inlineRow,gap:e.dimensions.rowGap,lineHeight:e.typography.meta.lineHeight}));function ye(t){return{easy:e.colors.easy,medium:e.colors.medium,hard:e.colors.hard}[t]}function T(t){return typeof t=="number"?`${t.toFixed(1)}%`:"--"}const B=({problems:t,selectedProblemId:o,onSelectProblem:s})=>{const n=J(),c=q(n.breakpoints.down("md")),[i,l]=j.useState(!1),{getStatusIcon:u,isSelected:g}=le(o??""),w=a=>{const F=g(a.id),R=ye(a.difficulty),h=A(a.difficulty),y=a.status??"unsolved";return r.jsxs(me,{isSelected:F,onClick:()=>{s(a.id),c&&l(!1)},"aria-current":F?"true":void 0,"aria-label":`Problem ${a.number}: ${a.title}, ${h}, ${T(a.acceptanceRate)} acceptance rate`,"data-testid":`problem-item-${a.id}`,children:[r.jsx(ue,{children:u(y)}),r.jsxs(ge,{children:[r.jsxs(be,{children:[r.jsxs(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.problemNumber.fontSize,fontWeight:e.typography.problemNumber.fontWeight,lineHeight:e.typography.problemNumber.lineHeight,letterSpacing:e.typography.problemNumber.letterSpacing,color:e.colors.problemNumber,flexShrink:0},children:[a.number,"."]}),r.jsx(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.problemTitle.fontSize,fontWeight:e.typography.problemTitle.fontWeight,lineHeight:e.typography.problemTitle.lineHeight,letterSpacing:e.typography.problemTitle.letterSpacing,color:e.colors.problemTitle,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.title})]}),r.jsxs(he,{children:[r.jsx(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,letterSpacing:e.typography.meta.letterSpacing,color:R},children:h}),r.jsx(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,color:e.colors.bullet},children:"•"}),r.jsx(m,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,letterSpacing:e.typography.meta.letterSpacing,color:e.colors.acceptanceRate},children:T(a.acceptanceRate)})]})]})]},a.id)},C=r.jsxs(r.Fragment,{children:[r.jsx(ce,{children:r.jsx(m,{sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.header.fontSize,fontWeight:e.typography.header.fontWeight,lineHeight:e.typography.header.lineHeight,letterSpacing:e.typography.header.letterSpacing,color:e.colors.headerText},children:"Problems"})}),r.jsx(pe,{children:r.jsx(Q,{disablePadding:!0,"aria-label":"Problems list",children:t.length===0?r.jsx(p,{sx:{display:"flex",alignItems:"center",justifyContent:"center",height:n.spacing(20)},children:r.jsx(m,{sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.problemNumber.fontSize,color:e.colors.problemNumber},children:"No problems found."})}):t.map(w)})})]});return c?r.jsxs(r.Fragment,{children:[r.jsx(se,{size:"medium",color:"primary","aria-label":"Open problems list",onClick:()=>l(!0),"data-testid":"problem-list-fab",sx:{position:"fixed",bottom:n.spacing(3),left:n.spacing(3),zIndex:n.zIndex.fab},children:r.jsx(ae,{})}),r.jsx(ee,{anchor:"left",open:i,onClose:()=>l(!1),"data-testid":"problem-list-drawer",PaperProps:{sx:{width:n.spacing(e.dimensions.drawerWidth),backgroundColor:e.colors.background,...e.layout.hideScrollbar}},children:C})]}):r.jsx(de,{children:C})};B.__docgenInfo={description:"",methods:[],displayName:"ProblemList",props:{problems:{required:!0,tsType:{name:"Array",elements:[{name:"Problem"}],raw:"Problem[]"},description:""},selectedProblemId:{required:!1,tsType:{name:"string"},description:""},onSelectProblem:{required:!0,tsType:{name:"signature",type:"function",raw:"(id: UUID) => void",signature:{arguments:[{type:{name:"string"},name:"id"}],return:{name:"void"}}},description:""}}};const fe={title:"components/ProblemList",component:B,parameters:{layout:"fullscreen",docs:{description:{component:"Sidebar organism that renders a scrollable list of coding problems with status icons, difficulty labels, and acceptance rates."}}},argTypes:{problems:{table:{disable:!0}},onSelectProblem:{table:{disable:!0}},selectedProblemId:{control:"text",description:"UUID of the currently selected problem"}}},I=t=>{const[o,s]=j.useState(t.selectedProblemId);return r.jsx(B,{...t,selectedProblemId:o,onSelectProblem:s})},f={args:{problems:b,selectedProblemId:b[0].id},render:t=>r.jsx(I,{...t})},S={args:{problems:[{id:"550e8400-e29b-41d4-a716-446655440101",slug:"solved-problem",number:1,title:"Solved Problem",difficulty:"easy",tags:["arrays"],acceptanceRate:60,status:"solved"},{id:"550e8400-e29b-41d4-a716-446655440102",slug:"attempted-problem",number:2,title:"Attempted Problem",difficulty:"medium",tags:["hash-table"],acceptanceRate:45,status:"attempted"},{id:"550e8400-e29b-41d4-a716-446655440103",slug:"unsolved-problem",number:3,title:"Unsolved Problem",difficulty:"hard",tags:["dynamic-programming"],acceptanceRate:30,status:"unsolved"}],selectedProblemId:""},render:t=>r.jsx(I,{...t}),parameters:{docs:{description:{story:"Displays all three status icon states: solved (green check), attempted (amber minus), unsolved (grey circle)."}}}},x={args:{problems:b,selectedProblemId:b[2].id},render:t=>r.jsx(I,{...t}),parameters:{docs:{description:{story:"Problem 3 is pre-selected — highlighted with a blue 3.52 px left border and a light blue background (#EFF6FF)."}}}},v={args:{problems:b,selectedProblemId:b[0].id},render:t=>r.jsx(I,{...t}),parameters:{viewport:{defaultViewport:"mobile1"},docs:{description:{story:"On mobile (< 768 px) the list is hidden inside a Drawer toggled by the floating Fab button."}}}},P={args:{problems:[],selectedProblemId:""},render:t=>r.jsx(I,{...t}),parameters:{docs:{description:{story:"Empty state — rendered when the problems array is empty."}}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
