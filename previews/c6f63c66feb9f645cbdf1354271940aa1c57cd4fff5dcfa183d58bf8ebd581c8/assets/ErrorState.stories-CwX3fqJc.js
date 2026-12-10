import{E as t}from"./ErrorState-DRdrloqF.js";import"./iframe-DvzVRDkQ.js";import"./preload-helper-M6OftLK4.js";import"./Box-BJGK7j-9.js";import"./memoTheme-CxqD90UL.js";import"./Typography-C8-mPXjA.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-Bmbp3e9I.js";import"./mergeSlotProps-CYc9tnmc.js";import"./useForkRef-DYuHP-47.js";import"./createSvgIcon-Dzmr-wT6.js";import"./IconButton-CrBMb_I_.js";import"./ButtonBase-MNqBtch3.js";import"./useTimeout-D6AFYd1f.js";import"./CircularProgress-DaeoI2xv.js";import"./Paper-BGVf6lkb.js";import"./useTheme-Ttpf4jUr.js";import"./Button-DXzhWd8y.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
