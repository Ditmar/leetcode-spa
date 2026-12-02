import{A as e}from"./iframe-Bn4GMQVx.js";import{useMDXComponents as t}from"./index-CtiW_69z.js";import{b as o,C as n,a as d}from"./index-DcvUZDr7.js";import{P as l,D as c,A as h,S as a,M as m,E as p}from"./ProblemList.stories-JYyNdObK.js";import"./preload-helper-DRiUe1qZ.js";import"./index-DFFVdUab.js";import"./index-DoxUWy27.js";import"./index-CUzfOEWk.js";import"./createSvgIcon-DgBH57nT.js";import"./memoTheme-D2GxwZuL.js";import"./mappers-B3sGSGKC.js";import"./CheckCircleOutline-D94kH-hC.js";import"./RadioButtonUnchecked-C8RXNyX0.js";import"./Box-N1fjWkou.js";import"./ListItemButton-CW-j7tvU.js";import"./List-CdqlAmAF.js";import"./useForkRef-B-vjn1bk.js";import"./ButtonBase-BRmQ8xpH.js";import"./useTimeout-OAJ9WYXx.js";import"./useTheme-DLXsgYAG.js";import"./index-CjnDNn3b.js";import"./getThemeProps-DHrXRbhX.js";import"./Typography-CPBtvxL6.js";import"./createSimplePaletteValueFilter-bm0fmN_7.js";import"./Drawer-B0TFRh_N.js";import"./useSlot-BonOsKZD.js";import"./mergeSlotProps-CABRTHcX.js";import"./mergeSlotProps-C0lxV20C.js";import"./Fade-CCxq9cQk.js";import"./getReactElementRef-DZC6QCy0.js";import"./debounce-Be36O1Ab.js";import"./ownerWindow-DPYWzQ2t.js";import"./Portal-CYiXsYKa.js";import"./Modal-DSMua94k.js";import"./createChainedFunction-BO_9K8Jh.js";import"./Paper-DYM1wn_g.js";function s(i){const r={code:"code",h1:"h1",h2:"h2",h3:"h3",hr:"hr",li:"li",p:"p",pre:"pre",strong:"strong",ul:"ul",...t(),...i.components};return e.jsxs(e.Fragment,{children:[e.jsx(o,{of:l}),`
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
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-tsx",children:`import { ProblemList } from '@/pages/ProblemList';
import type { Problem } from '@/types';

const problems: Problem[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    slug: 'two-sum',
    number: 1,
    title: 'Two Sum',
    difficulty: 'easy',
    tags: ['arrays', 'hash-table'],
    acceptanceRate: 49.2,
    status: 'solved',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    slug: 'add-two-numbers',
    number: 2,
    title: 'Add Two Numbers',
    difficulty: 'medium',
    tags: ['linked-list', 'math'],
    acceptanceRate: 41.8,
    status: 'attempted',
  },
];

export function App() {
  const [selected, setSelected] = React.useState(problems[0].id);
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
`,e.jsx(n,{of:c}),`
`,e.jsx(r.h3,{id:"all-statuses",children:"All Statuses"}),`
`,e.jsx(r.p,{children:"Shows all three status icon variants."}),`
`,e.jsx(n,{of:h}),`
`,e.jsx(r.h3,{id:"selected-item",children:"Selected Item"}),`
`,e.jsx(r.p,{children:"Problem 3 pre-selected — blue left border + light blue background."}),`
`,e.jsx(n,{of:a}),`
`,e.jsx(r.h3,{id:"mobile-drawer",children:"Mobile Drawer"}),`
`,e.jsx(r.p,{children:"Viewport below 768 px: sidebar replaced by Drawer + Fab."}),`
`,e.jsx(n,{of:m}),`
`,e.jsx(r.h3,{id:"empty-list",children:"Empty List"}),`
`,e.jsxs(r.p,{children:["Empty state when ",e.jsx(r.code,{children:"problems"})," is an empty array."]}),`
`,e.jsx(n,{of:p}),`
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
`,e.jsx(r.pre,{children:e.jsx(r.code,{children:`src/pages/ProblemList/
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
`})})]})}function K(i={}){const{wrapper:r}={...t(),...i.components};return r?e.jsx(r,{...i,children:e.jsx(s,{...i})}):s(i)}export{K as default};
