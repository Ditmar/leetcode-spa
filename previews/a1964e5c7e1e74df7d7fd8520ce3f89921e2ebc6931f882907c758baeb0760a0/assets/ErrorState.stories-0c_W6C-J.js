import{E as t}from"./ErrorState-BGlfjsZf.js";import"./iframe-B1vbKgyH.js";import"./preload-helper-DAocSCnW.js";import"./Box-C00rWTvv.js";import"./memoTheme-3rJCaRhf.js";import"./Typography-B2q2BMod.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-PqxsWvHK.js";import"./mergeSlotProps-DOX4TkyJ.js";import"./useForkRef-By2sMitu.js";import"./createSvgIcon-EgAQVg06.js";import"./IconButton-DE7G3LDi.js";import"./ButtonBase-bVwo4HxF.js";import"./useTimeout-DqPGbjb5.js";import"./CircularProgress-C8WBk75S.js";import"./Paper-CaO7Tiph.js";import"./useTheme-C5Hm3L7N.js";import"./Button-Cspr1NVh.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
