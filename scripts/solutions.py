"""One solution for every problem in data/topics.ts that has an example. Used by check-content.mts."""
import heapq, math
from bisect import bisect_left
from collections import Counter, defaultdict, deque
from functools import cache, cmp_to_key

S = {}
def solves(n):
    def keep(f):
        S[n] = f
        return f
    return keep

# Arrays
S[1929] = lambda a: a + a
@solves(485)
def _(a):
    best = run = 0
    for n in a:
        run = run + 1 if n else 0
        best = max(best, run)
    return best
S[1480] = lambda a: [sum(a[:i + 1]) for i in range(len(a))]
S[66] = lambda d: [int(c) for c in str(int("".join(map(str, d))) + 1)]
S[169] = lambda a: Counter(a).most_common(1)[0][0]
S[724] = lambda a: next((i for i in range(len(a)) if sum(a[:i]) == sum(a[i + 1:])), -1)
@solves(334)
def _(a):
    x = y = math.inf
    for n in a:
        if n <= x: x = n
        elif n <= y: y = n
        else: return True
    return False
S[41] = lambda a: next(i for i in range(1, len(a) + 2) if i not in a)
# Strings
S[412] = lambda n: [("Fizz" * (i % 3 == 0) + "Buzz" * (i % 5 == 0)) or str(i) for i in range(1, n + 1)]
S[1768] = lambda a, b: "".join(a[i:i + 1] + b[i:i + 1] for i in range(max(len(a), len(b))))
S[58] = lambda s: len(s.split()[-1])
@solves(13)
def _(s):
    v = [dict(I=1, V=5, X=10, L=50, C=100, D=500, M=1000)[c] for c in s] + [0]
    return sum(-x if x < y else x for x, y in zip(v, v[1:]))
@solves(392)
def _(s, t):
    it = iter(t)
    return all(c in it for c in s)
S[1071] = lambda a, b: a[:math.gcd(len(a), len(b))] if a + b == b + a else ""
S[151] = lambda s: " ".join(s.split()[::-1])
@solves(38)
def _(n):
    s = "1"
    for _ in range(n - 1):
        out, i = "", 0
        while i < len(s):
            j = i
            while j < len(s) and s[j] == s[i]: j += 1
            out += str(j - i) + s[i]
            i = j
        s = out
    return s
# Matrix
S[1672] = lambda a: max(map(sum, a))
S[1572] = lambda m: sum(m[r][c] for r in range(len(m)) for c in range(len(m)) if r == c or r + c == len(m) - 1)
S[867] = lambda m: [list(x) for x in zip(*m)]
@solves(566)
def _(m, r, c):
    f = [x for row in m for x in row]
    return [f[i * c:(i + 1) * c] for i in range(r)] if len(f) == r * c else m
@solves(54)
def _(m):
    out = []
    while m:
        out += m[0]
        m = [list(x) for x in zip(*m[1:])][::-1]
    return out
@solves(59)
def _(n):
    order = S[54]([[(r, c) for c in range(n)] for r in range(n)])
    g = [[0] * n for _ in range(n)]
    for k, (r, c) in enumerate(order, 1): g[r][c] = k
    return g
