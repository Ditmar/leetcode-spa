import{E as t}from"./ErrorState-B4v-HoVU.js";import"./iframe-Bhi4r6Gv.js";import"./preload-helper-CnNMTPwg.js";import"./Box-57Rly-yR.js";import"./memoTheme-B5zzQQFo.js";import"./Typography-CMhsWbQY.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-DcDQaHGM.js";import"./mergeSlotProps-DVJiD5qg.js";import"./useForkRef-DuyCeemk.js";import"./createSvgIcon-DIUlZpB2.js";import"./IconButton-uxC4LW0N.js";import"./ButtonBase-BWlVBmUA.js";import"./useTimeout-DR5kAgN-.js";import"./CircularProgress-V9m8RhF0.js";import"./Paper-DzvfIJgq.js";import"./useTheme-DjMdXzkv.js";import"./Button-CxLU8gQc.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
