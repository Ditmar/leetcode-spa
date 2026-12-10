import{E as t}from"./ErrorState-DolCZK8U.js";import"./iframe-oilWa3nT.js";import"./preload-helper-DmPoZfhO.js";import"./Box-CmL_L_0X.js";import"./memoTheme-D99ltnoI.js";import"./Typography-CLj01MaU.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-BQtgxmA1.js";import"./mergeSlotProps-BK6IgnbU.js";import"./useForkRef-L6hmYLq-.js";import"./createSvgIcon-DX5EVsXq.js";import"./IconButton-ztVO-_8r.js";import"./ButtonBase-BjaOZBZq.js";import"./useTimeout-3z_LxANm.js";import"./CircularProgress-4mJJpkKS.js";import"./Paper-pzSRENmW.js";import"./useTheme-CYG1on0e.js";import"./Button-CvuLvs43.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
