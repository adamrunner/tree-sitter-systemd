/// <reference types="tree-sitter-cli/dsl" />

module.exports = grammar({
  name: "systemd",

  extras: ($) => [/[ \t]/],

  rules: {
    document: ($) =>
      repeat(
        choice(
          $.comment,
          $.section,
          $._newline,
        ),
      ),

    comment: ($) =>
      seq(
        choice("#", ";"),
        /[^\n]*/,
        $._newline,
      ),

    section: ($) =>
      prec.right(
        seq(
          $.section_header,
          repeat(
            choice(
              $.directive,
              $.comment,
              $._newline,
            ),
          ),
        ),
      ),

    section_header: ($) =>
      seq(
        "[",
        $.section_name,
        "]",
        $._newline,
      ),

    section_name: ($) => /[A-Za-z][A-Za-z0-9_.-]*/,

    directive: ($) =>
      seq(
        $.directive_name,
        "=",
        optional($.directive_value),
        $._newline,
      ),

    directive_name: ($) => /[A-Za-z][A-Za-z0-9_-]*/,

    directive_value: ($) =>
      repeat1(
        choice(
          $.line_continuation,
          $.boolean_value,
          $.specifier,
          $.env_variable,
          $.quoted_string,
          $.number_value,
          $.text_value,
        ),
      ),

    boolean_value: ($) =>
      token(
        prec(2, choice(
          "yes", "no", "true", "false", "on", "off",
          "Yes", "No", "True", "False", "On", "Off",
        )),
      ),

    number_value: ($) =>
      token(
        prec(1, seq(
          /[0-9]+/,
          optional(choice(
            "s", "ms", "us", "min", "h", "d", "w", "M",
            "K", "G", "T", "P", "E",
            "KiB", "MiB", "GiB", "TiB", "PiB", "EiB",
            "KB", "MB", "GB", "TB", "PB", "EB",
            "%",
          )),
        )),
      ),

    specifier: ($) => token(seq("%", /[a-zA-Z%]/)),

    env_variable: ($) =>
      token(
        choice(
          seq("$", /[A-Za-z_][A-Za-z0-9_]*/),
          seq("${", /[A-Za-z_][A-Za-z0-9_]*/, "}"),
        ),
      ),

    quoted_string: ($) =>
      choice(
        seq('"', optional(token.immediate(/[^"\n]+/)), '"'),
        seq("'", optional(token.immediate(/[^'\n]+/)), "'"),
      ),

    line_continuation: ($) =>
      seq(
        "\\",
        $._newline,
      ),

    text_value: ($) => token(prec(-1, /[^\s#;$%"'\\][^\n#;$%"'\\]*/)),

    _newline: ($) => /\n/,
  },
});
