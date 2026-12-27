/**
 * Verificación de sintaxis JS (node --check), validación de propuestas
 * y recompilación automática de prototipo-propuesto-standalone.html.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { ANTEPROYECTO_DIR, BUILD_SCRIPT } = require("./data-io");
const { validateAllProposals } = require("./proposals-ops");

const BUILD_3D_SCRIPT = path.join(ANTEPROYECTO_DIR, "build-prototipo-3d-standalone.ps1");
const JS_3D_DIR = path.join(ANTEPROYECTO_DIR, "js", "3d");

function get3dScriptFiles() {
  if (!fs.existsSync(JS_3D_DIR)) return [];
  return fs
    .readdirSync(JS_3D_DIR)
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => path.join(JS_3D_DIR, f));
}

function checkSyntax(filePaths) {
  const checked = [];
  for (const fp of filePaths) {
    execFileSync(process.execPath, ["--check", fp], { stdio: "pipe" });
    checked.push(fp);
  }
  return checked;
}

function buildStandalone() {
  const outputs = [];
  outputs.push(
    execFileSync(
      "powershell",
      ["-ExecutionPolicy", "Bypass", "-File", BUILD_SCRIPT],
      { cwd: ANTEPROYECTO_DIR, encoding: "utf8" }
    ).trim()
  );
  if (fs.existsSync(BUILD_3D_SCRIPT)) {
    outputs.push(
      execFileSync(
        "powershell",
        ["-ExecutionPolicy", "Bypass", "-File", BUILD_3D_SCRIPT],
        { cwd: ANTEPROYECTO_DIR, encoding: "utf8" }
      ).trim()
    );
  }
  return outputs.join("\n");
}

function verifyAndBuild({ filesToCheck = [], propData = null, skipBuild = false } = {}) {
  const allToCheck = [...new Set([...filesToCheck, ...get3dScriptFiles()])];
  const checked = checkSyntax(allToCheck);
  let proposalReport = null;
  if (propData) {
    proposalReport = validateAllProposals(propData);
    if (!proposalReport.ok) {
      throw new Error(`Validación de propuestas falló:\n- ${proposalReport.errors.join("\n- ")}`);
    }
  }
  const buildOutput = skipBuild ? null : buildStandalone();
  return { checked, proposalReport, buildOutput };
}

module.exports = {
  checkSyntax,
  buildStandalone,
  verifyAndBuild,
};
