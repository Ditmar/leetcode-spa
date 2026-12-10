import{E as t}from"./ErrorState-DkADV4LK.js";import"./iframe-CH66vfpD.js";import"./preload-helper-BiuNoLlu.js";import"./Box-0xZbKqG-.js";import"./memoTheme-CnoMGGni.js";import"./Typography-BA2OsIJS.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-JHV8joh4.js";import"./mergeSlotProps-CiAAErs5.js";import"./useForkRef-_RncXuty.js";import"./createSvgIcon-2UhVfqEW.js";import"./IconButton-DLCRiMPd.js";import"./ButtonBase-dO9wCFeA.js";import"./useTimeout-DdJSHAbV.js";import"./CircularProgress-C9LL7-_Y.js";import"./Paper-DOSXy9BZ.js";import"./useTheme-CKgiL_Jk.js";import"./Button-obbBAnPA.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
