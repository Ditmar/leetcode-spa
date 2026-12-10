import{E as t}from"./ErrorState-BQbS_RqZ.js";import"./iframe-DIJN16xY.js";import"./preload-helper-BNT5DLn6.js";import"./Box-DUro7B3O.js";import"./memoTheme-U_bhMdL1.js";import"./Typography-DPiN0Gaz.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-BGiH8_hW.js";import"./mergeSlotProps-N1QG2_5_.js";import"./useForkRef-Dnn8TwO7.js";import"./createSvgIcon-C0cB5ben.js";import"./IconButton-DL5Bin4u.js";import"./ButtonBase-C3JZpMpk.js";import"./useTimeout-Di2yX780.js";import"./CircularProgress-B_lOAMWh.js";import"./Paper-1a56cUvX.js";import"./useTheme-nRabMpNy.js";import"./Button-DkNU4R4s.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
