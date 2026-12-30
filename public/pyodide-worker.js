// Runs Python in the browser, off the main thread, so a slow or endless loop
// can never freeze the page (the page just stops this worker).
const PYODIDE_URL = "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";
importScripts(PYODIDE_URL + "pyodide.js");

const ready = (async () => {
  const py = await loadPyodide({ indexURL: PYODIDE_URL });
  const source = await (await fetch("/tracer.py")).text();
  py.runPython(source);
  return py;
})();

ready.then(() => self.postMessage({ type: "ready" }), (e) => self.postMessage({ type: "load-error", error: String(e) }));

self.onmessage = async (event) => {
  const { id, kind, code, argsJson, maxSteps } = event.data;
  try {
    const py = await ready;
    py.globals.set("USER_CODE", code);
    if (kind === "inspect") {
      self.postMessage({ id, ok: true, result: JSON.parse(py.runPython("inspect_code(USER_CODE)")) });
      return;
    }
    py.globals.set("ARGS_JSON", argsJson);
    py.globals.set("MAX_STEPS", maxSteps);
    const out = py.runPython("run_trace(USER_CODE, ARGS_JSON, MAX_STEPS)");
    self.postMessage({ id, ok: true, result: JSON.parse(out) });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err) });
  }
};
