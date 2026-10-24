# @kineviz/lodash v4.18.1

Based on [Lodash 4.18.1](https://github.com/lodash/lodash/releases/tag/4.18.1),
with the [#5365](https://github.com/lodash/lodash/issues/5365) fix retained:
ordinary objects with a numeric `length` property are treated as objects by
`isArrayLike` and collection methods, including `size` and `find`.

The [Lodash](https://lodash.com/) library exported as [Node.js](https://nodejs.org/) modules.

## Installation

Using npm:
```shell
$ npm i -g npm
$ npm i --save @kineviz/lodash
```

In Node.js:
```js
// Load the full build.
var _ = require('@kineviz/lodash');
// Load the core build.
var _ = require('@kineviz/lodash/core');
// Load the FP build for immutable auto-curried iteratee-first data-last methods.
var fp = require('@kineviz/lodash/fp');

// Load method categories.
var array = require('@kineviz/lodash/array');
var object = require('@kineviz/lodash/fp/object');

// Cherry-pick methods for smaller browserify/rollup/webpack bundles.
var at = require('@kineviz/lodash/at');
var curryN = require('@kineviz/lodash/fp/curryN');
```

See the [package source](https://github.com/lodash/lodash/tree/4.18.1-npm) for more details.

**Note:**<br>
Install [n_](https://www.npmjs.com/package/n_) for Lodash use in the Node.js < 6 REPL.

## Support

Tested in Chrome 74-75, Firefox 66-67, IE 11, Edge 18, Safari 11-12, & Node.js 8-12.<br>
Automated [browser](https://saucelabs.com/u/lodash) & [CI](https://travis-ci.org/lodash/lodash/) test runs are available.
