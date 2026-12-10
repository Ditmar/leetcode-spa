import{L as O,V as $,G as r,g as M,f as T,o as L,K as t}from"./iframe-DIJN16xY.js";import{c as D}from"./createSvgIcon-C0cB5ben.js";import{E as U}from"./EmptyState-DhoRAiyp.js";import{E as V}from"./ErrorState-BQbS_RqZ.js";import{L as N}from"./Skeletons-CtpvI6lj.js";import{f as K}from"./mappers-Cf8ka6hv.js";import{C as X}from"./CheckCircleOutline-B3eHEPaI.js";import{R as q}from"./RadioButtonUnchecked-B3PNGGO1.js";import{R as G,S as J,D as Q,M as y}from"./ProblemList.constants-BQZthdTr.js";import{g as Y,b as Z,c as ee,e as c,r as te,m as z}from"./memoTheme-U_bhMdL1.js";import{B as l}from"./Box-DUro7B3O.js";import{L as re}from"./ListItemButton-De4cQZPw.js";import{u as oe}from"./useTheme-nRabMpNy.js";import{u as se}from"./index-CAhsDygD.js";import{T as h}from"./Typography-DPiN0Gaz.js";import{L as ae}from"./List-HsxqCYW5.js";import{c as ne}from"./createSimplePaletteValueFilter-bm0fmN_7.js";import{B as ie}from"./ButtonBase-C3JZpMpk.js";import{D as le}from"./Drawer-CrkNxADQ.js";function de(e){return Y("MuiFab",e)}const W=Z("MuiFab",["root","primary","secondary","extended","circular","focusVisible","disabled","colorInherit","sizeSmall","sizeMedium","sizeLarge","info","error","warning","success"]),ce=e=>{const{color:o,variant:a,classes:d,size:p}=e,n={root:["root",a,`size${T(p)}`,o==="inherit"?"colorInherit":o]},i=ee(n,de,d);return{...d,...i}},pe=c(ie,{name:"MuiFab",slot:"Root",shouldForwardProp:e=>te(e)||e==="classes",overridesResolver:(e,o)=>{const{ownerState:a}=e;return[o.root,o[a.variant],o[`size${T(a.size)}`],a.color==="inherit"&&o.colorInherit,o[T(a.size)],o[a.color]]}})(z(({theme:e})=>({...e.typography.button,minHeight:36,transition:e.transitions.create(["background-color","box-shadow","border-color"],{duration:e.transitions.duration.short}),borderRadius:"50%",padding:0,minWidth:0,width:56,height:56,zIndex:(e.vars||e).zIndex.fab,boxShadow:(e.vars||e).shadows[6],"&:active":{boxShadow:(e.vars||e).shadows[12]},color:e.vars?e.vars.palette.grey[900]:e.palette.getContrastText?.(e.palette.grey[300]),backgroundColor:(e.vars||e).palette.grey[300],"&:hover":{backgroundColor:(e.vars||e).palette.grey.A100,"@media (hover: none)":{backgroundColor:(e.vars||e).palette.grey[300]},textDecoration:"none"},[`&.${W.focusVisible}`]:{boxShadow:(e.vars||e).shadows[6]},variants:[{props:{size:"small"},style:{width:40,height:40}},{props:{size:"medium"},style:{width:48,height:48}},{props:{variant:"extended"},style:{borderRadius:48/2,padding:"0 16px",width:"auto",minHeight:"auto",minWidth:48,height:48}},{props:{variant:"extended",size:"small"},style:{width:"auto",padding:"0 8px",borderRadius:34/2,minWidth:34,height:34}},{props:{variant:"extended",size:"medium"},style:{width:"auto",padding:"0 16px",borderRadius:40/2,minWidth:40,height:40}},{props:{color:"inherit"},style:{color:"inherit"}}]})),z(({theme:e})=>({variants:[...Object.entries(e.palette).filter(ne(["dark","contrastText"])).map(([o])=>({props:{color:o},style:{color:(e.vars||e).palette[o].contrastText,backgroundColor:(e.vars||e).palette[o].main,"&:hover":{backgroundColor:(e.vars||e).palette[o].dark,"@media (hover: none)":{backgroundColor:(e.vars||e).palette[o].main}}}}))]})),z(({theme:e})=>({[`&.${W.disabled}`]:{color:(e.vars||e).palette.action.disabled,boxShadow:(e.vars||e).shadows[0],backgroundColor:(e.vars||e).palette.action.disabledBackground}}))),me=O.forwardRef(function(o,a){const d=$({props:o,name:"MuiFab"}),{children:p,className:n,color:i="default",component:m="button",disabled:u=!1,disableFocusRipple:g=!1,focusVisibleClassName:F,size:k="large",variant:j="circular",...C}=d,s={...d,color:i,component:m,disabled:u,disableFocusRipple:g,size:k,variant:j},b=ce(s);return r.jsx(pe,{className:M(b.root,n),component:m,disabled:u,focusRipple:!g,focusVisibleClassName:M(b.focusVisible,F),ownerState:s,ref:a,...C,classes:b,children:p})}),ue=D(r.jsx("path",{d:"M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5m0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5m0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5M7 19h14v-2H7zm0-6h14v-2H7zm0-8v2h14V5z"})),ge={solved:X,attempted:G,unsolved:q},be={solved:"Solved",attempted:"Attempted",unsolved:"Unsolved"};function he(e){const o={fontSize:`${t.dimensions.statusIconSize}px`},a=L.useCallback(n=>{const i=ge[n],m=J[n],u=be[n];return L.createElement(i,{color:m,sx:o,"aria-label":u})},[]),d=L.useCallback(n=>Q[n],[]),p=L.useCallback(n=>n===e,[e]);return{getStatusIcon:a,getDifficultyColor:d,isSelected:p}}const ye=c(l)(()=>({width:t.dimensions.containerWidth,height:t.dimensions.containerHeight,backgroundColor:t.colors.background,borderRight:`${t.dimensions.borderRightWidth} solid ${t.colors.border}`,...t.layout.container})),fe=c(l)(()=>({height:t.dimensions.headerHeight,padding:t.dimensions.headerPadding,borderBottom:`${t.dimensions.headerBorderBottomWidth} solid ${t.colors.border}`,display:"flex",alignItems:"flex-start",flexShrink:0,backgroundColor:t.colors.background})),Se=c(l)(()=>({...t.layout.listWrapper,...t.layout.hideScrollbar})),xe=c(re,{shouldForwardProp:e=>e!=="isSelected"})(({isSelected:e})=>({height:t.dimensions.itemHeight,borderBottom:`${t.dimensions.itemBorderBottomWidth} solid ${t.colors.border}`,backgroundColor:e?t.colors.selectedBackground:t.colors.itemBackground,borderLeft:e?`${t.dimensions.selectedBorderLeftWidth} solid ${t.colors.selectedBorderColor}`:`${t.dimensions.selectedBorderLeftWidth} solid transparent`,paddingLeft:e?t.dimensions.selectedPaddingLeft:t.dimensions.itemPaddingX,paddingRight:t.dimensions.itemPaddingX,paddingTop:0,paddingBottom:0,gap:t.dimensions.iconTextGap,...t.layout.itemButton,"&:hover":{backgroundColor:e?t.colors.selectedBackground:"rgba(239,246,255,0.55)"},"&.Mui-focusVisible":{outline:`2px solid ${t.colors.selectedBorderColor}`,outlineOffset:"-2px"}})),ve=c(l)(()=>({display:"flex",alignItems:"center",justifyContent:"center",width:t.dimensions.statusIconSize,height:t.dimensions.statusIconSize,flexShrink:0})),Pe=c(l)(()=>({...t.layout.textColumn,gap:t.dimensions.rowGap})),we=c(l)(()=>({...t.layout.inlineRow,gap:t.dimensions.rowGap,lineHeight:t.typography.problemTitle.lineHeight})),Ie=c(l)(()=>({...t.layout.inlineRow,gap:t.dimensions.rowGap,lineHeight:t.typography.meta.lineHeight}));function Re(e){return{easy:t.colors.easy,medium:t.colors.medium,hard:t.colors.hard}[e]}function A(e){return typeof e=="number"?`${e.toFixed(1)}%`:"--"}const B=({problems:e,selectedProblemId:o,onSelectProblem:a,loading:d=!1,error:p=null,onRetry:n})=>{const i=oe(),m=se(i.breakpoints.down("md")),[u,g]=O.useState(!1),{getStatusIcon:F,isSelected:k}=he(o??""),j=s=>{const b=k(s.id),_=Re(s.difficulty),E=K(s.difficulty),H=s.status??"unsolved";return r.jsxs(xe,{isSelected:b,onClick:()=>{a(s.id),m&&g(!1)},"aria-current":b?"true":void 0,"aria-label":`Problem ${s.number}: ${s.title}, ${E}, ${s.acceptanceRate!==void 0?`${A(s.acceptanceRate)} acceptance rate`:"acceptance rate unavailable"}`,"data-testid":`problem-item-${s.id}`,children:[r.jsx(ve,{children:F(H)}),r.jsxs(Pe,{children:[r.jsxs(we,{children:[r.jsxs(h,{component:"span",sx:{fontFamily:t.typography.fontFamily,fontSize:t.typography.problemNumber.fontSize,fontWeight:t.typography.problemNumber.fontWeight,lineHeight:t.typography.problemNumber.lineHeight,letterSpacing:t.typography.problemNumber.letterSpacing,color:t.colors.problemNumber,flexShrink:0},children:[s.number,"."]}),r.jsx(h,{component:"span",sx:{fontFamily:t.typography.fontFamily,fontSize:t.typography.problemTitle.fontSize,fontWeight:t.typography.problemTitle.fontWeight,lineHeight:t.typography.problemTitle.lineHeight,letterSpacing:t.typography.problemTitle.letterSpacing,color:t.colors.problemTitle,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:s.title})]}),r.jsxs(Ie,{children:[r.jsx(h,{component:"span",sx:{fontFamily:t.typography.fontFamily,fontSize:t.typography.meta.fontSize,fontWeight:t.typography.meta.fontWeight,lineHeight:t.typography.meta.lineHeight,letterSpacing:t.typography.meta.letterSpacing,color:_},children:E}),r.jsx(h,{component:"span",sx:{fontFamily:t.typography.fontFamily,fontSize:t.typography.meta.fontSize,fontWeight:t.typography.meta.fontWeight,lineHeight:t.typography.meta.lineHeight,color:t.colors.bullet},children:"•"}),r.jsx(h,{component:"span",sx:{fontFamily:t.typography.fontFamily,fontSize:t.typography.meta.fontSize,fontWeight:t.typography.meta.fontWeight,lineHeight:t.typography.meta.lineHeight,letterSpacing:t.typography.meta.letterSpacing,color:t.colors.acceptanceRate},children:s.acceptanceRate!==void 0?A(s.acceptanceRate):"N/A"})]})]})]},s.id)},C=r.jsxs(r.Fragment,{children:[r.jsx(fe,{children:r.jsx(h,{sx:{fontFamily:t.typography.fontFamily,fontSize:t.typography.header.fontSize,fontWeight:t.typography.header.fontWeight,lineHeight:t.typography.header.lineHeight,letterSpacing:t.typography.header.letterSpacing,color:t.colors.headerText},children:"Problems"})}),r.jsx(Se,{children:r.jsx(ae,{disablePadding:!0,"aria-label":"Problems list",children:d?r.jsx(l,{sx:{p:2},children:r.jsx(N,{count:5})}):p?r.jsx(l,{sx:{p:2},children:r.jsx(V,{error:p,onRetry:n??(()=>window.location.reload())})}):e.length===0?r.jsx(l,{sx:{p:2},children:r.jsx(U,{title:"No problems found.",description:"Try again later or check your filters."})}):e.map(j)})})]});return m?r.jsxs(r.Fragment,{children:[r.jsx(me,{size:"medium",color:"primary","aria-label":"Open problems list",onClick:()=>g(!0),"data-testid":"problem-list-fab",sx:{position:"fixed",bottom:i.spacing(3),left:i.spacing(3),zIndex:i.zIndex.fab},children:r.jsx(ue,{})}),r.jsx(le,{anchor:"left",open:u,onClose:()=>g(!1),"data-testid":"problem-list-drawer",PaperProps:{sx:{width:i.spacing(t.dimensions.drawerWidth),backgroundColor:t.colors.background,...t.layout.hideScrollbar}},children:C})]}):r.jsx(ye,{children:C})};B.__docgenInfo={description:"",methods:[],displayName:"ProblemList",props:{problems:{required:!0,tsType:{name:"Array",elements:[{name:"Problem"}],raw:"Problem[]"},description:""},selectedProblemId:{required:!1,tsType:{name:"string"},description:""},onSelectProblem:{required:!0,tsType:{name:"signature",type:"function",raw:"(id: UUID) => void",signature:{arguments:[{type:{name:"string"},name:"id"}],return:{name:"void"}}},description:""},loading:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},error:{required:!1,tsType:{name:"union",raw:"ApiError | null",elements:[{name:"ApiError"},{name:"null"}]},description:"",defaultValue:{value:"null",computed:!1}},onRetry:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""}}};const Ce={title:"components/ProblemList",component:B,parameters:{layout:"fullscreen",docs:{description:{component:"Sidebar organism that renders a scrollable list of coding problems with status icons, difficulty labels, and acceptance rates."}}},argTypes:{problems:{table:{disable:!0}},onSelectProblem:{table:{disable:!0}},selectedProblemId:{control:"text",description:"UUID of the currently selected problem"}}},R=e=>{const[o,a]=O.useState(e.selectedProblemId);return r.jsx(B,{...e,selectedProblemId:o,onSelectProblem:a})},f={args:{problems:y,selectedProblemId:y[0].id},render:e=>r.jsx(R,{...e})},S={args:{problems:[{id:"550e8400-e29b-41d4-a716-446655440101",slug:"solved-problem",number:1,title:"Solved Problem",difficulty:"easy",tags:["arrays"],acceptanceRate:60,status:"solved"},{id:"550e8400-e29b-41d4-a716-446655440102",slug:"attempted-problem",number:2,title:"Attempted Problem",difficulty:"medium",tags:["hash-table"],acceptanceRate:45,status:"attempted"},{id:"550e8400-e29b-41d4-a716-446655440103",slug:"unsolved-problem",number:3,title:"Unsolved Problem",difficulty:"hard",tags:["dynamic-programming"],acceptanceRate:30,status:"unsolved"}],selectedProblemId:""},render:e=>r.jsx(R,{...e}),parameters:{docs:{description:{story:"Displays all three status icon states: solved (green check), attempted (amber minus), unsolved (grey circle)."}}}},x={args:{problems:y,selectedProblemId:y[2].id},render:e=>r.jsx(R,{...e}),parameters:{docs:{description:{story:"Problem 3 is pre-selected — highlighted with a blue 3.52 px left border and a light blue background (#EFF6FF)."}}}},v={args:{problems:y,selectedProblemId:y[0].id},render:e=>r.jsx(R,{...e}),parameters:{viewport:{defaultViewport:"mobile1"},docs:{description:{story:"On mobile (< 768 px) the list is hidden inside a Drawer toggled by the floating Fab button."}}}},P={args:{problems:[],selectedProblemId:""},render:e=>r.jsx(R,{...e}),parameters:{docs:{description:{story:"Empty state — rendered when the problems array is empty."}}}},w={args:{problems:[],selectedProblemId:"",loading:!0}},I={args:{problems:[],selectedProblemId:"",error:{message:"Failed to load problems",code:"SERVER_ERROR",status:500},onRetry:()=>{}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...P.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    problems: [],
    selectedProblemId: '',
    loading: true
  }
}`,...w.parameters?.docs?.source}}};I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  args: {
    problems: [],
    selectedProblemId: '',
    error: {
      message: 'Failed to load problems',
      code: 'SERVER_ERROR',
      status: 500
    },
    onRetry: () => {}
  }
}`,...I.parameters?.docs?.source}}};const Le=["Default","AllStatuses","SelectedItem","MobileDrawer","EmptyList","Loading","Error"],Xe=Object.freeze(Object.defineProperty({__proto__:null,AllStatuses:S,Default:f,EmptyList:P,Error:I,Loading:w,MobileDrawer:v,SelectedItem:x,__namedExportsOrder:Le,default:Ce},Symbol.toStringTag,{value:"Module"}));export{S as A,f as D,P as E,v as M,Xe as P,x as S};
