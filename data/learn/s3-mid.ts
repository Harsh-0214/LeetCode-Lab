import type { Unit } from "../../lib/learn/types.ts";
import { bug, build, fill, match, order, out, pick, teach } from "../../lib/learn/author.ts";

export const mid: Unit[] = [
  {
    id: "ll", title: "Linked lists", tagline: "Move pointers without losing the chain", skill: "ds", b: 2.8, boss: "The Lost Node", chapter: "ll",
    lessons: [
      { title: "Changing pointers", items: [
        teach("Save next before you change it", "Each node only knows the next one. Point a node backwards and you lose the rest, unless you saved it first. Step through this reversal.", { anim: "ll", code: `prev, cur = None, head\nwhile cur:\n    nxt = cur.next     # save\n    cur.next = prev    # flip\n    prev = cur         # step\n    cur = nxt\nreturn prev` }),
        order("Reverse a linked list.", ["prev, cur = None, head", "while cur:", "    nxt = cur.next", "    cur.next = prev", "    prev = cur", "    cur = nxt", "return prev"], "Save, flip, step, step. Return prev, because cur has run off the end."),
        pick("After the loop, why return prev and not cur?", ["cur is None and prev is the last node, now the front", "cur is the old head, which is now the last node", "prev is always None", "Both would work"], "The loop ends exactly when cur falls off the list."),
        pick("What does it cost to reach item k in a linked list?", ["O(k)", "O(1)", "O(log k)", "O(k²)"], "There is no index. You walk from the head."),
        bug("This should print every value. Which line makes it loop forever?", `cur = head\nwhile cur:\n    print(cur.val)\n    cur.next = cur.next`, 4, "It never moves forward. It should be cur = cur.next."),
        fill("Delete the node after `node`.", `node.next = node.next.___`, ["next"], ["val", "prev", "pop()"], "Skip over it, and nothing points to it any more."),
      ] },
      { title: "Two speeds", items: [
        teach("A dummy node removes special cases", "Put a fake node in front of the head. Now even the first real node has something before it, so deleting or adding at the front is the same as anywhere else.", { code: `dummy = ListNode(0, head)\ncur = dummy\n# ... change cur.next freely ...\nreturn dummy.next` }),
        pick("Slow moves one step and fast moves two. Fast reaches the end. Where is slow?", ["In the middle", "At the start", "At the end", "One before the end"], "Slow has covered half the distance."),
        pick("The list has a cycle. What happens with slow and fast?", ["They meet inside the cycle", "Fast reaches None", "They only meet at the head", "They never meet"], "Inside the loop the gap closes by one each step."),
        fill("Loop safely while fast jumps two steps.", `while fast and fast.___:\n    slow = slow.next\n    fast = fast.next.next`, ["next"], ["val", "prev", "next.next"], "You need fast.next to exist before reading fast.next.next."),
        pick("Remove the 2nd node from the end in one pass. How?", ["Start one pointer 2 steps ahead, then move both", "Count all the nodes first, then walk again", "Reverse the list twice", "Use a stack of values"], "When the front one reaches the end, the back one is in the right place."),
        pick("LRU cache: what does the hash map store for each key?", ["The node in the linked list", "The position number", "How often the key was used", "Only the value"], "With the node in hand you can unlink it in O(1)."),
      ] },
      { title: "Build it", items: [
        build("Merge two sorted lists", "To keep it runnable here, these are plain Python lists. Merge two sorted lists into one sorted list in O(a + b), without calling sort.", "merge", "def merge(a, b):\n    pass\n", [[[[1, 2, 4], [1, 3, 4]], [1, 1, 2, 3, 4, 4]], [[[], [5]], [5]], [[[], []], []], [[[7, 8], [1]], [1, 7, 8]]], "def merge(a, b):\n    res, i, j = [], 0, 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            res.append(a[i])\n            i += 1\n        else:\n            res.append(b[j])\n            j += 1\n    return res + a[i:] + b[j:]\n", ["Compare the front of each list and take the smaller one.", "When one list runs out, add the rest of the other."]),
      ] },
    ],
  },
  {
    id: "tree", title: "Trees", tagline: "Trust the recursion", skill: "ds", b: 3.0, boss: "The Base Case", chapter: "tree",
    lessons: [
      { title: "Depth first", items: [
        teach("Solve the small trees, then combine", "Pretend the function already works for the left and right child. What is the answer for this node? Write the base case first: what do you return for None?", { anim: "tree", code: `def depth(node):\n    if not node:\n        return 0\n    return 1 + max(depth(node.left), depth(node.right))` }),
        pick("What does depth(None) return, and why?", ["0, because an empty tree has no levels", "1, because None still counts as a node", "-1, because it is missing", "It crashes"], "The base case stops the recursion and gives the smallest answer."),
        order("Flip a tree left to right.", ["def invert(node):", "    if not node:", "        return None", "    left, right = invert(node.left), invert(node.right)", "    node.left, node.right = right, left", "    return node"], "Base case, flip the small trees, swap them, return this node."),
        match("Match the walk to its order.", [["preorder", "node, left, right"], ["inorder", "left, node, right"], ["postorder", "left, right, node"], ["level order", "row by row"]], "The name says when the node itself is visited."),
        bug("This counts the nodes. Which line is wrong?", `def count(node):\n    if not node:\n        return 1\n    return 1 + count(node.left) + count(node.right)`, 3, "An empty tree has 0 nodes. Returning 1 counts every missing child."),
        pick("A tree with n nodes is one long chain. How deep does the recursion go?", ["n", "log n", "1", "n²"], "Only a balanced tree has depth log n."),
      ] },
      { title: "Breadth first and BSTs", items: [
        teach("Level by level uses a queue", "Count how many nodes are in the queue now. That is exactly one level. Take out that many, and add their children for the next round.", { code: `q = deque([root])\nwhile q:\n    for _ in range(len(q)):   # one level\n        node = q.popleft()\n        if node.left:  q.append(node.left)\n        if node.right: q.append(node.right)` }),
        pick("Why read len(q) once, before the inner loop?", ["New children are added while the loop runs", "len(q) is slow", "The queue has to be empty before you start", "To skip the root"], "You only want the nodes of this level, not the ones you are adding."),
        pick("Is this a valid search tree: root 5, right child 8, and 8 has a left child 3?", ["No, 3 is on the right of 5 but smaller", "Yes, 3 is smaller than 8", "Yes, because 8 is larger than 5 too", "No, 8 should be on the left"], "Everything on the right of 5 must be above 5, not just the direct child."),
        fill("Pass the limits down when checking a search tree.", `def ok(node, low, high):\n    if not node:\n        return True\n    if not (low < node.val < high):\n        return False\n    return ok(node.left, low, node.val) and ok(node.right, ___, high)`, ["node.val"], ["low", "high", "0"], "Everything to the right must be larger than this node."),
        pick("You want the k-th smallest value in a search tree. What do you do?", ["Walk inorder and stop at the k-th", "Walk level by level", "Walk preorder and take the k-th", "Look at the k-th level"], "Inorder visits the values from small to large."),
        pick("Searching a balanced search tree with n nodes takes how long?", ["O(log n)", "O(n)", "O(1)", "O(n log n)"], "Each step drops half the tree."),
      ] },
      { title: "Build it", items: [
        build("Tree depth", "A tree is written as [value, left, right], and an empty tree is null (None). Return how many levels it has.", "depth", "def depth(tree):\n    pass\n", [[[null], 0], [[[1, null, null]], 1], [[[1, [2, null, null], [3, [4, null, null], null]]], 3]], "def depth(tree):\n    if tree is None:\n        return 0\n    value, left, right = tree\n    return 1 + max(depth(left), depth(right))\n", ["What should an empty tree return?", "Unpack it: value, left, right = tree.", "1 for this node, plus the deeper of the two sides."]),
      ] },
    ],
  },
  {
    id: "heap", title: "Heaps", tagline: "Always know the smallest", skill: "ds", b: 3.1, boss: "The Priority Inverter", chapter: "heap",
    lessons: [
      { title: "Smallest on top", items: [
        teach("A heap is only as sorted as it needs to be", "The parent is never larger than its children. So the smallest is always at the root, and adding or removing costs O(log n). Watch 1 bubble up.", { anim: "heap" }),
        out(`import heapq\nh = [5, 1, 4]\nheapq.heapify(h)\nprint(heapq.heappop(h))`, "1", "heappop always gives the smallest."),
        pick("How do you see the smallest item without removing it?", ["h[0]", "h[-1]", "min(h)", "heapq.peek(h)"], "The root sits at index 0."),
        fill("Python only has a min-heap. Make it act as a max-heap.", `heapq.heappush(h, ___n)\nlargest = -heapq.heappop(h)`, ["-"], ["+", "*", "~"], "Store negatives, so the largest number becomes the smallest."),
        bug("This keeps the k largest numbers. Which line is wrong?", `h = []\nfor n in nums:\n    heapq.heappush(h, n)\n    if len(h) >= k:\n        heapq.heappop(h)\nreturn h`, 4, "It should be len(h) > k. With >= the heap never holds more than k - 1 items."),
        match("Match the operation to its cost.", [["peek", "O(1)"], ["push or pop", "O(log n)"], ["heapify", "O(n)"], ["pop everything", "O(n log n)"]], "heapify being O(n) surprises many people in interviews."),
      ] },
      { title: "When to reach for one", items: [
        teach("Top k, or a stream, means heap", "If you keep asking for the smallest or largest while new items arrive, a heap beats sorting again and again.", { code: `# k largest in O(n log k)\nh = []\nfor n in nums:\n    heapq.heappush(h, n)\n    if len(h) > k:\n        heapq.heappop(h)   # drop the smallest` }),
        pick("n is 1,000,000 and k is 10. Heap of size k or full sort?", ["Heap: O(n log k)", "Sort: O(n log n) is smaller", "Both cost the same", "Neither works"], "log 10 is about 3 and log 1,000,000 is about 20."),
        pick("Keep the median of a stream. What do you use?", ["Two heaps, one for each half", "One min-heap with every number", "A stack", "A set"], "A max-heap holds the lower half, a min-heap the upper half. The median is at the tops."),
        out(`import heapq\nh = []\nheapq.heappush(h, (2, "b"))\nheapq.heappush(h, (1, "z"))\nprint(heapq.heappop(h)[1])`, "z", "Tuples compare by their first item, so (1, \"z\") comes out first."),
        pick("Merging k sorted lists with n items in total. What goes in the heap?", ["The front item of each list", "Every item", "Only the longest list", "The last item of each list"], "The next smallest must be one of the fronts. That gives O(n log k)."),
        pick("Which problem does NOT need a heap?", ["The single largest number in a list", "The k closest points", "The next job to run by its priority", "The median of a stream"], "One pass with max() is O(n) and simpler."),
      ] },
      { title: "Build it", items: [
        build("K-th largest", "Return the k-th largest number. Repeats count separately.", "kth_largest", "import heapq\n\ndef kth_largest(nums, k):\n    pass\n", [[[[3, 2, 1, 5, 6, 4], 2], 5], [[[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], 4], [[[1], 1], 1]], "import heapq\n\ndef kth_largest(nums, k):\n    h = []\n    for n in nums:\n        heapq.heappush(h, n)\n        if len(h) > k:\n            heapq.heappop(h)\n    return h[0]\n", ["Keep a heap with only the k largest so far.", "When the heap is bigger than k, pop once. What is left at h[0]?"]),
      ] },
    ],
  },
  {
    id: "bt", title: "Backtracking", tagline: "Choose, explore, undo", skill: "patterns", b: 3.3, boss: "The Branching Hydra", chapter: "bt",
    lessons: [
      { title: "The shape", items: [
        teach("Walk a tree of decisions", "At each step choose something, explore what follows, then undo it so the next option starts clean. Here are all the subsets of [1, 2].", { anim: "bt", code: `def go(i, path):\n    if i == len(nums):\n        res.append(path[:])\n        return\n    path.append(nums[i])   # choose\n    go(i + 1, path)        # explore\n    path.pop()             # undo\n    go(i + 1, path)        # skip it` }),
        bug("Every subset in the result is empty. Which line is wrong?", `def go(i, path):\n    if i == len(nums):\n        res.append(path)\n        return\n    path.append(nums[i])\n    go(i + 1, path)\n    path.pop()\n    go(i + 1, path)`, 3, "It saves the same list each time, and that list ends up empty. Save a copy: path[:]."),
        pick("How many subsets does a list of n different items have?", ["2ⁿ", "n²", "n!", "2n"], "Each item is either in or out: two choices, n times."),
        pick("How many orderings does a list of n different items have?", ["n!", "2ⁿ", "n²", "nⁿ"], "n choices for the first place, then n - 1, and so on."),
        fill("Undo the choice.", `path.append(x)\ngo(path)\npath.___()`, ["pop"], ["append", "clear", "copy"], "Undo exactly what you did, so the next branch starts clean."),
        order("Put the backtracking steps in order.", ["Check if the path is complete", "Loop over the choices", "Make one choice", "Recurse", "Undo the choice"], "Choose, explore, undo is the heart of every one of these."),
      ] },
      { title: "Cutting branches", items: [
        teach("Stop early when it cannot work", "Backtracking is slow by nature. Pruning means you leave a branch as soon as it cannot lead to an answer, for example when the sum is already too big.", { code: `def go(start, left):\n    if left == 0:\n        res.append(path[:])\n        return\n    for i in range(start, len(nums)):   # sorted\n        if nums[i] > left:\n            break            # everything after is bigger\n        path.append(nums[i])\n        go(i, left - nums[i])\n        path.pop()` }),
        pick("In Combination Sum you may reuse a number. What index do you pass on?", ["i", "i + 1", "0", "start"], "Passing i lets you take the same number again. Passing 0 would give [2, 3] and [3, 2]."),
        pick("nums = [1, 2, 2]. How do you avoid duplicate subsets?", ["Sort, then skip equal numbers on the same level", "Put the lists in a set", "Remove all the duplicates before you start", "Use a heap"], "`if i > start and nums[i] == nums[i-1]: continue`."),
        pick("Word Search on a grid: how do you avoid using a cell twice in one path?", ["Mark it, recurse, then unmark it", "Mark it for good", "Copy the whole grid each step", "Only move right and down"], "Another path may need that cell later, so restore it."),
        pick("N-Queens: two queens share a diagonal when what is equal?", ["row - col, or row + col", "row * col", "row * 8 + col", "row / col"], "One kind of diagonal keeps row - col constant, and the other keeps row + col constant."),
        pick("The problem says: return ALL valid combinations, and n ≤ 12. What is the signal?", ["Backtracking", "Greedy", "Binary search", "Two pointers"], "\"All\" plus a tiny n means an exponential search is expected."),
      ] },
      { title: "Build it", items: [
        build("All subsets", "Return every subset of `nums`, in any order. All the numbers are different. To make checking simple, return them sorted.", "subsets", "def subsets(nums):\n    res = []\n\n    return sorted(res)\n", [[[[1, 2]], [[], [1], [1, 2], [2]]], [[[]], [[]]], [[[1, 2, 3]], [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]]], "def subsets(nums):\n    res = []\n    def go(i, path):\n        if i == len(nums):\n            res.append(path[:])\n            return\n        path.append(nums[i])\n        go(i + 1, path)\n        path.pop()\n        go(i + 1, path)\n    go(0, [])\n    return sorted(res)\n", ["For each number there are two choices: take it or skip it.", "Write a helper go(i, path).", "Save path[:] and not path."]),
      ] },
    ],
  },
  {
    id: "graph", title: "Graphs", tagline: "Dots, lines, and not going in circles", skill: "patterns", b: 3.4, boss: "The Endless Cycle", chapter: "graph",
    lessons: [
      { title: "Visiting", items: [
        teach("BFS spreads in rings", "Start at one dot and visit its neighbours, then theirs. Mark every dot when you add it, so you never add it twice. The first time you reach a dot is the shortest way.", { anim: "graph" }),
        pick("You forget the visited set on a graph with a cycle. What happens?", ["It never ends", "It gives the shortest path", "It skips some nodes", "Nothing changes"], "You keep walking round the cycle."),
        order("Breadth-first search.", ["q, seen = deque([start]), {start}", "while q:", "    node = q.popleft()", "    for nb in graph[node]:", "        if nb not in seen:", "            seen.add(nb)", "            q.append(nb)"], "Take one out, look at its neighbours, mark and add the new ones."),
        fill("Check that a cell is inside the grid.", `if 0 <= r < rows and 0 <= c ___ cols:`, ["<"], ["<=", ">", "=="], "The last valid column is cols - 1."),
        match("Pick the right tool.", [["fewest steps", "BFS"], ["size of a region", "DFS"], ["weighted roads", "Dijkstra"], ["course order", "topological sort"]], "The question tells you which walk to use."),
        out(`edges = [(0, 1), (0, 2), (1, 2)]\ngraph = {0: [], 1: [], 2: []}\nfor a, b in edges:\n    graph[a].append(b)\n    graph[b].append(a)\nprint(len(graph[2]))`, "2", "Node 2 is joined to 0 and 1."),
      ] },
      { title: "Order and groups", items: [
        teach("Topological sort: do what is ready", "Count how many things each task waits for. Start with those waiting for nothing. Finishing one may free up others. If you cannot finish them all, there is a cycle.", { code: `q = deque(n for n in range(total) if waits[n] == 0)\ndone = 0\nwhile q:\n    n = q.popleft()\n    done += 1\n    for nb in graph[n]:\n        waits[nb] -= 1\n        if waits[nb] == 0:\n            q.append(nb)\nreturn done == total` }),
        pick("In the code above, done is less than total at the end. What does that mean?", ["There is a cycle", "The graph is a tree", "The start was wrong", "The graph is empty"], "Tasks in a cycle always wait for each other, so they never enter the queue."),
        pick("Number of Islands on an R by C grid. What is the time complexity?", ["O(R × C)", "O(R + C)", "O((R × C)²)", "O(log(R × C))"], "Each cell is visited once."),
        bug("This BFS adds the same node many times. Which line is in the wrong place?", `q, seen = deque([s]), set()\nwhile q:\n    node = q.popleft()\n    seen.add(node)\n    for nb in graph[node]:\n        if nb not in seen:\n            q.append(nb)`, 4, "Mark a node when you add it to the queue, not when you take it out."),
        pick("Rotting Oranges: many rotten oranges spread at once. How do you start the BFS?", ["Put all the rotten ones in the queue at the start", "Run one BFS per orange and add up the times", "Start from a fresh orange", "Use DFS from a corner"], "This is multi-source BFS. Each ring is one minute."),
        pick("Dijkstra's algorithm breaks when...", ["an edge has a negative weight", "there is a cycle", "two paths have equal length", "the graph has many nodes"], "It assumes a finished node can never get cheaper."),
        pick("Union-Find: two ends of an edge already have the same root. What does this edge do?", ["It makes a cycle", "It joins two groups", "It is the shortest path", "It splits a group"], "They were already connected, so the edge is redundant."),
      ] },
      { title: "Build it", items: [
        build("Count the islands", "The grid holds 1 for land and 0 for water. Return how many islands there are. Land connects up, down, left and right.", "islands", "def islands(grid):\n    pass\n", [[[[[1, 1, 0], [0, 0, 0], [0, 1, 1]]], 2], [[[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], 5], [[[[0]]], 0], [[[[1, 1], [1, 1]]], 1]], "def islands(grid):\n    rows, cols = len(grid), len(grid[0])\n    def sink(r, c):\n        if 0 <= r < rows and 0 <= c < cols and grid[r][c] == 1:\n            grid[r][c] = 0\n            sink(r + 1, c)\n            sink(r - 1, c)\n            sink(r, c + 1)\n            sink(r, c - 1)\n    count = 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == 1:\n                count += 1\n                sink(r, c)\n    return count\n", ["Each time you find land you have not seen, that is one new island.", "Then visit all the land connected to it so it is not counted again.", "You can mark visited land by setting it to 0."]),
      ] },
    ],
  },
  {
    id: "api", title: "APIs and databases", tagline: "What happens around your code", skill: "design", b: 2.8, boss: "The N+1 Query",
    lessons: [
      { title: "Talking to a server", items: [
        teach("Every request has the same parts", "A method says what you want to do. A path says to what. The answer starts with a status code. 2xx is fine, 4xx means the caller made a mistake, 5xx means the server did.", { code: `GET /users/42        -> 200 {"name": "Ana"}\nPOST /users          -> 201 created\nGET /users/999       -> 404 not found\nGET /reports         -> 500 server error` }),
        match("Match the code to its meaning.", [["201", "created"], ["401", "not signed in"], ["404", "not found"], ["500", "server failed"]], "401 means we do not know you. 403 means we do, and the answer is no."),
        pick("Which request should be safe to send twice by accident?", ["PUT /users/42 with the full user", "POST /payments with the amount", "POST /messages", "POST /orders"], "PUT sets the same state again. The POSTs could create a second item."),
        pick("An endpoint returns 2 million rows and times out. What do you add?", ["Pagination with a limit", "A longer timeout", "A second endpoint with the same data", "A loading spinner"], "Return a page at a time. Nobody reads 2 million rows."),
        pick("User input goes straight into an SQL string. What is the danger?", ["SQL injection: the input can run as a command", "The query gets slow", "The text may be too long", "A type error if the input is not a number"], "Use parameters, so the database treats the input as data."),
        pick("Where should you check that a user may delete this post?", ["On the server, for every request", "In the browser, by hiding the button", "In the database only", "Nowhere, if they are signed in"], "Anyone can send a request without your button."),
      ] },
      { title: "Storing data", items: [
        teach("An index is a sorted shortcut", "Without an index, the database reads every row. With one it finds the row in a few steps. But each index must be updated on every write, so add them where you actually search.", { code: `SELECT * FROM orders WHERE user_id = 42;\n\nCREATE INDEX orders_user ON orders (user_id);` }),
        pick("Which has the clearest need for an index?", ["A column you filter on in a big table", "Every column", "A table with 20 rows", "A column that is written all day but never read"], "Indexes speed up reads and slow down writes."),
        pick("Moving $100 from A to B takes two updates. The server dies between them. What protects you?", ["A transaction", "An index", "A cache", "A bigger server"], "All of it happens, or none of it."),
        bug("This page makes one query per order. Which line is the problem?", `orders = db.query("SELECT * FROM orders LIMIT 50")\nfor o in orders:\n    o.user = db.query("SELECT * FROM users WHERE id = ?", o.user_id)\nreturn render(orders)`, 3, "50 orders means 50 extra queries. Load all the users in one query, or use a join."),
        pick("Two people book the last seat at the same moment. Both checks say it is free. What is the fix?", ["A unique constraint on the seat, or a lock", "Checking twice", "A faster server", "A second check just before writing"], "Let the database guarantee it. Checking first and writing later leaves a gap."),
        pick("You need flexible reports that join customers, orders and products. Which is the natural first choice?", ["A relational database", "A key-value store", "A message queue", "Text files"], "Joins and transactions are what relational databases are good at."),
        order("Trace a request.", ["Browser sends the request", "Server checks who you are", "Server checks the input", "Server runs the query", "Server sends the response"], "Check identity and input before touching the data."),
      ] },
    ],
  },
];
