'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');

// Override the root to run these same checks against an installed release.
const packageRoot = process.env.LODASH_TEST_ROOT || path.resolve(__dirname, '..');
const load = name => require(path.join(packageRoot, name));
const version = load('package.json').version;
const builds = {
  main: load('lodash.js'),
  minified: load('lodash.min.js'),
  core: load('core.js'),
  'core minified': load('core.min.js'),
  modular: Object.fromEntries([
    'isArrayLike', 'size', 'find', 'map', 'filter', 'forEach', 'keys',
    'template', 'fromPairs', 'unset', 'omit', 'merge', 'random'
  ].map(name => [name, load(name + '.js')]))
};

for (const [name, lodash] of Object.entries(builds)) {
  test(name + ': ordinary length properties stay object properties (#5365)', () => {
    for (const length of [0, 1, 100000]) {
      const object = { length, first: 'alpha', second: 'beta' };
      if (lodash.isArrayLike) {
        assert.equal(lodash.isArrayLike(object), false);
      }
      assert.equal(lodash.size(object), 3);
      assert.deepEqual(lodash.keys(object), ['length', 'first', 'second']);
      assert.deepEqual(lodash.map(object, value => value), [length, 'alpha', 'beta']);
      assert.deepEqual(lodash.filter(object, value => typeof value === 'string'), ['alpha', 'beta']);
      const visited = [];
      lodash.forEach(object, (value, key) => visited.push([key, value]));
      assert.deepEqual(visited, Object.entries(object));
    }
  });

  test(name + ': find visits properties instead of numeric length (#5365)', () => {
    const object = { length: 100000, first: { id: 1 }, second: { id: 2 } };
    let visits = 0;
    assert.equal(lodash.find(object, value => {
      visits++;
      return value && value.id === 2;
    }), object.second);
    assert.equal(visits, 3);
    visits = 0;
    assert.equal(lodash.find(object, () => { visits++; return false; }), undefined);
    assert.equal(visits, 3);
  });

  test(name + ': arrays, strings, arguments and typed arrays remain array-like', () => {
    const args = (function() { return arguments; }('a', 'b'));
    for (const value of [[], [1, 2], '', 'ab', new String('ab'), args, new Uint8Array([1, 2])]) {
      if (lodash.isArrayLike) {
        assert.equal(lodash.isArrayLike(value), true);
      }
      assert.equal(lodash.size(value), value.length);
    }
    if (lodash.isArrayLike) {
      for (const value of [null, undefined, 1, true, () => {}]) {
        assert.equal(lodash.isArrayLike(value), false);
      }
    }
  });

  if (lodash.VERSION) {
    test(name + ': runtime version matches the package', () => {
      assert.equal(lodash.VERSION, version);
    });
  }

  if (lodash.fromPairs) {
    test(name + ': fromPairs safely creates an own __proto__ property', () => {
      const value = { releaseCheck: true };
      const result = lodash.fromPairs([['__proto__', value], ['a', 1]]);
      assert.equal(Object.getPrototypeOf(result), Object.prototype);
      assert.equal(Object.hasOwn(result, '__proto__'), true);
      assert.equal(result.__proto__, value);
      assert.equal(result.a, 1);
    });
  }

  if (lodash.template) {
    test(name + ': template modular dependencies and imports work', () => {
      assert.equal(lodash.template('Hello <%= name %>!')({ name: 'world' }), 'Hello world!');
      assert.equal(lodash.template('<%- value %>')({ value: '<b>' }), '&lt;b&gt;');
      assert.equal(lodash.template('<%= answer() %>', {
        imports: { answer: () => 42 }
      })({}), '42');
      assert.throws(() => lodash.template('', { imports: { 'a,b': 1 } }), /Invalid `imports`/);
      const inheritedImports = Object.create({ inherited: () => 1 });
      const compiled = lodash.template('<%= typeof inherited %>', { imports: inheritedImports });
      assert.equal(compiled({}), 'undefined');
    });
  }

  if (lodash.unset) {
    test(name + ': unset and omit protect constructor and prototype traversal', () => {
      function Example() {}
      Example.prototype.releaseCheck = 1;
      const object = new Example();
      assert.equal(lodash.unset(object, 'constructor.prototype.releaseCheck'), false);
      assert.equal(lodash.unset(object, ['__proto__', 'releaseCheck']), false);
      assert.equal(lodash.unset({ prototype: Example.prototype }, 'prototype.releaseCheck'), false);
      lodash.omit(object, 'constructor.prototype.releaseCheck');
      assert.equal(Example.prototype.releaseCheck, 1);
      const safe = { a: { b: 1 } };
      assert.equal(lodash.unset(safe, 'a.b'), true);
      assert.deepEqual(safe, { a: {} });
    });
  }
}

test('FP entry points retain the length-property fix', () => {
  const object = { length: 100000, first: { id: 1 }, second: { id: 2 } };
  const fp = load('fp.js');
  assert.equal(fp.size(object), 3);
  assert.equal(fp.find(value => value && value.id === 2)(object), object.second);
  assert.deepEqual(fp.map(value => value)(object), [100000, object.first, object.second]);
  assert.equal(load('fp/size.js')(object), 3);
  assert.equal(load('fp/find.js')(value => value && value.id === 2)(object), object.second);
  assert.equal(load('fp/isArrayLike.js')(object), false);
});

test('all shipped JavaScript entry points load', () => {
  const fs = require('node:fs');
  let count = 0;
  for (const directory of ['', 'fp']) {
    for (const name of fs.readdirSync(path.join(packageRoot, directory))) {
      if (name.endsWith('.js')) {
        assert.doesNotThrow(() => load(path.join(directory, name)), name);
        count++;
      }
    }
  }
  assert.ok(count > 1000, 'checked the full modular distribution');
});
