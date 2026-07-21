const fs = require("fs");
const path = require("path");

fs.writeFileSync(
  path.join(__dirname, "..", "dist-electron", "package.json"),
  JSON.stringify({ type: "commonjs" }, null, 2),
);
