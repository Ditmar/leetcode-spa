import{K as T,U as A,F as r,g as B,f as z,o as C,J as e}from"./iframe-oilWa3nT.js";import{c as _}from"./createSvgIcon-DX5EVsXq.js";import{E as $}from"./EmptyState-DO6zpwJB.js";import{E as D}from"./ErrorState-DolCZK8U.js";import{L as V}from"./Skeletons-BuXKmyXS.js";import{C as N}from"./CheckCircleOutline-CFzx8BBl.js";import{R as U}from"./RadioButtonUnchecked-DAiMqmpE.js";import{R as X,S as q,D as J,M as E}from"./ProblemList.constants-Cx--vscb.js";import{g as K,b as G,c as Q,e as c,r as Y,m as j}from"./memoTheme-D99ltnoI.js";import{B as l}from"./Box-CmL_L_0X.js";import{L as Z}from"./ListItemButton-Bts31Bwd.js";import{u as ee}from"./useTheme-CYG1on0e.js";import{u as te}from"./index-Q4XtQ82H.js";import{T as h}from"./Typography-CLj01MaU.js";import{L as re}from"./List-BavwC3pt.js";import{c as oe}from"./createSimplePaletteValueFilter-bm0fmN_7.js";import{B as se}from"./ButtonBase-BjaOZBZq.js";import{D as ae}from"./Drawer-DO_DfGR-.js";function ne(t){return K("MuiFab",t)}const M=G("MuiFab",["root","primary","secondary","extended","circular","focusVisible","disabled","colorInherit","sizeSmall","sizeMedium","sizeLarge","info","error","warning","success"]),ie=t=>{const{color:o,variant:a,classes:d,size:p}=t,n={root:["root",a,`size${z(p)}`,o==="inherit"?"colorInherit":o]},i=Q(n,ne,d);return{...d,...i}},le=c(se,{name:"MuiFab",slot:"Root",shouldForwardProp:t=>Y(t)||t==="classes",overridesResolver:(t,o)=>{const{ownerState:a}=t;return[o.root,o[a.variant],o[`size${z(a.size)}`],a.color==="inherit"&&o.colorInherit,o[z(a.size)],o[a.color]]}})(j(({theme:t})=>({...t.typography.button,minHeight:36,transition:t.transitions.create(["background-color","box-shadow","border-color"],{duration:t.transitions.duration.short}),borderRadius:"50%",padding:0,minWidth:0,width:56,height:56,zIndex:(t.vars||t).zIndex.fab,boxShadow:(t.vars||t).shadows[6],"&:active":{boxShadow:(t.vars||t).shadows[12]},color:t.vars?t.vars.palette.grey[900]:t.palette.getContrastText?.(t.palette.grey[300]),backgroundColor:(t.vars||t).palette.grey[300],"&:hover":{backgroundColor:(t.vars||t).palette.grey.A100,"@media (hover: none)":{backgroundColor:(t.vars||t).palette.grey[300]},textDecoration:"none"},[`&.${M.focusVisible}`]:{boxShadow:(t.vars||t).shadows[6]},variants:[{props:{size:"small"},style:{width:40,height:40}},{props:{size:"medium"},style:{width:48,height:48}},{props:{variant:"extended"},style:{borderRadius:48/2,padding:"0 16px",width:"auto",minHeight:"auto",minWidth:48,height:48}},{props:{variant:"extended",size:"small"},style:{width:"auto",padding:"0 8px",borderRadius:34/2,minWidth:34,height:34}},{props:{variant:"extended",size:"medium"},style:{width:"auto",padding:"0 16px",borderRadius:40/2,minWidth:40,height:40}},{props:{color:"inherit"},style:{color:"inherit"}}]})),j(({theme:t})=>({variants:[...Object.entries(t.palette).filter(oe(["dark","contrastText"])).map(([o])=>({props:{color:o},style:{color:(t.vars||t).palette[o].contrastText,backgroundColor:(t.vars||t).palette[o].main,"&:hover":{backgroundColor:(t.vars||t).palette[o].dark,"@media (hover: none)":{backgroundColor:(t.vars||t).palette[o].main}}}}))]})),j(({theme:t})=>({[`&.${M.disabled}`]:{color:(t.vars||t).palette.action.disabled,boxShadow:(t.vars||t).shadows[0],backgroundColor:(t.vars||t).palette.action.disabledBackground}}))),de=T.forwardRef(function(o,a){const d=A({props:o,name:"MuiFab"}),{children:p,className:n,color:i="default",component:m="button",disabled:u=!1,disableFocusRipple:g=!1,focusVisibleClassName:F,size:k="large",variant:L="circular",...R}=d,s={...d,color:i,component:m,disabled:u,disableFocusRipple:g,size:k,variant:L},b=ie(s);return r.jsx(le,{className:B(b.root,n),component:m,disabled:u,focusRipple:!g,focusVisibleClassName:B(b.focusVisible,F),ownerState:s,ref:a,...R,classes:b,children:p})}),ce=_(r.jsx("path",{d:"M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5m0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5m0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5M7 19h14v-2H7zm0-6h14v-2H7zm0-8v2h14V5z"})),pe={solved:N,attempted:X,unsolved:U},me={solved:"Solved",attempted:"Attempted",unsolved:"Unsolved"};function ue(t){const o={fontSize:`${e.dimensions.statusIconSize}px`},a=C.useCallback(n=>{const i=pe[n],m=q[n],u=me[n];return C.createElement(i,{color:m,sx:o,"aria-label":u})},[]),d=C.useCallback(n=>J[n],[]),p=C.useCallback(n=>n===t,[t]);return{getStatusIcon:a,getDifficultyColor:d,isSelected:p}}const ge=c(l)(()=>({width:e.dimensions.containerWidth,height:e.dimensions.containerHeight,backgroundColor:e.colors.background,borderRight:`${e.dimensions.borderRightWidth} solid ${e.colors.border}`,...e.layout.container})),be=c(l)(()=>({height:e.dimensions.headerHeight,padding:e.dimensions.headerPadding,borderBottom:`${e.dimensions.headerBorderBottomWidth} solid ${e.colors.border}`,display:"flex",alignItems:"flex-start",flexShrink:0,backgroundColor:e.colors.background})),he=c(l)(()=>({...e.layout.listWrapper,...e.layout.hideScrollbar})),ye=c(Z,{shouldForwardProp:t=>t!=="isSelected"})(({isSelected:t})=>({height:e.dimensions.itemHeight,borderBottom:`${e.dimensions.itemBorderBottomWidth} solid ${e.colors.border}`,backgroundColor:t?e.colors.selectedBackground:e.colors.itemBackground,borderLeft:t?`${e.dimensions.selectedBorderLeftWidth} solid ${e.colors.selectedBorderColor}`:`${e.dimensions.selectedBorderLeftWidth} solid transparent`,paddingLeft:t?e.dimensions.selectedPaddingLeft:e.dimensions.itemPaddingX,paddingRight:e.dimensions.itemPaddingX,paddingTop:0,paddingBottom:0,gap:e.dimensions.iconTextGap,...e.layout.itemButton,"&:hover":{backgroundColor:t?e.colors.selectedBackground:"rgba(239,246,255,0.55)"},"&.Mui-focusVisible":{outline:`2px solid ${e.colors.selectedBorderColor}`,outlineOffset:"-2px"}})),fe=c(l)(()=>({display:"flex",alignItems:"center",justifyContent:"center",width:e.dimensions.statusIconSize,height:e.dimensions.statusIconSize,flexShrink:0})),Se=c(l)(()=>({...e.layout.textColumn,gap:e.dimensions.rowGap})),xe=c(l)(()=>({...e.layout.inlineRow,gap:e.dimensions.rowGap,lineHeight:e.typography.problemTitle.lineHeight})),ve=c(l)(()=>({...e.layout.inlineRow,gap:e.dimensions.rowGap,lineHeight:e.typography.meta.lineHeight}));function Pe(t){return{Easy:e.colors.easy,Medium:e.colors.medium,Hard:e.colors.hard}[t]}function O(t){return`${t.toFixed(1)}%`}const W=({problems:t,selectedProblemId:o,onSelectProblem:a,loading:d=!1,error:p=null,onRetry:n})=>{const i=ee(),m=te(i.breakpoints.down("md")),[u,g]=T.useState(!1),{getStatusIcon:F,isSelected:k}=ue(o??-1),L=s=>{const b=k(s.id),H=Pe(s.difficulty);return r.jsxs(ye,{isSelected:b,onClick:()=>{a(s.id),m&&g(!1)},"aria-current":b?"true":void 0,"aria-label":`Problem ${s.id}: ${s.title}, ${s.difficulty}, ${s.acceptanceRate!==void 0?`${O(s.acceptanceRate)} acceptance rate`:"acceptance rate unavailable"}`,"data-testid":`problem-item-${s.id}`,children:[r.jsx(fe,{children:F(s.status)}),r.jsxs(Se,{children:[r.jsxs(xe,{children:[r.jsxs(h,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.problemNumber.fontSize,fontWeight:e.typography.problemNumber.fontWeight,lineHeight:e.typography.problemNumber.lineHeight,letterSpacing:e.typography.problemNumber.letterSpacing,color:e.colors.problemNumber,flexShrink:0},children:[s.id,"."]}),r.jsx(h,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.problemTitle.fontSize,fontWeight:e.typography.problemTitle.fontWeight,lineHeight:e.typography.problemTitle.lineHeight,letterSpacing:e.typography.problemTitle.letterSpacing,color:e.colors.problemTitle,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:s.title})]}),r.jsxs(ve,{children:[r.jsx(h,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,letterSpacing:e.typography.meta.letterSpacing,color:H},children:s.difficulty}),r.jsx(h,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,color:e.colors.bullet},children:"•"}),r.jsx(h,{component:"span",sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.meta.fontSize,fontWeight:e.typography.meta.fontWeight,lineHeight:e.typography.meta.lineHeight,letterSpacing:e.typography.meta.letterSpacing,color:e.colors.acceptanceRate},children:s.acceptanceRate!==void 0?O(s.acceptanceRate):"N/A"})]})]})]},s.id)},R=r.jsxs(r.Fragment,{children:[r.jsx(be,{children:r.jsx(h,{sx:{fontFamily:e.typography.fontFamily,fontSize:e.typography.header.fontSize,fontWeight:e.typography.header.fontWeight,lineHeight:e.typography.header.lineHeight,letterSpacing:e.typography.header.letterSpacing,color:e.colors.headerText},children:"Problems"})}),r.jsx(he,{children:r.jsx(re,{disablePadding:!0,"aria-label":"Problems list",children:d?r.jsx(l,{sx:{p:2},children:r.jsx(V,{count:5})}):p?r.jsx(l,{sx:{p:2},children:r.jsx(D,{error:p,onRetry:n??(()=>window.location.reload())})}):t.length===0?r.jsx(l,{sx:{p:2},children:r.jsx($,{title:"No problems found.",description:"Try again later or check your filters."})}):t.map(L)})})]});return m?r.jsxs(r.Fragment,{children:[r.jsx(de,{size:"medium",color:"primary","aria-label":"Open problems list",onClick:()=>g(!0),"data-testid":"problem-list-fab",sx:{position:"fixed",bottom:i.spacing(3),left:i.spacing(3),zIndex:i.zIndex.fab},children:r.jsx(ce,{})}),r.jsx(ae,{anchor:"left",open:u,onClose:()=>g(!1),"data-testid":"problem-list-drawer",PaperProps:{sx:{width:i.spacing(e.dimensions.drawerWidth),backgroundColor:e.colors.background,...e.layout.hideScrollbar}},children:R})]}):r.jsx(ge,{children:R})};W.__docgenInfo={description:"",methods:[],displayName:"ProblemList",props:{problems:{required:!0,tsType:{name:"Array",elements:[{name:"Problem"}],raw:"Problem[]"},description:""},selectedProblemId:{required:!1,tsType:{name:"number"},description:""},onSelectProblem:{required:!0,tsType:{name:"signature",type:"function",raw:"(id: number) => void",signature:{arguments:[{type:{name:"number"},name:"id"}],return:{name:"void"}}},description:""},loading:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},error:{required:!1,tsType:{name:"union",raw:"ApiError | null",elements:[{name:"ApiError"},{name:"null"}]},description:"",defaultValue:{value:"null",computed:!1}},onRetry:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""}}};const we={title:"components/ProblemList",component:W,parameters:{layout:"fullscreen",docs:{description:{component:"Sidebar organism that renders a scrollable list of coding problems with status icons, difficulty labels, and acceptance rates."}}},argTypes:{problems:{table:{disable:!0}},onSelectProblem:{table:{disable:!0}},selectedProblemId:{control:"number",description:"ID of the currently selected problem"}}},I=t=>{const[o,a]=T.useState(t.selectedProblemId);return r.jsx(W,{...t,selectedProblemId:o,onSelectProblem:a})},y={args:{problems:E,selectedProblemId:1},render:t=>r.jsx(I,{...t})},f={args:{problems:[{id:1,title:"Solved Problem",difficulty:"Easy",acceptanceRate:60,status:"solved"},{id:2,title:"Attempted Problem",difficulty:"Medium",acceptanceRate:45,status:"attempted"},{id:3,title:"Unsolved Problem",difficulty:"Hard",acceptanceRate:30,status:"unsolved"}],selectedProblemId:-1},render:t=>r.jsx(I,{...t}),parameters:{docs:{description:{story:"Displays all three status icon states: solved (green check), attempted (amber minus), unsolved (grey circle)."}}}},S={args:{problems:E,selectedProblemId:3},render:t=>r.jsx(I,{...t}),parameters:{docs:{description:{story:"Problem 3 is pre-selected — highlighted with a blue 3.52 px left border and a light blue background (#EFF6FF)."}}}},x={args:{problems:E,selectedProblemId:1},render:t=>r.jsx(I,{...t}),parameters:{viewport:{defaultViewport:"mobile1"},docs:{description:{story:"On mobile (< 768 px) the list is hidden inside a Drawer toggled by the floating Fab button."}}}},v={args:{problems:[],selectedProblemId:-1},render:t=>r.jsx(I,{...t}),parameters:{docs:{description:{story:"Empty state — rendered when the problems array is empty."}}}},P={args:{problems:[],selectedProblemId:-1,loading:!0}},w={args:{problems:[],selectedProblemId:-1,error:{message:"Failed to load problems",code:"SERVER_ERROR",status:500},onRetry:()=>{}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: 1
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />
}`,...y.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    problems: [{
      id: 1,
      title: 'Solved Problem',
      difficulty: 'Easy',
      acceptanceRate: 60.0,
      status: 'solved'
    }, {
      id: 2,
      title: 'Attempted Problem',
      difficulty: 'Medium',
      acceptanceRate: 45.0,
      status: 'attempted'
    }, {
      id: 3,
      title: 'Unsolved Problem',
      difficulty: 'Hard',
      acceptanceRate: 30.0,
      status: 'unsolved'
    }] satisfies Problem[],
    selectedProblemId: -1
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story: 'Displays all three status icon states: solved (green check), attempted (amber minus), unsolved (grey circle).'
      }
    }
  }
}`,...f.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: 3
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story: 'Problem 3 is pre-selected — highlighted with a blue 3.52 px left border and a light blue background (#EFF6FF).'
      }
    }
  }
}`,...S.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: 1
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
}`,...x.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    problems: [],
    selectedProblemId: -1
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story: 'Empty state — rendered when the problems array is empty.'
      }
    }
  }
}`,...v.parameters?.docs?.source}}};P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  args: {
    problems: [],
    selectedProblemId: -1,
    loading: true
  }
}`,...P.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    problems: [],
    selectedProblemId: -1,
    error: {
      message: 'Failed to load problems',
      code: 'SERVER_ERROR',
      status: 500
    },
    onRetry: () => {}
  }
}`,...w.parameters?.docs?.source}}};const Ie=["Default","AllStatuses","SelectedItem","MobileDrawer","EmptyList","Loading","Error"],Ve=Object.freeze(Object.defineProperty({__proto__:null,AllStatuses:f,Default:y,EmptyList:v,Error:w,Loading:P,MobileDrawer:x,SelectedItem:S,__namedExportsOrder:Ie,default:we},Symbol.toStringTag,{value:"Module"}));export{f as A,y as D,v as E,x as M,Ve as P,S};
