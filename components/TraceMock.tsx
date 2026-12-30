// A frozen frame of the real visualizer, so the home page shows the product itself.
const CODE = [
  "def twoSum(nums, target):",
  "    seen = {}",
  "    for i, n in enumerate(nums):",
  "        need = target - n",
  "        if need in seen:",
  "            return [seen[need], i]",
  "        seen[n] = i",
];

export default function TraceMock() {
  const active = 5;
  return (
    <div aria-hidden className="overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_30px_80px_-30px_rgba(157,140,255,0.45)]">
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
        <i className="size-2.5 rounded-full bg-[#ff7a85]" /><i className="size-2.5 rounded-full bg-[#ffd43b]" /><i className="size-2.5 rounded-full bg-[#5eead4]" />
        <span className="ml-2 font-mono text-xs text-muted">Two Sum · step 8 of 11</span>
      </div>
      <div className="grid sm:grid-cols-[1.25fr_1fr]">
        <div className="py-3 font-mono text-[13px] leading-7">
          {CODE.map((l, k) => (
            <div key={k} className={`flex whitespace-pre px-3 ${k === active ? "bg-markbg shadow-[inset_3px_0_0_var(--mark)]" : ""}`}>
              <span className="w-6 shrink-0 text-muted">{k + 1}</span>
              <span className={k === active ? "font-semibold" : "text-[#c9cde0]"}>{l}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 border-t border-line p-4 sm:border-l sm:border-t-0">
          <Var name="nums">
            {[2, 7, 11, 15].map((v, k) => <Cell key={k} i={k} hot={k === 1}>{v}</Cell>)}
          </Var>
          <Var name="seen">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2"><Cell>2</Cell><span className="text-muted">→</span><Cell>0</Cell></div>
            </div>
          </Var>
          <Var name="need"><Cell hot>2</Cell></Var>
          <Var name="returns"><span className="rounded-md border border-[#5eead4] px-2 py-1 font-mono text-[13px] text-[#5eead4]">[0, 1]</span></Var>
        </div>
      </div>
    </div>
  );
}

function Var({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-xs text-muted">{name}</span>
      <div className="flex gap-1.5">{children}</div>
    </div>
  );
}

function Cell({ children, hot, i }: { children: React.ReactNode; hot?: boolean; i?: number }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className={`grid min-h-8 min-w-8 place-items-center rounded-md border px-2 font-mono text-[13px] ${hot ? "border-mark bg-markbg font-semibold" : "border-line bg-panel2"}`}>{children}</span>
      {i !== undefined && <span className="font-mono text-[10px] text-muted">{i}</span>}
    </div>
  );
}
