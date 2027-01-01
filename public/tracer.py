"""
LeetCode Lab tracer.

Runs a LeetCode-style solution and records one "step" for every line that runs,
with a snapshot of the local variables at that moment. The website replays the
steps as an animation.

Three functions are used from JavaScript:
  inspect_code(code)                  -> JSON: which function to call and its parameter names
  run_trace(code, args_json, max)     -> JSON: the list of steps, the result, and any error
  run_tests(code, fn, cases_json)     -> JSON: pass or fail for each test case (used by the lessons)
"""
import ast
import io
import json
import sys
import types

MAX_ITEMS = 60      # show at most this many items of a list / dict / set
MAX_DEPTH = 4       # how deep to look inside nested containers
MAX_STR = 80        # shorten long strings


class _StopTrace(Exception):
    """Raised on purpose to stop a program that has run too many steps."""


def _sort_key(x):
    # Sets have no order, so we sort them to keep the animation stable.
    return (type(x).__name__, x if isinstance(x, (int, float, str)) else repr(x))


def _snap(v, depth=0):
    """Turn any Python value into plain JSON the browser can draw."""
    if v is None or isinstance(v, (bool, int, float)):
        return {"t": "p", "v": repr(v)}
    if isinstance(v, str):
        return {"t": "s", "v": v if len(v) <= MAX_STR else v[: MAX_STR - 3] + "..."}
    if depth >= MAX_DEPTH:
        return {"t": "o", "v": "..."}
    if isinstance(v, (list, tuple)):
        items = list(v[:MAX_ITEMS])
        return {
            "t": "list" if isinstance(v, list) else "tuple",
            "v": [_snap(x, depth + 1) for x in items],
            "more": len(v) - len(items),
        }
    if isinstance(v, (set, frozenset)):
        try:
            ordered = sorted(v)
        except TypeError:
            ordered = sorted(v, key=_sort_key)
        items = ordered[:MAX_ITEMS]
        return {"t": "set", "v": [_snap(x, depth + 1) for x in items], "more": len(ordered) - len(items)}
    if isinstance(v, dict):
        items = list(v.items())[:MAX_ITEMS]
        return {
            "t": "dict",
            "v": [[_snap(k, depth + 1), _snap(x, depth + 1)] for k, x in items],
            "more": len(v) - len(items),
        }
    return {"t": "o", "v": repr(v)[:MAX_STR]}


_SKIP_TYPES = (types.FunctionType, types.ModuleType, type, types.MethodType, types.BuiltinFunctionType)


def _locals(frame):
    out = {}
    for name, value in frame.f_locals.items():
        if name.startswith("__") or name == "self":
            continue
        if isinstance(value, _SKIP_TYPES):
            continue
        out[name] = _snap(value)
    return out


def inspect_code(code):
    """Find which function to run. Returns JSON text."""
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return json.dumps({"ok": False, "error": f"Syntax error on line {e.lineno}: {e.msg}", "line": e.lineno})

    # Case 1: class Solution with a method (the LeetCode format).
    for node in tree.body:
        if isinstance(node, ast.ClassDef) and node.name == "Solution":
            methods = [n for n in node.body if isinstance(n, ast.FunctionDef) and not n.name.startswith("_")]
            if methods:
                m = methods[0]
                params = [a.arg for a in m.args.args if a.arg != "self"]
                return json.dumps({"ok": True, "kind": "method", "name": m.name, "params": params})

    # Case 2: a plain function (the last one defined is usually the answer).
    funcs = [n for n in tree.body if isinstance(n, ast.FunctionDef)]
    if funcs:
        f = funcs[-1]
        return json.dumps({"ok": True, "kind": "function", "name": f.name, "params": [a.arg for a in f.args.args]})

    # Case 3: design problems (class with __init__) are not supported yet.
    if any(isinstance(n, ast.ClassDef) for n in tree.body):
        return json.dumps({
            "ok": False,
            "error": "This looks like a design problem (a class with __init__). The visualizer supports class Solution with one method, or a plain function.",
        })
    return json.dumps({"ok": False, "error": "No function found. Write a class Solution with a method, or a plain function."})


_PRELUDE = (
    "from typing import *\n"
    "import collections, heapq, math, bisect, itertools, functools, re\n"
    "from collections import *\n"
    "from heapq import *\n"
    "from functools import *\n"
    "from itertools import *\n"
    "from bisect import *\n"
    "from math import *\n"
)


