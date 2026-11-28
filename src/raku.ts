/*
Language: Raku
Description: A multi-paradigm language in the Perl family, formerly known as Perl 6
Category: scripting
Author: Exercism
Website: https://raku.org/
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

// Raku names can hold a hyphen or an apostrophe, as long as a letter follows
// it: `grains-on-square` and `isn't` are single names, but `$n-1` is `$n - 1`.
const IDENT = "[A-Za-z_]\\w*(?:['-][A-Za-z_]\\w*)*";

// Stops a word list from matching the start of a longer name, so `if` doesn't
// match inside `if-only`.
const END_OF_NAME = "(?![\\w]|['-][A-Za-z_])";

const escapeRegex = (s: string): string =>
  s.replace(/[-[\]{}()*+?.,\\^$|#/]/g, "\\$&");

const anyOf = (words: string[]): RegExp =>
  new RegExp(`\\b(?:${words.map(escapeRegex).join("|")})${END_OF_NAME}`);

// Words from https://docs.raku.org/language/syntax,
// https://docs.raku.org/language/control and
// https://docs.raku.org/language/phasers.
const KEYWORDS = [
  // Control flow.
  "if", "elsif", "else", "unless", "with", "orwith|10", "without|5",
  "for", "loop", "repeat", "while", "until", "given|3", "when", "default",
  "do", "gather|5", "take|2", "next", "last", "redo", "return", "proceed",
  "succeed", "fail", "die", "try", "react|5", "whenever|5", "supply|3", "start",
  "await", "once", "quietly", "lazy", "eager", "hyper", "race", "sink",
  // Declarators and traits.
  "my", "our", "has|3", "state", "let", "temp", "constant", "anon", "augment",
  "supersede", "unit|5", "module", "class", "role|3", "grammar|5", "package",
  "knowhow", "enum", "subset|5", "sub", "method|2", "submethod|10", "multi|5", "proto|5",
  "only", "token|3", "rule", "regex", "macro", "is", "does|5", "but", "where|3", "of",
  "returns", "handles", "trusts", "also", "use", "require", "need", "import",
  "no",
  // Phasers.
  "BEGIN", "CHECK", "INIT", "END", "ENTER", "LEAVE", "KEEP", "UNDO", "FIRST",
  "NEXT", "LAST", "PRE", "POST", "CATCH", "CONTROL", "QUIT", "CLOSE",
  "COMPOSE", "DOC",
  // Operators written as words.
  "and", "andthen|5", "or", "orelse|5", "notandthen", "xor", "not", "so", "div",
  "mod", "gcd", "lcm", "x", "xx", "cmp", "leg|5", "eq", "ne", "lt", "le", "gt",
  "ge", "eqv|5", "before", "after", "ff", "fff", "Z", "X",
];

// A number after `|` is how strongly the word suggests Raku, which helps
// highlight.js tell Raku from Perl when it has to guess the language.
const bare = (words: string[]): string[] => words.map((w) => w.split("|")[0]);

// Kebab-case keywords can't go in the keyword list, which only sees simple
// names.
const KEBAB_KEYWORDS = ["return-rw", "MONKEY-SEE-NO-EVAL", "MONKEY-TYPING"];

const LITERALS = [
  "True", "False", "Nil", "Empty", "Inf", "NaN", "Less", "Same", "More",
  "pi", "tau",
];

// Types from https://docs.raku.org/type.
const TYPES = [
  "Mu", "Any", "Cool", "Junction", "Whatever", "WhateverCode", "HyperWhatever",
  "Numeric", "Real", "Int", "UInt", "Num", "Rat", "FatRat", "Rational",
  "Complex", "Bool", "Str", "Stringy", "Uni", "NFC", "NFD", "NFKC", "NFKD",
  "Allomorph", "IntStr", "NumStr", "RatStr", "ComplexStr",
  "Positional", "Associative", "Iterable", "Iterator", "PositionalBindFailover",
  "List", "Array", "Seq", "Slip", "Range", "Hash", "Map", "Pair", "Set",
  "SetHash", "Bag", "BagHash", "Mix", "MixHash", "QuantHash", "Setty", "Baggy",
  "Mixy", "Buf", "Blob", "Capture", "Signature", "Parameter",
  "Code", "Block", "Callable", "Routine", "Sub", "Method", "Submethod",
  "Macro", "Regex", "Match", "Grammar", "Attribute", "Variable", "Label",
  "Exception", "Failure", "Backtrace", "Promise", "Supply", "Supplier",
  "Channel", "Thread", "Lock", "Semaphore", "Scheduler", "Tap",
  "Proc", "IO", "Date", "DateTime", "Dateish", "Duration", "Instant",
  "Version", "Order", "Endian", "Enumeration", "Distribution", "Stash",
  "ObjAt", "ValueObjAt", "Proxy", "Kernel", "Encoding", "Collation",
  "int", "int8", "int16", "int32", "int64", "uint", "uint8", "uint16",
  "uint32", "uint64", "num", "num32", "num64", "str", "atomicint",
  "buf8", "buf16", "buf32", "buf64", "blob8", "blob16", "blob32", "blob64",
  "utf8",
];

// Subroutines from https://docs.raku.org/type/independent-routines and the
// Test module, which every Exercism test file uses.
const BUILT_INS = [
  "say", "put", "print", "note", "dd", "printf", "sprintf", "warn", "exit",
  "sleep", "slurp", "spurt", "lines", "words", "get", "getc", "prompt", "open",
  "close", "run", "shell", "chdir", "mkdir", "rmdir", "unlink", "dir",
  "map", "grep", "sort", "first", "reverse", "join", "elems", "sum", "min",
  "max", "minmax", "abs", "sqrt", "floor", "ceiling", "round", "truncate",
  "rand", "roll", "pick", "push", "pop", "shift", "unshift", "append",
  "prepend", "splice", "keys", "values", "kv", "pairs", "antipairs", "flat",
  "zip", "roundrobin", "cross", "unique", "squish", "repeated", "reduce",
  "produce", "classify", "categorize", "comb", "split", "chars", "uc", "lc",
  "tc", "fc", "tclc", "wordcase", "chomp", "chop", "trim", "substr", "index",
  "rindex", "indices", "fmt", "ord", "chr", "ords", "chrs", "flip", "exp",
  "log", "log10", "log2", "sin", "cos", "tan", "atan2", "expmod", "defined",
  "undefine", "EVAL", "callsame", "nextsame", "callwith", "nextwith",
  "samewith", "nextcallee", "lastcall", "now", "time", "item", "list", "cache",
  "hash", "set", "bag", "mix", "any", "all", "one", "none", "succ", "pred",
  "emit", "done", "make", "made", "slip", "self", "new", "bless", "WHAT", "WHO", "HOW", "WHY",
  "WHICH", "WHERE", "VAR",
  // Test.
  "plan", "ok", "nok", "is", "isnt", "like", "unlike", "pass", "flunk", "skip",
  "todo", "diag", "subtest",
];

const KEBAB_BUILT_INS = [
  "is-deeply", "is-approx", "cmp-ok", "isa-ok", "does-ok", "can-ok", "dies-ok",
  "lives-ok", "eval-dies-ok", "eval-lives-ok", "throws-like", "fails-like",
  "skip-rest", "done-testing", "bail-out", "use-ok",
  "is-prime", "starts-with", "ends-with", "trim-leading", "trim-trailing",
  "parse-base", "polymod", "new-from-pairs", "full-barrier",
];

// The brackets that Raku accepts around quoted text, comments and regexes.
const BRACKETS: [string, string][] = [
  ["(", ")"], ["[", "]"], ["{", "}"], ["<", ">"], ["«", "»"], ["「", "」"], ["｢", "｣"],
];

export default function (hljs: HLJSApi): Language {
  const KEYWORD_SET = {
    $pattern: /[A-Za-z_]\w*/,
    keyword: KEYWORDS,
    literal: LITERALS,
    type: TYPES,
    built_in: BUILT_INS.filter((b) => !bare(KEYWORDS).includes(b) && b !== "self"),
    "variable.language": ["self"],
  };

  // Code is everything that can appear outside a string or comment. Strings
  // hold code inside `{ }`, and regexes do too, so it is filled in at the end.
  const CODE: Mode[] = [];

  // A `{ }` block that balances the braces inside it, used where code sits
  // inside a string or a regex.
  const CODE_BLOCK: Mode = {
    begin: /\{/,
    end: /\}/,
    keywords: KEYWORD_SET,
    contains: CODE,
    relevance: 0,
  };

  const INTERPOLATED_BLOCK: Mode = { ...CODE_BLOCK, scope: "subst" };

  const ESCAPE: Mode = {
    scope: "char.escape",
    match: /\\(?:[xo]\[[^\]\n]*\]|c\[[^\]\n]*\]|x[0-9a-fA-F]+|o[0-7]+|[\s\S])/,
    relevance: 0,
  };

  const LITERAL_ESCAPE: Mode = { match: /\\[\\'"]/, relevance: 0 };

  // Sigils are `$ @ % &`. Twigils after them say where the variable lives:
  // `$!name` is an attribute, `$*OUT` a dynamic variable, `$^a` a placeholder.
  const VARIABLE: Mode = {
    scope: "variable",
    relevance: 0,
    variants: [
      { match: /&(?:infix|prefix|postfix|circumfix|postcircumfix):<[^>\n]+>/ },
      { match: new RegExp(`[$@%&][*!?.^:=~]${IDENT}`), relevance: 3 },
      { match: new RegExp(`[$@%&]${IDENT}`), relevance: 1 },
      { match: /\$<[\w'-]+>/ },
      { match: /\$\d+/ },
      { match: /\$[\/!¢]/ },
    ],
  };

  // `&` after a name is the junction operator, as in `Red&Blue`, so the
  // name is matched first to stop `&Blue` being read as a variable.
  const BEFORE_JUNCTION: Mode = {
    match: new RegExp(`${IDENT}(?=&[A-Za-z_])`),
    relevance: 0,
  };

  // Lines that only Raku has, which help highlight.js tell it from Perl.
  const RAKU_ONLY: Mode = {
    scope: "keyword",
    relevance: 10,
    variants: [
      { match: /\bis\s+export\b/ },
      // Other common traits, such as `is rw` and `is copy`.
      {
        match: /\bis\s+(?:rw|copy|raw|readonly|required|default|pure|cached|nodal|equiv|tighter|looser|assoc|DEPRECATED)\b/,
        relevance: 3,
      },
      { match: /\bunit(?=\s+(?:module|class|role|grammar)\b)/ },
    ],
  };

  // Inside "double quotes", `$x` always interpolates, but `@x`, `%x` and `&x`
  // interpolate only when a subscript or call follows them, so an email
  // address stays plain text.
  const INTERPOLATION: Mode[] = [
    {
      scope: "variable",
      relevance: 0,
      variants: [
        { match: new RegExp(`\\$(?:[*!?.^:=~])?${IDENT}`) },
        { match: new RegExp(`[@%&](?:[*!?.^:=~])?${IDENT}(?=[\\[{<(])`) },
        { match: /\$<[\w'-]+>/ },
        { match: /\$\d+/ },
        { match: /\$[\/!¢]/ },
      ],
    },
    INTERPOLATED_BLOCK,
  ];

  // Brackets of the same kind nest inside quoted text, so `q{ a {b} c }` ends
  // at the last brace.
  const nested = (open: string, close: string, contains: Mode[]): Mode => {
    const mode: Mode = {
      begin: escapeRegex(open),
      end: escapeRegex(close),
      relevance: 0,
      contains: [],
    };
    mode.contains = [...contains, mode];
    return mode;
  };

  // `q`, `qq`, `Q`, `qw`, `qqw` and friends, with optional adverbs such as
  // `:x` or `:to`, followed by a bracket or another delimiter.
  const quoteVariants = (prefix: string, contains: Mode[]): Mode[] => [
    ...BRACKETS.filter(([open]) => open !== "(").map(([open, close]) => ({
      begin: new RegExp(prefix + escapeRegex(open)),
      end: escapeRegex(close),
      contains: [...contains, nested(open, close, contains)],
    })),
    ...["/", "|", "!", "'", '"'].map((delimiter) => ({
      begin: new RegExp(prefix + escapeRegex(delimiter)),
      end: escapeRegex(delimiter),
      contains,
    })),
  ];

  const ADVERBS = "(?::!?\\w+(?:\\([^)\\n]*\\))?)*";

  const QUOTE: Mode = {
    scope: "string",
    relevance: 0,
    variants: [
      ...quoteVariants(`\\bqq(?:ww?|x)?${ADVERBS}`, [ESCAPE, ...INTERPOLATION]),
      ...quoteVariants(`\\bq(?:ww?|x)?${ADVERBS}`, [LITERAL_ESCAPE]),
      ...quoteVariants(`\\bQ${ADVERBS}`, []),
    ],
  };

  // A heredoc, such as `q:to/END/`, starts its text on the next line and ends
  // at a line holding only `END`. The rest of the first line is still code.
  let heredocTerminator = "";
  const heredoc = (prefix: string, contains: Mode[]): Mode => ({
    begin: new RegExp(
      `${prefix}(?:\\s*:!?\\w+)*?\\s*:(?:to|heredoc)${ADVERBS}\\s*(?:/([^/\\n]+)/|<([^>\\n]+)>|'([^'\\n]+)'|"([^"\\n]+)")`,
    ),
    beginScope: "string",
    "on:begin": (match: RegExpMatchArray) => {
      heredocTerminator = match[1] ?? match[2] ?? match[3] ?? match[4];
    },
    end: /$/,
    keywords: KEYWORD_SET,
    contains: CODE,
    starts: {
      scope: "string",
      end: /^[ \t]*(\S+)[ \t]*$/,
      "on:end": (match: RegExpMatchArray, response: any) => {
        if (match[1] !== heredocTerminator) response.ignoreMatch();
      },
      contains,
    },
  });

  const HEREDOC: Mode = {
    relevance: 10,
    variants: [
      heredoc("\\bqq", [ESCAPE, ...INTERPOLATION]),
      heredoc("\\b[qQ]", []),
    ],
  };

  const STRING: Mode = {
    scope: "string",
    relevance: 1,
    variants: [
      { begin: /"/, end: /"/, contains: [ESCAPE, ...INTERPOLATION] },
      { begin: /“/, end: /”/, contains: [ESCAPE, ...INTERPOLATION] },
      { begin: /'/, end: /'/, contains: [LITERAL_ESCAPE] },
      { begin: /‘/, end: /’/, contains: [LITERAL_ESCAPE] },
      { begin: /「/, end: /」/ },
      { begin: /｢/, end: /｣/ },
      // Word lists, which also serve as hash subscripts: `<a b c>` and
      // `%h<key>`. A `<` followed by a space or `=` is a comparison.
      { match: /<(?![\s=<>])(?!->)[^<>\n]*>/ },
      // `«a $b»` and `<<a $b>>` interpolate. Without a word inside, these
      // brackets are hyper operators such as `«+»`.
      {
        begin: /«(?=[^«»\n]*[\w'"$][^«»\n]*»)/,
        end: /»/,
        contains: INTERPOLATION,
        relevance: 5,
      },
      {
        begin: /<<(?=[^<>\n]*[\w'"$][^<>\n]*>>)/,
        end: />>/,
        contains: INTERPOLATION,
      },
    ],
  };

  // Comments: `# line`, `` #`( embedded ) ``, and the declarator comments
  // `#| before` and `#= after`, which may also use brackets.
  const bracketComments = (prefix: string): Mode[] =>
    BRACKETS.flatMap(([open, close]) => [
      hljs.COMMENT(
        prefix + escapeRegex(open + open),
        escapeRegex(close + close),
        { relevance: 0 },
      ),
      hljs.COMMENT(prefix + escapeRegex(open), escapeRegex(close), {
        relevance: 0,
        contains: [nested(open, close, [])],
      }),
    ]);

  const COMMENT: Mode = {
    variants: [
      ...bracketComments("#`"),
      ...bracketComments("#[|=]"),
      hljs.COMMENT(/#/, /$/, { relevance: 0 }),
    ],
  };

  // Pod documentation: `=begin name` to `=end name`, `=finish` to the end of
  // the file, and paragraph blocks such as `=head1` and `=for` up to the next
  // blank line.
  const POD: Mode = {
    scope: "comment",
    relevance: 10,
    variants: [
      hljs.END_SAME_AS_BEGIN({
        begin: /^[ \t]*=begin[ \t]+(\S+)/,
        end: /^[ \t]*=end[ \t]+(\S+).*$/,
      }),
      { begin: /^[ \t]*=finish\b/, end: /\b\B/ },
      { begin: /^[ \t]*=[A-Za-z]\w*/, end: /^[ \t]*$/ },
    ],
  };

  // Regexes: `rx/ /`, `m/ /`, `/ /`, and the bodies of `token`, `rule` and
  // `regex` declarations.
  const REGEX_CONTENTS: Mode[] = [];
  const CHARACTER_CLASS: Mode = {
    begin: /<[-+!?]?(?=\[)/,
    end: />/,
    relevance: 0,
    contains: [
      { begin: /\[/, end: /\]/, contains: [{ match: /\\[\s\S]/ }], relevance: 0 },
    ],
  };
  REGEX_CONTENTS.push(
    { match: /\\[\s\S]/, relevance: 0 },
    CHARACTER_CLASS,
    { scope: "string", begin: /'/, end: /'/, contains: [LITERAL_ESCAPE], relevance: 0 },
    { scope: "string", begin: /"/, end: /"/, contains: [ESCAPE, ...INTERPOLATION], relevance: 0 },
    hljs.COMMENT(/#/, /$/, { relevance: 0 }),
    CODE_BLOCK,
    // `$/` and `$!` are left out, because `$` ends a line in a regex.
    {
      scope: "variable",
      relevance: 0,
      variants: [
        { match: new RegExp(`[$@%&](?:[*!?.^:=~])?${IDENT}`) },
        { match: /\$<[\w'-]+>/ },
        { match: /\$\d+/ },
      ],
    },
    { begin: /\[/, end: /\]/, contains: REGEX_CONTENTS, relevance: 0 },
    { begin: /\(/, end: /\)/, contains: REGEX_CONTENTS, relevance: 0 },
  );

  const regexVariants = (prefix: string): Mode[] => [
    { begin: new RegExp(`${prefix}/`), end: /\// },
    { begin: new RegExp(`${prefix}\\{`), end: /\}/ },
    { begin: new RegExp(`${prefix}\\[`), end: /\]/ },
    { begin: new RegExp(`${prefix}!`), end: /!/ },
    { begin: new RegExp(`${prefix}\\|`), end: /\|/ },
  ];

  const QUOTED_REGEX: Mode = {
    scope: "regexp",
    contains: REGEX_CONTENTS,
    relevance: 0,
    variants: [
      // `s/old/new/` and `tr/abc/xyz/` have a second part, which is text.
      {
        begin: new RegExp(`\\b(?:s|S)${ADVERBS}/`),
        end: /\//,
        starts: {
          scope: "string",
          end: /\//,
          contains: [ESCAPE, ...INTERPOLATION],
        },
      },
      {
        begin: new RegExp(`\\b(?:tr|TR)${ADVERBS}/`),
        end: /\//,
        starts: { scope: "string", end: /\// },
      },
      ...regexVariants(`\\b(?:rx|m|s|S)${ADVERBS}`),
    ],
  };

  // A bare `/ /` is a regex where a value is expected, and division
  // elsewhere. These are the places where a value is expected.
  const BARE_REGEX: Mode = {
    begin:
      /(?:[(,=:{[|!^&]|~~|\b(?:when|if|unless|elsif|where|grep|first|split|comb|match|subst|so|not|and|or|return)\b)\s*(?=\/[^/])/,
    keywords: KEYWORD_SET,
    relevance: 0,
    contains: [
      {
        scope: "regexp",
        begin: /\//,
        end: /\//,
        contains: REGEX_CONTENTS,
        relevance: 0,
      },
    ],
  };

  // A routine name may be private (`!name`) or a meta-method (`^name`), and
  // an operator is named like `infix:<+>`.
  const ROUTINE_NAME = `[!^]?${IDENT}(?::<[^>\\n]*>|:«[^»\\n]*»)?`;
  const SPACE = /\s+/;

  const REGEX_DECLARATION: Mode = {
    variants: [
      {
        begin: [/\b(?:token|rule|regex)/, SPACE, new RegExp(ROUTINE_NAME)],
        beginScope: { 1: "keyword", 3: "title.function" },
      },
      { begin: /\b(?:token|rule|regex)(?=\s*\{)/, beginScope: "keyword" },
    ],
    end: /;/,
    keywords: KEYWORD_SET,
    relevance: 5,
    contains: [
      {
        scope: "regexp",
        begin: /\{/,
        end: /\}/,
        endsParent: true,
        contains: REGEX_CONTENTS,
        relevance: 0,
      },
      VARIABLE,
    ],
  };

  const DECLARATION: Mode = {
    relevance: 0,
    variants: [
      {
        begin: [/\b(?:sub|method|submethod|macro)/, SPACE, new RegExp(ROUTINE_NAME)],
        beginScope: { 1: "keyword", 3: "title.function" },
      },
      // `multi name` and `proto name`, without a `sub` or `method` between.
      {
        begin: [
          /\b(?:multi|proto|only)/,
          SPACE,
          new RegExp(`(?!(?:sub|method|submethod|token|rule|regex)\\b)${ROUTINE_NAME}`),
        ],
        beginScope: { 1: "keyword", 3: "title.function" },
        relevance: 5,
      },
      {
        begin: [
          /\b(?:class|role|grammar|module|package|knowhow|enum|subset)/,
          SPACE,
          new RegExp(`${IDENT}(?:::${IDENT})*`),
        ],
        beginScope: { 1: "keyword", 3: "title.class" },
      },
    ],
  };

  const TYPE: Mode = {
    scope: "type",
    relevance: 0,
    variants: [
      // Type smileys: `Int:D` must be defined, `Int:U` undefined.
      { match: new RegExp(`(?:::\\?)?${IDENT}(?:::${IDENT})*:[DU_]\\b`), relevance: 5 },
      { match: new RegExp(`\\b[A-Z]\\w*(?:::${IDENT})+`) },
      { match: /::\?[A-Z]+/ },
    ],
  };

  const NUMBER: Mode = {
    scope: "number",
    relevance: 0,
    variants: [
      { match: /\b0x[0-9a-fA-F](?:_?[0-9a-fA-F])*\b/ },
      { match: /\b0o[0-7](?:_?[0-7])*\b/ },
      { match: /\b0b[01](?:_?[01])*\b/ },
      { match: /\b0d\d(?:_?\d)*\b/ },
      // Radix numbers, such as `:16<FF>`.
      { match: /:\d+<[0-9A-Za-z_.]+>/ },
      { match: /\b\d(?:_?\d)*(?:\.\d(?:_?\d)*)?(?:[eE][-+]?\d(?:_?\d)*)?i?\b/ },
      { match: /∞/ },
    ],
  };

  // Named arguments and adverbs: `:name`, `:!name` and `:name(value)`.
  const COLON_PAIR: Mode = {
    scope: "symbol",
    match: new RegExp(`:!?${IDENT}`),
    relevance: 0,
  };

  // A name before `=>` is quoted, so `last => 1` isn't the `last` keyword.
  const PAIR_KEY: Mode = {
    scope: "attr",
    // `Z=>` and `X=>` are the zip and cross operators applied to `=>`.
    match: new RegExp(`(?!R?[ZX]=>)${IDENT}(?=\\s*=>)`),
    relevance: 0,
  };

  // `-->` gives the return type in a signature.
  const RETURN_ARROW: Mode = { match: /-->/, relevance: 5 };

  // Ranges such as `1..n` and `0..^n`, so the `.n` isn't read as a method.
  const RANGE: Mode = { match: /\^?\.\.\.?\^?/, relevance: 0 };

  // Method calls aren't highlighted, so `$list.first` doesn't look like the
  // `first` routine.
  const METHOD_CALL: Mode = {
    match: new RegExp(`\\.=?[!^?]?${IDENT}`),
    relevance: 0,
  };

  // Names with a hyphen or apostrophe aren't seen by the keyword list, so
  // these rules pick out the ones that matter and keep the rest plain.
  const KEBAB: Mode = {
    relevance: 0,
    variants: [
      { scope: "keyword", match: anyOf(KEBAB_KEYWORDS) },
      { scope: "built_in", match: anyOf(KEBAB_BUILT_INS) },
      // Perl names can't hold a hyphen, so these are a strong sign of Raku.
      { match: /[A-Za-z_]\w*(?:['-][A-Za-z_]\w*)+/, relevance: 2 },
    ],
  };

  CODE.push(
    RAKU_ONLY,
    POD,
    COMMENT,
    HEREDOC,
    QUOTE,
    QUOTED_REGEX,
    REGEX_DECLARATION,
    STRING,
    BEFORE_JUNCTION,
    VARIABLE,
    TYPE,
    DECLARATION,
    NUMBER,
    COLON_PAIR,
    PAIR_KEY,
    RETURN_ARROW,
    RANGE,
    METHOD_CALL,
    KEBAB,
    BARE_REGEX,
  );

  // A block can hold more blocks, as in `"{ %h{$k} }"`.
  CODE_BLOCK.contains = [CODE_BLOCK, ...CODE];
  INTERPOLATED_BLOCK.contains = [CODE_BLOCK, ...CODE];

  return {
    name: "Raku",
    aliases: ["rakumod", "rakutest", "perl6", "p6", "pm6"],
    keywords: KEYWORD_SET,
    contains: CODE,
  };
}
