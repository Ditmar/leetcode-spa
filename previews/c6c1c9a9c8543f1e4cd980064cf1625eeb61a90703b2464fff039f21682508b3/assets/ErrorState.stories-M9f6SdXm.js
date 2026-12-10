import{E as t}from"./ErrorState-CC881B34.js";import"./iframe-BSy_WQvV.js";import"./preload-helper-DmPoZfhO.js";import"./Box-BU6vhCR3.js";import"./memoTheme-CPXvt4CK.js";import"./Typography-ONMRbjh6.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-m8pbWKTu.js";import"./mergeSlotProps-BEQ86moQ.js";import"./useForkRef-DaSVTpg8.js";import"./createSvgIcon-BVrOh4ar.js";import"./IconButton-CUTQkory.js";import"./ButtonBase-9mPkQdfw.js";import"./useTimeout-31Qse6we.js";import"./CircularProgress-DbqnS1Mo.js";import"./Paper-DN8SSd9J.js";import"./useTheme-B4tjvIg_.js";import"./Button-B_Z2FYLO.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
