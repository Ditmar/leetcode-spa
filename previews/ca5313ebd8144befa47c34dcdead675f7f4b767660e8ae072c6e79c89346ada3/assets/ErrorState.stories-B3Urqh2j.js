import{E as t}from"./ErrorState-C7jyllWu.js";import"./iframe-DJ6Ty-LD.js";import"./preload-helper-D-z-akBy.js";import"./Box-BPRV730D.js";import"./memoTheme-BeXkScsz.js";import"./Typography-B1Ds-tCN.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-BW1brgun.js";import"./mergeSlotProps-CYmxFUYy.js";import"./useForkRef-DBTdTOug.js";import"./createSvgIcon-Ce1ZivOU.js";import"./IconButton-BYAB7MfD.js";import"./ButtonBase-BeqZqn6l.js";import"./useTimeout-YhL__l5f.js";import"./CircularProgress-DZosC19m.js";import"./Paper-DV7ApWWG.js";import"./useTheme-BvI7qRmq.js";import"./Button-D2ktalqL.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
