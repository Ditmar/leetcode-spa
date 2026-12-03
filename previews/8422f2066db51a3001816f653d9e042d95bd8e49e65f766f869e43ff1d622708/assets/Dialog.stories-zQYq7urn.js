import{F as t}from"./iframe-CrX3MogK.js";import{D as c}from"./Dialog-BX6OxNIh.js";import{B as i}from"./Button-CfxOCD6j.js";import{T as d}from"./TextField-DVbxubfG.js";import{B as s}from"./Box-Czn-Or5w.js";import{T as m}from"./Typography-DHvBPnCH.js";const p=({children:e})=>t.jsx(s,{sx:{display:"flex",justifyContent:"center",alignItems:"center",minHeight:"400px",width:"100%",bgcolor:"background.default"},children:e}),l=()=>{},u={title:"component-catalog/Dialog",component:c,decorators:[e=>t.jsx(p,{children:t.jsx(e,{})})]},o={name:"1. Base Structure",args:{open:!0,title:"Dialog Title",onClose:l}},r={name:"2. Content Space",args:{open:!0,title:"Dialog with Content",description:"This is the dedicated space for description or form instructions.",children:t.jsx(s,{sx:{p:2,border:e=>`1px dashed ${e.palette.divider}`,textAlign:"center"},children:t.jsx(m,{children:"Body message or inputs go here"})}),onClose:l}},n={name:"3. Actions Space",args:{open:!0,title:"Dialog with Buttons",actions:t.jsxs(t.Fragment,{children:[t.jsx(i,{fullWidth:!0,variant:"contained",sx:{backgroundColor:e=>e.palette.grey[900],color:e=>e.palette.common.white,"&:hover":{backgroundColor:e=>e.palette.grey[800]}},children:"Main Action"}),t.jsx(i,{fullWidth:!0,variant:"outlined",sx:{color:"text.primary",borderColor:"divider"},children:"Cancel"})]}),onClose:l}},a={name:"4. Final Implementation",args:{open:!0,title:"Dialog Title",description:"This is a dialog description. You can put any content here.",children:t.jsx(d,{fullWidth:!0,label:"Name",placeholder:"Enter your name",variant:"outlined",margin:"normal"}),actions:t.jsxs(t.Fragment,{children:[t.jsx(i,{fullWidth:!0,variant:"contained",sx:{mb:1,backgroundColor:e=>e.palette.grey[900],color:e=>e.palette.common.white,"&:hover":{backgroundColor:e=>e.palette.grey[800]}},children:"Save changes"}),t.jsx(i,{fullWidth:!0,variant:"outlined",sx:{borderColor:"divider",color:"text.primary"},children:"Cancel"})]}),onClose:l}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: '1. Base Structure',
  args: {
    open: true,
    title: 'Dialog Title',
    onClose: handleClose
  }
}`,...o.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  name: '2. Content Space',
  args: {
    open: true,
    title: 'Dialog with Content',
    description: 'This is the dedicated space for description or form instructions.',
    children: <Box sx={{
      p: 2,
      border: theme => \`1px dashed \${theme.palette.divider}\`,
      textAlign: 'center'
    }}>
        <Typography>Body message or inputs go here</Typography>
      </Box>,
    onClose: handleClose
  }
}`,...r.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: '3. Actions Space',
  args: {
    open: true,
    title: 'Dialog with Buttons',
    actions: <>
        <Button fullWidth variant="contained" sx={{
        backgroundColor: theme => theme.palette.grey[900],
        color: theme => theme.palette.common.white,
        '&:hover': {
          backgroundColor: theme => theme.palette.grey[800]
        }
      }}>
          Main Action
        </Button>

        <Button fullWidth variant="outlined" sx={{
        color: 'text.primary',
        borderColor: 'divider'
      }}>
          Cancel
        </Button>
      </>,
    onClose: handleClose
  }
}`,...n.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  name: '4. Final Implementation',
  args: {
    open: true,
    title: 'Dialog Title',
    description: 'This is a dialog description. You can put any content here.',
    children: <TextField fullWidth label="Name" placeholder="Enter your name" variant="outlined" margin="normal" />,
    actions: <>
        <Button fullWidth variant="contained" sx={{
        mb: 1,
        backgroundColor: theme => theme.palette.grey[900],
        color: theme => theme.palette.common.white,
        '&:hover': {
          backgroundColor: theme => theme.palette.grey[800]
        }
      }}>
          Save changes
        </Button>

        <Button fullWidth variant="outlined" sx={{
        borderColor: 'divider',
        color: 'text.primary'
      }}>
          Cancel
        </Button>
      </>,
    onClose: handleClose
  }
}`,...a.parameters?.docs?.source}}};const h=["Base","OnlyContent","OnlyButtons","Complete"],b=Object.freeze(Object.defineProperty({__proto__:null,Base:o,Complete:a,OnlyButtons:n,OnlyContent:r,__namedExportsOrder:h,default:u},Symbol.toStringTag,{value:"Module"}));export{a as C,b as D};