def run_trace(code, args_json, max_steps):
    max_steps = int(max_steps)
    steps = []
    stack = []
    state = {"truncated": False}

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<solution>":
            return None
        if len(steps) >= max_steps:
            state["truncated"] = True
            raise _StopTrace()
        name = frame.f_code.co_name
        if event == "call":
            stack.append(name)
            steps.append({"ev": "call", "line": frame.f_lineno, "fn": name, "depth": len(stack), "vars": _locals(frame)})
        elif event == "line":
            steps.append({"ev": "line", "line": frame.f_lineno, "fn": name, "depth": len(stack), "vars": _locals(frame)})
        elif event == "return":
            steps.append({
                "ev": "return", "line": frame.f_lineno, "fn": name, "depth": len(stack),
                "vars": _locals(frame), "ret": _snap(arg),
            })
            if stack:
                stack.pop()
        return tracer

    info = json.loads(inspect_code(code))
    if not info["ok"]:
        return json.dumps({"steps": [], "result": None, "error": {"type": "Error", "msg": info["error"], "line": info.get("line")}, "stdout": "", "truncated": False})

    namespace = {"__name__": "__solution__"}
    exec(_PRELUDE, namespace)

    out = io.StringIO()
    old_stdout = sys.stdout
    result = None
    error = None
    try:
        sys.stdout = out
        exec(compile(code, "<solution>", "exec"), namespace)
        args = json.loads(args_json)
        if info["kind"] == "method":
            func = getattr(namespace["Solution"](), info["name"])
        else:
            func = namespace[info["name"]]
        sys.settrace(tracer)
        try:
            result = func(*args)
        finally:
            sys.settrace(None)
    except _StopTrace:
        pass
    except Exception as e:  # the user's code crashed: show where
        tb = e.__traceback__
        line = None
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "<solution>":
                line = tb.tb_lineno
            tb = tb.tb_next
        error = {"type": type(e).__name__, "msg": str(e), "line": line}
    finally:
        sys.stdout = old_stdout

    return json.dumps({
        "steps": steps,
        "result": None if (error or state["truncated"]) else _snap(result),
        "error": error,
        "stdout": out.getvalue()[:4000],
        "truncated": state["truncated"],
        "entry": {"name": info["name"], "params": info["params"]},
    })


def _plain(v):
    """Make a result comparable with JSON: tuples become lists, sets become sorted lists."""
    if isinstance(v, (list, tuple)):
        return [_plain(x) for x in v]
    if isinstance(v, (set, frozenset)):
        return sorted((_plain(x) for x in v), key=_sort_key)
    if isinstance(v, dict):
        return {str(k): _plain(x) for k, x in v.items()}
    return v


def _same(a, b):
    """Equal, but True is not 1 and small float errors are fine."""
    if isinstance(a, bool) or isinstance(b, bool):
        return a is b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) < 1e-9
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(_same(x, y) for x, y in zip(a, b))
    return type(a) is type(b) and a == b


def _error_text(e):
    """The error plus the line of the student's code where it happened."""
    if isinstance(e, SyntaxError):
        return f"Syntax error on line {e.lineno}: {e.msg}"
    line, tb = None, e.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == "<solution>":
            line = tb.tb_lineno
        tb = tb.tb_next
    return f"{type(e).__name__}: {e}" + (f" (line {line})" if line else "")


def run_tests(code, fn, cases_json):
    """Call fn with each [args, expected] pair. Returns JSON text."""
    cases = json.loads(cases_json)
    namespace = {"__name__": "__solution__"}
    exec(_PRELUDE, namespace)
    out = io.StringIO()
    old_stdout = sys.stdout
    sys.stdout = out
    error, results = None, []
    try:
        try:
            exec(compile(code, "<solution>", "exec"), namespace)
            # The prelude also defines names such as `merge`, so look at what the student wrote.
            defined = {n.name for n in ast.parse(code).body if isinstance(n, ast.FunctionDef)}
            if fn not in defined:
                error = f"Keep the function name {fn}, so the tests can find it."
        except Exception as e:
            error = _error_text(e)
        if error is None:
            for args, want in cases:
                shown = ", ".join(repr(a) for a in args)
                try:
                    got = _plain(namespace[fn](*args))
                    results.append({"ok": _same(got, want), "input": shown, "got": repr(got)[:200], "want": repr(want)[:200]})
                except Exception as e:
                    results.append({"ok": False, "input": shown, "got": _error_text(e), "want": repr(want)[:200]})
    finally:
        sys.stdout = old_stdout
    return json.dumps({"error": error, "results": results, "stdout": out.getvalue()[:2000]})
