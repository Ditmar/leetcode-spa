import{E as t}from"./ErrorState-CaLNn3jA.js";import"./iframe-CgnMD6c2.js";import"./preload-helper-CMQWhNn_.js";import"./Box-Cq7UYN6F.js";import"./memoTheme-CBoC8DHX.js";import"./Typography-6Q_yX9y4.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-DzveflgB.js";import"./mergeSlotProps-IIu5BM8I.js";import"./useForkRef-rry1gQiv.js";import"./createSvgIcon-v84tNKTZ.js";import"./IconButton-CYvYppRG.js";import"./ButtonBase-xxtXyzPY.js";import"./useTimeout-Cox02DXN.js";import"./CircularProgress-B1HogX5x.js";import"./Paper-X1uK3tUY.js";import"./useTheme-CY4aWIpI.js";import"./Button-BVF7COUZ.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
