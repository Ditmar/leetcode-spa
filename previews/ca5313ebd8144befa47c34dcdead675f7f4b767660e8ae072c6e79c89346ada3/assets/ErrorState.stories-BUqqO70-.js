import{E as t}from"./ErrorState-DaoX0qGe.js";import"./iframe-DPOhZzRP.js";import"./preload-helper-D-z-akBy.js";import"./Box-Dfw296pm.js";import"./memoTheme-B1XBHGGf.js";import"./Typography-DFZziiC_.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-BEpmDqvJ.js";import"./mergeSlotProps-GcxZC5d_.js";import"./useForkRef-PKuVvX6Z.js";import"./createSvgIcon-h9PRewva.js";import"./IconButton-DwU98iKJ.js";import"./ButtonBase-BkAVgK4M.js";import"./useTimeout-DmD9iIKv.js";import"./CircularProgress-LQQ-4Mwz.js";import"./Paper-Ch6Q-OjM.js";import"./useTheme-Dpm_aK83.js";import"./Button-DAjQsZ-Y.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
