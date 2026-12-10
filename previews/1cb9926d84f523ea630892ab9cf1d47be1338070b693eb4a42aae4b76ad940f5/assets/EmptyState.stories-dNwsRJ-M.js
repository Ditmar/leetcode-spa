import{G as o}from"./iframe-Cb9KsXKd.js";import{E as s}from"./EmptyState-DP2OOFQ4.js";import{B as a}from"./Button-BEOHeG4h.js";import"./preload-helper-AcoD96tr.js";import"./Box-Dc1oWxwR.js";import"./memoTheme-B4XABbqV.js";import"./Typography-CV6jYJdD.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./ButtonBase-BqGMddgh.js";import"./useTimeout-DRNr5yRG.js";import"./useForkRef-WuetZUe1.js";import"./CircularProgress-C8wMgBkr.js";const C={title:"Component Catalog/AsyncStates/EmptyState",component:s,parameters:{layout:"centered"}},r={args:{title:"No problems found",description:"Try changing your search filters."}},t={args:{title:"No results",description:"There are no results matching your search.",icon:"🔎",action:o.jsx(a,{variant:"outlined",onClick:()=>{},children:"Clear filters"})}},e={args:{title:"Your collection is empty",description:"Items you add will appear here."}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
