import{F as r,K as x}from"./iframe-CFEzdItn.js";import{c as A,a as $,s as p,u as V,n as G,b as U,o as z,F as H,C as L}from"./schemas-D399r-mx.js";import{S as N}from"./Search-CkNDaC42.js";import{e as i}from"./memoTheme-CGELJ0n9.js";import{F as W}from"./FormControl-C34MOyOr.js";import{F as K}from"./FormHelperText-DTXTOTzT.js";import{B as Z}from"./Button-VOtxs8hX.js";import{T as Y}from"./TextField-CbsM3wgy.js";import{o as v}from"./Select-DPLQ5Uio.js";import{u as C}from"./useTheme-FNfJ92ow.js";import{I as J}from"./InputAdornment-Bve3I0Rz.js";import{F as q}from"./FormControlLabel-CcmjzIrT.js";import{C as Q}from"./Checkbox-D8xQl-wE.js";import{F as X}from"./FormLabel-DmBnGOil.js";import{a as ee,R as ae}from"./RadioGroup-C_JxHl-G.js";import{M as w}from"./MenuItem-wx7ISEBw.js";const re=i("form")(({theme:e})=>({width:"100%",maxWidth:e.breakpoints.values.xl,minHeight:e.spacing(38),display:"flex",flexDirection:"column",padding:e.spacing(3),borderRadius:e.shape.borderRadius*2,border:`1px solid ${e.palette.divider}`,backgroundColor:e.palette.background.paper,margin:"0 auto"})),ne=i(W)(()=>({width:"100%"})),te=i(Y)(({theme:e})=>({width:"100%",[`& .${v.root}`]:{backgroundColor:e.palette.action.hover,[`& .${v.notchedOutline}`]:{border:"none"}}})),se=i(K)(({theme:e})=>({marginLeft:0,color:e.palette.error.main})),oe=i("div")(({theme:e})=>({marginTop:e.spacing(2)})),S=i(Z)(({theme:e})=>({textTransform:"none",borderRadius:e.shape.borderRadius})),le=i("div")(({theme:e})=>({display:"grid",gridTemplateColumns:"repeat(12, 1fr)",gap:e.spacing(2),[e.breakpoints.down("sm")]:{gridTemplateColumns:"1fr"}})),ie=i("div")(({theme:e,span:a})=>({gridColumn:`span ${a}`,[e.breakpoints.down("sm")]:{gridColumn:"span 12"}})),j=e=>a=>{e(a.target.value)},de=e=>a=>{e(a.target.checked)},me=e=>e==="password"||e==="email"?e:void 0,y=({field:e,ctrlField:a,disabled:n,errors:t,children:s})=>{const u=!!t[e.name];return r.jsx(te,{id:e.name,label:e.label,type:me(e.type),fullWidth:!0,inputRef:a.ref,value:a.value??"",onChange:j(a.onChange),placeholder:e.placeholder,disabled:n||e.disabled,error:u,slotProps:{htmlInput:{autoComplete:e.autoComplete,"aria-required":e.required||void 0,"aria-describedby":u?`${e.name}-error`:void 0}},children:s})},ue=e=>r.jsxs(y,{field:e.field,ctrlField:e.ctrlField,disabled:e.disabled,errors:e.errors,children:[r.jsx(w,{value:"",children:r.jsx("em",{children:"Select an option"})}),e.field.options?.map(a=>r.jsx(w,{value:a.value,children:a.label},a.value))]}),ce=({field:e,ctrlField:a,disabled:n})=>{const t=C();return r.jsxs(r.Fragment,{children:[r.jsx(X,{sx:{marginBottom:t.spacing(1)},children:e.label}),r.jsx(ee,{value:a.value??"",onChange:j(a.onChange),row:!0,children:e.options?.map(s=>r.jsx(q,{value:s.value,control:r.jsx(ae,{size:"small"}),label:s.label,disabled:n||e.disabled},s.value))})]})},pe=({field:e,ctrlField:a,disabled:n})=>r.jsx(q,{control:r.jsx(Q,{size:"small",checked:!!a.value,onChange:de(a.onChange),disabled:n||e.disabled}),label:e.label}),be=e=>r.jsx(y,{field:e.field,ctrlField:e.ctrlField,disabled:e.disabled,errors:e.errors}),he=({field:e,ctrlField:a,disabled:n,errors:t})=>{const s=C();return r.jsx(y,{field:e,ctrlField:a,disabled:n,errors:t,children:e.type==="search"&&r.jsx(J,{position:"start",children:r.jsx(N,{fontSize:"small",sx:{color:s.palette.text.secondary}})})})},B=({field:e,ctrlField:a,disabled:n,errors:t})=>{switch(e.type){case"select":return r.jsx(ue,{field:e,ctrlField:a,disabled:n,errors:t});case"radio":return r.jsx(ce,{field:e,ctrlField:a,disabled:n,errors:t});case"checkbox":return r.jsx(pe,{field:e,ctrlField:a,disabled:n,errors:t});case"textarea":return r.jsx(be,{field:e,ctrlField:a,disabled:n,errors:t});default:return r.jsx(he,{field:e,ctrlField:a,disabled:n,errors:t})}};B.__docgenInfo={description:"",methods:[],displayName:"renderFieldByType",props:{field:{required:!0,tsType:{name:"FormField"},description:""},ctrlField:{required:!0,tsType:{name:"ControllerRenderProps",elements:[{name:"T"},{name:"Path",elements:[{name:"T"}],raw:"Path<T>"}],raw:"ControllerRenderProps<T, Path<T>>"},description:""},disabled:{required:!0,tsType:{name:"boolean"},description:""},errors:{required:!0,tsType:{name:"FieldErrors",elements:[{name:"T"}],raw:"FieldErrors<T>"},description:""}}};const xe=(e,a)=>A({resolver:e?$(e):void 0,defaultValues:a,mode:"onChange",reValidateMode:"onChange",criteriaMode:"firstError"}),ye=e=>{const a={};return e.forEach(n=>{let t;switch(n.type){case"email":t=p().email(`Invalid ${n.label.toLowerCase()}`);break;case"password":t=p().min(6,"Password must be at least 6 characters");break;case"checkbox":t=U(),n.required&&(t=t.refine(s=>s===!0,{message:`${n.label} must be accepted`}));break;case"select":case"radio":t=V([p(),G()]);break;case"textarea":case"text":case"search":default:t=p();break}n.required&&n.type!=="checkbox"?t=t.refine(s=>s!==""&&s!==null&&s!==void 0,{message:`${n.label} is required`}):n.required||(t=t.optional()),a[n.name]=t}),z(a)},R=({fields:e,onSubmit:a,defaultValues:n,disabled:t=!1,submitButtonText:s="Submit",resetButtonText:u="Reset",showResetButton:E=!0,schema:g,serverErrors:b})=>{const I=x.useMemo(()=>n||e.reduce((o,l)=>(o[l.name]=l.type==="checkbox"?!1:"",o),{}),[e,n]),P=x.useMemo(()=>g??ye(e),[g,e]),T=xe(P,I),{reset:D,control:_,handleSubmit:M,formState:f,setError:F}=T,h=f.errors;return x.useEffect(()=>{b&&Object.entries(b).forEach(([o,l],c)=>{F(o,{type:"server",message:l},{shouldFocus:c===0})})},[b,F]),r.jsx(H,{...T,children:r.jsxs(re,{onSubmit:M(a),noValidate:!0,children:[r.jsx(le,{children:e.map(o=>{const l=o.name,c=h[l]?.message;return r.jsx(ie,{span:o.span||12,children:r.jsxs(ne,{error:!!h[l],children:[r.jsx(L,{name:l,control:_,render:({field:O})=>B({field:o,ctrlField:O,disabled:t,errors:h})}),c&&r.jsx(se,{id:`${o.name}-error`,children:String(c)})]})},o.name)})}),r.jsxs(oe,{children:[r.jsx(S,{type:"submit",variant:"contained",disabled:f.isSubmitting,children:s||"Submit"}),E&&r.jsx(S,{type:"button",variant:"outlined",onClick:()=>D(),children:u||"Reset"})]})]})})};R.__docgenInfo={description:"",methods:[],displayName:"Form",props:{fields:{required:!0,tsType:{name:"Array",elements:[{name:"FormField"}],raw:"FormField[]"},description:""},onSubmit:{required:!0,tsType:{name:"signature",type:"function",raw:"(data: T) => void | Promise<void>",signature:{arguments:[{type:{name:"T"},name:"data"}],return:{name:"union",raw:"void | Promise<void>",elements:[{name:"void"},{name:"Promise",elements:[{name:"void"}],raw:"Promise<void>"}]}}},description:""},defaultValues:{required:!1,tsType:{name:"DefaultValues",elements:[{name:"T"}],raw:"DefaultValues<T>"},description:""},disabled:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},submitButtonText:{required:!1,tsType:{name:"string"},description:"",defaultValue:{value:"'Submit'",computed:!1}},resetButtonText:{required:!1,tsType:{name:"string"},description:"",defaultValue:{value:"'Reset'",computed:!1}},showResetButton:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"true",computed:!1}},schema:{required:!1,tsType:{name:"z.ZodType"},description:"Custom Zod schema. When omitted, one is built from `fields`."},serverErrors:{required:!1,tsType:{name:"Record",elements:[{name:"string"},{name:"string"}],raw:"Record<string, string>"},description:"Errors returned by the server, keyed by field name. They are shown under the field."}}};const{action:k}=__STORYBOOK_MODULE_ACTIONS__,ge={title:"component-catalog/Form",component:R,parameters:{docs:{description:{component:"A flexible, schema-driven form builder built with React Hook Form and Material-UI."}}}},d={args:{fields:[{name:"email",label:"Email",type:"email",span:6,placeholder:"email@example.com",required:!0},{name:"password",label:"Password",type:"password",span:6,placeholder:"********",required:!0},{name:"search",label:"Search with icon",type:"search",span:6,placeholder:"Search...",required:!0},{name:"disabled",label:"Disabled Input",type:"text",span:6,disabled:!0,placeholder:"Disabled"},{name:"bio",label:"Bio",type:"textarea",span:12,rows:4,placeholder:"Tell us about yourself..."}],onSubmit:k("Form submitted"),submitButtonText:"Submit",resetButtonText:"Reset",showResetButton:!0}},m={args:{fields:[{name:"username",label:"Username",type:"text",span:6,placeholder:"Enter username",required:!0},{name:"email",label:"Email",type:"email",span:6,placeholder:"email@example.com",required:!0},{name:"password",label:"Password",type:"password",span:6,placeholder:"••••••••",required:!0},{name:"search",label:"Search with icon",type:"search",span:6,placeholder:"Search...",required:!0},{name:"role",label:"Role",type:"select",span:6,options:[{label:"Admin",value:"admin"},{label:"User",value:"user"},{label:"Guest",value:"guest"}],required:!0},{name:"gender",label:"Gender",type:"radio",span:4,options:[{label:"Male",value:"male"},{label:"Female",value:"female"},{label:"Other",value:"other"}]},{name:"terms",label:"Accept Terms",type:"checkbox",span:12,required:!0},{name:"disabled",label:"Disabled Input",type:"text",span:6,placeholder:"Disabled",disabled:!0},{name:"bio",label:"Bio",type:"textarea",span:12,rows:4,placeholder:"Tell us about yourself..."}],onSubmit:k("Form submitted"),submitButtonText:"Submit Form",resetButtonText:"Clear Form",showResetButton:!0}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...m.parameters?.docs?.source}}};const Te=["Default","AllFieldTypes"],Me=Object.freeze(Object.defineProperty({__proto__:null,AllFieldTypes:m,Default:d,__namedExportsOrder:Te,default:ge},Symbol.toStringTag,{value:"Module"}));export{d as D,Me as F};
