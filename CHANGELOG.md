# Changelog

## [1.33.2](https://github.com/Endika/erregai/compare/v1.33.1...v1.33.2) (2026-12-31)


### Bug Fixes

* **deps:** bump dev dependencies to clear security advisories ([ed706f0](https://github.com/Endika/erregai/commit/ed706f014e4a3d26564b39ec73a1204d24af1527))

## [1.33.1](https://github.com/Endika/erregai/compare/v1.33.0...v1.33.1) (2026-12-19)


### Bug Fixes

* **radars:** fetch DGT radars from their new host ([585b103](https://github.com/Endika/erregai/commit/585b103097401666803d7d6f5bb02abfcc3a186c))
* **radars:** repair misplaced commas in Catalan coordinates ([032b0b2](https://github.com/Endika/erregai/commit/032b0b25203b4048371b459e02a195afd4e6c337))

## [1.33.0](https://github.com/Endika/erregai/compare/v1.32.6...v1.33.0) (2026-12-02)


### Features

* tell a failing ministry service apart from a lost connection ([6f01bf9](https://github.com/Endika/erregai/commit/6f01bf990754950a2cbfd0727d9db799532ba311))

## [1.32.6](https://github.com/Endika/erregai/compare/v1.32.5...v1.32.6) (2026-12-02)


### Bug Fixes

* fetch prices from the ministry's new host ([599fb3d](https://github.com/Endika/erregai/commit/599fb3d4a3d6291c5012e5bf7cf3e1fa93dffe5c))

## [1.32.5](https://github.com/Endika/erregai/compare/v1.32.4...v1.32.5) (2026-12-02)


### Bug Fixes

* **deps:** bump terser to 5.51.4 for CVE-2026-140012 ([5f93cf9](https://github.com/Endika/erregai/commit/5f93cf981acabd99a8a52fbd507d8f2b80e36782))

## [1.32.4](https://github.com/Endika/erregai/compare/v1.32.3...v1.32.4) (2026-12-01)


### Bug Fixes

* **deps:** bump glob override to 14 and cross-spawn to 7.1 ([8f1ff3a](https://github.com/Endika/erregai/commit/8f1ff3a7e1160a7e517a71b9b1f7094dfd183047))

## [1.32.3](https://github.com/Endika/erregai/compare/v1.32.2...v1.32.3) (2026-11-23)


### Bug Fixes

* **pwa:** precache the app again so installed apps update ([e1497f5](https://github.com/Endika/erregai/commit/e1497f55538f339a1ce209388eff92ec96deba21))

## [1.32.2](https://github.com/Endika/erregai/compare/v1.32.1...v1.32.2) (2026-10-27)


### Bug Fixes

* **deps:** declare @types/node instead of relying on a transitive peer ([37addb9](https://github.com/Endika/erregai/commit/37addb961a267be6dea8d589ef2c87c4176fd0a4))

## [1.32.1](https://github.com/Endika/erregai/compare/v1.32.0...v1.32.1) (2026-10-02)


### Bug Fixes

* **deps:** bump transitive brace-expansion past GHSA quadratic expansion ([c695aaf](https://github.com/Endika/erregai/commit/c695aaf98e90b92a02e4ac51685344d5c35ebd62))
* **scripts:** read the previous radar dataset without an existsSync race ([62e2947](https://github.com/Endika/erregai/commit/62e2947f5680de8ece9ef897b29ceb2ebc131b23))

## [1.32.0](https://github.com/Endika/erregai/compare/v1.31.1...v1.32.0) (2026-10-02)


### Features

* merge List and Map on desktop and switch the map pane between stations and radars ([4ce9684](https://github.com/Endika/erregai/commit/4ce968475d7d01b13253349761a02aaf6e56085f))

## [1.31.1](https://github.com/Endika/erregai/compare/v1.31.0...v1.31.1) (2026-10-02)


### Bug Fixes

* say the radar data includes some section-control radars ([280ea1c](https://github.com/Endika/erregai/commit/280ea1cdcaae9b8cff58a1dad0f5f6a6e9811f6f))

## [1.31.0](https://github.com/Endika/erregai/compare/v1.30.0...v1.31.0) (2026-10-02)


### Features

* answer where to go with a card above the list ([ee98cd5](https://github.com/Endika/erregai/commit/ee98cd5c5399392a97bad828fdcc72e6fe96c213))
* pick the open station with the highest net saving ([6d0d886](https://github.com/Endika/erregai/commit/6d0d8864e04d5e7d5cc05473a303c10197ed3d8f))

## [1.30.0](https://github.com/Endika/erregai/compare/v1.29.0...v1.30.0) (2026-10-02)


### Features

* add PK, direction and speed limit to the bundled radars ([c1fa29e](https://github.com/Endika/erregai/commit/c1fa29e9e06fc9c151218ad9687a91b81505b959))
* show PK and direction in the radar list and the limit in the radar alert ([4ebb87e](https://github.com/Endika/erregai/commit/4ebb87e2817f510178897bafa78d8728885ed209))

## [1.29.0](https://github.com/Endika/erregai/compare/v1.28.0...v1.29.0) (2026-10-02)


### Features

* give desktop a two-pane layout with the nav in the header ([f780d4f](https://github.com/Endika/erregai/commit/f780d4fa8dd5e4930a5c940c3fa152c078be20ef))


### Bug Fixes

* resize the map whenever its container changes size ([71fc83a](https://github.com/Endika/erregai/commit/71fc83ac2947aae477d44e3f3fd9e7913fdfddc9))

## [1.28.0](https://github.com/Endika/erregai/compare/v1.27.4...v1.28.0) (2026-10-01)


### Features

* ask the fuel on the first-run screen ([dd6de04](https://github.com/Endika/erregai/commit/dd6de0412a89f617cc677e4a0fe8c32ecb994167))


### Bug Fixes

* draw the radars under the station pins on the map ([e9495f3](https://github.com/Endika/erregai/commit/e9495f3f7c3b84dc86cfd102a39530fd262bf63b))
* keep the radars above the stations on the trip map ([660ca7d](https://github.com/Endika/erregai/commit/660ca7d2f21a13198908761eee858e7676648add))
* say the app is offline even when the cached prices are fresh ([21a65c9](https://github.com/Endika/erregai/commit/21a65c96ecbec8d9a11a8dd39693cdc29afd7abb))

## [1.27.4](https://github.com/Endika/erregai/compare/v1.27.3...v1.27.4) (2026-10-01)


### Bug Fixes

* give the sort buttons their own 44px touch target ([09d8076](https://github.com/Endika/erregai/commit/09d80769dae454af7d64c116ffd8a71919f96807))
* make the header refresh a quiet icon button ([8abbc78](https://github.com/Endika/erregai/commit/8abbc78d8a31fcb46e51c6e0e0271907698341a5))
* open the station card in the list's column on wide screens ([ea33215](https://github.com/Endika/erregai/commit/ea33215b3079a4ef6a591626b9221bae3249bd8d))
* say that distances are measured in a straight line ([546f292](https://github.com/Endika/erregai/commit/546f292c05d05bda0bf80f997dadff6cf30cc19a))
* say which way each nearby radar lies ([96a63d2](https://github.com/Endika/erregai/commit/96a63d2be6a550ee405e9f040e4e03a2ecc353c0))
* show the card's address and hours in readable case under icons ([5dda901](https://github.com/Endika/erregai/commit/5dda901c822e71b98c59435b3e7766f629781394))

## [1.27.3](https://github.com/Endika/erregai/compare/v1.27.2...v1.27.3) (2026-10-01)


### Bug Fixes

* explain the location use before the first location prompt ([1d62291](https://github.com/Endika/erregai/commit/1d62291b9208f0af874fa79c4c294db5d4e36a97))
* outline the map's own controls so they hold 3:1 in dark mode ([634d679](https://github.com/Endika/erregai/commit/634d679ce4898f4752803496aa1fb8cb87630785))
* warn that opening directions pauses the trip alerts ([7b23db1](https://github.com/Endika/erregai/commit/7b23db1e9614482651817cb8758174cee150b85d))

## [1.27.2](https://github.com/Endika/erregai/compare/v1.27.1...v1.27.2) (2026-10-01)


### Bug Fixes

* fit the trip alert label on one line at 390px ([62f360e](https://github.com/Endika/erregai/commit/62f360e2868ac81286716a44e22faf466d02eb65))
* keep the map legend clear of the zoom buttons and the user's position ([c621f82](https://github.com/Endika/erregai/commit/c621f823097a4e8def2f034cbdc586e494d6caa2))
* mirror the upper price band and never call a station at the average dear ([0a13ada](https://github.com/Endika/erregai/commit/0a13ada3f9b34dda0b1cf34786eb92f4b0ca99b8))
* theme Leaflet popups, zoom buttons and attribution in dark mode ([2b5fff7](https://github.com/Endika/erregai/commit/2b5fff753a312d3cad991a3556c26f67dc7d2a41))

## [1.27.1](https://github.com/Endika/erregai/compare/v1.27.0...v1.27.1) (2026-10-01)


### Bug Fixes

* dock Stop at the foot of the trip screen and reserve the alert slot ([d67b3a2](https://github.com/Endika/erregai/commit/d67b3a27d026cd0cdda8d7f209497b1b1bbbe641))
* make the trip alert glanceable and the radar notice legible ([deaef05](https://github.com/Endika/erregai/commit/deaef05891437a0f98020c051159dc3c5650219d))
* show less on the trip screen while driving and order it by price ([795b8af](https://github.com/Endika/erregai/commit/795b8af28ff3c159537ced95346cab8942681eb9))

## [1.27.0](https://github.com/Endika/erregai/compare/v1.26.0...v1.27.0) (2026-10-01)


### Features

* add a collapsible legend to the map ([b8af30c](https://github.com/Endika/erregai/commit/b8af30cecd959d473c92f427856b025aed529573))


### Bug Fixes

* darken the map tiles in the dark theme and lift the pins that lost contrast ([db22fe9](https://github.com/Endika/erregai/commit/db22fe93b93e48387f6ec2e67879943376cb3b06))
* frame the radius on entering the map tab, with a circle and a reframe control ([7a83df2](https://github.com/Endika/erregai/commit/7a83df2c64ea3fef6fd10d2f45d4b824482448e5))

## [1.26.0](https://github.com/Endika/erregai/compare/v1.25.0...v1.26.0) (2026-10-01)


### Features

* explain the price bands in an expandable legend and show each row's gap to the average ([0788812](https://github.com/Endika/erregai/commit/0788812c9304016c5bce1ba7417bd2c06a5d622d))


### Bug Fixes

* drop fuel and sort from Settings, group shared alert controls and name every control once ([6b53c5c](https://github.com/Endika/erregai/commit/6b53c5c97fcd8653adfa79899be7c3e2c16c830b))
* drop the notice side stripe and follow the connection, refreshing once on reconnect ([21a247e](https://github.com/Endika/erregai/commit/21a247e5b81d06e3d6069a8a7b645572247960ce))

## [1.25.0](https://github.com/Endika/erregai/compare/v1.24.0...v1.25.0) (2026-10-01)


### Features

* give location and price failures a way forward with a town search and offline radars ([b0639a0](https://github.com/Endika/erregai/commit/b0639a0b71ece9be60e17da94f140fa2fc43a842))


### Bug Fixes

* band trip rows and the trip map against the shared radius reference ([72ad723](https://github.com/Endika/erregai/commit/72ad723906935dac97f7bbfb7adc925e2beba32c))
* move focus into the station card and back, and tidy the map, labels and volume ([8b788ea](https://github.com/Endika/erregai/commit/8b788ea771ac0bf1984f38f49ef77562cba19f73))

## [1.24.0](https://github.com/Endika/erregai/compare/v1.23.1...v1.24.0) (2026-10-01)


### Features

* lead the trip map towards the direction of travel ([5a2434b](https://github.com/Endika/erregai/commit/5a2434b3006dc7d3f915689fb0a89ad698fd79d1))
* show trip alerts in one glanceable slot and strip the active trip to what a glance needs ([da4e993](https://github.com/Endika/erregai/commit/da4e993a2edb5ea89a44d0e39cc30ad53a609a41))


### Bug Fixes

* drop trip fuel alerts once their station is no longer ahead ([4888ca5](https://github.com/Endika/erregai/commit/4888ca56b65e69c4781ad57f64b00a72b24da2f6))

## [1.23.1](https://github.com/Endika/erregai/compare/v1.23.0...v1.23.1) (2026-10-01)


### Bug Fixes

* band every price against the stations within your radius ([3c5dc37](https://github.com/Endika/erregai/commit/3c5dc3734ca983c86b26bf5a7582a2fb58271e53))
* lay list rows out in two lines so the brand is never truncated ([6489adb](https://github.com/Endika/erregai/commit/6489adb443e6bdc10f5855092e3b2b66dec06ae4))

## [1.23.0](https://github.com/Endika/erregai/compare/v1.22.4...v1.23.0) (2026-10-01)


### Features

* show the selected fuel in the sort bar and switch it from there ([bc87809](https://github.com/Endika/erregai/commit/bc8780932015ac04018a34afc61125936b17a78a))


### Bug Fixes

* keep trip alerts above the fold, distinct from buttons and announced once ([ff4f0e4](https://github.com/Endika/erregai/commit/ff4f0e49084daa4795a60ba89546a24838b6690b))

## [1.22.4](https://github.com/Endika/erregai/compare/v1.22.3...v1.22.4) (2026-10-01)


### Bug Fixes

* offer the radius as fixed choices, add the mid band to the legend and make toggles switches ([6d7edfd](https://github.com/Endika/erregai/commit/6d7edfd09687eb2857d4e209335ee2f4647fec33))
* reset scroll on tab change, retry location from refresh and mark the tab bar as navigation ([fa3fc04](https://github.com/Endika/erregai/commit/fa3fc04c195587f9a6ecdaf76c7705235ef59140))

## [1.22.3](https://github.com/Endika/erregai/compare/v1.22.2...v1.22.3) (2026-10-01)


### Bug Fixes

* hold trip heading through GPS jitter and show only what lies ahead ([758f82b](https://github.com/Endika/erregai/commit/758f82b30ef9d07b7ef46355f16d0b3f004669ad))

## [1.22.2](https://github.com/Endika/erregai/compare/v1.22.1...v1.22.2) (2026-10-01)


### Bug Fixes

* format prices, distances and dates for the active locale and show data age in the header ([33153b9](https://github.com/Endika/erregai/commit/33153b96a51969f419c69fc7b8c803e0d1371941))

## [1.22.1](https://github.com/Endika/erregai/compare/v1.22.0...v1.22.1) (2026-10-01)


### Bug Fixes

* make trip alerts glanceable with hazard styling, live distances and GPS status ([7c907f0](https://github.com/Endika/erregai/commit/7c907f000c5e190f82ad938d9091ed16d1146515))

## [1.22.0](https://github.com/Endika/erregai/compare/v1.21.4...v1.22.0) (2026-10-01)


### Features

* lead the station card with the chosen fuel price and directions ([8091576](https://github.com/Endika/erregai/commit/8091576f8f13a4672794c5b215b415e5c8905a19))


### Bug Fixes

* show a human offline/location error with retry instead of a false empty state ([bd96fae](https://github.com/Endika/erregai/commit/bd96fae55e1affe8871298fadd1d9de8108afbb9))

## [1.21.4](https://github.com/Endika/erregai/compare/v1.21.3...v1.21.4) (2026-09-28)


### Bug Fixes

* keep loading when IndexedDB fails and report it as a storage problem ([4e0e61f](https://github.com/Endika/erregai/commit/4e0e61f7ba71a8c67b2371f37d8facc4f9d16075))
* tell the user when a refresh fails over cached data ([ac134cc](https://github.com/Endika/erregai/commit/ac134cc985fe99172382ecd9a2ced4781000e190))

## [1.21.3](https://github.com/Endika/erregai/compare/v1.21.2...v1.21.3) (2026-09-27)


### Bug Fixes

* keep the previous radars of a source that cannot be reached ([bf0d63b](https://github.com/Endika/erregai/commit/bf0d63bc91c72f8aa9b46f697feda3c6b0fd9cb1))

## [1.21.2](https://github.com/Endika/erregai/compare/v1.21.1...v1.21.2) (2026-09-27)


### Bug Fixes

* reject malformed fuel and dataset responses instead of treating them as empty ([5e11af7](https://github.com/Endika/erregai/commit/5e11af776de9522e85521a29b1f30d8992dcfd1d))

## [1.21.1](https://github.com/Endika/erregai/compare/v1.21.0...v1.21.1) (2026-09-17)


### Bug Fixes

* **services:** validate area shape before writing the generated dataset ([c10df69](https://github.com/Endika/erregai/commit/c10df690a76aefe508417908a62c41484661dea8))

## [1.21.0](https://github.com/Endika/erregai/compare/v1.20.0...v1.21.0) (2026-09-16)


### Features

* **ci:** add CodeQL static analysis ([0a3390a](https://github.com/Endika/erregai/commit/0a3390a3ddfc540ac660e932f9f7ac48719fffff))

## [1.20.0](https://github.com/Endika/erregai/compare/v1.19.14...v1.20.0) (2026-09-16)


### Features

* **ci:** block PRs that introduce high-severity dependency advisories ([9c3b004](https://github.com/Endika/erregai/commit/9c3b004534f7ce78b0fdb23eda567512baae416b))

## [1.19.14](https://github.com/Endika/erregai/compare/v1.19.13...v1.19.14) (2026-09-08)


### Chores

* bump js-yaml in the security-npm group across 1 directory ([ac26257](https://github.com/Endika/erregai/commit/ac26257272043ebc1e7651c2d57fe83baed0592d))

## [1.19.13](https://github.com/Endika/erregai/compare/v1.19.12...v1.19.13) (2026-09-08)


### Chores

* bump vitest from 4.1.11 to 5.0.0 ([24febbe](https://github.com/Endika/erregai/commit/24febbe59e03c6167da59a351803214a51353166))

## [1.19.12](https://github.com/Endika/erregai/compare/v1.19.11...v1.19.12) (2026-09-08)


### Chores

* bump eslint from 10.9.1 to 10.10.0 ([6554963](https://github.com/Endika/erregai/commit/65549632436b79c1eae7aec8b558a42b8e6a1221))

## [1.19.11](https://github.com/Endika/erregai/compare/v1.19.10...v1.19.11) (2026-09-08)


### Chores

* bump @typescript-eslint/parser from 8.68.0 to 8.69.0 ([2f45d0f](https://github.com/Endika/erregai/commit/2f45d0fb1946afe060dcde2baf4cf559ed211552))
* bump proj4 from 2.21.0 to 2.22.0 ([12d42e0](https://github.com/Endika/erregai/commit/12d42e063733738b09faa6008e2a60772edeecbf))

## [1.19.10](https://github.com/Endika/erregai/compare/v1.19.9...v1.19.10) (2026-09-05)


### Chores

* run the four CI gates in pre-commit ([0cc68b6](https://github.com/Endika/erregai/commit/0cc68b61967d2eea5eab8b0fd6ced5d606972fab))

## [1.19.9](https://github.com/Endika/erregai/compare/v1.19.8...v1.19.9) (2026-09-05)


### Chores

* ignore the prettier reformat in git blame ([796e112](https://github.com/Endika/erregai/commit/796e11222498302336829f3bde11aaf080010925))

## [1.19.8](https://github.com/Endika/erregai/compare/v1.19.7...v1.19.8) (2026-09-05)


### Chores

* add prettier and a format:check gate ([67390ef](https://github.com/Endika/erregai/commit/67390efaa61790c8b92a60525ce021b83413a58a))

## [1.19.7](https://github.com/Endika/erregai/compare/v1.19.6...v1.19.7) (2026-09-05)


### Chores

* **ci:** extend lint and gate scripts to cover the test directory ([ad97dea](https://github.com/Endika/erregai/commit/ad97dea401ab90dee8872753068ec2ebe686447e))

## [1.19.6](https://github.com/Endika/erregai/compare/v1.19.5...v1.19.6) (2026-09-03)


### Chores

* bump @typescript-eslint/eslint-plugin from 8.67.0 to 8.68.0 ([#76](https://github.com/Endika/erregai/issues/76)) ([eaaf3bd](https://github.com/Endika/erregai/commit/eaaf3bd249556f810f2c29aaada6667a8435735b))
* bump @typescript-eslint/parser from 8.67.0 to 8.68.0 ([#75](https://github.com/Endika/erregai/issues/75)) ([a257a40](https://github.com/Endika/erregai/commit/a257a408f6db73a5dd6a7852ebaa1be2ae657fb7))
* bump browserslist in the security-npm group across 1 directory ([#78](https://github.com/Endika/erregai/issues/78)) ([87f4903](https://github.com/Endika/erregai/commit/87f4903560b2da2c1fd40f685283b7db2d9e3b20))
* bump eslint from 10.9.0 to 10.9.1 ([#77](https://github.com/Endika/erregai/issues/77)) ([5f5dbb4](https://github.com/Endika/erregai/commit/5f5dbb4aa91126b8fee0490962aa954519cdd202))
* bump fast-uri in the security-npm group across 1 directory ([#79](https://github.com/Endika/erregai/issues/79)) ([895d8b6](https://github.com/Endika/erregai/commit/895d8b6d73d8aa08958c2aea79bb31e4c4408055))
* **services:** refresh motorway service area dataset ([b8b6fee](https://github.com/Endika/erregai/commit/b8b6fee68912ef293c5fe44f357ddb0c7a11657f))

## [1.19.5](https://github.com/Endika/erregai/compare/v1.19.4...v1.19.5) (2026-09-01)


### Chores

* bump @commitlint/cli from 21.2.1 to 21.2.2 ([#67](https://github.com/Endika/erregai/issues/67)) ([cafd736](https://github.com/Endika/erregai/commit/cafd73663050c14c3cce81968b4d0c12c326e969))
* bump @commitlint/config-conventional from 21.2.0 to 21.2.2 ([#68](https://github.com/Endika/erregai/issues/68)) ([b6128c1](https://github.com/Endika/erregai/commit/b6128c1c310a156ce4a13c2310fcddefa70f4530))
* bump @typescript-eslint/eslint-plugin from 8.66.0 to 8.67.0 ([#69](https://github.com/Endika/erregai/issues/69)) ([63b160e](https://github.com/Endika/erregai/commit/63b160e1ddb036d1deabeda9fc085365654ff08c))
* bump eslint from 10.8.1 to 10.9.0 ([#72](https://github.com/Endika/erregai/issues/72)) ([5aa7bfc](https://github.com/Endika/erregai/commit/5aa7bfc62837c722cecea1b4115b575453d1954c))
* bump vite from 8.2.1 to 8.2.2 ([#70](https://github.com/Endika/erregai/issues/70)) ([b5e17a5](https://github.com/Endika/erregai/commit/b5e17a57a9cff45682f0bdf4854aaee25b833646))
* bump vitest from 4.1.10 to 4.1.11 ([#71](https://github.com/Endika/erregai/issues/71)) ([888fa9f](https://github.com/Endika/erregai/commit/888fa9fc954526cdb300b6f2e25144188220b770))
* **radars:** refresh fixed-radar dataset ([0fb3342](https://github.com/Endika/erregai/commit/0fb3342d85c6924ec06269377e4a293f8594ca90))

## [1.19.4](https://github.com/Endika/erregai/compare/v1.19.3...v1.19.4) (2026-08-15)


### Chores

* bump @typescript-eslint/eslint-plugin from 8.65.0 to 8.66.0 ([#64](https://github.com/Endika/erregai/issues/64)) ([3d8ba2b](https://github.com/Endika/erregai/commit/3d8ba2b5bc680813356ae0a72c134f56d6e62761))
* bump eslint from 10.8.0 to 10.8.1 ([#61](https://github.com/Endika/erregai/issues/61)) ([a3a6166](https://github.com/Endika/erregai/commit/a3a61664e0cfd03dcf3f76b6a84082dfc4dda651))
* bump vite from 8.2.0 to 8.2.1 ([#62](https://github.com/Endika/erregai/issues/62)) ([2f59ca4](https://github.com/Endika/erregai/commit/2f59ca434b9d2777f51fcc1890d9f24cfec1468e))
* **radars:** refresh fixed-radar dataset ([bbdc3e1](https://github.com/Endika/erregai/commit/bbdc3e16d91be2f381752ad6607e092665b1cf69))

## [1.19.3](https://github.com/Endika/erregai/compare/v1.19.2...v1.19.3) (2026-08-04)


### Chores

* bump jsdom from 29.1.1 to 30.0.1 ([#57](https://github.com/Endika/erregai/issues/57)) ([437e00d](https://github.com/Endika/erregai/commit/437e00d194544ae6343ae178fddb00577b930229))

## [1.19.2](https://github.com/Endika/erregai/compare/v1.19.1...v1.19.2) (2026-08-04)


### Chores

* bump @types/leaflet from 1.9.21 to 1.9.22 ([#58](https://github.com/Endika/erregai/issues/58)) ([85406e8](https://github.com/Endika/erregai/commit/85406e8be015d4e58958858e63a05890c84ca297))
* bump fast-uri from 3.1.3 to 3.1.5 ([#51](https://github.com/Endika/erregai/issues/51)) ([dfc2b26](https://github.com/Endika/erregai/commit/dfc2b263656529ef20efc6295627a6c4c73195c8))
* bump vite from 8.1.5 to 8.2.0 ([#56](https://github.com/Endika/erregai/issues/56)) ([510dc75](https://github.com/Endika/erregai/commit/510dc7576048140e937ffacdcce06d76e9209d49))

## [1.19.1](https://github.com/Endika/erregai/compare/v1.19.0...v1.19.1) (2026-08-04)


### Chores

* bump undici from 7.28.0 to 7.29.0 ([#53](https://github.com/Endika/erregai/issues/53)) ([eb77c31](https://github.com/Endika/erregai/commit/eb77c31cb42edeb76c48584dc7bfa53d4ae9a838))

## [1.19.0](https://github.com/Endika/erregai/compare/v1.18.1...v1.19.0) (2026-08-03)


### Features

* **map:** glyph pins for stations, radars and service areas ([#49](https://github.com/Endika/erregai/issues/49)) ([ff97e16](https://github.com/Endika/erregai/commit/ff97e16a6aa53350a5fc517e9a733472368b39a3))

## [1.18.1](https://github.com/Endika/erregai/compare/v1.18.0...v1.18.1) (2026-08-03)


### Chores

* **services:** refresh motorway service area dataset ([4e09d7a](https://github.com/Endika/erregai/commit/4e09d7aa58312ac5cd9e57849d416f46fa830d32))

## [1.18.0](https://github.com/Endika/erregai/compare/v1.17.0...v1.18.0) (2026-08-02)


### Features

* **map:** draw service areas with their opening status behind a settings toggle ([65fdb9e](https://github.com/Endika/erregai/commit/65fdb9e347131b19458019f50efaac49be2c8aa3))
* **schedule:** parse OSM opening_hours onto the same open/closed model ([52ea17a](https://github.com/Endika/erregai/commit/52ea17a6a0c78c84f96dd12d19b57aa875549fc4))


### Bug Fixes

* **audio:** keep trip alerts audible when the page is backgrounded ([5d0af26](https://github.com/Endika/erregai/commit/5d0af2632fe644b14cb403ac596f75b0bfb9a154))


### Documentation

* describe what background audio does and does not fix in trip mode ([a6ea0e5](https://github.com/Endika/erregai/commit/a6ea0e5a66c7a3df97fe3b8f4fd55585656e0e5f))
* fold the three data sections into one table-led section ([1246bfb](https://github.com/Endika/erregai/commit/1246bfbb29790decf1a9af45b80dd09cdd441194))
* merge the alert and trip mode sections into one ([d5b7a81](https://github.com/Endika/erregai/commit/d5b7a81c9138b2be51f4ba5851dc80b133f56c1f))

## [1.17.0](https://github.com/Endika/erregai/compare/v1.16.0...v1.17.0) (2026-08-02)


### Features

* **list:** flag stations that are closed or closing soon ([5421768](https://github.com/Endika/erregai/commit/54217680f332b0b691a5aa0ed3dca6ba98819453))
* **schedule:** parse Ministerio opening hours and derive open/closed status ([7368bc6](https://github.com/Endika/erregai/commit/7368bc663e09cf6eaae11c2bf25ef59cd7a52099))
* **services:** generate the motorway service area dataset from OpenStreetMap ([38dee95](https://github.com/Endika/erregai/commit/38dee95c4e3fe2c09703681fdac9b1a05e1e038e))

## [1.16.0](https://github.com/Endika/erregai/compare/v1.15.2...v1.16.0) (2026-08-01)


### Features

* **settings:** add alert volume slider and vibration fallback for alert cues ([217f67e](https://github.com/Endika/erregai/commit/217f67e599e4707a0d78745ba4a189857342c5eb))


### Bug Fixes

* **audio:** make alert cues audible with a sustained envelope and fuller timbre ([d4410c7](https://github.com/Endika/erregai/commit/d4410c750f344e46238d682cdf46decbc3a5727f))

## [1.15.2](https://github.com/Endika/erregai/compare/v1.15.1...v1.15.2) (2026-08-01)


### Chores

* bump eslint from 10.7.0 to 10.8.0 ([#38](https://github.com/Endika/erregai/issues/38)) ([b931d0c](https://github.com/Endika/erregai/commit/b931d0c15f31645c8ab46b2b1d1b55a676328a01))
* bump proj4 from 2.20.9 to 2.21.0 ([#37](https://github.com/Endika/erregai/issues/37)) ([6f19cd2](https://github.com/Endika/erregai/commit/6f19cd2d236dbc336252169d69c54d17c81c25dc))
* **radars:** refresh fixed-radar dataset ([e9511f9](https://github.com/Endika/erregai/commit/e9511f981c12dd0fce7d42125bed33e4cc56c74a))

## [1.15.1](https://github.com/Endika/erregai/compare/v1.15.0...v1.15.1) (2026-07-22)


### Chores

* bump @typescript-eslint/eslint-plugin from 8.64.0 to 8.65.0 ([#33](https://github.com/Endika/erregai/issues/33)) ([72e9811](https://github.com/Endika/erregai/commit/72e9811f2dc8e0dc003dfdec07a34e57d8a7f57a))
* bump @typescript-eslint/parser from 8.64.0 to 8.65.0 ([#32](https://github.com/Endika/erregai/issues/32)) ([512e1e6](https://github.com/Endika/erregai/commit/512e1e61ec1090cad4813d9a3a76125b967d40d1))
* bump actions/setup-node from 6 to 7 in the actions group ([d229b7d](https://github.com/Endika/erregai/commit/d229b7d9c002dadbac5b34fbb82c46b602d9c19b))
* bump vite from 8.1.4 to 8.1.5 ([#34](https://github.com/Endika/erregai/issues/34)) ([81e1bb8](https://github.com/Endika/erregai/commit/81e1bb8c44a98d89180298ba56753c9da1d18f2c))

## [1.15.0](https://github.com/Endika/erregai/compare/v1.14.0...v1.15.0) (2026-07-16)


### Features

* **settings:** show app version in the About section ([9362455](https://github.com/Endika/erregai/commit/9362455cf4368ab3c2719221e5d770a560afcd81))

## [1.14.0](https://github.com/Endika/erregai/compare/v1.13.1...v1.14.0) (2026-07-16)


### Features

* **radar:** show radars on map and browsable list outside trip alert ([177a3e1](https://github.com/Endika/erregai/commit/177a3e153156a0f5e1bf6b3faff258ac4cbce917))

## [1.13.1](https://github.com/Endika/erregai/compare/v1.13.0...v1.13.1) (2026-07-16)


### Chores

* **radars:** refresh fixed-radar dataset ([16d2161](https://github.com/Endika/erregai/commit/16d2161b9249946fb4354c5a185f334ab6b2fb02))

## [1.13.0](https://github.com/Endika/erregai/compare/v1.12.0...v1.13.0) (2026-07-16)


### Features

* **settings:** add fuel test-sound button for parity with radar ([f281863](https://github.com/Endika/erregai/commit/f2818638452bf4e54c322812cdffbe2df229648c))

## [1.12.0](https://github.com/Endika/erregai/compare/v1.11.3...v1.12.0) (2026-07-16)


### Features

* **settings:** add radar test-sound button to verify audio on device ([6ae3312](https://github.com/Endika/erregai/commit/6ae3312d26a65fc527258fd008aa2f8f3f4e6513))

## [1.11.3](https://github.com/Endika/erregai/compare/v1.11.2...v1.11.3) (2026-07-15)


### Bug Fixes

* **ui:** pin app shell to viewport so header and tab bar stay fixed on mobile ([bfe5f8f](https://github.com/Endika/erregai/commit/bfe5f8f17385f6bb91bcc81fd5ec35f614f49eac))

## [1.11.2](https://github.com/Endika/erregai/compare/v1.11.1...v1.11.2) (2026-07-15)


### Refactor

* **settings:** group controls into general, radar and fuel sections ([ce7b9dc](https://github.com/Endika/erregai/commit/ce7b9dc97e857b2514a93d0dfebca37813210e4e))

## [1.11.1](https://github.com/Endika/erregai/compare/v1.11.0...v1.11.1) (2026-07-15)


### Bug Fixes

* **trip:** unlock shared audio context on start so alerts sound on mobile ([4124e13](https://github.com/Endika/erregai/commit/4124e13545f3947f4a4c6a8ca52f49432c8034e4))

## [1.11.0](https://github.com/Endika/erregai/compare/v1.10.1...v1.11.0) (2026-07-15)


### Features

* **radars:** add Euskadi (Trafikoa) radar source ([b1c099f](https://github.com/Endika/erregai/commit/b1c099f7e1f9a56ca6ea7665a90c2082d1166315))
* **radars:** add radar alert preferences to settings ([af1fed6](https://github.com/Endika/erregai/commit/af1fed61c08af82e754d410bcaf3fc94f4a96679))
* **radars:** add radar i18n notice and README data sources ([fcdf7a4](https://github.com/Endika/erregai/commit/fcdf7a47249c234500dd56668f1a9003bfb255bf))
* **radars:** add radar selection and alert-once logic ([c55d92b](https://github.com/Endika/erregai/commit/c55d92ba7efbe5b72659ebd9f074147145ad3181))
* **radars:** add synthesized audio beep adapter for alerts ([4cae52c](https://github.com/Endika/erregai/commit/4cae52c62b6e02eed18fbc354f7737e8654783ee))
* **radars:** alert on fixed radars ahead during trip mode ([db4170f](https://github.com/Endika/erregai/commit/db4170f21ba5c9e5b900bbe2af2de4b682dcb285))
* **radars:** build-time generator merging DGT, Euskadi and Catalonia datasets ([665c3fd](https://github.com/Endika/erregai/commit/665c3fd44af5939bd719530066036e6687e820a4))
* **radars:** show fixed radars on the trip map and nearby list ([f014936](https://github.com/Endika/erregai/commit/f0149363f7acc8b95620d182a33556016aa9fd35))
* **trip:** audible proximity alert for cheap fuel stations ahead ([1c3c6d9](https://github.com/Endika/erregai/commit/1c3c6d9f627f3fedabf45ffea574db9b6a63d19e))
* **trip:** keep screen awake while trip mode is active ([50c6b34](https://github.com/Endika/erregai/commit/50c6b3498c5475a7fe7eaaee07cedc5b471c2b9e))


### Chores

* **radars:** remove unused xlsx dep and bound DGT XML section slice ([d991705](https://github.com/Endika/erregai/commit/d9917051e971cebfbe75e26b43fa67dadf06a5c6))

## [1.10.1](https://github.com/Endika/erregai/compare/v1.10.0...v1.10.1) (2026-07-14)


### Chores

* bump actions/setup-node from 6 to 7 in the actions group ([1220519](https://github.com/Endika/erregai/commit/1220519f754cd4ad7df6640530cfb45deb1f7145))

## [1.10.0](https://github.com/Endika/erregai/compare/v1.9.0...v1.10.0) (2026-07-14)


### Features

* **ui:** GPS retry, refresh spinner, colour legend + data attribution, native maps deep-link ([02f9e45](https://github.com/Endika/erregai/commit/02f9e4511d517551ba9cc47ce8f37ff96ce7a833))

## [1.9.0](https://github.com/Endika/erregai/compare/v1.8.0...v1.9.0) (2026-07-14)


### Features

* **trip:** make the trip list tappable and sortable, defaulting to distance ([ceef542](https://github.com/Endika/erregai/commit/ceef542b0032380cbb89b53da16b6c39d6576fbc))

## [1.8.0](https://github.com/Endika/erregai/compare/v1.7.0...v1.8.0) (2026-07-14)


### Features

* **ui:** surface a price/distance sort toggle above the station list ([6c6ddb7](https://github.com/Endika/erregai/commit/6c6ddb7c1879166748dc76070836fac1d6fec555))

## [1.7.0](https://github.com/Endika/erregai/compare/v1.6.1...v1.7.0) (2026-07-14)


### Features

* **ui:** map+list split view, trip list distances, and light/system/dark theme ([4a66b4f](https://github.com/Endika/erregai/commit/4a66b4f43205b446254a25394bfc7292396b663e))

## [1.6.1](https://github.com/Endika/erregai/compare/v1.6.0...v1.6.1) (2026-07-14)


### Chores

* license under MIT to match sister apps ([f72a8c9](https://github.com/Endika/erregai/commit/f72a8c9a0ebddddf3da8ded70e3f0bbd7dd39695))

## [1.6.0](https://github.com/Endika/erregai/compare/v1.5.0...v1.6.0) (2026-07-14)


### Features

* **i18n:** add catalan, basque, valencian and galician locales ([3f1d246](https://github.com/Endika/erregai/commit/3f1d2461587aa8da6949fbbaf872b6d483ebbb39))

## [1.5.0](https://github.com/Endika/erregai/compare/v1.4.0...v1.5.0) (2026-07-14)


### Features

* **pwa:** add fuel-pump favicon and regenerate app icons to match ([e42d3a3](https://github.com/Endika/erregai/commit/e42d3a35fff20a870834133ecdbe6fa9369e6f1a))

## [1.4.0](https://github.com/Endika/erregai/compare/v1.3.0...v1.4.0) (2026-07-14)


### Features

* **ui:** highlight selected station in list and map with a detail card ([36b8c4a](https://github.com/Endika/erregai/commit/36b8c4a2510173b09dc05c004feeb9cecea52604))

## [1.3.0](https://github.com/Endika/erregai/compare/v1.2.0...v1.3.0) (2026-07-14)


### Features

* **trip:** zoom the map to street level on entering trip mode ([79a1e93](https://github.com/Endika/erregai/commit/79a1e9344ee7bef10df7924e6a87d2dbff22bbd6))

## [1.2.0](https://github.com/Endika/erregai/compare/v1.1.1...v1.2.0) (2026-07-14)


### Features

* **trip:** show a follow-me map in trip mode to guide navigation ([24f0ee6](https://github.com/Endika/erregai/commit/24f0ee61439bb46d7493cafbcd252419173850a2))

## [1.1.1](https://github.com/Endika/erregai/compare/v1.1.0...v1.1.1) (2026-07-14)


### Bug Fixes

* **ui:** bound app-shell to 100dvh so header and tab bar stay visible ([cd51947](https://github.com/Endika/erregai/commit/cd51947cc27579ebf9792dfd3669f456da374f6c))

## [1.1.0](https://github.com/Endika/erregai/compare/v1.0.0...v1.1.0) (2026-07-14)


### Features

* **adapter:** indexeddb province cache with ttl ([950313a](https://github.com/Endika/erregai/commit/950313aa356279316071874a05679bb9d9ca6288))
* **adapter:** official api province client ([e414727](https://github.com/Endika/erregai/commit/e414727f13ca495b432c0162edbae257bfed1705))
* **app:** observable store with cache-then-network loader ([aa5a8be](https://github.com/Endika/erregai/commit/aa5a8be565c95d8860a9db21636ec4554082ca7f))
* **core:** fuel catalog mapping ids to api keys ([4c11558](https://github.com/Endika/erregai/commit/4c11558e3117377ee7ee34cf916486283f0c2a7e))
* **core:** geo distance, bearing and corridor helpers ([dfbe44d](https://github.com/Endika/erregai/commit/dfbe44ddc403fcdd67caf24d0299d2598559665e))
* **core:** normalize raw api station records ([64b10e6](https://github.com/Endika/erregai/commit/64b10e638df23b7d6c7c6c6206ed29b195bb6188))
* **core:** offline province bbox lookup from gps ([cc77f55](https://github.com/Endika/erregai/commit/cc77f5559ebe05805bf8121b91450de096a6ba6b))
* **core:** station price sort and percentile colour band ([7e75b05](https://github.com/Endika/erregai/commit/7e75b0504ce87df1ffafaa7465ae6b75f3301bb3))
* **core:** trip cheapest-ahead corridor selector ([0ea5e92](https://github.com/Endika/erregai/commit/0ea5e929241e73ad71d2383d015c284ea2b7c02d))
* geolocation, notification adapters and settings store ([d57ba5c](https://github.com/Endika/erregai/commit/d57ba5ce97800d32cf59579e975bb8ca01b791fc))
* **i18n:** spanish and english locales ([7422a77](https://github.com/Endika/erregai/commit/7422a77d3d3a9f812fc06372526fc73edb126b5a))
* **trip:** foreground trip mode with cheapest-ahead alerts ([91dd986](https://github.com/Endika/erregai/commit/91dd986997d0e67e62e2178aec7e6fdd1efa6f46))
* **ui:** leaflet map with colour-coded station markers ([266df7f](https://github.com/Endika/erregai/commit/266df7ff11b79a1424a773abe6d5657a9cf4f164))
* **ui:** station list, detail and settings views ([30c4a92](https://github.com/Endika/erregai/commit/30c4a92e9880eea09e8e81c6fc95255de9d11a30))


### Bug Fixes

* **app:** do not clear load error when a sibling province succeeds ([328e74e](https://github.com/Endika/erregai/commit/328e74ed3b4a2e4a3da838f167f026ba8b503d78))
* **core:** reject out-of-Spain outlier stations in province bbox generation ([c91951b](https://github.com/Endika/erregai/commit/c91951be6735250133170ac0c74a55a2c8a5f3b5))


### Refactor

* radius-filter list/map, single-pass band thresholds, live locale selector, drop dead code ([0e8b5a4](https://github.com/Endika/erregai/commit/0e8b5a45b32b825b2d90cf6f6dfcfb618235f435))


### Chores

* initial commit ([46c757f](https://github.com/Endika/erregai/commit/46c757fe46e22c824bf162b1dfb26f9f44b8423b))
* pwa runtime caching, readme, pages and release-please ([5ee50ae](https://github.com/Endika/erregai/commit/5ee50aee1261cd62191290978177a494951d1157))
* scaffold vite ts pwa project ([0f9fda4](https://github.com/Endika/erregai/commit/0f9fda4d6a70a5a4f283bb005da27e3f2515ffcd))
