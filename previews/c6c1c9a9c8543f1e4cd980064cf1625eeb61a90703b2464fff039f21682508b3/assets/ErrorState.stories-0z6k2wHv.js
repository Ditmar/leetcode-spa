import{E as t}from"./ErrorState-BnoeLpZQ.js";import"./iframe-PzIFGn70.js";import"./preload-helper-DmPoZfhO.js";import"./Box-DBtVDGj_.js";import"./memoTheme-DRLY8W-T.js";import"./Typography-BkhmOXRd.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-lSv97iHm.js";import"./mergeSlotProps-Cjl8YUTg.js";import"./useForkRef-B1AGhHdj.js";import"./createSvgIcon-CBJdnB-m.js";import"./IconButton-BA84DhMO.js";import"./ButtonBase-DbjzmzTw.js";import"./useTimeout-LoeAH-xz.js";import"./CircularProgress-D82Mkdbb.js";import"./Paper-C_MBfi_A.js";import"./useTheme-B3uEoUrm.js";import"./Button-jLwle1Xb.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
