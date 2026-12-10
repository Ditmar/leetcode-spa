import{G as o}from"./iframe-DvzVRDkQ.js";import{E as s}from"./EmptyState-iFL1IG6F.js";import{B as a}from"./Button-DXzhWd8y.js";import"./preload-helper-M6OftLK4.js";import"./Box-BJGK7j-9.js";import"./memoTheme-CxqD90UL.js";import"./Typography-C8-mPXjA.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./ButtonBase-MNqBtch3.js";import"./useTimeout-D6AFYd1f.js";import"./useForkRef-DYuHP-47.js";import"./CircularProgress-DaeoI2xv.js";const C={title:"Component Catalog/AsyncStates/EmptyState",component:s,parameters:{layout:"centered"}},r={args:{title:"No problems found",description:"Try changing your search filters."}},t={args:{title:"No results",description:"There are no results matching your search.",icon:"🔎",action:o.jsx(a,{variant:"outlined",onClick:()=>{},children:"Clear filters"})}},e={args:{title:"Your collection is empty",description:"Items you add will appear here."}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
