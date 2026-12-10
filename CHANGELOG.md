# Changelog

# [0.14.0](https://github.com/Ditmar/leetcode-spa/compare/v0.13.0...v0.14.0) (2026-12-10)

### Bug Fixes

* **home:** unwrap real API shapes in problemsService and restrict resume to recentSubmissions ([aa9e8cb](https://github.com/Ditmar/leetcode-spa/commit/aa9e8cb60dee91a39796f85dbb61caa46d4ee47d))
* **problems:** propagate ApiError in problemsService.getStats ([f49feb9](https://github.com/Ditmar/leetcode-spa/commit/f49feb98071853669b10bd4919ac4aebb3157187))
* **security:** disable Astro image optimization ([#505](https://github.com/Ditmar/leetcode-spa/issues/505)) ([604c254](https://github.com/Ditmar/leetcode-spa/commit/604c2542522029ed660e1760733118640d119174))
* **SPA-004:** share auth state across Astro islands ([#492](https://github.com/Ditmar/leetcode-spa/issues/492)) ([41fff1c](https://github.com/Ditmar/leetcode-spa/commit/41fff1c3c0a0d821a12c8af9287e663b0e19967f))
* **SPA-017:** address review on the problems page ([cb9fa27](https://github.com/Ditmar/leetcode-spa/commit/cb9fa279d3f3ff68cd9e2733a9d64a3f04d7b857))
* **SPA-017:** read the { data, meta } list response and guard the SSR page ([3e9b81a](https://github.com/Ditmar/leetcode-spa/commit/3e9b81ad6374a94b439318700517926fc07daa69))
* **SPA-017:** send the session with getServerAuthConfig ([c3f58dd](https://github.com/Ditmar/leetcode-spa/commit/c3f58ddb90b88bb969fdab570ba2aff79dc1860b)), closes [#473](https://github.com/Ditmar/leetcode-spa/issues/473)

### Features

* **home:** connect home page to real stats and auth-aware views ([6b183d2](https://github.com/Ditmar/leetcode-spa/commit/6b183d285a2f8911d7de2ac5d641ad7cb105f528))
* **spa-007:** add Astro middleware to load the user and protect pages ([#382](https://github.com/Ditmar/leetcode-spa/issues/382)) ([#476](https://github.com/Ditmar/leetcode-spa/issues/476)) ([712bf65](https://github.com/Ditmar/leetcode-spa/commit/712bf65fe8ac5b39b33f32abd51648ea38f7ba8e))
* **SPA-013:** unify shared API types and add MSW mock API ([#488](https://github.com/Ditmar/leetcode-spa/issues/488)) ([a6433a4](https://github.com/Ditmar/leetcode-spa/commit/a6433a4d356c1071503707f23331daaf56d74627))
* **SPA-017:** build the problems list page ([30e7c4a](https://github.com/Ditmar/leetcode-spa/commit/30e7c4a24fed6a6f402ffd4d9b81f4b5abf35f01))
* **spa-024:** build explore topics and detail pages ([#399](https://github.com/Ditmar/leetcode-spa/issues/399)) ([#484](https://github.com/Ditmar/leetcode-spa/issues/484)) ([25ccc78](https://github.com/Ditmar/leetcode-spa/commit/25ccc789af88bf7fbdc6d5b434cc65e75cd29981)), closes [#490](https://github.com/Ditmar/leetcode-spa/issues/490)
* **SPA-030:** add shared async states ([#441](https://github.com/Ditmar/leetcode-spa/issues/441)) ([5196655](https://github.com/Ditmar/leetcode-spa/commit/5196655a80996e2395bbea7e0729c8e498b65d84))
* **SPA-033:** secure Markdown and frontend response headers ([#487](https://github.com/Ditmar/leetcode-spa/issues/487)) ([449af3e](https://github.com/Ditmar/leetcode-spa/commit/449af3eada1802a36ccf89f8f2932b55a763ce2b))

### Performance Improvements

* **spa-035:** improve loading and enforce a bundle budget ([ff0a7b0](https://github.com/Ditmar/leetcode-spa/commit/ff0a7b03801d9126ca0bf6c0e6991fec4b856793))

### Reverts

* Revert "fix(security): disable Astro image optimization (#505)" (#511) ([d763538](https://github.com/Ditmar/leetcode-spa/commit/d7635388fddd1b8eefc615f2181e92749248a7d9)), closes [#505](https://github.com/Ditmar/leetcode-spa/issues/505) [#511](https://github.com/Ditmar/leetcode-spa/issues/511)

# [0.13.0](https://github.com/Ditmar/leetcode-spa/compare/v0.12.0...v0.13.0) (2026-12-03)


### Bug Fixes

* **auth:** connect SPA authentication to Astro routes (SPA-001) ([#475](https://github.com/Ditmar/leetcode-spa/issues/475)) ([bd76233](https://github.com/Ditmar/leetcode-spa/commit/bd76233fab0552344a68e3ffd46bf677658110a8))
* **spa-002:** show user name and email in the user menu and cover the auth payload mappers ([#477](https://github.com/Ditmar/leetcode-spa/issues/477)) ([7d44d7d](https://github.com/Ditmar/leetcode-spa/commit/7d44d7d5f8b8d2946f89b5c1d17c533ad58e5b31))
* **spa-003:** keep the user state in one place, no tokens in the browser ([#378](https://github.com/Ditmar/leetcode-spa/issues/378)) ([#473](https://github.com/Ditmar/leetcode-spa/issues/473)) ([e1556c9](https://github.com/Ditmar/leetcode-spa/commit/e1556c92a8a4e3bde172332da4be3cd96c8a16be))
* **spa-005:** show real errors in the auth modal and make it accessible ([#478](https://github.com/Ditmar/leetcode-spa/issues/478)) ([fee1513](https://github.com/Ditmar/leetcode-spa/commit/fee151370000f82ea835da29353fe0b15bdaa179))
* **SPA-006:** fix apiClient error handling ([#446](https://github.com/Ditmar/leetcode-spa/issues/446)) ([e470f11](https://github.com/Ditmar/leetcode-spa/commit/e470f11389e890a4aa1025deec01c94f9de28be3))


### Features

* **bff:** [SPA-036] auth routes + API proxy (BFF) ([#444](https://github.com/Ditmar/leetcode-spa/issues/444)) ([48795c5](https://github.com/Ditmar/leetcode-spa/commit/48795c5cbe51a760ac2de02ac1f4aec27773b72a))
* **spa-018:** build the problem detail page with split workspace and safe markdown ([#393](https://github.com/Ditmar/leetcode-spa/issues/393)) ([#474](https://github.com/Ditmar/leetcode-spa/issues/474)) ([1f63c63](https://github.com/Ditmar/leetcode-spa/commit/1f63c63ed8ddb7444a399f2b136c5d7a416672bc))
* **spa-034:** implement dark mode support and remove unused i18n ([#409](https://github.com/Ditmar/leetcode-spa/issues/409)) ([#472](https://github.com/Ditmar/leetcode-spa/issues/472)) ([31f493b](https://github.com/Ditmar/leetcode-spa/commit/31f493bb882e5ff76c1642c964b26f9265956742))

# [0.12.0](https://github.com/Ditmar/leetcode-spa/compare/v0.11.4...v0.12.0) (2026-11-11)


### Features

* **SPA-021:** fix error mapping, code sanitization, and polling backoff     ([#448](https://github.com/Ditmar/leetcode-spa/issues/448)) ([77e64dd](https://github.com/Ditmar/leetcode-spa/commit/77e64dd1b8d29a39906f76097303678901a05659))

## [0.11.4](https://github.com/Ditmar/leetcode-spa/compare/v0.11.3...v0.11.4) (2026-10-07)

## [0.11.3](https://github.com/Ditmar/leetcode-spa/compare/v0.11.2...v0.11.3) (2026-07-09)

## [0.11.2](https://github.com/Ditmar/leetcode-spa/compare/v0.11.1...v0.11.2) (2026-07-08)


### Reverts

* Revert "chore: release v0.11.1" ([631da80](https://github.com/Ditmar/leetcode-spa/commit/631da803c61f197d76da500dfec6ffcdc585baef))
* Revert "feacture:page creation 003 (#274)" ([631de3d](https://github.com/Ditmar/leetcode-spa/commit/631de3df4054a98dccd64c6444087e79aa262360)), closes [#274](https://github.com/Ditmar/leetcode-spa/issues/274)

* Merge pull request #319 from Ditmar/revert (3c253205)
* Revert "chore: release v0.11.1" (631da803)
* Revert "feacture:page creation 003 (#274)" (631de3df)

# [0.11.0](https://github.com/Ditmar/leetcode-spa/compare/v0.10.0...v0.11.0) (2026-06-17)


### Features

* add /sysinfo page with package version ([#302](https://github.com/Ditmar/leetcode-spa/issues/302)) ([ac1a6fd](https://github.com/Ditmar/leetcode-spa/commit/ac1a6fdc6c9f10e5b3c3156b024fbd4cdcc3ab3c))
* add route home page ([#303](https://github.com/Ditmar/leetcode-spa/issues/303)) ([2ace0c5](https://github.com/Ditmar/leetcode-spa/commit/2ace0c589ed5576ec4f328ca6f7934457172f161))
* Create CDD component [PAGE-006] ProblemList [#257](https://github.com/Ditmar/leetcode-spa/issues/257) ([#281](https://github.com/Ditmar/leetcode-spa/issues/281)) ([ae18cf9](https://github.com/Ditmar/leetcode-spa/commit/ae18cf91b413adc685118b04fe0c8a372bf29f0d))
* implement contestsService for SSR and client-side contest interactions ([#278](https://github.com/Ditmar/leetcode-spa/issues/278)) ([b2358cf](https://github.com/Ditmar/leetcode-spa/commit/b2358cf384e49c854716043e59a963e2bb5d55dd))

# [0.10.0](https://github.com/Ditmar/leetcode-spa/compare/v0.9.1...v0.10.0) (2026-06-09)


### Features

* add explore service ([#273](https://github.com/Ditmar/leetcode-spa/issues/273)) ([559b893](https://github.com/Ditmar/leetcode-spa/commit/559b893ef78f7883bd1051978e05e99b95e85d83))
* implement AspectRatio component ([#242](https://github.com/Ditmar/leetcode-spa/issues/242)) ([2a1281b](https://github.com/Ditmar/leetcode-spa/commit/2a1281b4a2ca28d78923567e8e0446f1913eb0e9))
* implement ProblemDetail MUI CDD component ([#276](https://github.com/Ditmar/leetcode-spa/issues/276)) ([aa7cf9d](https://github.com/Ditmar/leetcode-spa/commit/aa7cf9d4127cd897a2dc29b800adae31e9b282be))
* implement userService (SSR, stats & profile) [#246](https://github.com/Ditmar/leetcode-spa/issues/246) ([#269](https://github.com/Ditmar/leetcode-spa/issues/269)) ([b380b30](https://github.com/Ditmar/leetcode-spa/commit/b380b303eb8a681e4ac14deab09ac8b1933a077a))

## [0.9.1](https://github.com/Ditmar/leetcode-spa/compare/v0.9.0...v0.9.1) (2026-06-06)


### Reverts

* Revert "feature/leetcode-199: Implement Popover component (#240)" ([eb9963c](https://github.com/Ditmar/leetcode-spa/commit/eb9963c463489f8f090d76041a463cb1e2775084)), closes [#240](https://github.com/Ditmar/leetcode-spa/issues/240)

# [0.9.0](https://github.com/Ditmar/leetcode-spa/compare/v0.8.0...v0.9.0) (2026-06-04)


### Features

* fix ([#296](https://github.com/Ditmar/leetcode-spa/issues/296)) ([d5782a1](https://github.com/Ditmar/leetcode-spa/commit/d5782a18f9f33029d63cf21a86c31099c91bbeae))

# [0.8.0](https://github.com/Ditmar/leetcode-spa/compare/v0.7.0...v0.8.0) (2026-06-04)


### Features

* feature fix ([#295](https://github.com/Ditmar/leetcode-spa/issues/295)) ([cfdc940](https://github.com/Ditmar/leetcode-spa/commit/cfdc94030cb6be3a5df833b586b1fc95aa5f37d8))

# [0.7.0](https://github.com/Ditmar/leetcode-spa/compare/v0.6.0...v0.7.0) (2026-06-04)


### Features

* update allowedHosts ([#294](https://github.com/Ditmar/leetcode-spa/issues/294)) ([1ad510a](https://github.com/Ditmar/leetcode-spa/commit/1ad510a66ce65bf8d18a038ca5353d28f7d98c4f))

# [0.6.0](https://github.com/Ditmar/leetcode-spa/compare/v0.5.0...v0.6.0) (2026-06-04)


### Features

* added allowedHosts ([#293](https://github.com/Ditmar/leetcode-spa/issues/293)) ([40cdd6d](https://github.com/Ditmar/leetcode-spa/commit/40cdd6d79a726410ae51a205ef3589d58e3abb12))

# [0.5.0](https://github.com/Ditmar/leetcode-spa/compare/v0.4.0...v0.5.0) (2026-06-04)


### Features

* fix allowed host ([#292](https://github.com/Ditmar/leetcode-spa/issues/292)) ([f6d8114](https://github.com/Ditmar/leetcode-spa/commit/f6d81148f2d5b1edce9ff6a5f2af1eddafdef86d))

# [0.4.0](https://github.com/Ditmar/leetcode-spa/compare/v0.3.0...v0.4.0) (2026-06-03)


### Features

* update host ([#291](https://github.com/Ditmar/leetcode-spa/issues/291)) ([4d432aa](https://github.com/Ditmar/leetcode-spa/commit/4d432aa2fa696d5a4955d6ac6f02fb79921bf5b5))

# [0.3.0](https://github.com/Ditmar/leetcode-spa/compare/v0.2.0...v0.3.0) (2026-06-03)


### Features

* update docker port ([#290](https://github.com/Ditmar/leetcode-spa/issues/290)) ([fbaa056](https://github.com/Ditmar/leetcode-spa/commit/fbaa056ec310366da2d359a619aa21aad9997639))

# [0.2.0](https://github.com/Ditmar/leetcode-spa/compare/v0.1.11...v0.2.0) (2026-06-03)


### Features

* fix release ([#288](https://github.com/Ditmar/leetcode-spa/issues/288)) ([d556be3](https://github.com/Ditmar/leetcode-spa/commit/d556be33868bf5c12df94ea6cef1de568e5cc056))
* update test pipeline ([#289](https://github.com/Ditmar/leetcode-spa/issues/289)) ([775d21f](https://github.com/Ditmar/leetcode-spa/commit/775d21f106d4b3606c6a5c5aa8ef5701569d6171))

## [0.1.11](https://github.com/Ditmar/leetcode-spa/compare/v0.1.10...v0.1.11) (2026-06-03)

## [0.1.10](https://github.com/Ditmar/leetcode-spa/compare/v0.1.9...v0.1.10) (2026-06-03)

## [0.1.9](https://github.com/Ditmar/leetcode-spa/compare/v0.1.8...v0.1.9) (2026-06-03)

## [0.1.8](https://github.com/Ditmar/leetcode-spa/compare/v0.1.7...v0.1.8) (2026-06-03)

## [0.1.7](https://github.com/Ditmar/leetcode-spa/compare/v0.1.6...v0.1.7) (2026-06-03)

## [0.1.6](https://github.com/Ditmar/leetcode-spa/compare/v0.1.5...v0.1.6) (2026-06-03)

## [0.1.5](https://github.com/Ditmar/leetcode-spa/compare/v0.1.4...v0.1.5) (2026-06-03)

## [0.1.4](https://github.com/Ditmar/leetcode-spa/compare/v0.1.3...v0.1.4) (2026-06-03)

## [0.1.3](https://github.com/Ditmar/leetcode-spa/compare/v0.1.2...v0.1.3) (2026-06-03)

## [0.1.2](https://github.com/Ditmar/leetcode-spa/compare/v0.1.1...v0.1.2) (2026-06-03)

## [0.1.1](https://github.com/Ditmar/leetcode-spa/compare/v0.1.0...v0.1.1) (2026-06-03)

# 0.1.0 (2026-06-03)


### Bug Fixes

* ajustes finales y resolución de conflictos tras rebase ([dd86e8c](https://github.com/Ditmar/leetcode-spa/commit/dd86e8ccfa1a8bb75288cc1ad9e59073e62384c9))
* ajustes según instrucciones de QA para CountdownTimer ([ff14b5a](https://github.com/Ditmar/leetcode-spa/commit/ff14b5a141474add688d918a09adddcaab98ca11))
* correciones segun revision del countdowntimer ([58d8590](https://github.com/Ditmar/leetcode-spa/commit/58d8590437308ceb68a8089fe710d660e1ebec89))
* correct font and SVG paths in CountdownTimer ([0d4905e](https://github.com/Ditmar/leetcode-spa/commit/0d4905e1f261665a803577200573f776255cffd3))
* correct font and SVG paths in CountdownTimer of ([2a2f0df](https://github.com/Ditmar/leetcode-spa/commit/2a2f0df1eebe89574f9c20d2ec649db51758e569))
* docs in English and the source added to theme.ts ([3757636](https://github.com/Ditmar/leetcode-spa/commit/375763619d5fa1ff7f4ac142d900cf144ebb884c))
* docs in English and the source added to theme.ts -2 ([c5fca16](https://github.com/Ditmar/leetcode-spa/commit/c5fca16f9718b1c0a76fb2c827fe3c5826099dd6))
* final adjustment ([e5a7371](https://github.com/Ditmar/leetcode-spa/commit/e5a737168d7e65cf4f62f88f338810bebb486736))
* fix homepage error and delete unnecesary components ([#203](https://github.com/Ditmar/leetcode-spa/issues/203)) ([3de9f53](https://github.com/Ditmar/leetcode-spa/commit/3de9f539a9a6c089da6f216f46de914d4bd54fc3))
* fixing title size ([0ed9e8d](https://github.com/Ditmar/leetcode-spa/commit/0ed9e8de34be93fe5d5555f77cc4f43419982ba0))
* improving the source implementation ([6fd6ed7](https://github.com/Ditmar/leetcode-spa/commit/6fd6ed7dc0e219a27bfe584a162de4ae3f3ed8bf))
* update CountdownTimer formatting ([fa415ab](https://github.com/Ditmar/leetcode-spa/commit/fa415abb6614be5d4b8757247b113eb746299a5e))
* update CountdownTimer formatting-1 ([3162fa8](https://github.com/Ditmar/leetcode-spa/commit/3162fa834880bbddb43ef6c1af8dbe4e8e9f62bb))
* update CountdownTimer formatting-2 ([3e95414](https://github.com/Ditmar/leetcode-spa/commit/3e954141524360bb4ed8db9c08bbf273855c9204))
* update CountdownTimer formatting-2 ([5130e0b](https://github.com/Ditmar/leetcode-spa/commit/5130e0bc4f82518b162c6aaedf53b3d1717bb3bd))
* update CountdownTimer hook ([a6afe73](https://github.com/Ditmar/leetcode-spa/commit/a6afe734d05f251f9947511bcd8d0261d92904fd))
* update Node.js version and remove CSS lint step ([523fe9d](https://github.com/Ditmar/leetcode-spa/commit/523fe9de4a841392a59e4590a3a6317fdab49a10))
* update TestHeader-1 ([55ef788](https://github.com/Ditmar/leetcode-spa/commit/55ef7882c2e9fd6138b93278ade0961ca54bad9d))
* update testheader-2 ([b111b73](https://github.com/Ditmar/leetcode-spa/commit/b111b737eca641bf04edfc48142b1305085bee1d))
* view mobile ([62beabc](https://github.com/Ditmar/leetcode-spa/commit/62beabca6dfed1a2ec78f55df23457ae8549edbc))


### Features

* added apiClient ([#241](https://github.com/Ditmar/leetcode-spa/issues/241)) ([52c6fdd](https://github.com/Ditmar/leetcode-spa/commit/52c6fdddd196bc59d591994c57ded7fb955f153a))
* added approach of how generate astro webpages ([#279](https://github.com/Ditmar/leetcode-spa/issues/279)) ([53b7b64](https://github.com/Ditmar/leetcode-spa/commit/53b7b643c6219b99913c2f56068ac796b4e5c434))
* added checkout unresolverd prs ([976b3d2](https://github.com/Ditmar/leetcode-spa/commit/976b3d2afda8113d61b88de1fa0f05d88768e05c))
* added cron ([cd25059](https://github.com/Ditmar/leetcode-spa/commit/cd250597d997eb097185ec9440f519dc599f57d5))
* added labels ([6ae03c3](https://github.com/Ditmar/leetcode-spa/commit/6ae03c3eb936fee96cf245b56d41f19ec538712e))
* added material ui ([30e16de](https://github.com/Ditmar/leetcode-spa/commit/30e16dea7803d88dfed85240bef4b341798121e0))
* added pipe install ([6da3b25](https://github.com/Ditmar/leetcode-spa/commit/6da3b2560911402a51ccf47047e18d79da52e402))
* added pipeline ([#286](https://github.com/Ditmar/leetcode-spa/issues/286)) ([aa03aa6](https://github.com/Ditmar/leetcode-spa/commit/aa03aa6b1562703a3b8218e3d8857436334e97d9))
* added resolver ([4dd914a](https://github.com/Ditmar/leetcode-spa/commit/4dd914ac2ebdf62255d92fedd2f3f4b7ab117770))
* added stale review ([ad6b282](https://github.com/Ditmar/leetcode-spa/commit/ad6b2822e17cb54271f94548738adc0c3275afbf))
* added storybook ([ef0170f](https://github.com/Ditmar/leetcode-spa/commit/ef0170f1431f6a95759f4864341ae4fe19ba15e1))
* added testing un button component ([#180](https://github.com/Ditmar/leetcode-spa/issues/180)) ([7682a94](https://github.com/Ditmar/leetcode-spa/commit/7682a94da7102e101813e4a7c8ca09ee896649ec))
* added workflow dispatch ([8e595b7](https://github.com/Ditmar/leetcode-spa/commit/8e595b700c147f62766e9c5ae4f36be87cc83d50))
* **badge:** add Badge MUI CDD implementatio ([#230](https://github.com/Ditmar/leetcode-spa/issues/230)) ([e8e640e](https://github.com/Ditmar/leetcode-spa/commit/e8e640ed9da1e08c273ab3e66059592526eb15b4))
* config vscode for prettier ([77b601e](https://github.com/Ditmar/leetcode-spa/commit/77b601e50549b2b1bdf93a4c5acb9c90b88762da))
* CountdownTimer component (ready for review) ([de645b4](https://github.com/Ditmar/leetcode-spa/commit/de645b4420f521a0aaba10b99dc3e4f7e8af146b))
* create CDD compoment Collapsible using the code documentation ([#220](https://github.com/Ditmar/leetcode-spa/issues/220)) ([17988f6](https://github.com/Ditmar/leetcode-spa/commit/17988f6c2b5128f1f1f60260c7464b5bdfb4248d))
* create CDD component Chart using the code documentacion ([#222](https://github.com/Ditmar/leetcode-spa/issues/222)) ([1c53a36](https://github.com/Ditmar/leetcode-spa/commit/1c53a36e39e35e1a4085fb7846495bf20ef1cec2))
* create CDD component Command [#186](https://github.com/Ditmar/leetcode-spa/issues/186) ([#219](https://github.com/Ditmar/leetcode-spa/issues/219)) ([aade05e](https://github.com/Ditmar/leetcode-spa/commit/aade05e40cba7f526d0378e80f13b2d02107f899))
* create CDD component DropdownMenu using the code documentation ([#215](https://github.com/Ditmar/leetcode-spa/issues/215)) ([0558e9d](https://github.com/Ditmar/leetcode-spa/commit/0558e9d86744984f851730ed7d5510501a138545))
* create CDD component Input using the code documentation ([#212](https://github.com/Ditmar/leetcode-spa/issues/212)) ([0b3b136](https://github.com/Ditmar/leetcode-spa/commit/0b3b13668164a62be7b499f09a8b86d112ad17fd))
* enhace pipelines and added dockerfile build an publish ([#283](https://github.com/Ditmar/leetcode-spa/issues/283)) ([daee3b9](https://github.com/Ditmar/leetcode-spa/commit/daee3b93a0e5f86afb003bcb2f371bba1de4bc37))
* eslin config ([fa9cd66](https://github.com/Ditmar/leetcode-spa/commit/fa9cd66705b496e2b18ce7876a53ad0297044d50))
* fix ci ([8c89163](https://github.com/Ditmar/leetcode-spa/commit/8c891631be9f3a35ed7d10c9eaa21f5867b27b93))
* fix order for prettier ([e039510](https://github.com/Ditmar/leetcode-spa/commit/e03951049376420666428e46122c8f33b8952b2d))
* fix ssr ([b9b2c8b](https://github.com/Ditmar/leetcode-spa/commit/b9b2c8b5c60ad56dcbc59f7931beace424ecc727))
* fix storybook ([42cd29c](https://github.com/Ditmar/leetcode-spa/commit/42cd29c44b851470d960dedf8bfeff991ce59b19))
* implement responsive menubar with MUI and CDD architecture ([#208](https://github.com/Ditmar/leetcode-spa/issues/208)) ([b6b848c](https://github.com/Ditmar/leetcode-spa/commit/b6b848c06d76c803fc6f1b1457675947f55d4418))
* new components ([982e2e7](https://github.com/Ditmar/leetcode-spa/commit/982e2e7117d3956b2d5a892827db19e64d21d029))
* stale pr ([63b1b94](https://github.com/Ditmar/leetcode-spa/commit/63b1b940e82154d14e6a3bf70cfc03305e64f725))
* upate ci ([9394273](https://github.com/Ditmar/leetcode-spa/commit/93942732d72e62b71ad524ef03e25112775599f8))
* upate ci ([db15774](https://github.com/Ditmar/leetcode-spa/commit/db1577477ec9845afbdabf767acc70a51af0f0ee))
* upate ci ([3231d51](https://github.com/Ditmar/leetcode-spa/commit/3231d515a41c744742b22a793677996cd58ab712))
* upate ci ([42c427f](https://github.com/Ditmar/leetcode-spa/commit/42c427f7d8cf539bd5bb5e61c9e67435c649d85a))
* update checks ([b47148f](https://github.com/Ditmar/leetcode-spa/commit/b47148f0bd4842e2e618e7e294224fdd5955dd84))
* update ci ([da8a21a](https://github.com/Ditmar/leetcode-spa/commit/da8a21a4a01b031baae7d1644c845edd11ea6892))
* update ci ([583d1f0](https://github.com/Ditmar/leetcode-spa/commit/583d1f0f99938a94fc759cb63df92349154e6883))

<<<<<<< HEAD
=======
# [0.1.0-rc.3](https://github.com/Ditmar/leetcode-spa/compare/v0.1.0-rc.2...v0.1.0-rc.3) (2026-06-03)

>>>>>>> 9b8adf6fd499c31f1cf43fbc37c1bb379a2db47a
# [0.1.0-rc.2](https://github.com/Ditmar/leetcode-spa/compare/v0.1.0-rc.1...v0.1.0-rc.2) (2026-06-03)


### Features

* fix pipeline ([d8b8b44](https://github.com/Ditmar/leetcode-spa/commit/d8b8b44ed4f6bc2c6099e8804bddf3fba3eabb34))

# 0.1.0-rc.1 (2026-06-03)


### Bug Fixes

* ajustes finales y resolución de conflictos tras rebase ([dd86e8c](https://github.com/Ditmar/leetcode-spa/commit/dd86e8ccfa1a8bb75288cc1ad9e59073e62384c9))
* ajustes según instrucciones de QA para CountdownTimer ([ff14b5a](https://github.com/Ditmar/leetcode-spa/commit/ff14b5a141474add688d918a09adddcaab98ca11))
* correciones segun revision del countdowntimer ([58d8590](https://github.com/Ditmar/leetcode-spa/commit/58d8590437308ceb68a8089fe710d660e1ebec89))
* correct font and SVG paths in CountdownTimer ([0d4905e](https://github.com/Ditmar/leetcode-spa/commit/0d4905e1f261665a803577200573f776255cffd3))
* correct font and SVG paths in CountdownTimer of ([2a2f0df](https://github.com/Ditmar/leetcode-spa/commit/2a2f0df1eebe89574f9c20d2ec649db51758e569))
* docs in English and the source added to theme.ts ([3757636](https://github.com/Ditmar/leetcode-spa/commit/375763619d5fa1ff7f4ac142d900cf144ebb884c))
* docs in English and the source added to theme.ts -2 ([c5fca16](https://github.com/Ditmar/leetcode-spa/commit/c5fca16f9718b1c0a76fb2c827fe3c5826099dd6))
* final adjustment ([e5a7371](https://github.com/Ditmar/leetcode-spa/commit/e5a737168d7e65cf4f62f88f338810bebb486736))
* fix homepage error and delete unnecesary components ([#203](https://github.com/Ditmar/leetcode-spa/issues/203)) ([3de9f53](https://github.com/Ditmar/leetcode-spa/commit/3de9f539a9a6c089da6f216f46de914d4bd54fc3))
* fixing title size ([0ed9e8d](https://github.com/Ditmar/leetcode-spa/commit/0ed9e8de34be93fe5d5555f77cc4f43419982ba0))
* improving the source implementation ([6fd6ed7](https://github.com/Ditmar/leetcode-spa/commit/6fd6ed7dc0e219a27bfe584a162de4ae3f3ed8bf))
* update CountdownTimer formatting ([fa415ab](https://github.com/Ditmar/leetcode-spa/commit/fa415abb6614be5d4b8757247b113eb746299a5e))
* update CountdownTimer formatting-1 ([3162fa8](https://github.com/Ditmar/leetcode-spa/commit/3162fa834880bbddb43ef6c1af8dbe4e8e9f62bb))
* update CountdownTimer formatting-2 ([3e95414](https://github.com/Ditmar/leetcode-spa/commit/3e954141524360bb4ed8db9c08bbf273855c9204))
* update CountdownTimer formatting-2 ([5130e0b](https://github.com/Ditmar/leetcode-spa/commit/5130e0bc4f82518b162c6aaedf53b3d1717bb3bd))
* update CountdownTimer hook ([a6afe73](https://github.com/Ditmar/leetcode-spa/commit/a6afe734d05f251f9947511bcd8d0261d92904fd))
* update Node.js version and remove CSS lint step ([523fe9d](https://github.com/Ditmar/leetcode-spa/commit/523fe9de4a841392a59e4590a3a6317fdab49a10))
* update TestHeader-1 ([55ef788](https://github.com/Ditmar/leetcode-spa/commit/55ef7882c2e9fd6138b93278ade0961ca54bad9d))
* update testheader-2 ([b111b73](https://github.com/Ditmar/leetcode-spa/commit/b111b737eca641bf04edfc48142b1305085bee1d))
* view mobile ([62beabc](https://github.com/Ditmar/leetcode-spa/commit/62beabca6dfed1a2ec78f55df23457ae8549edbc))


### Features

* added apiClient ([#241](https://github.com/Ditmar/leetcode-spa/issues/241)) ([52c6fdd](https://github.com/Ditmar/leetcode-spa/commit/52c6fdddd196bc59d591994c57ded7fb955f153a))
* added approach of how generate astro webpages ([#279](https://github.com/Ditmar/leetcode-spa/issues/279)) ([53b7b64](https://github.com/Ditmar/leetcode-spa/commit/53b7b643c6219b99913c2f56068ac796b4e5c434))
* added checkout unresolverd prs ([976b3d2](https://github.com/Ditmar/leetcode-spa/commit/976b3d2afda8113d61b88de1fa0f05d88768e05c))
* added cron ([cd25059](https://github.com/Ditmar/leetcode-spa/commit/cd250597d997eb097185ec9440f519dc599f57d5))
* added labels ([6ae03c3](https://github.com/Ditmar/leetcode-spa/commit/6ae03c3eb936fee96cf245b56d41f19ec538712e))
* added material ui ([30e16de](https://github.com/Ditmar/leetcode-spa/commit/30e16dea7803d88dfed85240bef4b341798121e0))
* added pipe install ([6da3b25](https://github.com/Ditmar/leetcode-spa/commit/6da3b2560911402a51ccf47047e18d79da52e402))
* added pipeline ([e2af0bf](https://github.com/Ditmar/leetcode-spa/commit/e2af0bfb306a436d246453e156b1990ef3e1f188))
* added resolver ([4dd914a](https://github.com/Ditmar/leetcode-spa/commit/4dd914ac2ebdf62255d92fedd2f3f4b7ab117770))
* added stale review ([ad6b282](https://github.com/Ditmar/leetcode-spa/commit/ad6b2822e17cb54271f94548738adc0c3275afbf))
* added storybook ([ef0170f](https://github.com/Ditmar/leetcode-spa/commit/ef0170f1431f6a95759f4864341ae4fe19ba15e1))
* added testing un button component ([#180](https://github.com/Ditmar/leetcode-spa/issues/180)) ([7682a94](https://github.com/Ditmar/leetcode-spa/commit/7682a94da7102e101813e4a7c8ca09ee896649ec))
* added workflow dispatch ([8e595b7](https://github.com/Ditmar/leetcode-spa/commit/8e595b700c147f62766e9c5ae4f36be87cc83d50))
* **badge:** add Badge MUI CDD implementatio ([#230](https://github.com/Ditmar/leetcode-spa/issues/230)) ([e8e640e](https://github.com/Ditmar/leetcode-spa/commit/e8e640ed9da1e08c273ab3e66059592526eb15b4))
* config vscode for prettier ([77b601e](https://github.com/Ditmar/leetcode-spa/commit/77b601e50549b2b1bdf93a4c5acb9c90b88762da))
* CountdownTimer component (ready for review) ([de645b4](https://github.com/Ditmar/leetcode-spa/commit/de645b4420f521a0aaba10b99dc3e4f7e8af146b))
* create CDD compoment Collapsible using the code documentation ([#220](https://github.com/Ditmar/leetcode-spa/issues/220)) ([17988f6](https://github.com/Ditmar/leetcode-spa/commit/17988f6c2b5128f1f1f60260c7464b5bdfb4248d))
* create CDD component Chart using the code documentacion ([#222](https://github.com/Ditmar/leetcode-spa/issues/222)) ([1c53a36](https://github.com/Ditmar/leetcode-spa/commit/1c53a36e39e35e1a4085fb7846495bf20ef1cec2))
* create CDD component Command [#186](https://github.com/Ditmar/leetcode-spa/issues/186) ([#219](https://github.com/Ditmar/leetcode-spa/issues/219)) ([aade05e](https://github.com/Ditmar/leetcode-spa/commit/aade05e40cba7f526d0378e80f13b2d02107f899))
* create CDD component DropdownMenu using the code documentation ([#215](https://github.com/Ditmar/leetcode-spa/issues/215)) ([0558e9d](https://github.com/Ditmar/leetcode-spa/commit/0558e9d86744984f851730ed7d5510501a138545))
* create CDD component Input using the code documentation ([#212](https://github.com/Ditmar/leetcode-spa/issues/212)) ([0b3b136](https://github.com/Ditmar/leetcode-spa/commit/0b3b13668164a62be7b499f09a8b86d112ad17fd))
* enhace pipelines and added dockerfile build an publish ([#283](https://github.com/Ditmar/leetcode-spa/issues/283)) ([daee3b9](https://github.com/Ditmar/leetcode-spa/commit/daee3b93a0e5f86afb003bcb2f371bba1de4bc37))
* eslin config ([fa9cd66](https://github.com/Ditmar/leetcode-spa/commit/fa9cd66705b496e2b18ce7876a53ad0297044d50))
* fix ci ([8c89163](https://github.com/Ditmar/leetcode-spa/commit/8c891631be9f3a35ed7d10c9eaa21f5867b27b93))
* fix order for prettier ([e039510](https://github.com/Ditmar/leetcode-spa/commit/e03951049376420666428e46122c8f33b8952b2d))
* fix ssr ([b9b2c8b](https://github.com/Ditmar/leetcode-spa/commit/b9b2c8b5c60ad56dcbc59f7931beace424ecc727))
* fix storybook ([42cd29c](https://github.com/Ditmar/leetcode-spa/commit/42cd29c44b851470d960dedf8bfeff991ce59b19))
* implement responsive menubar with MUI and CDD architecture ([#208](https://github.com/Ditmar/leetcode-spa/issues/208)) ([b6b848c](https://github.com/Ditmar/leetcode-spa/commit/b6b848c06d76c803fc6f1b1457675947f55d4418))
* new components ([982e2e7](https://github.com/Ditmar/leetcode-spa/commit/982e2e7117d3956b2d5a892827db19e64d21d029))
* stale pr ([63b1b94](https://github.com/Ditmar/leetcode-spa/commit/63b1b940e82154d14e6a3bf70cfc03305e64f725))
* upate ci ([9394273](https://github.com/Ditmar/leetcode-spa/commit/93942732d72e62b71ad524ef03e25112775599f8))
* upate ci ([db15774](https://github.com/Ditmar/leetcode-spa/commit/db1577477ec9845afbdabf767acc70a51af0f0ee))
* upate ci ([3231d51](https://github.com/Ditmar/leetcode-spa/commit/3231d515a41c744742b22a793677996cd58ab712))
* upate ci ([42c427f](https://github.com/Ditmar/leetcode-spa/commit/42c427f7d8cf539bd5bb5e61c9e67435c649d85a))
* update checks ([b47148f](https://github.com/Ditmar/leetcode-spa/commit/b47148f0bd4842e2e618e7e294224fdd5955dd84))
* update ci ([da8a21a](https://github.com/Ditmar/leetcode-spa/commit/da8a21a4a01b031baae7d1644c845edd11ea6892))
* update ci ([583d1f0](https://github.com/Ditmar/leetcode-spa/commit/583d1f0f99938a94fc759cb63df92349154e6883))
* update version ([f04e1c0](https://github.com/Ditmar/leetcode-spa/commit/f04e1c099fbde5f542f9d0ad6a640bfc3fdad3f1))

# 0.1.0-rc.0 (2026-06-02)


### Bug Fixes

* ajustes finales y resolución de conflictos tras rebase ([dd86e8c](https://github.com/Ditmar/leetcode-spa/commit/dd86e8ccfa1a8bb75288cc1ad9e59073e62384c9))
* ajustes según instrucciones de QA para CountdownTimer ([ff14b5a](https://github.com/Ditmar/leetcode-spa/commit/ff14b5a141474add688d918a09adddcaab98ca11))
* correciones segun revision del countdowntimer ([58d8590](https://github.com/Ditmar/leetcode-spa/commit/58d8590437308ceb68a8089fe710d660e1ebec89))
* correct font and SVG paths in CountdownTimer ([0d4905e](https://github.com/Ditmar/leetcode-spa/commit/0d4905e1f261665a803577200573f776255cffd3))
* correct font and SVG paths in CountdownTimer of ([2a2f0df](https://github.com/Ditmar/leetcode-spa/commit/2a2f0df1eebe89574f9c20d2ec649db51758e569))
* docs in English and the source added to theme.ts ([3757636](https://github.com/Ditmar/leetcode-spa/commit/375763619d5fa1ff7f4ac142d900cf144ebb884c))
* docs in English and the source added to theme.ts -2 ([c5fca16](https://github.com/Ditmar/leetcode-spa/commit/c5fca16f9718b1c0a76fb2c827fe3c5826099dd6))
* final adjustment ([e5a7371](https://github.com/Ditmar/leetcode-spa/commit/e5a737168d7e65cf4f62f88f338810bebb486736))
* fix homepage error and delete unnecesary components ([#203](https://github.com/Ditmar/leetcode-spa/issues/203)) ([3de9f53](https://github.com/Ditmar/leetcode-spa/commit/3de9f539a9a6c089da6f216f46de914d4bd54fc3))
* fixing title size ([0ed9e8d](https://github.com/Ditmar/leetcode-spa/commit/0ed9e8de34be93fe5d5555f77cc4f43419982ba0))
* improving the source implementation ([6fd6ed7](https://github.com/Ditmar/leetcode-spa/commit/6fd6ed7dc0e219a27bfe584a162de4ae3f3ed8bf))
* update CountdownTimer formatting ([fa415ab](https://github.com/Ditmar/leetcode-spa/commit/fa415abb6614be5d4b8757247b113eb746299a5e))
* update CountdownTimer formatting-1 ([3162fa8](https://github.com/Ditmar/leetcode-spa/commit/3162fa834880bbddb43ef6c1af8dbe4e8e9f62bb))
* update CountdownTimer formatting-2 ([3e95414](https://github.com/Ditmar/leetcode-spa/commit/3e954141524360bb4ed8db9c08bbf273855c9204))
* update CountdownTimer formatting-2 ([5130e0b](https://github.com/Ditmar/leetcode-spa/commit/5130e0bc4f82518b162c6aaedf53b3d1717bb3bd))
* update CountdownTimer hook ([a6afe73](https://github.com/Ditmar/leetcode-spa/commit/a6afe734d05f251f9947511bcd8d0261d92904fd))
* update Node.js version and remove CSS lint step ([523fe9d](https://github.com/Ditmar/leetcode-spa/commit/523fe9de4a841392a59e4590a3a6317fdab49a10))
* update TestHeader-1 ([55ef788](https://github.com/Ditmar/leetcode-spa/commit/55ef7882c2e9fd6138b93278ade0961ca54bad9d))
* update testheader-2 ([b111b73](https://github.com/Ditmar/leetcode-spa/commit/b111b737eca641bf04edfc48142b1305085bee1d))
* view mobile ([62beabc](https://github.com/Ditmar/leetcode-spa/commit/62beabca6dfed1a2ec78f55df23457ae8549edbc))


### Features

* added apiClient ([#241](https://github.com/Ditmar/leetcode-spa/issues/241)) ([52c6fdd](https://github.com/Ditmar/leetcode-spa/commit/52c6fdddd196bc59d591994c57ded7fb955f153a))
* added approach of how generate astro webpages ([#279](https://github.com/Ditmar/leetcode-spa/issues/279)) ([53b7b64](https://github.com/Ditmar/leetcode-spa/commit/53b7b643c6219b99913c2f56068ac796b4e5c434))
* added checkout unresolverd prs ([976b3d2](https://github.com/Ditmar/leetcode-spa/commit/976b3d2afda8113d61b88de1fa0f05d88768e05c))
* added cron ([cd25059](https://github.com/Ditmar/leetcode-spa/commit/cd250597d997eb097185ec9440f519dc599f57d5))
* added labels ([6ae03c3](https://github.com/Ditmar/leetcode-spa/commit/6ae03c3eb936fee96cf245b56d41f19ec538712e))
* added material ui ([30e16de](https://github.com/Ditmar/leetcode-spa/commit/30e16dea7803d88dfed85240bef4b341798121e0))
* added pipe install ([6da3b25](https://github.com/Ditmar/leetcode-spa/commit/6da3b2560911402a51ccf47047e18d79da52e402))
* added release process ([0476d2c](https://github.com/Ditmar/leetcode-spa/commit/0476d2cda7c3040db25600a6a0305503cef60376))
* added resolver ([4dd914a](https://github.com/Ditmar/leetcode-spa/commit/4dd914ac2ebdf62255d92fedd2f3f4b7ab117770))
* added stale review ([ad6b282](https://github.com/Ditmar/leetcode-spa/commit/ad6b2822e17cb54271f94548738adc0c3275afbf))
* added storybook ([ef0170f](https://github.com/Ditmar/leetcode-spa/commit/ef0170f1431f6a95759f4864341ae4fe19ba15e1))
* added testing un button component ([#180](https://github.com/Ditmar/leetcode-spa/issues/180)) ([7682a94](https://github.com/Ditmar/leetcode-spa/commit/7682a94da7102e101813e4a7c8ca09ee896649ec))
* added workflow dispatch ([8e595b7](https://github.com/Ditmar/leetcode-spa/commit/8e595b700c147f62766e9c5ae4f36be87cc83d50))
* **badge:** add Badge MUI CDD implementatio ([#230](https://github.com/Ditmar/leetcode-spa/issues/230)) ([e8e640e](https://github.com/Ditmar/leetcode-spa/commit/e8e640ed9da1e08c273ab3e66059592526eb15b4))
* config vscode for prettier ([77b601e](https://github.com/Ditmar/leetcode-spa/commit/77b601e50549b2b1bdf93a4c5acb9c90b88762da))
* CountdownTimer component (ready for review) ([de645b4](https://github.com/Ditmar/leetcode-spa/commit/de645b4420f521a0aaba10b99dc3e4f7e8af146b))
* create CDD compoment Collapsible using the code documentation ([#220](https://github.com/Ditmar/leetcode-spa/issues/220)) ([17988f6](https://github.com/Ditmar/leetcode-spa/commit/17988f6c2b5128f1f1f60260c7464b5bdfb4248d))
* create CDD component Chart using the code documentacion ([#222](https://github.com/Ditmar/leetcode-spa/issues/222)) ([1c53a36](https://github.com/Ditmar/leetcode-spa/commit/1c53a36e39e35e1a4085fb7846495bf20ef1cec2))
* create CDD component Command [#186](https://github.com/Ditmar/leetcode-spa/issues/186) ([#219](https://github.com/Ditmar/leetcode-spa/issues/219)) ([aade05e](https://github.com/Ditmar/leetcode-spa/commit/aade05e40cba7f526d0378e80f13b2d02107f899))
* create CDD component DropdownMenu using the code documentation ([#215](https://github.com/Ditmar/leetcode-spa/issues/215)) ([0558e9d](https://github.com/Ditmar/leetcode-spa/commit/0558e9d86744984f851730ed7d5510501a138545))
* create CDD component Input using the code documentation ([#212](https://github.com/Ditmar/leetcode-spa/issues/212)) ([0b3b136](https://github.com/Ditmar/leetcode-spa/commit/0b3b13668164a62be7b499f09a8b86d112ad17fd))
* enhace pipelines and added dockerfile build an publish ([#283](https://github.com/Ditmar/leetcode-spa/issues/283)) ([daee3b9](https://github.com/Ditmar/leetcode-spa/commit/daee3b93a0e5f86afb003bcb2f371bba1de4bc37))
* eslin config ([fa9cd66](https://github.com/Ditmar/leetcode-spa/commit/fa9cd66705b496e2b18ce7876a53ad0297044d50))
* fix ci ([8c89163](https://github.com/Ditmar/leetcode-spa/commit/8c891631be9f3a35ed7d10c9eaa21f5867b27b93))
* fix order for prettier ([e039510](https://github.com/Ditmar/leetcode-spa/commit/e03951049376420666428e46122c8f33b8952b2d))
* fix rebase ([896d88e](https://github.com/Ditmar/leetcode-spa/commit/896d88e6dcff6419e9e457b02e7a2d5de29b78aa))
* fix ssr ([b9b2c8b](https://github.com/Ditmar/leetcode-spa/commit/b9b2c8b5c60ad56dcbc59f7931beace424ecc727))
* fix storybook ([42cd29c](https://github.com/Ditmar/leetcode-spa/commit/42cd29c44b851470d960dedf8bfeff991ce59b19))
* implement responsive menubar with MUI and CDD architecture ([#208](https://github.com/Ditmar/leetcode-spa/issues/208)) ([b6b848c](https://github.com/Ditmar/leetcode-spa/commit/b6b848c06d76c803fc6f1b1457675947f55d4418))
* new components ([982e2e7](https://github.com/Ditmar/leetcode-spa/commit/982e2e7117d3956b2d5a892827db19e64d21d029))
* stale pr ([63b1b94](https://github.com/Ditmar/leetcode-spa/commit/63b1b940e82154d14e6a3bf70cfc03305e64f725))
* test ci ([4de53a9](https://github.com/Ditmar/leetcode-spa/commit/4de53a9436a396b330e99017a6d04506f83e869d))
* upate ci ([9394273](https://github.com/Ditmar/leetcode-spa/commit/93942732d72e62b71ad524ef03e25112775599f8))
* upate ci ([db15774](https://github.com/Ditmar/leetcode-spa/commit/db1577477ec9845afbdabf767acc70a51af0f0ee))
* upate ci ([3231d51](https://github.com/Ditmar/leetcode-spa/commit/3231d515a41c744742b22a793677996cd58ab712))
* upate ci ([42c427f](https://github.com/Ditmar/leetcode-spa/commit/42c427f7d8cf539bd5bb5e61c9e67435c649d85a))
* update checks ([b47148f](https://github.com/Ditmar/leetcode-spa/commit/b47148f0bd4842e2e618e7e294224fdd5955dd84))
* update ci ([9be0985](https://github.com/Ditmar/leetcode-spa/commit/9be0985f9f39dad40b4a824ad192bc5bc88502da))
* update ci ([da8a21a](https://github.com/Ditmar/leetcode-spa/commit/da8a21a4a01b031baae7d1644c845edd11ea6892))
* update ci ([583d1f0](https://github.com/Ditmar/leetcode-spa/commit/583d1f0f99938a94fc759cb63df92349154e6883))
