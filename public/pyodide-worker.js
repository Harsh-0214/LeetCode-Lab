// Runs Python in the browser, off the main thread, so a slow or endless loop
// can never freeze the page (the page just stops this worker).
// Pyodide is served from this site (/pyodide/), so no third-party CDN is needed.
// This file is an ES module worker: the page starts it with { type: "module" }.
import { loadPyodide } from "/pyodide/pyodide.mjs";

const ready = (async () => {
  const py = await loadPyodide({ indexURL: "/pyodide/" });
  const res = await fetch("/tracer.py");
  if (!res.ok) throw new Error("Could not load tracer.py (" + res.status + ")");
  py.runPython(await res.text());
  return py;
})();

ready.then(
  () => self.postMessage({ type: "ready" }),
  (e) => self.postMessage({ type: "load-error", error: String((e && e.message) || e) }),
);

self.onmessage = async (event) => {
  const { id, kind, code, argsJson, maxSteps } = event.data;
  try {
    const py = await ready;
    py.globals.set("USER_CODE", code);
    if (kind === "inspect") {
      self.postMessage({ id, ok: true, result: JSON.parse(py.runPython("inspect_code(USER_CODE)")) });
      return;
    }
    if (kind === "test") {
      py.globals.set("FN", event.data.fn);
      py.globals.set("CASES_JSON", event.data.casesJson);
      self.postMessage({ id, ok: true, result: JSON.parse(py.runPython("run_tests(USER_CODE, FN, CASES_JSON)")) });
      return;
    }
    py.globals.set("ARGS_JSON", argsJson);
    py.globals.set("MAX_STEPS", maxSteps);
    const out = py.runPython("run_trace(USER_CODE, ARGS_JSON, MAX_STEPS)");
    self.postMessage({ id, ok: true, result: JSON.parse(out) });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};
