import type { Unit } from "../../lib/learn/types.ts";
import { bug, build, fill, match, order, out, pick, teach } from "../../lib/learn/author.ts";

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
        pick("Word Search II has 30,000 words. Why put them in a trie?", ["One walk of the grid can follow all the words together", "It sorts the grid", "It uses less code", "It removes the need to mark visited cells"], "You stop as soon as no word starts with the letters so far."),
        match("Trie or something else?", [["autocomplete", "trie"], ["exact word check", "hash set"], ["most common word", "Counter"], ["next smallest word", "heap"]], "A trie earns its memory only when prefixes matter."),
        pick("When is a hash set better than a trie?", ["When you only check whole words", "When you need autocomplete", "When you match prefixes", "When you use wildcards"], "Use the simple tool unless you need prefixes."),
      ] },
      { title: "Build it", items: [
        build("Autocomplete", "Return every word that starts with `prefix`, sorted. Try building a trie for it.", "complete", "def complete(words, prefix):\n    pass\n", [[[["car", "cat", "dog"], "ca"], ["car", "cat"]], [[["app", "apple"], "app"], ["app", "apple"]], [[["a"], "b"], []], [[[], "x"], []]], "def complete(words, prefix):\n    root = {}\n    for w in words:\n        node = root\n        for c in w:\n            node = node.setdefault(c, {})\n        node['$'] = w\n    node = root\n    for c in prefix:\n        if c not in node:\n            return []\n        node = node[c]\n    res = []\n    def walk(n):\n        for k, v in n.items():\n            if k == '$':\n                res.append(v)\n            else:\n                walk(v)\n    walk(node)\n    return sorted(res)\n", ["Build the trie with nested dictionaries.", "Walk down the prefix, then collect everything below it."]),
      ] },
    ],
  },
  {
    id: "dp", title: "Dynamic programming", tagline: "Never solve the same thing twice", skill: "patterns", b: 4.0, boss: "The Overlapping Oracle", chapter: "dp",
    lessons: [
      { title: "Three questions", items: [
        teach("State, step, start", "1. What does dp[i] mean, in one sentence? 2. How do I get dp[i] from smaller ones? 3. What are the first values? Watch Climbing Stairs fill up.", { anim: "dp" }),
        pick("Climbing Stairs, 1 or 2 steps at a time. What is dp[i]?", ["dp[i-1] + dp[i-2]", "dp[i-1] * dp[i-2]", "dp[i-1] + 1", "i * 2"], "The last move came from one step below or from two steps below."),
        out(`dp = [1, 1]\nfor i in range(2, 6):\n    dp.append(dp[i - 1] + dp[i - 2])\nprint(dp[5])`, "8", "1, 1, 2, 3, 5, 8."),
        pick("House Robber: you cannot rob two neighbours. What is dp[i]?", ["max(dp[i-1], dp[i-2] + nums[i])", "max(dp[i-1] + nums[i], dp[i-2])", "max(nums)", "dp[i-2] + dp[i-1]"], "Either skip this house, or rob it and add the best up to two houses back."),
        fill("Remember answers, so each one is worked out once.", `from functools import cache\n\n@___\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)`, ["cache"], ["property", "save", "memo"], "This turns about 2ⁿ calls into n."),
        order("Work through a DP problem.", ["Say what dp[i] means", "Find how it depends on smaller ones", "Set the first values", "Choose the order to fill it", "Return the right cell"], "If you cannot say what dp[i] means in one sentence, stop and fix that first."),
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
    ],
  },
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
      { title: "Build it", items: [
        build("Rate limiter", "`times` holds request times in seconds, in order. Allow a request only if fewer than `limit` allowed requests happened in the last `window` seconds (time > now - window). Return a list of True and False.", "rate_limit", "from collections import deque\n\ndef rate_limit(times, limit, window):\n    pass\n", [[[[1, 2, 3, 12], 2, 10], [true, true, false, true]], [[[], 1, 1], []], [[[5, 5, 5], 1, 1], [true, false, false]], [[[0, 10], 1, 10], [true, true]]], "from collections import deque\n\ndef rate_limit(times, limit, window):\n    q, res = deque(), []\n    for t in times:\n        while q and q[0] <= t - window:\n            q.popleft()\n        ok = len(q) < limit\n        if ok:\n            q.append(t)\n        res.append(ok)\n    return res\n", ["Keep a queue of the allowed times.", "Before each request, drop the times that are too old.", "Only add the time if the request was allowed."]),
      ] },
    ],
  },
];
