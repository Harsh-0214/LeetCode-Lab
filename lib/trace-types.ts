// The JSON the Python tracer sends back (see public/tracer.py).
export type Snap =
  | { t: "p"; v: string } // number, bool, None
  | { t: "s"; v: string } // string
  | { t: "o"; v: string } // anything else
  | { t: "list" | "tuple" | "set"; v: Snap[]; more: number }
  | { t: "dict"; v: [Snap, Snap][]; more: number };

export type Step = {
  ev: "call" | "line" | "return";
  line: number;
  fn: string;
  depth: number;
  vars: Record<string, Snap>;
  ret?: Snap;
};

export type TraceResult = {
  steps: Step[];
  result: Snap | null;
  error: { type: string; msg: string; line: number | null } | null;
  stdout: string;
  truncated: boolean;
  entry?: { name: string; params: string[] };
};

export const snapEqual = (a: Snap | undefined, b: Snap | undefined) => JSON.stringify(a) === JSON.stringify(b);
