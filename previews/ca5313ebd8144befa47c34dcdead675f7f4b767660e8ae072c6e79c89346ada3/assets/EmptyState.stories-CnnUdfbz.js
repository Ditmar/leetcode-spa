import{G as o}from"./iframe-DPOhZzRP.js";import{E as s}from"./EmptyState-Drptlq3P.js";import{B as a}from"./Button-DAjQsZ-Y.js";import"./preload-helper-D-z-akBy.js";import"./Box-Dfw296pm.js";import"./memoTheme-B1XBHGGf.js";import"./Typography-DFZziiC_.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./ButtonBase-BkAVgK4M.js";import"./useTimeout-DmD9iIKv.js";import"./useForkRef-PKuVvX6Z.js";import"./CircularProgress-LQQ-4Mwz.js";const C={title:"Component Catalog/AsyncStates/EmptyState",component:s,parameters:{layout:"centered"}},r={args:{title:"No problems found",description:"Try changing your search filters."}},t={args:{title:"No results",description:"There are no results matching your search.",icon:"🔎",action:o.jsx(a,{variant:"outlined",onClick:()=>{},children:"Clear filters"})}},e={args:{title:"Your collection is empty",description:"Items you add will appear here."}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
