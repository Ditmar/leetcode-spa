import{G as e}from"./iframe-DPOhZzRP.js";import{useMDXComponents as t}from"./index-Bs_l0SSF.js";import{e as o,C as s,c as d}from"./blocks-C9marptD.js";import{P as c,D as l,A as h,S as a,M as m,E as p}from"./ProblemList.stories-B5Ndtd_i.js";import"./preload-helper-D-z-akBy.js";import"./index-By-oxo6O.js";import"./index-BZ0bOgS_.js";import"./createSvgIcon-h9PRewva.js";import"./memoTheme-B1XBHGGf.js";import"./EmptyState-Drptlq3P.js";import"./Box-Dfw296pm.js";import"./Typography-DFZziiC_.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./ErrorState-DaoX0qGe.js";import"./useSlot-BEpmDqvJ.js";import"./mergeSlotProps-GcxZC5d_.js";import"./useForkRef-PKuVvX6Z.js";import"./IconButton-DwU98iKJ.js";import"./ButtonBase-BkAVgK4M.js";import"./useTimeout-DmD9iIKv.js";import"./CircularProgress-LQQ-4Mwz.js";import"./Paper-Ch6Q-OjM.js";import"./useTheme-Dpm_aK83.js";import"./Button-DAjQsZ-Y.js";import"./Skeletons-DHksa1zr.js";import"./Skeleton-Cbums_u_.js";import"./Stack-BXlgI4_Y.js";import"./useThemeProps-CX_Gk8Q-.js";import"./getThemeProps-CphN_6Vr.js";import"./mappers-Cf8ka6hv.js";import"./CheckCircleOutline-BPdEFho2.js";import"./RadioButtonUnchecked-BCADUFUw.js";import"./ProblemList.constants-BectqTxJ.js";import"./ListItemButton-Dfzxgxxo.js";import"./List-wxQ1i4dQ.js";import"./index-CiWFAxfQ.js";import"./Drawer-bN15WnOs.js";import"./mergeSlotProps-Dg7vs7Tw.js";import"./Fade-Bp_8rAXb.js";import"./getReactElementRef-DhHWd6qh.js";import"./debounce-Be36O1Ab.js";import"./ownerWindow-CzR8US7m.js";import"./Portal-ChCnBIUR.js";import"./Modal-BvGaahyp.js";import"./createChainedFunction-BO_9K8Jh.js";function n(i){const r={code:"code",h1:"h1",h2:"h2",h3:"h3",hr:"hr",li:"li",p:"p",pre:"pre",strong:"strong",ul:"ul",...t(),...i.components};return e.jsxs(e.Fragment,{children:[e.jsx(o,{of:c}),`
`,e.jsx(r.h1,{id:"problemlist",children:"ProblemList"}),`
`,e.jsxs(r.p,{children:["A ",e.jsx(r.strong,{children:"scrollable sidebar"}),` organism that renders a list of coding problems with status
indicators, difficulty labels, and acceptance rates.
Built with `,e.jsx(r.strong,{children:"Material UI"})," and the project's centralised design-token system."]}),`
`,e.jsx(r.hr,{}),`
`,e.jsx(r.h2,{id:"overview",children:"Overview"}),`
`,`
`,e.jsxs(r.p,{children:[`| Feature | Detail |
| ------- | ------ |
| Status icons | Solved → green `,e.jsx(r.code,{children:"CheckCircleOutline"}),", Attempted → amber ",e.jsx(r.code,{children:"RemoveCircleOutline"}),", Unsolved → grey ",e.jsx(r.code,{children:"RadioButtonUnchecked"}),` |
| Difficulty | Coloured plain text — Easy `,e.jsx(r.code,{children:"#00C950"}),", Medium ",e.jsx(r.code,{children:"#F0B100"}),", Hard ",e.jsx(r.code,{children:"#FB2C36"}),` |
| Selection | Active item: `,e.jsx(r.code,{children:"3.52 px"})," blue left border + ",e.jsx(r.code,{children:"#EFF6FF"}),` background |
| Responsive | Desktop ≥ 768 px: fixed sidebar. Mobile < 768 px: Drawer toggled by a Fab |
| Accessibility | `,e.jsx(r.code,{children:"aria-current"}),", icon ",e.jsx(r.code,{children:"aria-label"}),`, keyboard navigation |
| Font | `,e.jsx(r.strong,{children:"Inter"})," (500 / 600) — registered in ",e.jsx(r.code,{children:"theme.ts"})," ",e.jsx(r.code,{children:"@font-face"})," |"]}),`
`,e.jsx(r.hr,{}),`
`,e.jsx(r.h2,{id:"quick-start",children:"Quick Start"}),`
`,`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-tsx",children:`import { ProblemList } from '@/components/ProblemList';
import type { Problem } from '@/components/ProblemList/ProblemList.types';

const problems: Problem[] = [
  { id: 1, title: 'Two Sum', difficulty: 'Easy', acceptanceRate: 49.2, status: 'solved' },
  { id: 2, title: 'Add Two Numbers', difficulty: 'Medium', acceptanceRate: 41.8, status: 'attempted' },
];

export function App() {
  const [selected, setSelected] = React.useState(1);
  return (
    <ProblemList
      problems={problems}
      selectedProblemId={selected}
      onSelectProblem={setSelected}
    />
  );
}
`})}),`
`,e.jsx(r.hr,{}),`
`,e.jsx(r.h2,{id:"stories",children:"Stories"}),`
`,e.jsx(r.h3,{id:"default",children:"Default"}),`
`,e.jsx(r.p,{children:"Full list with mixed statuses; problem 1 selected."}),`
`,e.jsx(s,{of:l}),`
`,e.jsx(r.h3,{id:"all-statuses",children:"All Statuses"}),`
`,e.jsx(r.p,{children:"Shows all three status icon variants."}),`
`,e.jsx(s,{of:h}),`
`,e.jsx(r.h3,{id:"selected-item",children:"Selected Item"}),`
`,e.jsx(r.p,{children:"Problem 3 pre-selected — blue left border + light blue background."}),`
`,e.jsx(s,{of:a}),`
`,e.jsx(r.h3,{id:"mobile-drawer",children:"Mobile Drawer"}),`
`,e.jsx(r.p,{children:"Viewport below 768 px: sidebar replaced by Drawer + Fab."}),`
`,e.jsx(s,{of:m}),`
`,e.jsx(r.h3,{id:"empty-list",children:"Empty List"}),`
`,e.jsxs(r.p,{children:["Empty state when ",e.jsx(r.code,{children:"problems"})," is an empty array."]}),`
`,e.jsx(s,{of:p}),`
`,e.jsx(r.hr,{}),`
`,e.jsx(r.h2,{id:"controls",children:"Controls"}),`
`,e.jsx(d,{}),`
`,e.jsx(r.hr,{}),`
`,e.jsx(r.h2,{id:"prop-reference",children:"Prop Reference"}),`
`,e.jsx(r.h3,{id:"problemlistprops",children:"ProblemListProps"}),`
`,`
`,e.jsxs(r.p,{children:[`| Prop | Type | Required | Description |
| ---- | ---- | :------: | ----------- |
| `,e.jsx(r.code,{children:"problems"})," | ",e.jsx(r.code,{children:"Problem[]"}),` | ✓ | Array of problem objects to display |
| `,e.jsx(r.code,{children:"selectedProblemId"})," | ",e.jsx(r.code,{children:"number"}),` | ✓ | ID of the currently highlighted problem |
| `,e.jsx(r.code,{children:"onSelectProblem"})," | ",e.jsx(r.code,{children:"(id: number) => void"})," | ✓ | Callback fired when a row is clicked |"]}),`
`,e.jsx(r.h3,{id:"problem",children:"Problem"}),`
`,`
`,e.jsxs(r.p,{children:[`| Field | Type | Description |
| ----- | ---- | ----------- |
| `,e.jsx(r.code,{children:"id"})," | ",e.jsx(r.code,{children:"number"}),` | Unique identifier |
| `,e.jsx(r.code,{children:"title"})," | ",e.jsx(r.code,{children:"string"}),` | Display name |
| `,e.jsx(r.code,{children:"difficulty"})," | ",e.jsx(r.code,{children:"'Easy' \\| 'Medium' \\| 'Hard'"}),` | Difficulty level |
| `,e.jsx(r.code,{children:"acceptanceRate"})," | ",e.jsx(r.code,{children:"number"})," | Percentage value (e.g. ",e.jsx(r.code,{children:"49.2"}),`) |
| `,e.jsx(r.code,{children:"status"})," | ",e.jsx(r.code,{children:"'solved' \\| 'attempted' \\| 'unsolved'"})," | User progress |"]}),`
`,e.jsx(r.hr,{}),`
`,e.jsx(r.h2,{id:"design-tokens",children:"Design Tokens"}),`
`,e.jsxs(r.p,{children:["Tokens live in ",e.jsx(r.strong,{children:e.jsx(r.code,{children:"src/style-library/theme/theme.ts"})})," → ",e.jsx(r.code,{children:"problemListTokens"}),`.
CSS custom properties live in `,e.jsx(r.strong,{children:e.jsx(r.code,{children:"src/style-library/theme/colors.css"})})," → ",e.jsx(r.code,{children:"--problem-list-*"}),"."]}),`
`,`
`,e.jsxs(r.p,{children:[`| Token path | Figma value | Purpose |
| ---------- | ----------- | ------- |
| `,e.jsx(r.code,{children:"dimensions.containerWidth"})," | ",e.jsx(r.code,{children:"331.96 px"}),` | Sidebar width |
| `,e.jsx(r.code,{children:"dimensions.containerHeight"})," | ",e.jsx(r.code,{children:"735.47 px"}),` | Sidebar height |
| `,e.jsx(r.code,{children:"dimensions.borderRightWidth"})," | ",e.jsx(r.code,{children:"1.17 px"}),` | Right edge border |
| `,e.jsx(r.code,{children:"dimensions.headerHeight"})," | ",e.jsx(r.code,{children:"45.14 px"}),` | Header bar height |
| `,e.jsx(r.code,{children:"dimensions.itemHeight"})," | ",e.jsx(r.code,{children:"62.15 px"}),` | Each problem row height |
| `,e.jsx(r.code,{children:"dimensions.itemBorderBottomWidth"})," | ",e.jsx(r.code,{children:"1.17 px"}),` | Row separator |
| `,e.jsx(r.code,{children:"dimensions.selectedBorderLeftWidth"})," | ",e.jsx(r.code,{children:"3.52 px"}),` | Active left border |
| `,e.jsx(r.code,{children:"dimensions.drawerWidth"})," | ",e.jsx(r.code,{children:"36"})," (× ",e.jsx(r.code,{children:"theme.spacing"}),`) | Mobile drawer width |
| `,e.jsx(r.code,{children:"colors.selectedBackground"})," | ",e.jsx(r.code,{children:"#EFF6FF"}),` | Active row background |
| `,e.jsx(r.code,{children:"colors.selectedBorderColor"})," | ",e.jsx(r.code,{children:"#2B7FFF"}),` | Active left border color |
| `,e.jsx(r.code,{children:"colors.easy / medium / hard"})," | ",e.jsx(r.code,{children:"#00C950 / #F0B100 / #FB2C36"}),` | Difficulty text colors |
| `,e.jsx(r.code,{children:"typography.header"}),` | Inter 600 14 px / 20 px | "Problems" title |
| `,e.jsx(r.code,{children:"typography.problemNumber"})," | Inter 500 12 px / 16 px | Index prefix (e.g. ",e.jsx(r.code,{children:"1."}),`) |
| `,e.jsx(r.code,{children:"typography.problemTitle"}),` | Inter 500 12 px / 16 px | Problem name |
| `,e.jsx(r.code,{children:"typography.meta"})," | Inter 500 10 px / 15 px | Difficulty + acceptance row |"]}),`
`,e.jsx(r.hr,{}),`
`,e.jsx(r.h2,{id:"accessibility",children:"Accessibility"}),`
`,e.jsxs(r.ul,{children:[`
`,e.jsxs(r.li,{children:["Every ",e.jsx(r.code,{children:"ListItemButton"})," has a descriptive ",e.jsx(r.code,{children:"aria-label"})," including title, difficulty, and acceptance rate."]}),`
`,e.jsxs(r.li,{children:["The selected item receives ",e.jsx(r.code,{children:'aria-current="true"'}),"."]}),`
`,e.jsxs(r.li,{children:["Status icons carry ",e.jsx(r.code,{children:"aria-label"}),": ",e.jsx(r.code,{children:'"Solved"'}),", ",e.jsx(r.code,{children:'"Attempted"'}),", ",e.jsx(r.code,{children:'"Unsolved"'}),"."]}),`
`,e.jsxs(r.li,{children:["All items are keyboard-focusable and activatable via ",e.jsx(r.code,{children:"Enter"})," / ",e.jsx(r.code,{children:"Space"}),"."]}),`
`,e.jsxs(r.li,{children:["Mobile Fab: ",e.jsx(r.code,{children:'aria-label="Open problems list"'}),"."]}),`
`]}),`
`,e.jsx(r.hr,{}),`
`,e.jsx(r.h2,{id:"file-structure",children:"File Structure"}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{children:`src/components/ProblemList/
├── ProblemList.tsx           # Main component
├── ProblemList.types.ts      # TypeScript interfaces
├── ProblemList.constants.ts  # Mock data (tokens live in theme.ts)
├── ProblemList.hook.ts       # useProblemList hook
├── ProblemList.styles.ts     # MUI styled() — imports problemListTokens
├── ProblemList.utils.ts      # Pure helpers — imports problemListTokens
├── ProblemList.test.tsx      # Vitest + Testing Library
├── ProblemList.stories.tsx   # Storybook 9 CSF
└── ProblemList.docs.mdx      # This file
`})}),`
`,e.jsx(r.h2,{id:"related-files-modified",children:"Related files modified"}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{children:`src/style-library/theme/theme.ts    # Added: problemListTokens export + Inter @font-face
src/style-library/theme/colors.css  # Added: --problem-list-* CSS custom properties
`})})]})}function te(i={}){const{wrapper:r}={...t(),...i.components};return r?e.jsx(r,{...i,children:e.jsx(n,{...i})}):n(i)}export{te as default};
