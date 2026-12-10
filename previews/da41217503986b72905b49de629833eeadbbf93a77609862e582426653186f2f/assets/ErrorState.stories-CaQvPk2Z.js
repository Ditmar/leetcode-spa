import{E as t}from"./ErrorState-DlC4T72l.js";import"./iframe-BucQnkS4.js";import"./preload-helper-CtvBWoT3.js";import"./Box-BgovRZAm.js";import"./memoTheme-BlbSffrB.js";import"./Typography-BZlk8rGY.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./useSlot-DaOIOhS7.js";import"./mergeSlotProps-D22lOxn-.js";import"./useForkRef-DnirOEUC.js";import"./createSvgIcon-D7rLlmoV.js";import"./IconButton-BsGwe8mv.js";import"./ButtonBase-FaDoOYXC.js";import"./useTimeout-BW9TlYh3.js";import"./CircularProgress-BIFPBn_D.js";import"./Paper-BX_KBwnv.js";import"./useTheme-DcnPpMJD.js";import"./Button-Cv1dMzuz.js";const h={title:"Component Catalog/AsyncStates/ErrorState",component:t,parameters:{layout:"centered"}},s={message:"Unable to load problems. Please try again.",code:"INTERNAL_ERROR",status:500},r={args:{error:s,onRetry:()=>{}}},e={args:{error:s,requestId:"req-123456",onRetry:()=>{}}},o={args:{error:{message:"Your session has expired.",code:"UNAUTHORIZED",status:401},onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
