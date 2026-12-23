function check(name, actual, expected) {
  if (actual !== expected) {
    throw new Error(name + ": expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual));
  }
}

check("supplementary before high BMP", Math.sign("\u{1F600}".localeCompare("\uFF00")), -1);
check("high BMP after supplementary", Math.sign("\uFF00".localeCompare("\u{1F600}")), 1);
check("heap supplementary before high BMP", Math.sign("0123456789-\u{1F600}".localeCompare("0123456789-\uFF00")), -1);
check("heap high BMP after supplementary", Math.sign("0123456789-\uFF00".localeCompare("0123456789-\u{1F600}")), 1);

const baseSamples = [
  "",
  "a",
  "\uD7FF",
  "\uD800",
  "\u{10000}",
  "\u{1F600}",
  "\u{10FFFF}",
  "\uDBFF\uFFFF",
  "\uDC00",
  "\uE000",
  "\uFF00",
  "｡",
  "\uFFFF",
];

for (const prefix of ["", "0123456789-"]) {
  const samples = baseSamples.map((s) => prefix + s);
  for (let i = 0; i < samples.length; i++) {
    for (let j = 0; j < samples.length; j++) {
      const a = samples[i];
      const b = samples[j];
      const expected = a < b ? -1 : a > b ? 1 : 0;
      check(
        `order(${i},${j}) prefix=${prefix.length}`,
        Math.sign(a.localeCompare(b)),
        expected,
      );
    }
  }
}

check(
  "sort with localeCompare matches UTF-16 sort",
  ["｡", "\u{1F600}", "a", "\uD800"]
    .sort((a, b) => a.localeCompare(b))
    .map((s) => s.codePointAt(0).toString(16))
    .join(),
  "61,d800,1f600,ff61",
);

const receiver = { toString() { return "\u{1F600}"; } };
const argument = { toString() { return "\uFF00"; } };
check(
  "coerces receiver and argument with ToString",
  Math.sign(String.prototype.localeCompare.call(receiver, argument)),
  -1,
);
