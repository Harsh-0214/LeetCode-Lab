import type { Unit } from "../../lib/learn/types.ts";
import { bug, build, fill, match, order, out, pick, teach } from "../../lib/learn/author.ts";
import { allPairs, graph2, masks, ranges, text } from "./topic-units.ts";

export const senior: Unit[] = [
  {
    id: "intervals", title: "Intervals", tagline: "Sort first, then walk once", skill: "patterns", b: 3.3, boss: "The Double Booker", chapter: "intervals",
    lessons: [
      { title: "Overlap", items: [
        teach("After sorting, only look at the last one", "Sort by start. Each new interval either overlaps the last merged one, or it starts a new one. Nothing earlier can matter.", { anim: "intervals" }),
        pick("When do [a, b] and [c, d] overlap, if they touch at the ends it counts?", ["a ≤ d and c ≤ b", "a < c and b < d", "b ≤ c", "a == c"], "Each one starts before the other ends."),
        order("Merge the intervals.", ["intervals.sort()", "merged = [intervals[0]]", "for start, end in intervals[1:]:", "    if start <= merged[-1][1]:", "        merged[-1][1] = max(merged[-1][1], end)", "    else:", "        merged.append([start, end])"], "Overlap extends the last one. Otherwise, start a new one."),
        bug("[1, 10] and [2, 3] merge into [1, 3]. Which line is wrong?", `for start, end in intervals[1:]:\n    if start <= merged[-1][1]:\n        merged[-1][1] = end\n    else:\n        merged.append([start, end])`, 3, "The new one may end earlier. Use max(merged[-1][1], end)."),
        fill("Sort by end time.", `intervals.sort(key=lambda x: x[___])`, ["1"], ["0", "-2", "2"], "Index 0 is the start and index 1 is the end."),
        out(`a = [[5, 6], [1, 9], [1, 2]]\na.sort()\nprint(a[0])`, "[1, 2]", "Lists compare item by item: same start, so the smaller end wins."),
      ] },
      { title: "Scheduling", items: [
        teach("Sort by end to fit the most in", "To keep as many as possible, always take the one that finishes first. It leaves the most room for the rest.", { code: `intervals.sort(key=lambda x: x[1])\nkept, free_at = 0, float("-inf")\nfor start, end in intervals:\n    if start >= free_at:\n        kept += 1\n        free_at = end` }),
        pick("Keep the most non-overlapping meetings. What do you sort by?", ["End time", "Start time", "Length", "Number of people"], "A short meeting in the middle can block two others. The earliest end never hurts."),
        pick("How many rooms do you need? What do you keep in a min-heap?", ["End times of the meetings running now", "Start times of the meetings still to come", "Meeting lengths", "Room numbers"], "If the earliest end is before the new start, reuse that room."),
        out(`meetings = [[0, 30], [5, 10], [15, 20]]\nmeetings.sort()\nok = all(meetings[i][1] <= meetings[i + 1][0] for i in range(len(meetings) - 1))\nprint(ok)`, "False", "The first one ends at 30 but the next starts at 5."),
        pick("You insert one interval into a list that is already sorted and has no overlaps. Best time?", ["O(n)", "O(n log n)", "O(1)", "O(n²)"], "One walk: copy those before, merge the overlap, copy those after."),
        pick("A calendar stores times in local time with no zone. What breaks first?", ["Overlap checks for people in other time zones", "Sorting meetings that start on the same day", "Meeting titles", "Nothing"], "Store times in UTC and convert them for display."),
      ] },
      { title: "Build it", items: [
        build("Merge intervals", "Merge all overlapping intervals and return them sorted by start.", "merge", "def merge(intervals):\n    pass\n", [[[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[1, 6], [8, 10], [15, 18]]], [[[[1, 4], [4, 5]]], [[1, 5]]], [[[[1, 10], [2, 3]]], [[1, 10]]], [[[[5, 6], [1, 2]]], [[1, 2], [5, 6]]]], "def merge(intervals):\n    intervals.sort()\n    merged = [intervals[0]]\n    for start, end in intervals[1:]:\n        if start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return merged\n", ["Sort by start first.", "Compare each one only with merged[-1].", "Use max() for the new end."]),
      ] },
      { title: "Harder builds", items: [
        teach("Think in events", "Another way to see intervals: +1 when something starts, -1 when it ends. Sort the events and keep a running count. The highest count is the busiest moment.", { code: `events = []\nfor start, end in meetings:\n    events.append((start, 1))\n    events.append((end, -1))\nevents.sort()   # at equal times, -1 comes before +1` }),
        pick("Why is it useful that (10, -1) sorts before (10, 1)?", ["A room freed at 10 can be used again at 10", "It makes the sort run faster on long lists", "Ends are more important", "It makes no difference"], "Otherwise you would count one room too many."),
        build("How many rooms?", "Return the fewest rooms needed for all meetings. One may start exactly when another ends.", "rooms", "def rooms(meetings):\n    pass\n", [[[[[0, 30], [5, 10], [15, 20]]], 2], [[[[7, 10], [10, 12]]], 1], [[[]], 0]], "def rooms(meetings):\n    events = []\n    for s, e in meetings:\n        events += [(s, 1), (e, -1)]\n    best = now = 0\n    for _, d in sorted(events):\n        now += d\n        best = max(best, now)\n    return best\n", ["Use the events from the card.", "Or keep a min-heap of end times."]),
        build("Insert one", "The intervals are sorted and do not overlap. Add a new one, merging where needed. Use O(n).", "insert", "def insert(intervals, new):\n    pass\n", [[[[[1, 3], [6, 9]], [2, 5]], [[1, 5], [6, 9]]], [[[], [4, 8]], [[4, 8]]], [[[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], [[1, 2], [3, 10], [12, 16]]]], "def insert(intervals, new):\n    out, i = [], 0\n    start, end = new\n    while i < len(intervals) and intervals[i][1] < start:\n        out.append(intervals[i])\n        i += 1\n    while i < len(intervals) and intervals[i][0] <= end:\n        start = min(start, intervals[i][0])\n        end = max(end, intervals[i][1])\n        i += 1\n    return out + [[start, end]] + intervals[i:]\n", ["Three parts: before, overlapping, and after.", "While they overlap, stretch the new one."]),
        build("Remove the fewest", "Return how many intervals you must remove so that none overlap. Touching is fine.", "remove_few", "def remove_few(intervals):\n    pass\n", [[[[[1, 2], [2, 3], [3, 4], [1, 3]]], 1], [[[[1, 2], [1, 2], [1, 2]]], 2], [[[]], 0]], "def remove_few(intervals):\n    kept, free = 0, float('-inf')\n    for s, e in sorted(intervals, key=lambda x: x[1]):\n        if s >= free:\n            kept += 1\n            free = e\n    return len(intervals) - kept\n", ["Turn it around: how many can you keep?", "Sort by end, and keep each one that starts after the last kept end."]),
      ] },
    ],
  },
  {
    id: "greedy", title: "Greedy", tagline: "Take the best now, and prove it is safe", skill: "patterns", b: 3.5, boss: "The Short-Sighted One", chapter: "greedy",
    lessons: [
      { title: "Local best", items: [
        teach("Keep a running best", "Maximum Subarray: at each number, either extend the current run or start fresh. A negative run never helps what comes next, so drop it.", { anim: "greedy", code: `best = cur = nums[0]\nfor n in nums[1:]:\n    cur = max(n, cur + n)\n    best = max(best, cur)` }),
        pick("The current run adds up to -3 and the next number is 5. What now?", ["Start fresh at 5", "Extend to 2", "Stop", "Skip the 5"], "5 alone beats -3 + 5."),
        pick("Jump Game: what single number do you track?", ["The farthest position you can reach", "The number of jumps left", "The largest jump", "The largest single jump in the list"], "If you ever stand beyond the farthest reach, you are stuck."),
        bug("This says every Jump Game can be won. Which line is missing its check?", `def can_jump(nums):\n    far = 0\n    for i, n in enumerate(nums):\n        far = max(far, i + n)\n    return True`, 4, "Before updating, check whether i > far. If so, you never got here, so return False."),
        out(`best = cur = -2\nfor n in [1, -3, 4, -1, 2]:\n    cur = max(n, cur + n)\n    best = max(best, cur)\nprint(best)`, "5", "4 - 1 + 2 = 5."),
        fill("Update the farthest reach.", `far = max(far, i + ___)`, ["nums[i]"], ["i", "far", "1"], "From position i you can jump up to nums[i] steps."),
      ] },
      { title: "Is it safe?", items: [
        teach("Try to break your own idea", "Greedy is easy to write and easy to get wrong. Look for a tiny counter-example. If you find one, you probably need dynamic programming.", { code: `coins, amount = [1, 3, 4], 6\n# greedy: 4 + 1 + 1 = 3 coins\n# best:   3 + 3     = 2 coins` }),
        pick("How do you show that a greedy choice is safe?", ["Show that any best answer can be changed to include it without getting worse", "Show that it gives the best answer on many different random examples", "Show that it is fast", "Show that it is short"], "This is called an exchange argument."),
        pick("Coins are [1, 5, 10, 25]. Is taking the biggest coin first safe?", ["Yes, for this set of coins", "No, never", "Only for even amounts", "Only below 25"], "It works for some coin sets. [1, 3, 4] is one where it does not."),
        pick("Gas Station: the tank drops below zero at station 5. Where do you try next?", ["Station 6", "Station 1", "Station 5", "Station 0 again"], "Starting anywhere between the old start and 5 would also run out by 5."),
        pick("Partition Labels: what do you need to know about each letter?", ["Its last position", "How often it appears", "Its first position only", "Its place in the alphabet"], "A piece can close once you pass the last position of every letter in it."),
        match("Greedy or something else?", [["most meetings kept", "greedy"], ["coins [1, 3, 4]", "DP"], ["all the subsets", "backtracking"], ["sorted lookup", "binary search"]], "Ask whether an early choice can ruin a later one."),
      ] },
      { title: "Build it", items: [
        build("Can you reach the end?", "nums[i] is the longest jump you can make from position i. Return True if you can get from position 0 to the last one.", "can_jump", "def can_jump(nums):\n    pass\n", [[[[2, 3, 1, 1, 4]], true], [[[3, 2, 1, 0, 4]], false], [[[0]], true], [[[1, 0, 1]], false]], "def can_jump(nums):\n    far = 0\n    for i, n in enumerate(nums):\n        if i > far:\n            return False\n        far = max(far, i + n)\n    return True\n", ["Track the farthest position you can reach.", "What does it mean if i is greater than that?"]),
      ] },
      { title: "Harder builds", items: [
        build("Best run", "Return the largest sum of any contiguous part with at least one number.", "best_run", "def best_run(nums):\n    pass\n", [[[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6], [[[-3, -1]], -1], [[[5]], 5]], "def best_run(nums):\n    best = cur = nums[0]\n    for n in nums[1:]:\n        cur = max(n, cur + n)\n        best = max(best, cur)\n    return best\n", ["At each number: extend the run, or start fresh.", "Start both values at nums[0], because everything may be negative."]),
        build("Fewest jumps", "nums[i] is the longest jump from i. You can always reach the end. Return the fewest jumps needed.", "jumps", "def jumps(nums):\n    pass\n", [[[[2, 3, 1, 1, 4]], 2], [[[0]], 0], [[[1, 1, 1]], 2]], "def jumps(nums):\n    count = end = far = 0\n    for i in range(len(nums) - 1):\n        far = max(far, i + nums[i])\n        if i == end:\n            count += 1\n            end = far\n    return count\n", ["Think in rings, as in BFS: everything you can reach with 1 jump, then with 2.", "When i reaches the end of the ring, you must jump once more."]),
        build("Round trip", "Station i gives gas[i], and driving on costs cost[i]. Return the station from which you can drive the whole circle, or -1. There is at most one.", "start_at", "def start_at(gas, cost):\n    pass\n", [[[[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], 3], [[[2, 3, 4], [3, 4, 3]], -1], [[[5], [4]], 0]], "def start_at(gas, cost):\n    if sum(gas) < sum(cost):\n        return -1\n    tank = start = 0\n    for i in range(len(gas)):\n        tank += gas[i] - cost[i]\n        if tank < 0:\n            tank, start = 0, i + 1\n    return start\n", ["If the total gas is less than the total cost, it is impossible.", "When the tank drops below 0 at i, no start up to i works. Try i + 1."]),
        build("Cut the labels", "Cut s into as many pieces as possible so that no letter is in two pieces. Return the lengths.", "pieces", "def pieces(s):\n    pass\n", [[["ababcbacadefegdehijhklij"], [9, 7, 8]], [["abc"], [1, 1, 1]], [["aa"], [2]]], "def pieces(s):\n    last = {c: i for i, c in enumerate(s)}\n    out, start, end = [], 0, 0\n    for i, c in enumerate(s):\n        end = max(end, last[c])\n        if i == end:\n            out.append(i - start + 1)\n            start = i + 1\n    return out\n", ["First find the last place of each letter.", "A piece must reach at least the last place of every letter in it."]),
      ] },
    ],
  },
  {
    id: "trie", title: "Tries", tagline: "Words that share a path", skill: "ds", b: 3.5, boss: "The Autocorrect", chapter: "trie",
    lessons: [
      { title: "Letter by letter", items: [
        teach("Shared beginnings are stored once", "Each step down is one letter. \"car\" and \"cat\" share c and a. A mark shows where a whole word ends.", { anim: "trie" }),
        pick("How long does it take to look up a word of length L among a million words in a trie?", ["O(L)", "O(1,000,000)", "O(L × 1,000,000)", "O(log L)"], "You take one step per letter, however many words are stored."),
        pick("You stored \"apple\". Why does search(\"app\") return False?", ["No word is marked as ending there", "A trie only stores words of equal length", "It is too short", "It returns True"], "The path exists, but no stored word ends at that node."),
        order("Insert a word.", ["node = self.root", "for c in word:", "    if c not in node.children:", "        node.children[c] = TrieNode()", "    node = node.children[c]", "node.is_end = True"], "Walk down, creating what is missing, then mark the end."),
        fill("Finish startsWith. Reaching the end of the path is enough.", `for c in prefix:\n    if c not in node.children:\n        return False\n    node = node.children[c]\nreturn ___`, ["True"], ["node.is_end", "False", "node"], "search would return node.is_end. startsWith only needs the path."),
        bug("This insert loses words. Which line is wrong?", `def insert(self, word):\n    node = self.root\n    for c in word:\n        node.children[c] = TrieNode()\n        node = node.children[c]\n    node.is_end = True`, 4, "It replaces a child that already exists, along with every word below it. Only create it when it is missing."),
      ] },
      { title: "Using tries", items: [
        teach("A dictionary of dictionaries is enough", "In an interview you can build a small trie without a class. Use a special key to mark the end of a word.", { code: `root = {}\nfor word in words:\n    node = root\n    for c in word:\n        node = node.setdefault(c, {})\n    node["$"] = True` }),
        out(`root = {}\nfor w in ["to", "tea", "ten"]:\n    node = root\n    for c in w:\n        node = node.setdefault(c, {})\nprint(sorted(root["t"]))`, "['e', 'o']", "After t comes either o (to) or e (tea, ten)."),
        pick("The pattern \"b.d\" has a wildcard. What do you do at the dot?", ["Try every child", "Skip the letter", "Return False", "Take the first child"], "Recurse into each child, and succeed if any of them does."),
        pick("Word Search II has 30,000 words. Why put them in a trie?", ["One walk of the grid can follow all the words together", "It sorts the grid", "It uses less memory than a set of the words", "It removes the need to mark visited cells"], "You stop as soon as no word starts with the letters so far."),
        match("Trie or something else?", [["autocomplete", "trie"], ["exact word check", "hash set"], ["most common word", "Counter"], ["next smallest word", "heap"]], "A trie earns its memory only when prefixes matter."),
        pick("When is a hash set better than a trie?", ["When you only check whole words", "When you need autocomplete", "When you match prefixes", "When you use wildcards"], "Use the simple tool unless you need prefixes."),
      ] },
      { title: "Build it", items: [
        build("Autocomplete", "Return every word that starts with `prefix`, sorted. Try building a trie for it.", "complete", "def complete(words, prefix):\n    pass\n", [[[["car", "cat", "dog"], "ca"], ["car", "cat"]], [[["app", "apple"], "app"], ["app", "apple"]], [[["a"], "b"], []], [[[], "x"], []]], "def complete(words, prefix):\n    root = {}\n    for w in words:\n        node = root\n        for c in w:\n            node = node.setdefault(c, {})\n        node['$'] = w\n    node = root\n    for c in prefix:\n        if c not in node:\n            return []\n        node = node[c]\n    res = []\n    def walk(n):\n        for k, v in n.items():\n            if k == '$':\n                res.append(v)\n            else:\n                walk(v)\n    walk(node)\n    return sorted(res)\n", ["Build the trie with nested dictionaries.", "Walk down the prefix, then collect everything below it."]),
      ] },
      { title: "Harder builds", items: [
        build("Trie with a class", "Write insert, search and starts. The function at the bottom runs the steps.", "run", `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        pass

    def search(self, word):
        pass

    def starts(self, prefix):
        pass


# ---- leave this part ----
def run(steps):
    t, out = Trie(), []
    for name, word in steps:
        r = getattr(t, name)(word)
        if name != "insert":
            out.append(r)
    return out
`, [[[[["insert", "apple"], ["search", "apple"], ["search", "app"], ["starts", "app"], ["insert", "app"], ["search", "app"]]], [true, false, true, true]], [[[["starts", "a"]]], [false]]], `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for c in word:
            node = node.setdefault(c, {})
        node["$"] = True

    def _walk(self, text):
        node = self.root
        for c in text:
            if c not in node:
                return None
            node = node[c]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and "$" in node

    def starts(self, prefix):
        return self._walk(prefix) is not None


def run(steps):
    t, out = Trie(), []
    for name, word in steps:
        r = getattr(t, name)(word)
        if name != "insert":
            out.append(r)
    return out
`, ["search and starts both walk down the letters, so share a helper.", "Only search needs the end mark."]),
        build("Wildcards", "Return, for each pattern, whether any word matches it. A dot matches any one letter.", "matches", "def matches(words, patterns):\n    pass\n", [[[["bad", "dad", "mad"], ["pad", "bad", ".ad", "b..", "b."]], [false, true, true, true, false]], [[[], ["."]], [false]]], "def matches(words, patterns):\n    root = {}\n    for w in words:\n        node = root\n        for c in w:\n            node = node.setdefault(c, {})\n        node['$'] = {}\n    def go(node, p, i):\n        if i == len(p):\n            return '$' in node\n        if p[i] == '.':\n            return any(go(child, p, i + 1) for c, child in node.items() if c != '$')\n        return p[i] in node and go(node[p[i]], p, i + 1)\n    return [go(root, p, 0) for p in patterns]\n", ["Build the trie, then search it with recursion.", "At a dot, try every child apart from the end mark."]),
        build("Shortest root", "Replace each word of the sentence by its shortest root from the list, if it starts with one.", "roots", "def roots(known, sentence):\n    pass\n", [[[["cat", "bat", "rat"], "the cattle was rattled by the battery"], "the cat was rat by the bat"], [[["a", "aa"], "aaa b"], "a b"]], "def roots(known, sentence):\n    root = {}\n    for w in known:\n        node = root\n        for c in w:\n            node = node.setdefault(c, {})\n        node['$'] = w\n    def short(word):\n        node = root\n        for c in word:\n            if '$' in node:\n                return node['$']\n            if c not in node:\n                return word\n            node = node[c]\n        return node.get('$', word)\n    return ' '.join(short(w) for w in sentence.split())\n", ["Walk down the trie one letter at a time.", "Stop at the first end mark. That is the shortest root."]),
      ] },
    ],
  },
  text,
  ranges,
  {
    id: "dp", title: "Dynamic programming", tagline: "Never solve the same thing twice", skill: "patterns", b: 4.0, boss: "The Overlapping Oracle", chapter: "dp", problems: [70, 198, 213, 5, 647, 91, 322, 300, 139, 152, 62],
    lessons: [
      { title: "Three questions", items: [
        teach("State, step, start", "1. What does dp[i] mean, in one sentence? 2. How do I get dp[i] from smaller ones? 3. What are the first values? Watch Climbing Stairs fill up.", { anim: "dp" }),
        pick("Climbing Stairs, 1 or 2 steps at a time. What is dp[i]?", ["dp[i-1] + dp[i-2]", "dp[i-1] * dp[i-2]", "dp[i-1] + 1", "i * 2"], "The last move came from one step below or from two steps below."),
        out(`dp = [1, 1]\nfor i in range(2, 6):\n    dp.append(dp[i - 1] + dp[i - 2])\nprint(dp[5])`, "8", "1, 1, 2, 3, 5, 8."),
        pick("House Robber: you cannot rob two neighbours. What is dp[i]?", ["max(dp[i-1], dp[i-2] + nums[i])", "max(dp[i-1] + nums[i], dp[i-2])", "max(nums)", "dp[i-2] + dp[i-1]"], "Either skip this house, or rob it and add the best up to two houses back."),
        fill("Remember answers, so each one is worked out once.", `from functools import cache\n\n@___\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)`, ["cache"], ["property", "save", "memo"], "This turns about 2ⁿ calls into n."),
        order("Work through a DP problem.", ["Say what dp[i] means", "Find how it depends on smaller ones", "Set the first values", "Choose the order to fill it", "Return the right cell"], "If you cannot say what dp[i] means in one sentence, stop and fix that first."),
      ] },
      { title: "From slow to fast", items: [
        teach("Step 1: write the slow recursion", "Do not start with a table. Write the recursive answer first: what are my choices here? It will be slow, and that is fine.", { code: `def rob(i):                       # best from house i onwards\n    if i >= len(nums):\n        return 0\n    return max(rob(i + 1),             # skip it\n               nums[i] + rob(i + 2))   # take it` }),
        teach("Step 2: remember, step 3: fill a list", "Add `@cache` and it is fast. Then, if you like, turn it round: fill a list from the small answers to the big ones. All three versions say the same thing.", { code: `dp = [0] * (len(nums) + 2)\nfor i in range(len(nums) - 1, -1, -1):\n    dp[i] = max(dp[i + 1], nums[i] + dp[i + 2])\nreturn dp[0]` }),
        pick("With @cache, how many times does the body of rob(i) run for each i?", ["Once", "Twice", "2ⁿ times", "i times"], "After that, the stored answer is returned."),
        build("Climb the stairs", "You climb 1 or 2 steps at a time. Return how many different ways lead to step n.", "ways", "def ways(n):\n    pass\n", [[[1], 1], [[2], 2], [[5], 8], [[40], 165580141]], "def ways(n):\n    a = b = 1\n    for _ in range(n - 1):\n        a, b = b, a + b\n    return b\n", ["The last move came from n - 1 or from n - 2.", "The last test is large, so plain recursion is too slow. Remember the answers."]),
        build("Cheapest climb", "cost[i] is what you pay to stand on step i. Then you move 1 or 2 steps. Start on step 0 or 1. Return the lowest cost to get past the last step.", "cheapest", "def cheapest(cost):\n    pass\n", [[[[10, 15, 20]], 15], [[[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], 6], [[[5, 3]], 3]], "def cheapest(cost):\n    a = b = 0\n    for c in cost:\n        a, b = b, min(a, b) + c\n    return min(a, b)\n", ["Let dp[i] be the lowest cost to stand on step i.", "dp[i] = cost[i] + min(dp[i - 1], dp[i - 2])"]),
      ] },
      { title: "Tables", items: [
        teach("Two inputs usually mean a 2D table", "For Longest Common Subsequence, dp[i][j] is the answer for the first i letters of a and the first j letters of b. Equal letters extend the diagonal. Otherwise take the better neighbour.", { code: `if a[i-1] == b[j-1]:\n    dp[i][j] = dp[i-1][j-1] + 1\nelse:\n    dp[i][j] = max(dp[i-1][j], dp[i][j-1])` }),
        pick("Coin Change: what do you put in the cells before you start, apart from dp[0]?", ["Infinity", "0", "nums[0]", "1"], "Infinity means not possible yet, and min() replaces it naturally."),
        bug("This counts the ways to make an amount, but counts 1+2 and 2+1 as different. Which line should be the inner loop?", `dp = [1] + [0] * amount\nfor a in range(1, amount + 1):\n    for c in coins:\n        if c <= a:\n            dp[a] += dp[a - c]`, 2, "Loop over the coins on the outside. Then each coin is handled once and order does not matter."),
        pick("Unique Paths on an m by n grid, moving only right or down. dp[r][c] is...", ["dp[r-1][c] + dp[r][c-1]", "dp[r-1][c-1] + 1", "max of the neighbours", "r * c"], "You arrive from above or from the left."),
        pick("A row only depends on the row before it. What can you save?", ["Memory: keep only one row", "Time: skip half the rows", "The base case", "Nothing"], "O(m × n) memory becomes O(n)."),
        pick("Word Break: what does dp[i] mean?", ["The first i letters can be split into words", "The letters from i to the end form a word", "The number of words", "The longest word"], "dp[i] is true if some j has dp[j] true and s[j:i] is a word."),
        match("Match the problem to its state.", [["Climbing Stairs", "step i"], ["Edit Distance", "prefixes i and j"], ["Coin Change", "amount a"], ["Burst Balloons", "range l to r"]], "The state is whatever you need to know to continue."),
      ] },
      { title: "Build it", items: [
        build("House Robber", "Each number is the money in a house. You cannot rob two houses next to each other. Return the most you can take.", "rob", "def rob(nums):\n    pass\n", [[[[1, 2, 3, 1]], 4], [[[2, 7, 9, 3, 1]], 12], [[[]], 0], [[[5]], 5], [[[2, 1, 1, 2]], 4]], "def rob(nums):\n    prev = cur = 0\n    for n in nums:\n        prev, cur = cur, max(cur, prev + n)\n    return cur\n", ["At each house: skip it, or take it plus the best from two houses back.", "You only need the last two results, not a whole table."]),
      ] },
      { title: "Harder builds", items: [
        build("Fewest coins", "Use each coin as often as you like. Return the fewest coins that make the amount, or -1.", "coins_needed", "def coins_needed(coins, amount):\n    # your table\n    pass\n", [[[[1, 2, 5], 11], 3], [[[2], 3], -1], [[[1, 3, 4], 6], 2], [[[1], 0], 0]], "def coins_needed(coins, amount):\n    dp = [0] + [float('inf')] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a:\n                dp[a] = min(dp[a], dp[a - c] + 1)\n    return dp[amount] if dp[amount] < float('inf') else -1\n", ["dp[a] is the fewest coins for amount a.", "Try each coin as the last one: dp[a - c] + 1."]),
        build("Split into words", "Return True if s can be cut into words from the list. Words may be used again.", "can_split", "def can_split(s, words):\n    pass\n", [[["leetcode", ["leet", "code"]], true], [["catsandog", ["cats", "dog", "sand", "and", "cat"]], false], [["aaa", ["a"]], true]], "def can_split(s, words):\n    dp = [True] + [False] * len(s)\n    for i in range(1, len(s) + 1):\n        dp[i] = any(i >= len(w) and dp[i - len(w)] and s[i - len(w):i] == w for w in words)\n    return dp[len(s)]\n", ["dp[i] means: the first i letters can be split.", "The last word ends at i. Was everything before it fine?"]),
        build("Longest rising line", "Return the length of the longest strictly rising selection. You may skip numbers, but must keep the order.", "rising", "def rising(nums):\n    pass\n", [[[[10, 9, 2, 5, 3, 7, 101, 18]], 4], [[[7, 7]], 1], [[[]], 0]], "def rising(nums):\n    dp = []\n    for i, n in enumerate(nums):\n        dp.append(1 + max((dp[j] for j in range(i) if nums[j] < n), default=0))\n    return max(dp, default=0)\n", ["dp[i] is the longest line that ends at nums[i].", "Look back at every smaller number before it.", "O(n²) is fine here. With bisect it can be O(n log n)."]),
        build("Ways to decode", "1 is A, 2 is B, up to 26 is Z. Return how many ways the digits can be read. \"12\" is AB or L.", "decode", "def decode(s):\n    pass\n", [[["12"], 2], [["226"], 3], [["06"], 0], [["10"], 1]], "def decode(s):\n    a, b = 1, 1 if s[0] != '0' else 0\n    for i in range(1, len(s)):\n        now = 0\n        if s[i] != '0':\n            now += b\n        if 10 <= int(s[i - 1:i + 1]) <= 26:\n            now += a\n        a, b = b, now\n    return b\n", ["The last letter used one digit or two digits.", "One digit must not be 0. Two digits must be 10 to 26."]),
      ] },
    ],
  },
  {
    id: "dp2", title: "Advanced DP", tagline: "Two dimensions and harder choices", skill: "patterns", b: 4.3, boss: "The Infinite Table", chapter: "dp", problems: [1143, 72, 416, 518, 494, 309, 312],
    lessons: [
      { title: "Two strings, one grid", items: [
        teach("Draw the grid by hand once", "Put one string on the side and the other on top. Add an empty row and column for the empty string. Each cell answers the question for two shorter strings.", { code: `       ""  a  c  e\n   ""   0  0  0  0\n   a    0  1  1  1\n   b    0  1  1  1\n   c    0  1  2  2` }),
        pick("Why the extra row and column of zeros?", ["They are the base case: one string is empty", "To make the code longer", "Python needs them", "To store the answer once the grid is full"], "Without them, every cell needs a special check at the edge."),
        build("Longest shared letters", "Return the length of the longest text you can get from both strings by deleting letters.", "shared", "def shared(a, b):\n    pass\n", [[["abcde", "ace"], 3], [["abc", "def"], 0], [["", "x"], 0], [["bsbininm", "jmjkbkjkv"], 1]], "def shared(a, b):\n    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\n    for i in range(1, len(a) + 1):\n        for j in range(1, len(b) + 1):\n            if a[i - 1] == b[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1] + 1\n            else:\n                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\n    return dp[-1][-1]\n", ["Equal letters: diagonal plus 1.", "Otherwise: the better of above and left."]),
        teach("Edit distance: three moves", "To turn a into b you can delete, insert or replace. Each one looks at a different neighbour: above, left, or diagonal.", { code: `if a[i-1] == b[j-1]:\n    dp[i][j] = dp[i-1][j-1]\nelse:\n    dp[i][j] = 1 + min(dp[i-1][j],     # delete\n                       dp[i][j-1],     # insert\n                       dp[i-1][j-1])   # replace` }),
        pick("What is dp[i][0], the cost to turn i letters into an empty text?", ["i", "0", "1", "Infinity"], "You delete all i letters."),
        build("Edit distance", "Return the fewest inserts, deletes and replacements that turn a into b.", "edits", "def edits(a, b):\n    pass\n", [[["horse", "ros"], 3], [["", "ab"], 2], [["same", "same"], 0], [["intention", "execution"], 5]], "def edits(a, b):\n    dp = [[i + j if i * j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]\n    for i in range(1, len(a) + 1):\n        for j in range(1, len(b) + 1):\n            if a[i - 1] == b[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1]\n            else:\n                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])\n    return dp[-1][-1]\n", ["Fill the first row with 0, 1, 2... and the first column too.", "Then use the rule from the card."]),
        fill("The letters are equal. Take the diagonal.", `if a[i - 1] == b[j - 1]:\n    dp[i][j] = dp[___][___] + 1`, ["i - 1", "j - 1"], ["i", "j", "i + 1"], "Both strings get one letter shorter."),
        pick("Each row of the table only uses the row above it. What can you save?", ["Memory: keep two rows, and not the whole grid", "Time: skip every second row of the table", "Both loops, as one is enough", "Nothing at all"], "The time stays n × m, but the memory drops to one row's length."),
      ] },
      { title: "Knapsack", items: [
        teach("Take it or leave it, with a limit", "Each item has a weight and a value, and the bag has a limit. The state is how much room is left. For each item: skip it, or take it and lose that much room.", { code: `dp = [0] * (cap + 1)\nfor w, v in items:\n    for c in range(cap, w - 1, -1):   # backwards\n        dp[c] = max(dp[c], dp[c - w] + v)` }),
        pick("Why does the inner loop go backwards?", ["So each item is used at most once", "It is faster", "So that the smallest bags are filled before others", "Python needs it"], "Going forwards, dp[c - w] may already include this same item."),
        pick("You may use each item as often as you like. What changes?", ["Loop forwards", "Sort the items", "Use a 3D table", "Nothing"], "Then reusing the item in the same round is exactly what you want."),
        build("Fill the bag", "items holds [weight, value]. Use each at most once. Return the best value within the weight limit.", "best_bag", "def best_bag(items, cap):\n    pass\n", [[[[[1, 1], [3, 4], [4, 5], [5, 7]], 7], 9], [[[[5, 10]], 4], 0], [[[], 3], 0], [[[[1, 5]], 3], 5]], "def best_bag(items, cap):\n    dp = [0] * (cap + 1)\n    for w, v in items:\n        for c in range(cap, w - 1, -1):\n            dp[c] = max(dp[c], dp[c - w] + v)\n    return dp[cap]\n", ["dp[c] is the best value with room c.", "The last test fails if you loop forwards."]),
        build("Two equal halves", "Return True if the numbers can be split into two groups with the same sum.", "halves", "def halves(nums):\n    pass\n", [[[[1, 5, 11, 5]], true], [[[1, 2, 3, 5]], false], [[[2, 2]], true], [[[1]], false]], "def halves(nums):\n    total = sum(nums)\n    if total % 2:\n        return False\n    can = {0}\n    for n in nums:\n        can |= {c + n for c in can}\n    return total // 2 in can\n", ["If the total is odd, it is impossible.", "Otherwise: can some numbers reach exactly half? That is a knapsack.", "You can keep a set of all sums you can reach."]),
        out(`dp = [0, 0, 0, 0]\nfor w, v in [(1, 5), (2, 6)]:\n    for c in range(3, w - 1, -1):\n        dp[c] = max(dp[c], dp[c - w] + v)\nprint(dp)`, "[0, 5, 6, 11]", "With room for 3, both items fit: 5 + 6."),
        bug("Each item may be used once, but the result is too high. Which line is wrong?", `for w, v in items:\n    for c in range(w, cap + 1):\n        dp[c] = max(dp[c], dp[c - w] + v)`, 2, "Going forwards, the same item is used again and again. Loop from cap down to w."),
      ] },
      { title: "Ranges and states", items: [
        teach("Sometimes the state is a mode", "For stock problems, ask which situation you can be in: holding a share, just sold, or free. Write one value per situation, and update them each day.", { code: `hold = max(hold, free - price)   # keep, or buy\nsold = hold_before + price       # sell today\nfree = max(free, sold_before)    # rest` }),
        pick("What does `hold` store in that code?", ["The best money you can have while owning a share", "The price of the share you own", "The profit from the last share that you sold", "The day you bought"], "One sentence per state. That is the whole trick."),
        build("Sell, then rest", "After you sell, you must wait one day before you buy again. You can own one share at a time. Return the best total profit.", "profit", "def profit(prices):\n    pass\n", [[[[1, 2, 3, 0, 2]], 3], [[[1]], 0], [[[5, 4, 3]], 0]], "def profit(prices):\n    hold, sold, free = float('-inf'), 0, 0\n    for p in prices:\n        hold, sold, free = max(hold, free - p), hold + p, max(free, sold)\n    return max(sold, free)\n", ["Three values: hold, sold, free.", "Update all three at once, so each one uses yesterday's values."]),
        teach("Range DP: which one goes last?", "For Burst Balloons, choosing the first one breaks the list into parts that affect each other. Choose the last one, and the two sides become independent. Solve short ranges before long ones.", { code: `for size in range(1, n + 1):\n    for l in range(0, n - size + 1):\n        r = l + size - 1\n        # try each k in l..r as the last one` }),
        build("Longest mirrored part", "Return the longest palindrome inside s. If there are several, return the first.", "mirror", "def mirror(s):\n    pass\n", [[["babad"], "bab"], [["cbbd"], "bb"], [["a"], "a"], [[""], ""]], "def mirror(s):\n    best = ''\n    for i in range(len(s)):\n        for l, r in ((i, i), (i, i + 1)):\n            while l >= 0 and r < len(s) and s[l] == s[r]:\n                l -= 1\n                r += 1\n            if r - l - 1 > len(best):\n                best = s[l + 1:r]\n    return best\n", ["Every palindrome has a middle: one letter, or the gap between two.", "Grow outwards from each middle while both ends match."]),
        build("Paths around walls", "Move only right or down from the top left to the bottom right. 1 is a wall. Return the number of paths.", "paths", "def paths(grid):\n    pass\n", [[[[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], 2], [[[[0, 1], [1, 0]]], 0], [[[[1]]], 0], [[[[0, 0]]], 1]], "def paths(grid):\n    row = [0] * len(grid[0])\n    row[0] = 1\n    for line in grid:\n        for c in range(len(line)):\n            if line[c]:\n                row[c] = 0\n            elif c:\n                row[c] += row[c - 1]\n    return row[-1]\n", ["Ways to a cell = ways from above + ways from the left.", "A wall has 0 ways."]),
        pick("How do you work out the cost of a DP solution?", ["Number of states times the work per state", "The size of the input squared", "The depth of the recursion only", "The number of base cases"], "For example, n × m cells with O(1) work each is O(n × m)."),
        match("Match the problem to its state.", [["edit distance", "i and j"], ["knapsack", "room left"], ["stock with a rest day", "hold, sold or free"], ["burst balloons", "range l to r"]], "Find the state, and the rest follows."),
      ] },
    ],
  },
  masks,
  {
    id: "union", title: "Shortest paths and union-find", tagline: "Cheapest roads and joined groups", skill: "patterns", b: 3.9, boss: "The Negative Edge", chapter: "weighted", problems: [547, 743, 684, 1584, 787, 1631, 1334],
    lessons: [
      { title: "Dijkstra", items: [
        teach("BFS with a price tag", "When roads have different costs, fewest steps is not cheapest. Use a heap and always continue from the cheapest place reached so far. The first time a place leaves the heap, its cost is final.", { code: `heap, done = [(0, start)], {}\nwhile heap:\n    cost, node = heappop(heap)\n    if node in done:\n        continue\n    done[node] = cost\n    for nb, w in graph[node]:\n        heappush(heap, (cost + w, nb))` }),
        pick("A to B costs 9. A to C costs 2 and C to B costs 3. Which B leaves the heap first?", ["(5, B)", "(9, B)", "(2, B)", "Both together"], "2 + 3 is 5, which is less than 9."),
        pick("Why `if node in done: continue`?", ["The heap can hold old, more expensive entries", "To stop at the goal", "To stop the heap from growing without any limit", "To skip the start"], "A place can be pushed several times. Only the cheapest one counts."),
        fill("Push the neighbour with its total cost.", `for nb, w in graph[node]:\n    heappush(heap, (___ + w, nb))`, ["cost"], ["w", "0", "node"], "It is the cost so far plus this road."),
        build("Cheapest trip", "roads holds [from, to, cost], one way. Return the lowest cost from a to b, or -1.", "trip", "import heapq\n\ndef trip(roads, a, b):\n    pass\n", [[[[["A", "B", 9], ["A", "C", 2], ["C", "B", 3]], "A", "B"], 5], [[[["A", "B", 1]], "B", "A"], -1], [[[], "A", "A"], 0]], "import heapq\n\ndef trip(roads, a, b):\n    graph = {}\n    for x, y, w in roads:\n        graph.setdefault(x, []).append((y, w))\n    heap, done = [(0, a)], set()\n    while heap:\n        cost, node = heapq.heappop(heap)\n        if node == b:\n            return cost\n        if node in done:\n            continue\n        done.add(node)\n        for nb, w in graph.get(node, []):\n            heapq.heappush(heap, (cost + w, nb))\n    return -1\n", ["Build the neighbours with their costs first.", "Return the cost as soon as b leaves the heap."]),
        build("The signal", "times holds [from, to, time]. A signal starts at node k, and nodes are 1 to n. Return when the last node hears it, or -1 if some never do.", "signal", "import heapq\n\ndef signal(times, n, k):\n    pass\n", [[[[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], 2], [[[[1, 2, 1]], 2, 2], -1], [[[], 1, 1], 0]], "import heapq\n\ndef signal(times, n, k):\n    graph = {}\n    for a, b, w in times:\n        graph.setdefault(a, []).append((b, w))\n    heap, done = [(0, k)], {}\n    while heap:\n        t, node = heapq.heappop(heap)\n        if node in done:\n            continue\n        done[node] = t\n        for nb, w in graph.get(node, []):\n            heapq.heappush(heap, (t + w, nb))\n    return max(done.values()) if len(done) == n else -1\n", ["Run Dijkstra to every node.", "The answer is the largest of the final times."]),
      ] },
      { title: "Union-Find", items: [
        teach("Every group has a boss", "Each item points to a parent. Follow the parents to find the group's root. To join two groups, point one root at the other. Two items are connected if they have the same root.", { code: `parent = list(range(n))\n\ndef find(x):\n    while parent[x] != x:\n        parent[x] = parent[parent[x]]   # shortcut\n        x = parent[x]\n    return x\n\ndef union(a, b):\n    parent[find(a)] = find(b)` }),
        out(`parent = [0, 0, 1, 3]\nx = 2\nwhile parent[x] != x:\n    x = parent[x]\nprint(x)`, "0", "2 points to 1, 1 points to 0, and 0 is its own parent."),
        bug("Items end up in the wrong groups. Which line is wrong?", `def union(a, b):\n    ra = find(a)\n    rb = find(b)\n    parent[a] = rb`, 4, "It must move the root: parent[ra] = rb. Otherwise only a changes group, and its friends stay behind."),
        pick("When is Union-Find a better fit than DFS?", ["Edges arrive one by one, and you keep asking who is connected", "You need the shortest path", "The graph is a tree, and you need its depth from the root", "You need to list all the paths between two nodes"], "DFS would start again after each new edge."),
        build("How many groups?", "There are n people, 0 to n - 1, and pairs who know each other. Friends of friends are in the same group. Return the number of groups.", "groups", "def groups(n, pairs):\n    pass\n", [[[5, [[0, 1], [1, 2], [3, 4]]], 2], [[3, []], 3], [[2, [[0, 1], [1, 0]]], 1]], "def groups(n, pairs):\n    parent = list(range(n))\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    count = n\n    for a, b in pairs:\n        ra, rb = find(a), find(b)\n        if ra != rb:\n            parent[ra] = rb\n            count -= 1\n    return count\n", ["Start with n groups.", "Each join of two different roots makes one group fewer."]),
        build("The extra cable", "A tree got one extra edge. Return the edge, in the order given, that closes the loop.", "extra", "def extra(edges):\n    pass\n", [[[[[1, 2], [1, 3], [2, 3]]], [2, 3]], [[[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], [1, 4]]], "def extra(edges):\n    parent = {}\n    def find(x):\n        parent.setdefault(x, x)\n        while parent[x] != x:\n            x = parent[x]\n        return x\n    for a, b in edges:\n        ra, rb = find(a), find(b)\n        if ra == rb:\n            return [a, b]\n        parent[ra] = rb\n", ["Join the edges one by one.", "If both ends already have the same root, this is the extra one."]),
        pick("What does the shortcut line in find do?", ["It moves nodes closer to the root, so later calls are fast", "It removes the groups that are empty", "It sorts the group by size", "It joins two groups"], "This is called path compression. It makes each call almost O(1)."),
      ] },
      { title: "Choose the right walk", items: [
        teach("Connect everything for the least money", "A minimum spanning tree joins all nodes at the lowest total cost. Kruskal's way: sort the roads by cost, and take each one that joins two different groups. It is greedy plus Union-Find.", { code: `for cost, a, b in sorted(roads):\n    if find(a) != find(b):\n        union(a, b)\n        total += cost` }),
        match("Match the question to the tool.", [["fewest steps, equal cost", "BFS"], ["cheapest path", "Dijkstra"], ["negative costs", "Bellman-Ford"], ["connect all cheaply", "Kruskal"]], "Learn the question, not only the code."),
        pick("You need the shortest way between every pair of 100 cities. What is simple and fast enough?", ["Floyd-Warshall, O(n³)", "Try every path", "One BFS per city with the costs ignored", "Binary search"], "100³ is a million steps."),
        pick("Flights have prices, and you may change planes at most k times. Why does plain Dijkstra go wrong?", ["The cheapest way to a city may use too many flights", "Prices are not sorted", "Planes can fly both ways, so it loops for ever", "It cannot handle more than one goal"], "Add the number of flights to the state."),
        build("Wire the village", "Houses are 0 to n - 1, and roads holds [a, b, cost]. Return the lowest cost to connect all houses, or -1.", "wire", "def wire(n, roads):\n    pass\n", [[[4, [[0, 1, 1], [1, 2, 2], [0, 2, 9], [2, 3, 3]]], 6], [[3, [[0, 1, 5]]], -1], [[1, []], 0]], "def wire(n, roads):\n    parent = list(range(n))\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    total, joined = 0, 1\n    for a, b, cost in sorted(roads, key=lambda r: r[2]):\n        if find(a) != find(b):\n            parent[find(a)] = find(b)\n            total += cost\n            joined += 1\n    return total if joined == n else -1\n", ["Sort by cost.", "Take a road only if it joins two groups.", "You need exactly n - 1 roads in the end."]),
        build("Cheap flights, few stops", "flights holds [from, to, price]. Return the lowest price from a to b with at most k stops on the way, or -1.", "fly", "def fly(n, flights, a, b, k):\n    pass\n", [[[3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1], 200], [[3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], 500], [[2, [], 0, 1, 3], -1]], "def fly(n, flights, a, b, k):\n    best = [float('inf')] * n\n    best[a] = 0\n    for _ in range(k + 1):\n        new = best[:]\n        for x, y, p in flights:\n            new[y] = min(new[y], best[x] + p)\n        best = new\n    return best[b] if best[b] < float('inf') else -1\n", ["k stops means at most k + 1 flights.", "Repeat k + 1 times: try to improve every city with one more flight.", "Use a copy, so one round adds only one flight."]),
      ] },
      allPairs,
    ],
  },
  graph2,
  {
    id: "conc", title: "Concurrency", tagline: "Two things at once, safely", skill: "design", b: 3.9, boss: "The Deadlock",
    lessons: [
      { title: "Races", items: [
        teach("Read, change, write can be interrupted", "Two threads both read 5, both add 1, and both write 6. One update is lost. That is a race condition. The fix is to make the three steps act as one.", { code: `# not safe\nbalance = read()\nwrite(balance + 1)\n\n# safe\nwith lock:\n    balance = read()\n    write(balance + 1)` }),
        pick("Two threads each do count += 1 a thousand times with no lock. What can the final count be?", ["Anything up to 2,000", "Always 2,000", "Always 1,000", "More than 2,000"], "Updates can overwrite each other, so some get lost."),
        pick("Thread 1 holds A and wants B. Thread 2 holds B and wants A. What is this?", ["A deadlock", "A race condition", "A cache miss", "A memory leak"], "Each waits for the other forever."),
        pick("What is the simplest way to prevent that?", ["Always take locks in the same order", "Use more locks", "Give each thread its own lock", "Lock for longer"], "With one agreed order, a circle of waiting cannot form."),
        match("Match the problem to the tool.", [["one at a time", "lock"], ["at most N at a time", "semaphore"], ["hand work over", "queue"], ["all or nothing", "transaction"]], "Queues are often the easiest to reason about."),
        bug("If work() raises an error, every other thread hangs. Which line is the problem?", `lock.acquire()\nwork()\nlock.release()`, 3, "release() is skipped when work() raises. Use `with lock:`, which always releases."),
      ] },
      { title: "Threads, processes, async", items: [
        teach("What are you waiting for?", "If your program mostly waits (network, disk), use async or threads. If it mostly computes, use several processes. In standard Python, the GIL lets only one thread run Python code at a time.", { code: `# waiting: run together\nawait asyncio.gather(fetch(a), fetch(b))\n\n# computing: use more cores\nwith ProcessPoolExecutor() as pool:\n    pool.map(crunch, chunks)` }),
        pick("You download 500 pages. What fits best?", ["async or a pool of threads", "500 processes", "One loop, one at a time", "A bigger list"], "The time is spent waiting, so wait for many at once."),
        pick("You resize 10,000 images in standard Python. What fits best?", ["A pool of processes, about one per core", "10,000 threads", "async", "One async function with many tasks"], "This is CPU work, so it needs more cores."),
        pick("You call time.sleep(5) inside an async function. What happens?", ["Everything on that event loop stops for 5 seconds", "Only that function waits, the others carry on", "It is skipped", "It raises an error"], "Use await asyncio.sleep(5) to let others run."),
        pick("A queue grows without limit because producers are faster than consumers. What do you add?", ["A maximum size, so producers slow down", "More memory", "A second queue", "A faster disk, so more items fit"], "This is called backpressure."),
        pick("Two people edit the same document. Both save. How do you stop the second save from silently wiping out the first?", ["A version number that must match on save", "Keep the last save", "Lock the file for whoever opens it first", "Save more often"], "This is optimistic locking. If the version changed, the save is refused and can be merged."),
      ] },
      { title: "Make it safe", items: [
        teach("Three ways to be safe", "Do not share: give each worker its own data. Do not change: pass values that never change. Or take turns: use a lock. Try them in that order.", {}),
        pick("Eight workers each count words in their own file. How should they combine the counts?", ["Each returns its own count, and one place adds them up", "All of them add to one shared dictionary as they go along", "Each locks the dictionary for every word", "They write to one file at the same time"], "With no shared data there is nothing to lock."),
        pick("A lock protects a whole web request, including a 2 second call to another service. What is the problem?", ["Everyone waits in line for 2 seconds each", "The lock will break after one second", "The call is not safe", "There is no problem"], "Hold a lock for as short as you can, and never while waiting for the network."),
        teach("Play the interleaving", "To find a race, write down the steps of two workers and mix them in the worst order. The next task makes the computer do that for you.", { code: `A reads 5\n        B reads 5\nA writes 6\n        B writes 6     # one update is lost` }),
        build("Replay the race", "steps is a list like [\"A\", \"read\"] or [\"A\", \"write\"]. A read copies the shared number to that worker. A write stores the worker's copy plus 1. The shared number starts at 0. Return it at the end.", "replay", "def replay(steps):\n    shared = 0\n    return shared\n", [[[[["A", "read"], ["A", "write"], ["B", "read"], ["B", "write"]]], 2], [[[["A", "read"], ["B", "read"], ["A", "write"], ["B", "write"]]], 1], [[[]], 0]], "def replay(steps):\n    shared, copy = 0, {}\n    for who, what in steps:\n        if what == 'read':\n            copy[who] = shared\n        else:\n            shared = copy[who] + 1\n    return shared\n", ["Keep each worker's copy in a dictionary.", "On a write, use the old copy. That is exactly the bug."]),
        build("Only if nothing changed", "Fix lost updates with versions. Each save is [version_seen, text]. Accept it only if version_seen is the current version, then the version goes up by 1. Start at version 0 with empty text. Return [accepted list, final text].", "save_all", "def save_all(saves):\n    pass\n", [[[[[0, "a"], [0, "b"], [1, "c"]]], [[true, false, true], "c"]], [[[]], [[], ""]]], "def save_all(saves):\n    version, text, ok = 0, '', []\n    for seen, new in saves:\n        good = seen == version\n        ok.append(good)\n        if good:\n            version += 1\n            text = new\n    return [ok, text]\n", ["Compare version_seen with the current version.", "A refused save changes nothing."]),
      ] },
      { title: "Scenarios at work", items: [
        teach("Most races live in the database", "You may never start a thread, but two requests can still run at once. Every check-then-write on shared rows is a possible race.", { code: `# two requests at once can both pass the check\nif stock(item) > 0:\n    take_one(item)\n\n# one atomic step\nUPDATE items SET stock = stock - 1\nWHERE id = 7 AND stock > 0;` }),
        pick("The last concert ticket was sold twice. What is the best fix?", ["One UPDATE with the condition inside, then check if a row changed", "Check the stock twice before selling", "Add a 1 second pause between sales", "Read the stock, wait a moment, then read it again and sell"], "The database does the check and the change as one step."),
        pick("A nightly job sometimes runs twice at the same time, on two servers. What do you add?", ["A shared lock with an expiry time, and work that is safe to repeat", "A longer time between two runs", "A second job that checks the first", "A check at the start of the job that looks for the other process"], "The expiry frees the lock if the holder crashes."),
        pick("The app freezes now and then, and uses no CPU while frozen. What do you suspect?", ["A deadlock, or waiting for something with no timeout", "An endless loop", "A slow algorithm that only shows on large input", "Too many users"], "No CPU means everyone is waiting. A busy loop would use a whole core."),
        match("Match the symptom to the likely cause.", [["a count is sometimes too low", "lost update"], ["frozen, no CPU", "deadlock"], ["frozen, full CPU", "endless loop"], ["memory keeps growing", "queue with no limit"]], "Symptoms narrow the search before you read any code."),
      ] },
    ],
  },
  {
    id: "sysd", title: "System design", tagline: "Turn a vague idea into boxes that work", skill: "design", b: 4.0, boss: "The Single Point of Failure",
    lessons: [
      { title: "Start with numbers", items: [
        teach("Ask before you draw", "First find out what it must do, how many people use it, and what must never go wrong. Then do rough maths. The numbers tell you whether one server is enough.", { code: `10M users x 10 reads a day = 100M reads\n100M / 100,000 seconds    = 1,000 per second\n(a day is about 100,000 seconds)` }),
        pick("\"Design a URL shortener.\" What do you do first?", ["Ask how many links, how many clicks, and how long they live", "Draw a load balancer", "Choose a database", "Write the hash function, since everything else depends on it"], "Design without requirements is guessing."),
        pick("50 million requests a day. About how many per second?", ["About 500", "About 50", "About 5,000", "About 50,000"], "50,000,000 / 100,000 is 500. Plan for peaks a few times higher."),
        match("Match the piece to its job.", [["load balancer", "spreads requests"], ["cache", "keeps hot data close"], ["queue", "holds work for later"], ["replica", "copy of the data"]], "Each box should solve a problem you can name."),
        pick("Sign-up sends a welcome email, which takes 3 seconds. How do you make sign-up fast?", ["Put the email in a queue and answer right away", "Open a second connection to the mail server", "Add a loading bar", "Skip the email"], "The user does not need to wait for it. A worker sends it and retries if it fails."),
        order("Run a design interview.", ["Ask about requirements", "Estimate the load", "Sketch the main parts", "Go deep on the hardest part", "Talk about failure and limits"], "Going deep too early is the most common mistake."),
      ] },
      { title: "Caching and failure", items: [
        teach("A cache is a deal: speed for freshness", "The cache answers repeat questions fast, but it can be out of date. Decide how old is acceptable, and what happens when it is empty.", { anim: "cache" }),
        pick("Which data is the best fit for a cache?", ["Read often, changes rarely", "Changes every second", "Read once a year", "Must be exact to the cent at all times"], "That is where stale copies hurt least and help most."),
        pick("The cache is full. LRU removes which item?", ["The one not used for the longest time", "The newest one", "The one that was used the fewest times", "A random one"], "LRU means least recently used."),
        pick("You have 3 app servers and 1 database. What is the single point of failure?", ["The database", "Any app server", "The users", "None"], "If one app server dies, two are left. If the database dies, everything stops."),
        pick("Sessions are stored in each server's memory. You add a second server. What breaks?", ["Users get signed out when they reach the other server", "The database gets twice as many writes per user", "Passwords leak", "Nothing"], "Keep servers stateless and put sessions in a shared store or a signed cookie."),
        pick("Reads are 100 times more common than writes. What do you add first?", ["Read replicas or a cache", "Sharding by user", "A bigger write queue", "More writes"], "Copies help with reads. Sharding is a bigger step, mostly for writes and size."),
        pick("A replica is 2 seconds behind. A user edits their name and sees the old one. What is a simple fix?", ["Read from the main database right after that user writes", "Remove the replicas", "Ask them to refresh", "Make every read by every user go to the main database"], "This is called read-your-own-writes."),
      ] },
      { title: "The building blocks", items: [
        teach("Follow one request through the boxes", "The user's browser asks DNS for the address, talks to a CDN for images, then to a load balancer, then to an app server, then to a cache or a database. Each box exists because of one problem.", { code: `browser -> DNS\nbrowser -> CDN            images, scripts\nbrowser -> load balancer -> app server -> cache\n                                       -> database\n                                       -> queue -> worker` }),
        match("Match the problem to the box.", [["users far away load slowly", "CDN"], ["one server is not enough", "load balancer"], ["slow work blocks the answer", "queue"], ["finding text in documents", "search index"]], "Never add a box without naming its problem."),
        pick("A server dies. How does the load balancer know?", ["It calls a health check every few seconds", "The server sends it a message before it dies", "A user reports it", "It restarts all servers daily"], "After a few failed checks, it stops sending traffic there."),
        teach("How much can one machine do?", "Rough numbers help you judge. One app server handles hundreds to a few thousand simple requests per second. One SQL database handles thousands of simple queries per second. A memory cache handles about a hundred thousand.", { code: `read from memory      ~ 0.0001 ms\nread from SSD         ~ 0.1 ms\nsame data centre      ~ 0.5 ms\nacross the ocean      ~ 150 ms` }),
        pick("You have 200 requests per second, and someone proposes 12 database shards. What do you say?", ["One database with an index is plenty for now", "Good, sharding later is always harder to do", "Use 24, to be on the safe side", "Shard the app servers instead"], "Start simple, and say which number would make you change it."),
        pick("Each photo is 2 MB, and you get 1 million a day. How much storage is that per day?", ["2 TB", "2 GB", "20 GB", "200 TB"], "1,000,000 × 2 MB is 2,000,000 MB, which is 2 TB."),
        pick("Where do you store those photos?", ["In object storage, with only the link in the database", "In a database column, next to the other user data", "On the disk of each app server", "In the cache"], "Databases are poor and expensive at holding large files."),
      ] },
      { title: "Build it", items: [
        build("Rate limiter", "`times` holds request times in seconds, in order. Allow a request only if fewer than `limit` allowed requests happened in the last `window` seconds (time > now - window). Return a list of True and False.", "rate_limit", "from collections import deque\n\ndef rate_limit(times, limit, window):\n    pass\n", [[[[1, 2, 3, 12], 2, 10], [true, true, false, true]], [[[], 1, 1], []], [[[5, 5, 5], 1, 1], [true, false, false]], [[[0, 10], 1, 10], [true, true]]], "from collections import deque\n\ndef rate_limit(times, limit, window):\n    q, res = deque(), []\n    for t in times:\n        while q and q[0] <= t - window:\n            q.popleft()\n        ok = len(q) < limit\n        if ok:\n            q.append(t)\n        res.append(ok)\n    return res\n", ["Keep a queue of the allowed times.", "Before each request, drop the times that are too old.", "Only add the time if the request was allowed."]),
      ] },
      { title: "Harder builds", items: [
        build("Short links", "Turn a number into a short code with the 62 characters 0-9, a-z, A-Z in that order. 0 gives \"0\" and 62 gives \"10\".", "encode", "import string\n\nCHARS = string.digits + string.ascii_lowercase + string.ascii_uppercase\n\ndef encode(n):\n    pass\n", [[[0], "0"], [[61], "Z"], [[62], "10"], [[125], "21"]], "import string\n\nCHARS = string.digits + string.ascii_lowercase + string.ascii_uppercase\n\ndef encode(n):\n    out = CHARS[n % 62]\n    while n >= 62:\n        n //= 62\n        out = CHARS[n % 62] + out\n    return out\n", ["It works like reading digits, but with 62 and not 10.", "n % 62 is the last character, and n //= 62 drops it."]),
        build("Cache with expiry", "Steps are [\"set\", time, key, value] or [\"get\", time, key]. A value is gone `ttl` seconds after it was set. Return the answer of every get, or None.", "run", "def run(ttl, steps):\n    pass\n", [[[5, [["set", 0, "a", 1], ["get", 4, "a"], ["get", 5, "a"]]], [1, null]], [[5, [["set", 0, "a", 1], ["set", 3, "a", 2], ["get", 7, "a"], ["get", 7, "b"]]], [2, null]]], "def run(ttl, steps):\n    cache, out = {}, []\n    for s in steps:\n        if s[0] == 'set':\n            cache[s[2]] = (s[3], s[1] + ttl)\n        else:\n            value, until = cache.get(s[2], (None, 0))\n            out.append(value if s[1] < until else None)\n    return out\n", ["Store the value together with the time it expires.", "A set starts the clock again."]),
        build("Token bucket", "The bucket holds at most `size` tokens and starts full. It gains `rate` tokens per second. Each request takes one token if there is one. Return True or False for each request time.", "allow", "def allow(size, rate, times):\n    pass\n", [[[2, 1, [0, 0, 0, 1, 1]], [true, true, false, true, false]], [[1, 2, [0, 0.5, 0.6]], [true, true, false]], [[3, 1, []], []]], "def allow(size, rate, times):\n    tokens, last, out = size, 0, []\n    for t in times:\n        tokens = min(size, tokens + (t - last) * rate)\n        last = t\n        ok = tokens >= 1\n        if ok:\n            tokens -= 1\n        out.append(ok)\n    return out\n", ["Do not run a timer. Work out how many tokens arrived since the last request.", "Never go above size."]),
      ] },
    ],
  },
  {
    id: "security", title: "Security", tagline: "Think like the person who wants in", skill: "design", b: 3.8, boss: "The Injector",
    lessons: [
      { title: "Never trust input", items: [
        teach("Every input can be hostile", "Forms, URLs, headers, file names, even data from your own app on someone's phone. Anyone can send your server anything. Check it on the server.", { code: `# input becomes part of the command\nf"SELECT * FROM users WHERE name = '{name}'"\n\n# input stays data\ndb.execute("SELECT * FROM users WHERE name = ?", [name])` }),
        pick("Which fix really stops SQL injection?", ["Parameters in the query", "Removing all quotes from the text", "A hidden form field", "A longer password"], "Filtering always misses something. Parameters keep data apart from code."),
        pick("A comment contains <script>...</script>, and it runs in every reader's browser. What is this?", ["Cross-site scripting (XSS)", "SQL injection", "A denial of service", "Phishing"], "Escape user text when you show it. React does that by default."),
        bug("A user can read any file on the server. Which line lets them?", `@app.get("/files/{name}")\ndef read(name):\n    path = "/data/" + name\n    return open(path).read()`, 3, "A name like ../../etc/passwd climbs out of the folder. Look the file up by id, or check that the final path is still inside /data."),
        pick("/invoices/1001 is yours. You type /invoices/1002 and see someone else's. What is missing?", ["A check that the invoice belongs to you", "A login page in front of every invoice", "HTTPS", "A longer id"], "Being signed in is not the same as being allowed. This is one of the most common holes."),
        build("Safe query", "find(db, name) is open to SQL injection. Fix it with a parameter.", "run", `import sqlite3

def find(db, name):
    return db.execute(f"SELECT id FROM users WHERE name = '{name}'").fetchall()


# ---- leave this part ----
def run(name):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE users (id INTEGER, name TEXT)")
    db.executemany("INSERT INTO users VALUES (?, ?)", [(1, "ana"), (2, "o'neil")])
    return [r[0] for r in find(db, name)]
`, [[["ana"], [1]], [["x' OR '1'='1"], []], [["o'neil"], [2]]], `import sqlite3

def find(db, name):
    return db.execute("SELECT id FROM users WHERE name = ?", [name]).fetchall()


def run(name):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE users (id INTEGER, name TEXT)")
    db.executemany("INSERT INTO users VALUES (?, ?)", [(1, "ana"), (2, "o'neil")])
    return [r[0] for r in find(db, name)]
`, ["Put a ? where the value goes, with no quotes around it.", "Pass the value as a list: db.execute(sql, [name])."]),
      ] },
      { title: "Who are you, and may you?", items: [
        teach("Two different questions", "Authentication: who are you? Authorisation: are you allowed to do this? Get the first from a session or a token. Ask the second for every single action.", {}),
        match("Match the term to its meaning.", [["authentication", "who are you"], ["authorisation", "may you do this"], ["hashing", "one way, cannot be undone"], ["encryption", "two way, with a key"]], "People mix these up in interviews all the time."),
        pick("Why add a random salt to each password before hashing?", ["Two users with the same password get different hashes", "The hash becomes shorter and quicker to compare", "It lets you recover the password later", "It makes login faster"], "It also makes ready-made tables of hashes useless."),
        pick("Why is a fast hash like SHA-256 a bad choice for passwords?", ["Attackers can try billions of guesses per second", "It is not one way, so it can be turned back", "It is too long to store", "It gives a different result each time"], "bcrypt and Argon2 are slow on purpose."),
        pick("A session cookie is marked HttpOnly. What does that prevent?", ["JavaScript on the page from reading it", "It from being sent over HTTP", "Other users from signing in on this computer", "The cookie from expiring"], "A stolen script can then not copy the session. Use Secure and SameSite too."),
        pick("Login answers \"wrong password\" or \"no such user\". What is the risk?", ["Attackers learn which emails have accounts", "Users get confused", "It is slower than one single message", "There is none"], "Give one answer for both: wrong email or password."),
      ] },
      { title: "Secrets and scenarios", items: [
        teach("Give everything the least it needs", "A reporting job needs to read, so do not let it delete. If it is broken into, the damage stays small. This is called least privilege.", {}),
        pick("An API key is found in a public repo. What is the right order?", ["Cancel the key, check how it was used, then clean the repo", "Delete the file, and then make the repo private", "Delete the line in a new commit, and keep using the key", "Wait and see if anything happens"], "Until the key is cancelled, anyone who copied it can use it."),
        pick("Someone tries 10,000 passwords a minute on your login. What do you add first?", ["Rate limits per account and per address", "A CAPTCHA on the home page", "A bigger server", "Longer passwords for all new accounts"], "Slow them down. Also offer two-step login."),
        pick("A library you use has a known hole, and a fixed version exists. What do you do?", ["Update, run the tests, and release soon", "Wait for the next big release", "Copy the library into your repo", "Remove all the other libraries too"], "Attackers scan for known holes within hours."),
        pick("A support worker asks for your password to fix your account. What do you do?", ["Refuse, and report it through the official channel", "Send it in a private message", "Send half of it", "Change it first, then send the new one to them"], "No real support team needs it. People are a common way in."),
        order("Handle a data leak.", ["Stop the leak", "Save the logs", "Find out what was taken", "Tell the people affected", "Fix the cause and write it up"], "Save the logs early. They are your only evidence."),
        build("Mask the secrets", "Return the log line with the value after \"password=\" or \"token=\" replaced by ***. Values end at a space.", "mask", "def mask(line):\n    pass\n", [[["login user=ana password=hunter2 ok"], "login user=ana password=*** ok"], [["token=abc"], "token=***"], [["hello there"], "hello there"]], "def mask(line):\n    out = []\n    for part in line.split(' '):\n        key = part.split('=')[0]\n        out.append(key + '=***' if '=' in part and key in ('password', 'token') else part)\n    return ' '.join(out)\n", ["Split on spaces, and look at each part.", "Split a part on = to get its name."]),
      ] },
    ],
  },
  {
    id: "final4", title: "Hard mode final", tagline: "Hard problems and a real design", skill: "patterns", b: 4.4, boss: "The Bar Raiser", final: true,
    lessons: [
      { title: "Hard problems", items: [
        teach("Hard is usually two mediums", "When a problem looks impossible, look for two patterns you know stacked on each other. Say the slow solution first. Then ask which part is repeated.", {}),
        build("Smallest window", "Return the shortest part of s that holds all letters of t, counting repeats, or \"\" if there is none.", "smallest", "def smallest(s, t):\n    pass\n", [[["ADOBECODEBANC", "ABC"], "BANC"], [["a", "aa"], ""], [["a", "a"], "a"]], "from collections import Counter\n\ndef smallest(s, t):\n    need, missing = Counter(t), len(t)\n    l, best = 0, ''\n    for r, c in enumerate(s):\n        if need[c] > 0:\n            missing -= 1\n        need[c] -= 1\n        while missing == 0:\n            if not best or r - l + 1 < len(best):\n                best = s[l:r + 1]\n            need[s[l]] += 1\n            if need[s[l]] > 0:\n                missing += 1\n            l += 1\n    return best\n", ["Sliding window plus counts.", "Grow until nothing is missing, then shrink while that stays true.", "Keep one number, missing, so you do not compare whole dictionaries."]),
        build("Biggest profit from jobs", "Each job is [start, end, pay]. Jobs must not overlap, but may touch. Return the best total pay.", "best_pay", "def best_pay(jobs):\n    pass\n", [[[[[1, 3, 50], [2, 4, 10], [3, 5, 40], [3, 6, 70]]], 120], [[[[1, 2, 5], [1, 3, 6], [1, 4, 4]]], 6], [[[]], 0]], "from bisect import bisect_right\n\ndef best_pay(jobs):\n    jobs.sort(key=lambda j: j[1])\n    ends, dp = [j[1] for j in jobs], [0]\n    for i, (s, e, p) in enumerate(jobs):\n        k = bisect_right(ends, s, 0, i)\n        dp.append(max(dp[i], dp[k] + p))\n    return dp[-1]\n", ["Sort by end. For each job: skip it or take it. That is DP.", "If you take it, which earlier jobs still fit? Binary search on the end times."]),
        build("Alien dictionary", "The words are sorted by an unknown alphabet. Return the letters in an order that fits. When several are possible next, take the one that comes first in our alphabet. Return \"\" if it cannot be done.", "alien", "def alien(words):\n    pass\n", [[[["wrt", "wrf", "er", "ett", "rftt"]], "wertf"], [[["z", "x", "z"]], ""], [[["abc", "ab"]], ""], [[["b", "a"]], "ba"]], "import heapq\n\ndef alien(words):\n    after = {c: set() for w in words for c in w}\n    waits = {c: 0 for c in after}\n    for a, b in zip(words, words[1:]):\n        for x, y in zip(a, b):\n            if x != y:\n                if y not in after[x]:\n                    after[x].add(y)\n                    waits[y] += 1\n                break\n        else:\n            if len(a) > len(b):\n                return ''\n    ready = [c for c in waits if waits[c] == 0]\n    heapq.heapify(ready)\n    out = ''\n    while ready:\n        c = heapq.heappop(ready)\n        out += c\n        for n in after[c]:\n            waits[n] -= 1\n            if waits[n] == 0:\n                heapq.heappush(ready, n)\n    return out if len(out) == len(waits) else ''\n", ["Compare neighbours. The first different letter gives one rule.", "Then it is a topological sort.", "A longer word before its own beginning is impossible."]),
      ] },
      { title: "Project: job scheduler", items: [
        teach("Design, then build", "Background jobs arrive with a time to run. You need retries, and two workers must never take the same job. First answer the design questions, then write the core.", {}),
        pick("Where should the jobs be stored?", ["In a database, so that they survive a restart", "In a Python list that all of the workers share", "In the browser", "In a log file"], "A crash must not lose work."),
        pick("A worker takes a job and crashes. How does the job get done?", ["Its claim expires, and another worker takes it", "It is lost, and the user has to ask again", "Somebody restarts it by hand", "All workers run every job"], "This is called a lease or a visibility timeout."),
        pick("So a job may run twice. What do you ask of the people who write jobs?", ["Make them safe to run twice", "Make them short", "Make them log each step", "Never let them fail"], "Exactly once is not something you can promise over a network."),
        build("Which job is next?", "Steps are [\"add\", run_at, name] or [\"take\", now]. A take returns the due job (run_at <= now) with the earliest time, ties by name, and removes it, or None. Return the answers of every take.", "run", "import heapq\n\ndef run(steps):\n    pass\n", [[[[["add", 5, "mail"], ["add", 3, "report"], ["take", 2], ["take", 9], ["take", 9], ["take", 9]]], [null, "report", "mail", null]], [[[]], []]], "import heapq\n\ndef run(steps):\n    h, out = [], []\n    for s in steps:\n        if s[0] == 'add':\n            heapq.heappush(h, (s[1], s[2]))\n        else:\n            out.append(heapq.heappop(h)[1] if h and h[0][0] <= s[1] else None)\n    return out\n", ["You always want the earliest, so use a heap.", "Only pop if the top one is due."]),
        build("Retry with growing waits", "A job fails `fails` times and then works. The first wait is `base` seconds and doubles each time, up to `cap`. It may run at most `tries` times. Return [worked, list of waits].", "retry", "def retry(fails, tries, base, cap):\n    pass\n", [[[2, 5, 1, 60], [true, [1, 2]]], [[9, 4, 1, 3], [false, [1, 2, 3]]], [[0, 1, 1, 1], [true, []]]], "def retry(fails, tries, base, cap):\n    waits = []\n    for attempt in range(tries):\n        if attempt == fails:\n            return [True, waits]\n        if attempt < tries - 1:\n            waits.append(min(cap, base * 2 ** attempt))\n    return [False, waits]\n", ["Loop over the attempts.", "There is no wait after the last one.", "min(cap, base * 2 ** attempt)"]),
      ] },
    ],
  },
];