S[240] = lambda m, t: any(t in r for r in m)
# Sorting
S[977] = lambda a: sorted(n * n for n in a)
S[1122] = lambda a, b: sorted(a, key=lambda n: (b.index(n) if n in b else len(b), n))
S[912] = sorted
S[274] = lambda a: sum(n > i for i, n in enumerate(sorted(a, reverse=True)))
S[179] = lambda a: str(int("".join(sorted(map(str, a), key=cmp_to_key(lambda x, y: -1 if x + y > y + x else 1)))))
S[164] = lambda a: max((y - x for x, y in zip(sorted(a), sorted(a)[1:])), default=0)
S[493] = lambda a: sum(a[i] > 2 * a[j] for j in range(len(a)) for i in range(j))
# Recursion
S[509] = lambda n: n if n < 2 else S[509](n - 1) + S[509](n - 2)
S[1137] = lambda n: [0, 1, 1][n] if n < 3 else sum(S[1137](n - k) for k in (1, 2, 3))
S[231] = lambda n: n > 0 and n & (n - 1) == 0
S[50] = lambda x, n: x ** n
S[779] = lambda n, k: 0 if n == 1 else S[779](n - 1, (k + 1) // 2) ^ (k % 2 == 0)
@solves(394)
def _(s):
    stack, cur, num = [], "", 0
    for c in s:
        if c.isdigit(): num = num * 10 + int(c)
        elif c == "[": stack.append((cur, num)); cur, num = "", 0
        elif c == "]": prev, k = stack.pop(); cur = prev + cur * k
        else: cur += c
    return cur
# Bits
@solves(136)
def _(a):
    x = 0
    for n in a: x ^= n
    return x
S[191] = lambda n: bin(n).count("1")
S[338] = lambda n: [bin(i).count("1") for i in range(n + 1)]
S[268] = lambda a: len(a) * (len(a) + 1) // 2 - sum(a)
S[190] = lambda n: int(f"{n:032b}"[::-1], 2)
@solves(201)
def _(a, b):
    for n in range(a, b + 1): a &= n
    return a
# Maths
S[9] = lambda n: str(n) == str(n)[::-1]
S[1979] = lambda a: math.gcd(min(a), max(a))
@solves(202)
def _(n):
    seen = set()
    while n not in seen:
        seen.add(n)
        n = sum(int(c) ** 2 for c in str(n))
    return n == 1
S[118] = lambda n: [[math.comb(r, k) for k in range(r + 1)] for r in range(n)]
S[1232] = lambda p: all((p[1][0] - p[0][0]) * (y - p[0][1]) == (p[1][1] - p[0][1]) * (x - p[0][0]) for x, y in p)
S[204] = lambda n: sum(all(i % d for d in range(2, i)) for i in range(2, n))
S[172] = lambda n: len(str(math.factorial(n))) - len(str(math.factorial(n)).rstrip("0"))
S[223] = lambda a, b, c, d, e, f, g, h: len({(x, y) for x in range(a, c) for y in range(b, d)} | {(x, y) for x in range(e, g) for y in range(f, h)})
S[149] = lambda p: max(sum((bx - ax) * (y - ay) == (by - ay) * (x - ax) for x, y in p) for ax, ay in p for bx, by in p if (ax, ay) != (bx, by))
# String matching
S[28] = lambda a, b: a.find(b)
S[459] = lambda s: s in (s + s)[1:-1]
S[686] = lambda a, b: next((k for k in range(1, len(b) // len(a) + 3) if b in a * k), -1)
S[187] = lambda s: [w for w, n in Counter(s[i:i + 10] for i in range(len(s) - 9)).items() if n > 1]
S[1392] = lambda s: next(s[:k] for k in range(len(s) - 1, -1, -1) if s.endswith(s[:k]))
S[214] = lambda s: next(s[k:][::-1] + s for k in range(len(s), -1, -1) if s[:k] == s[:k][::-1])
# Ranges
S[1854] = lambda l: max(range(1950, 2051), key=lambda y: (sum(a <= y < b for a, b in l), -y))
S[1094] = lambda t, c: all(sum(n for n, a, b in t if a <= x < b) <= c for x in range(1001))
S[1109] = lambda b, n: [sum(s for f, l, s in b if f <= i <= l) for i in range(1, n + 1)]
S[315] = lambda a: [sum(x < n for x in a[i + 1:]) for i, n in enumerate(a)]
@solves(218)
def _(b):
    out = []
    for x in sorted({e for l, r, _ in b for e in (l, r)}):
        h = max((h for l, r, h in b if l <= x < r), default=0)
        if not out or out[-1][1] != h: out.append([x, h])
    return out
# Weighted graphs
def joined(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x: x = parent[x]
        return x
    total = count = 0
    for w, a, b in sorted(edges):
        if find(a) != find(b): parent[find(a)] = find(b); total += w; count += 1
    return total, n - count
S[547] = lambda m: joined(len(m), [(0, i, j) for i in range(len(m)) for j in range(i) if m[i][j]])[1]
S[1584] = lambda p: joined(len(p), [(abs(p[i][0] - p[j][0]) + abs(p[i][1] - p[j][1]), i, j) for i in range(len(p)) for j in range(i)])[0]
@solves(787)
def _(n, flights, s, d, k):
    best = [math.inf] * n
    best[s] = 0
    for _ in range(k + 1):
        new = best[:]
        for a, b, c in flights: new[b] = min(new[b], best[a] + c)
        best = new
    return best[d] if best[d] < math.inf else -1
@solves(1631)
def _(g):
    heap, done = [(0, 0, 0)], set()
    while heap:
        e, r, c = heapq.heappop(heap)
        if (r, c) == (len(g) - 1, len(g[0]) - 1): return e
        if (r, c) in done: continue
        done.add((r, c))
        for a, b in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= a < len(g) and 0 <= b < len(g[0]): heapq.heappush(heap, (max(e, abs(g[a][b] - g[r][c])), a, b))
@solves(1334)
def _(n, edges, t):
    d = [[0 if i == j else math.inf for j in range(n)] for i in range(n)]
    for a, b, w in edges: d[a][b] = d[b][a] = w
    for k in range(n):
        for i in range(n):
            for j in range(n): d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    return min(range(n), key=lambda i: (sum(x <= t for x in d[i]), -i))
# Advanced graphs
S[997] = lambda n, t: next((i for i in range(1, n + 1) if sum(b == i for _, b in t) == n - 1 and all(a != i for a, _ in t)), -1)
@solves(785)
def _(g):
    col = {}
    for s in range(len(g)):
        if s in col: continue
        col[s], todo = 0, [s]
        while todo:
            x = todo.pop()
            for y in g[x]:
                if y not in col: col[y] = 1 - col[x]; todo.append(y)
                elif col[y] == col[x]: return False
    return True
@solves(802)
def _(g):
    safe = set()
    for _ in g: safe |= {i for i, nb in enumerate(g) if set(nb) <= safe}
    return sorted(safe)
@solves(332)
def _(tickets):
    g = defaultdict(list)
    for a, b in sorted(tickets, reverse=True): g[a].append(b)
    stack, out = ["JFK"], []
    while stack:
        if g[stack[-1]]: stack.append(g[stack[-1]].pop())
        else: out.append(stack.pop())
    return out[::-1]
S[1192] = lambda n, e: [x for x in e if joined(n, [(0, *y) for y in e if y != x])[1] > 1]
# Bitmasks and games
S[1863] = lambda a: sum(S[136]([x for i, x in enumerate(a) if m >> i & 1]) for m in range(1 << len(a)))
S[292] = lambda n: n % 4 != 0
def lead(a): return max(a[0] - lead(a[1:]), a[-1] - lead(a[:-1])) if a else 0
S[877] = lambda a: lead(a) > 0
S[486] = lambda a: lead(a) >= 0
@solves(464)
def _(m, goal):
    @cache
    def win(mask, left): return any(not mask >> i & 1 and (i + 1 >= left or not win(mask | 1 << i, left - i - 1)) for i in range(m))
    return goal <= 0 or (m * (m + 1) // 2 >= goal and win(0, goal))
@solves(698)
def _(a, k):
    if sum(a) % k: return False
    size = sum(a) // k
    @cache
    def go(mask, full):
        if mask == (1 << len(a)) - 1: return True
        return any(not mask >> i & 1 and full + n <= size and go(mask | 1 << i, (full + n) % size) for i, n in enumerate(a))
    return go(0, 0)
@solves(847)
def _(g):
    q = deque((i, 1 << i, 0) for i in range(len(g)))
    seen = {(i, 1 << i) for i in range(len(g))}
    while q:
        x, m, d = q.popleft()
        if m == (1 << len(g)) - 1: return d
        for y in g[x]:
            s = (y, m | 1 << y)
            if s not in seen: seen.add(s); q.append((*s, d + 1))
