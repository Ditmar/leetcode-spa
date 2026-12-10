import{E as t}from"./ErrorState-D8v8U7lI.js";import"./iframe-a-1JSC5y.js";import"./preload-helper-DmPoZfhO.js";import"./Box-p1DYzrn3.js";import"./memoTheme-DAFxuHQ0.js";import"./Typography-DKY8Mfut.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-DWDv6vMU.js";import"./mergeSlotProps-DJOOQ2kc.js";import"./useForkRef-BNu92Jdx.js";import"./createSvgIcon-DJyTYohZ.js";import"./IconButton-CV1eaput.js";import"./ButtonBase-1CDD81AT.js";import"./useTimeout-Dq-fI-cl.js";import"./CircularProgress-Btgtgssr.js";import"./Paper-D2laglxb.js";import"./useTheme-BLx7mb5V.js";import"./Button-BqogeFYz.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
