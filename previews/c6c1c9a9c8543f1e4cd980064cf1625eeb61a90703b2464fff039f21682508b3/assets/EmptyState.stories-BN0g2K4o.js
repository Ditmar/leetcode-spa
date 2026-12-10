import{G as o}from"./iframe-BSy_WQvV.js";import{E as s}from"./EmptyState-DWlkvTai.js";import{B as a}from"./Button-B_Z2FYLO.js";import"./preload-helper-DmPoZfhO.js";import"./Box-BU6vhCR3.js";import"./memoTheme-CPXvt4CK.js";import"./Typography-ONMRbjh6.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./ButtonBase-9mPkQdfw.js";import"./useTimeout-31Qse6we.js";import"./useForkRef-DaSVTpg8.js";import"./CircularProgress-DbqnS1Mo.js";const C={title:"Component Catalog/AsyncStates/EmptyState",component:s,parameters:{layout:"centered"}},r={args:{title:"No problems found",description:"Try changing your search filters."}},t={args:{title:"No results",description:"There are no results matching your search.",icon:"🔎",action:o.jsx(a,{variant:"outlined",onClick:()=>{},children:"Clear filters"})}},e={args:{title:"Your collection is empty",description:"Items you add will appear here."}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'No problems found',
    description: 'Try changing your search filters.'
  }
}`,...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'No results',
    description: 'There are no results matching your search.',
    icon: '🔎',
    action: <Button variant="outlined" onClick={() => {}}>
        Clear filters
      </Button>
  }
}`,...t.parameters?.docs?.source}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Your collection is empty',
    description: 'Items you add will appear here.'
  }
}`,...e.parameters?.docs?.source}}};const E=["NoProblems","WithIconAndAction","EmptyCollection"];export{e as EmptyCollection,r as NoProblems,t as WithIconAndAction,E as __namedExportsOrder,C as default};
