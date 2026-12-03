import{C as e}from"./iframe-CxdqOn3Q.js";import{A as r}from"./Alert-BYXpbXqw.js";import{B as s}from"./Box-ChsHhe0u.js";import"./preload-helper-CePrYNQA.js";import"./CheckCircleOutline-BDFnyVyP.js";import"./createSvgIcon-Bftd7YEw.js";import"./memoTheme-Dfv5VZmV.js";import"./Typography-p2r1KvCs.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";const a=i=>e.jsx(s,{sx:{p:4,width:"100%",maxWidth:o=>o.breakpoints.values.lg,margin:"0 auto"},children:e.jsx(i,{})}),f={title:"Component-Catalog/Alert",component:r,decorators:[a],argTypes:{severity:{control:"select",options:["info","success","warning","error"]}}},t={args:{title:"Stacked Alerts"},render:()=>e.jsxs(s,{sx:{display:"flex",flexDirection:"column",gap:2},children:[e.jsx(r,{severity:"info",title:"Information",children:"This is a standard informational alert message."}),e.jsx(r,{severity:"success",title:"Success",children:"Your changes have been saved successfully!"}),e.jsx(r,{severity:"warning",title:"Warning",children:"Please review your information before submitting."}),e.jsx(r,{severity:"error",title:"Error",children:"Something went wrong. Please try again."})]})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Stacked Alerts'
  },
  render: () => <Box sx={{
    display: 'flex',
    flexDirection: 'column',
    gap: 2
  }}>
      <Alert severity="info" title="Information">
        This is a standard informational alert message.
      </Alert>
      <Alert severity="success" title="Success">
        Your changes have been saved successfully!
      </Alert>
      <Alert severity="warning" title="Warning">
        Please review your information before submitting.
      </Alert>
      <Alert severity="error" title="Error">
        Something went wrong. Please try again.
      </Alert>
    </Box>
}`,...t.parameters?.docs?.source}}};const y=["AllAlertsStacked"];export{t as AllAlertsStacked,y as __namedExportsOrder,f as default};
