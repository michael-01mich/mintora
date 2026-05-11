import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const projectRoot = process.cwd();
const sourcePath = path.join(projectRoot, "src", "lib", "builderCode.ts");
const source = fs.readFileSync(sourcePath, "utf8");
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2019
  }
});

const module = { exports: {} };
const sandbox = {
  module,
  exports: module.exports,
  require,
  TextEncoder,
  console
};

vm.runInNewContext(transpiled.outputText, sandbox, { filename: sourcePath });

const builder = sandbox.module.exports;
const expectedSuffix =
  "0x" + Buffer.from("bc_qiiu6o50", "utf8").toString("hex") + "0b0080218021802180218021802180218021";

assert.equal(builder.builderCode, "bc_qiiu6o50");
assert.equal(builder.builderCodeDataSuffix, expectedSuffix);
assert.equal(builder.getBuilderCodeDataSuffix(), expectedSuffix);

assert.equal(builder.ensureBuilderCodeSuffix("0x1234"), `0x1234${expectedSuffix.slice(2)}`);
assert.equal(builder.ensureBuilderCodeSuffix(`0x1234${expectedSuffix.slice(2)}`), `0x1234${expectedSuffix.slice(2)}`);
assert.equal(builder.ensureBuilderCodeSuffix(undefined), expectedSuffix);
assert.equal(builder.ensureBuilderCodeSuffix(null), expectedSuffix);
assert.equal(builder.ensureBuilderCodeSuffix("0x"), expectedSuffix);
assert.equal(builder.ensureBuilderCodeSuffix(expectedSuffix), expectedSuffix);

assert.equal(builder.hasBuilderCodeSuffix(expectedSuffix), true);
assert.equal(builder.hasBuilderCodeSuffix("0x1234"), false);

console.log("builderCode tests passed");
