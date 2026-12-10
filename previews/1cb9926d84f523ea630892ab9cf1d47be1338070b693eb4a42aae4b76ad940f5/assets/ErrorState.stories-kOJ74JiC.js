import{E as t}from"./ErrorState-B6GNhAdY.js";import"./iframe-Cb9KsXKd.js";import"./preload-helper-AcoD96tr.js";import"./Box-Dc1oWxwR.js";import"./memoTheme-B4XABbqV.js";import"./Typography-CV6jYJdD.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-DEnvUM-6.js";import"./mergeSlotProps-DAkJCDtn.js";import"./useForkRef-WuetZUe1.js";import"./createSvgIcon-DAUCBXT3.js";import"./IconButton-D4ATXACp.js";import"./ButtonBase-BqGMddgh.js";import"./useTimeout-DRNr5yRG.js";import"./CircularProgress-C8wMgBkr.js";import"./Paper-CWt1StrP.js";import"./useTheme-CEwmnujA.js";import"./Button-BEOHeG4h.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    error: serverError,
    onRetry: () => {}
  }
}`,...r.parameters?.docs?.source}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    error: serverError,
    requestId: 'req-123456',
    onRetry: () => {}
  }
}`,...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    error: {
      message: 'Your session has expired.',
      code: 'UNAUTHORIZED',
      status: 401
    },
    onRetry: () => {}
  }
}`,...o.parameters?.docs?.source}}};const x=["ServerError","WithRequestId","CustomError"];export{o as CustomError,r as ServerError,e as WithRequestId,x as __namedExportsOrder,h as default};
