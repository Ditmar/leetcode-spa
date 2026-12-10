import{E as t}from"./ErrorState-D5qBhuJp.js";import"./iframe-CxRqFcpa.js";import"./preload-helper-BMnTfcIe.js";import"./Box-CQ6vnALo.js";import"./memoTheme-BV1POJ59.js";import"./Typography-Dkkk4Qww.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-C-z-tc9S.js";import"./mergeSlotProps-VweFI978.js";import"./useForkRef-BE3DrTAz.js";import"./createSvgIcon-obuDDAdV.js";import"./IconButton-DYkBBst0.js";import"./ButtonBase-B6IZeqaQ.js";import"./useTimeout-By_kwu4I.js";import"./CircularProgress-DrF-Hy16.js";import"./Paper-I8hm_mYB.js";import"./useTheme-WXIZmWBu.js";import"./Button-Qs8XDbL1.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
