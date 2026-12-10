import{E as t}from"./ErrorState-xiDg5Rma.js";import"./iframe-B5VjdmXB.js";import"./preload-helper-DQkE0Y46.js";import"./Box-DW7UK0qR.js";import"./memoTheme-qG66MVQH.js";import"./Typography-BI852Lsk.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-BmcWAbyK.js";import"./mergeSlotProps-DqadR5I1.js";import"./useForkRef-D-m33uX1.js";import"./createSvgIcon-BVsz00vR.js";import"./IconButton-BWK5v3Em.js";import"./ButtonBase-FAORHZi8.js";import"./useTimeout-X9yDepfI.js";import"./CircularProgress-DJBBqcYf.js";import"./Paper-Bl9xMN25.js";import"./useTheme-Dpx1ickE.js";import"./Button-wOaYVHVf.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
