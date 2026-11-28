# highlightjs-raku &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-raku/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-raku.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-raku)

This repository contains a highlight.js plugin for the [Raku language](https://raku.org/).

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-raku
```

Then register the language under the name `raku`:

```javascript
import hljs from "highlight.js";
import hljsDefineRaku from "@exercism/highlightjs-raku";

hljs.registerLanguage("raku", hljsDefineRaku);
```

The grammar uses no regex lookbehind, so it loads in every browser that highlight.js supports.

## Tests

To run the tests, run:

```shell
bun test
```

Each file in `test/markup` is some Raku code, and the `.expected` file next to it is the HTML that highlight.js should produce from it.
The `solution-*` files are example solutions from the [Exercism Raku track](https://github.com/exercism/raku).

To check the grammar against every example solution in a checkout of the Raku track, run:

```shell
bun bin/render-solutions path/to/raku path/to/output-dir
```

It reports any solution with an illegal match or with text that changed while highlighting. It lists the words given each highlight.js scope, so a word with the wrong colour stands out, and writes each solution's HTML to the output directory.

## Publish on NPM

To publish the package, run:

```shell
bun publish
```

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) that shows some highlighted Raku code.

## Credits

This grammar was written from the [Raku documentation](https://docs.raku.org/).

An earlier, unfinished grammar, [highlightjs/highlightjs-raku](https://github.com/highlightjs/highlightjs-raku) by Richard Hainsworth (finanalyst) and contributors, was used as a reference for which Raku words to highlight.
That grammar is licensed under the [Artistic License 2.0](https://github.com/highlightjs/highlightjs-raku/blob/main/LICENSE).
No code was copied from it, and the word lists here were compiled again from the Raku documentation, so this package is licensed under the MIT licence.
