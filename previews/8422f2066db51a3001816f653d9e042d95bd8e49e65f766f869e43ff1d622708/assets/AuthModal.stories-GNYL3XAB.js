import{F as m}from"./iframe-DO9Fz6FC.js";import{a as d,A as c}from"./AuthModal-0EPLteeD.js";import"./preload-helper-BSlsvThQ.js";import"./Button-Vj6pNvOv.js";import"./memoTheme-BYUxxLJH.js";import"./Button-DdfJaJF3.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./ButtonBase-N8H-n7QA.js";import"./useTimeout-lswFiE8w.js";import"./useForkRef-DiIyqUUY.js";import"./CircularProgress-yWl-Q3lm.js";import"./Dialog-D5HQ3Yec.js";import"./Close-H5kWtBdA.js";import"./createSvgIcon-WJuTvLoW.js";import"./DialogContent-BZ9wUt_q.js";import"./useTheme-tYBLyZ4B.js";import"./useSlot-BD2Vc9OK.js";import"./mergeSlotProps-3OULKe6_.js";import"./Paper-DRYNOa5X.js";import"./Fade-BqH34lXx.js";import"./index-C8unBFem.js";import"./index-DeAA4Rfr.js";import"./getReactElementRef-C5XT4pee.js";import"./Modal-Klv23VoZ.js";import"./ownerWindow-CmGZIoV4.js";import"./Portal-Be_Q8LB0.js";import"./createChainedFunction-BO_9K8Jh.js";import"./index-C70-wCms.js";import"./getThemeProps-8KUsPtco.js";import"./DialogTitle-B4qgGEnQ.js";import"./Typography-RJx0MgFd.js";import"./IconButton-BRofNqw8.js";import"./schemas-pagjMell.js";import"./Alert-kDKzrxG8.js";import"./CheckCircleOutline-BNgg9W51.js";import"./Box-DszCKmep.js";import"./Input-B2Fpordw.js";import"./TextField-D9nlJhNs.js";import"./Select-Cy3Bq7ah.js";import"./Menu-tcIBR0JX.js";import"./useSlotProps-DmpQsvF_.js";import"./Popover-CidlY1N5.js";import"./Grow-s21H0KLR.js";import"./mergeSlotProps-CyPa-81B.js";import"./debounce-Be36O1Ab.js";import"./List-Dk-eu-ju.js";import"./utils-Cw-C1zuK.js";import"./useControlled-CaJqIcyG.js";import"./FormLabel-z7GPvOEw.js";import"./FormHelperText-C_ysT8bH.js";import"./InputAdornment-D3-wqyE7.js";const p=(a,i,n)=>({status:a,code:i,message:n}),e=a=>{const i={user:null,isAuthenticated:!1,isLoading:!1,hydrationError:null,signIn:async()=>{},signUp:async()=>{},signOut:async()=>{},...a};return n=>m.jsx(c.Provider,{value:i,children:m.jsx(n,{})})},mr={title:"app/AuthModal",component:d,args:{isOpen:!0},parameters:{layout:"fullscreen",a11y:{context:"body"}}},r={decorators:[e({})]},o={decorators:[e({signIn:async()=>{throw p(401,"INVALID_CREDENTIALS","Invalid credentials")}})]},t={decorators:[e({signUp:async()=>{throw p(409,"USER_ALREADY_EXISTS","User already exists")}})]},s={decorators:[e({signIn:async()=>{throw p(429,"TOO_MANY_REQUESTS","Too many requests")}})]};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  decorators: [withAuth({})]
}`,...r.parameters?.docs?.source},description:{story:'Sign in works. Use the "Sign up" button to see the sign up form and its password rule.',...r.parameters?.docs?.description}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  decorators: [withAuth({
    signIn: async () => {
      throw apiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
    }
  })]
}`,...o.parameters?.docs?.source},description:{story:'Submit any email and password: the server answers 401 and the modal shows "Invalid email or password".',...o.parameters?.docs?.description}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  decorators: [withAuth({
    signUp: async () => {
      throw apiError(409, 'USER_ALREADY_EXISTS', 'User already exists');
    }
  })]
}`,...t.parameters?.docs?.source},description:{story:'Go to "Sign up" and submit a valid form: the server answers 409 and the modal shows that the account exists.',...t.parameters?.docs?.description}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  decorators: [withAuth({
    signIn: async () => {
      throw apiError(429, 'TOO_MANY_REQUESTS', 'Too many requests');
    }
  })]
}`,...s.parameters?.docs?.source},description:{story:"Submit any email and password: the server answers 429 and the modal asks to wait.",...s.parameters?.docs?.description}}};const dr=["Default","WrongPassword","EmailAlreadyTaken","TooManyAttempts"];export{r as Default,t as EmailAlreadyTaken,s as TooManyAttempts,o as WrongPassword,dr as __namedExportsOrder,mr as default};
