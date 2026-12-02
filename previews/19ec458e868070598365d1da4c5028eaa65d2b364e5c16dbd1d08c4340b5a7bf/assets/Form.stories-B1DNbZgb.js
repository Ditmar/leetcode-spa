import{A as r,F as x}from"./iframe-TWxPJwmd.js";import{c as A,a as M,s as u,u as P,n as O,b as G,o as V,F as $,C as U}from"./schemas-CMrwwpGw.js";import{S as H}from"./Search-C5i5VXLH.js";import{e as o}from"./memoTheme-CAAb7sq9.js";import{F as L,a as z}from"./FormHelperText-DQ0TEbYN.js";import{B as N}from"./Button-Cy0pIGSR.js";import{T as W}from"./TextField-B58DOeP1.js";import{o as y}from"./Select-Fsw58Ci8.js";import{u as F}from"./useTheme-eQU4ZgK_.js";import{I as K}from"./InputAdornment-C60T0oBa.js";import{F as f}from"./FormControlLabel-C98hdw0N.js";import{C as Y}from"./Checkbox-mMkOUJ9O.js";import{F as J}from"./FormLabel-CTn-CTqU.js";import{a as Q,R as X}from"./RadioGroup-BObNxjSQ.js";import{M as g}from"./MenuItem-DLhocfNJ.js";const Z=o("form")(({theme:e})=>({width:"100%",maxWidth:e.breakpoints.values.xl,minHeight:e.spacing(38),display:"flex",flexDirection:"column",padding:e.spacing(3),borderRadius:e.shape.borderRadius*2,border:`1px solid ${e.palette.divider}`,backgroundColor:e.palette.background.paper,margin:"0 auto"})),ee=o(L)(()=>({width:"100%"})),ae=o(W)(({theme:e})=>({width:"100%",[`& .${y.root}`]:{backgroundColor:e.palette.action.hover,[`& .${y.notchedOutline}`]:{border:"none"}}})),re=o(z)(({theme:e})=>({marginLeft:0,color:e.palette.error.main})),ne=o("div")(({theme:e})=>({marginTop:e.spacing(2)})),T=o(N)(({theme:e})=>({textTransform:"none",borderRadius:e.shape.borderRadius})),te=o("div")(({theme:e})=>({display:"grid",gridTemplateColumns:"repeat(12, 1fr)",gap:e.spacing(2),[e.breakpoints.down("sm")]:{gridTemplateColumns:"1fr"}})),se=o("div")(({theme:e,span:a})=>({gridColumn:`span ${a}`,[e.breakpoints.down("sm")]:{gridColumn:"span 12"}})),v=e=>a=>{e(a.target.value)},oe=e=>a=>{e(a.target.checked)},p=({field:e,ctrlField:a,disabled:n,errors:t,children:s})=>r.jsx(ae,{id:e.name,label:e.label,fullWidth:!0,value:a.value??"",onChange:v(a.onChange),placeholder:e.placeholder,disabled:n||e.disabled,error:!!t[e.name],children:s}),le=e=>r.jsxs(p,{field:e.field,ctrlField:e.ctrlField,disabled:e.disabled,errors:e.errors,children:[r.jsx(g,{value:"",children:r.jsx("em",{children:"Select an option"})}),e.field.options?.map(a=>r.jsx(g,{value:a.value,children:a.label},a.value))]}),ie=({field:e,ctrlField:a,disabled:n})=>{const t=F();return r.jsxs(r.Fragment,{children:[r.jsx(J,{sx:{marginBottom:t.spacing(1)},children:e.label}),r.jsx(Q,{value:a.value??"",onChange:v(a.onChange),row:!0,children:e.options?.map(s=>r.jsx(f,{value:s.value,control:r.jsx(X,{size:"small"}),label:s.label,disabled:n||e.disabled},s.value))})]})},de=({field:e,ctrlField:a,disabled:n})=>r.jsx(f,{control:r.jsx(Y,{size:"small",checked:!!a.value,onChange:oe(a.onChange),disabled:n||e.disabled}),label:e.label}),me=e=>r.jsx(p,{field:e.field,ctrlField:e.ctrlField,disabled:e.disabled,errors:e.errors}),ue=({field:e,ctrlField:a,disabled:n,errors:t})=>{const s=F();return r.jsx(p,{field:e,ctrlField:a,disabled:n,errors:t,children:e.type==="search"&&r.jsx(K,{position:"start",children:r.jsx(H,{fontSize:"small",sx:{color:s.palette.text.secondary}})})})},w=({field:e,ctrlField:a,disabled:n,errors:t})=>{switch(e.type){case"select":return r.jsx(le,{field:e,ctrlField:a,disabled:n,errors:t});case"radio":return r.jsx(ie,{field:e,ctrlField:a,disabled:n,errors:t});case"checkbox":return r.jsx(de,{field:e,ctrlField:a,disabled:n,errors:t});case"textarea":return r.jsx(me,{field:e,ctrlField:a,disabled:n,errors:t});default:return r.jsx(ue,{field:e,ctrlField:a,disabled:n,errors:t})}};w.__docgenInfo={description:"",methods:[],displayName:"renderFieldByType",props:{field:{required:!0,tsType:{name:"FormField"},description:""},ctrlField:{required:!0,tsType:{name:"ControllerRenderProps",elements:[{name:"T"},{name:"Path",elements:[{name:"T"}],raw:"Path<T>"}],raw:"ControllerRenderProps<T, Path<T>>"},description:""},disabled:{required:!0,tsType:{name:"boolean"},description:""},errors:{required:!0,tsType:{name:"FieldErrors",elements:[{name:"T"}],raw:"FieldErrors<T>"},description:""}}};const ce=(e,a)=>A({resolver:e?M(e):void 0,defaultValues:a,mode:"onChange",reValidateMode:"onChange",criteriaMode:"firstError"}),pe=e=>{const a={};return e.forEach(n=>{let t;switch(n.type){case"email":t=u().email(`Invalid ${n.label.toLowerCase()}`);break;case"password":t=u().min(6,"Password must be at least 6 characters");break;case"checkbox":t=G(),n.required&&(t=t.refine(s=>s===!0,{message:`${n.label} must be accepted`}));break;case"select":case"radio":t=P([u(),O()]);break;case"textarea":case"text":case"search":default:t=u();break}n.required&&n.type!=="checkbox"?t=t.refine(s=>s!==""&&s!==null&&s!==void 0,{message:`${n.label} is required`}):n.required||(t=t.optional()),a[n.name]=t}),V(a)},S=({fields:e,onSubmit:a,defaultValues:n,disabled:t=!1,submitButtonText:s="Submit",resetButtonText:C="Reset",showResetButton:q=!0})=>{const B=x.useMemo(()=>n||e.reduce((l,i)=>(l[i.name]=i.type==="checkbox"?!1:"",l),{}),[e,n]),k=x.useMemo(()=>pe(e),[e]),b=ce(k,B),{reset:R,control:D,handleSubmit:I,formState:_}=b,c=_.errors;return r.jsx($,{...b,children:r.jsxs(Z,{onSubmit:I(a),children:[r.jsx(te,{children:e.map(l=>{const i=l.name,h=c[i]?.message;return r.jsx(se,{span:l.span||12,children:r.jsxs(ee,{error:!!c[i],children:[r.jsx(U,{name:i,control:D,render:({field:E})=>w({field:l,ctrlField:E,disabled:t,errors:c})}),h&&r.jsx(re,{children:String(h)})]})},l.name)})}),r.jsxs(ne,{children:[r.jsx(T,{type:"submit",variant:"contained",children:s||"Submit"}),q&&r.jsx(T,{type:"button",variant:"outlined",onClick:()=>R(),children:C||"Reset"})]})]})})};S.__docgenInfo={description:"",methods:[],displayName:"Form",props:{fields:{required:!0,tsType:{name:"Array",elements:[{name:"FormField"}],raw:"FormField[]"},description:""},onSubmit:{required:!0,tsType:{name:"signature",type:"function",raw:"(data: T) => void",signature:{arguments:[{type:{name:"T"},name:"data"}],return:{name:"void"}}},description:""},defaultValues:{required:!1,tsType:{name:"DefaultValues",elements:[{name:"T"}],raw:"DefaultValues<T>"},description:""},disabled:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},submitButtonText:{required:!1,tsType:{name:"string"},description:"",defaultValue:{value:"'Submit'",computed:!1}},resetButtonText:{required:!1,tsType:{name:"string"},description:"",defaultValue:{value:"'Reset'",computed:!1}},showResetButton:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"true",computed:!1}}}};const{action:j}=__STORYBOOK_MODULE_ACTIONS__,be={title:"component-catalog/Form",component:S,parameters:{docs:{description:{component:"A flexible, schema-driven form builder built with React Hook Form and Material-UI."}}}},d={args:{fields:[{name:"email",label:"Email",type:"email",span:6,placeholder:"email@example.com",required:!0},{name:"password",label:"Password",type:"password",span:6,placeholder:"********",required:!0},{name:"search",label:"Search with icon",type:"search",span:6,placeholder:"Search...",required:!0},{name:"disabled",label:"Disabled Input",type:"text",span:6,disabled:!0,placeholder:"Disabled"},{name:"bio",label:"Bio",type:"textarea",span:12,rows:4,placeholder:"Tell us about yourself..."}],onSubmit:j("Form submitted"),submitButtonText:"Submit",resetButtonText:"Reset",showResetButton:!0}},m={args:{fields:[{name:"username",label:"Username",type:"text",span:6,placeholder:"Enter username",required:!0},{name:"email",label:"Email",type:"email",span:6,placeholder:"email@example.com",required:!0},{name:"password",label:"Password",type:"password",span:6,placeholder:"••••••••",required:!0},{name:"search",label:"Search with icon",type:"search",span:6,placeholder:"Search...",required:!0},{name:"role",label:"Role",type:"select",span:6,options:[{label:"Admin",value:"admin"},{label:"User",value:"user"},{label:"Guest",value:"guest"}],required:!0},{name:"gender",label:"Gender",type:"radio",span:4,options:[{label:"Male",value:"male"},{label:"Female",value:"female"},{label:"Other",value:"other"}]},{name:"terms",label:"Accept Terms",type:"checkbox",span:12,required:!0},{name:"disabled",label:"Disabled Input",type:"text",span:6,placeholder:"Disabled",disabled:!0},{name:"bio",label:"Bio",type:"textarea",span:12,rows:4,placeholder:"Tell us about yourself..."}],onSubmit:j("Form submitted"),submitButtonText:"Submit Form",resetButtonText:"Clear Form",showResetButton:!0}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    fields: [{
      name: 'email',
      label: 'Email',
      type: 'email',
      span: 6,
      placeholder: 'email@example.com',
      required: true
    }, {
      name: 'password',
      label: 'Password',
      type: 'password',
      span: 6,
      placeholder: '********',
      required: true
    }, {
      name: 'search',
      label: 'Search with icon',
      type: 'search',
      span: 6,
      placeholder: 'Search...',
      required: true
    }, {
      name: 'disabled',
      label: 'Disabled Input',
      type: 'text',
      span: 6,
      disabled: true,
      placeholder: 'Disabled'
    }, {
      name: 'bio',
      label: 'Bio',
      type: 'textarea',
      span: 12,
      rows: 4,
      placeholder: 'Tell us about yourself...'
    }] as FormField[],
    onSubmit: action('Form submitted'),
    submitButtonText: 'Submit',
    resetButtonText: 'Reset',
    showResetButton: true
  }
}`,...d.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    fields: [{
      name: 'username',
      label: 'Username',
      type: 'text',
      span: 6,
      placeholder: 'Enter username',
      required: true
    }, {
      name: 'email',
      label: 'Email',
      type: 'email',
      span: 6,
      placeholder: 'email@example.com',
      required: true
    }, {
      name: 'password',
      label: 'Password',
      type: 'password',
      span: 6,
      placeholder: '••••••••',
      required: true
    }, {
      name: 'search',
      label: 'Search with icon',
      type: 'search',
      span: 6,
      placeholder: 'Search...',
      required: true
    }, {
      name: 'role',
      label: 'Role',
      type: 'select',
      span: 6,
      options: [{
        label: 'Admin',
        value: 'admin'
      }, {
        label: 'User',
        value: 'user'
      }, {
        label: 'Guest',
        value: 'guest'
      }],
      required: true
    } as FormField, {
      name: 'gender',
      label: 'Gender',
      type: 'radio',
      span: 4,
      options: [{
        label: 'Male',
        value: 'male'
      }, {
        label: 'Female',
        value: 'female'
      }, {
        label: 'Other',
        value: 'other'
      }]
    }, {
      name: 'terms',
      label: 'Accept Terms',
      type: 'checkbox',
      span: 12,
      required: true
    }, {
      name: 'disabled',
      label: 'Disabled Input',
      type: 'text',
      span: 6,
      placeholder: 'Disabled',
      disabled: true
    }, {
      name: 'bio',
      label: 'Bio',
      type: 'textarea',
      span: 12,
      rows: 4,
      placeholder: 'Tell us about yourself...'
    }] as FormField[],
    onSubmit: action('Form submitted'),
    submitButtonText: 'Submit Form',
    resetButtonText: 'Clear Form',
    showResetButton: true
  }
}`,...m.parameters?.docs?.source}}};const he=["Default","AllFieldTypes"],De=Object.freeze(Object.defineProperty({__proto__:null,AllFieldTypes:m,Default:d,__namedExportsOrder:he,default:be},Symbol.toStringTag,{value:"Module"}));export{d as D,De as F};
