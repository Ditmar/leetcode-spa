import{F as m}from"./iframe-CrX3MogK.js";import{a as d,A as c}from"./AuthModal-CxQlyZeY.js";import"./preload-helper-BSlsvThQ.js";import"./Button-C29Ouyiu.js";import"./memoTheme-D5czZAK0.js";import"./Button-CfxOCD6j.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./ButtonBase-B_OlLRfT.js";import"./useTimeout-lyexIbzF.js";import"./useForkRef-u2jWD8-e.js";import"./CircularProgress-1_E5Jrnn.js";import"./Dialog-BX6OxNIh.js";import"./Close-BB84BFVv.js";import"./createSvgIcon-DECS7goa.js";import"./DialogContent-CdhHFxJg.js";import"./useTheme-CAp3wyPJ.js";import"./useSlot-BhNVU5Nm.js";import"./mergeSlotProps-C7BQedvJ.js";import"./Paper-Dy1ycqfb.js";import"./Fade-OEznhoJp.js";import"./index-CbnVzbNn.js";import"./index-BtTUA4n7.js";import"./getReactElementRef-MqQ7L-Wm.js";import"./Modal-CN5BN_wD.js";import"./ownerWindow-BdxjngaD.js";import"./Portal-DgpxGsJM.js";import"./createChainedFunction-BO_9K8Jh.js";import"./index-BXdUa7xb.js";import"./getThemeProps-Cjyd_Ohk.js";import"./DialogTitle-CDT3I0wH.js";import"./Typography-DHvBPnCH.js";import"./IconButton-1vIETZpl.js";import"./schemas-C_1ljOT1.js";import"./Alert-XSWOus1u.js";import"./CheckCircleOutline-k9sMTlD8.js";import"./Box-Czn-Or5w.js";import"./Input-DTINcE0E.js";import"./TextField-DVbxubfG.js";import"./Select-CThJ3Hu1.js";import"./Menu-QQk0gxdr.js";import"./useSlotProps-BbApMH_X.js";import"./Popover-Di24wRRY.js";import"./Grow-B_MICmgK.js";import"./mergeSlotProps-DYaX5oAv.js";import"./debounce-Be36O1Ab.js";import"./List-C_curBXe.js";import"./utils-Cz22ilUh.js";import"./useControlled-DMYikNgt.js";import"./FormLabel-UddRtxp5.js";import"./FormHelperText-DkD1UKmj.js";import"./InputAdornment-DOKMpjiE.js";const p=(a,i,n)=>({status:a,code:i,message:n}),e=a=>{const i={user:null,isAuthenticated:!1,isLoading:!1,hydrationError:null,signIn:async()=>{},signUp:async()=>{},signOut:async()=>{},...a};return n=>m.jsx(c.Provider,{value:i,children:m.jsx(n,{})})},mr={title:"app/AuthModal",component:d,args:{isOpen:!0},parameters:{layout:"fullscreen",a11y:{context:"body"}}},r={decorators:[e({})]},o={decorators:[e({signIn:async()=>{throw p(401,"INVALID_CREDENTIALS","Invalid credentials")}})]},t={decorators:[e({signUp:async()=>{throw p(409,"USER_ALREADY_EXISTS","User already exists")}})]},s={decorators:[e({signIn:async()=>{throw p(429,"TOO_MANY_REQUESTS","Too many requests")}})]};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
