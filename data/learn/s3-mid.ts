import type { Unit } from "../../lib/learn/types.ts";
import { bug, build, fill, match, order, out, pick, teach } from "../../lib/learn/author.ts";
import { dsdesign } from "./topic-units.ts";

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
      { title: "First code", items: [
        teach("Real nodes this time", "Your function gets the first node, called `head`. The code at the bottom turns a Python list into nodes and back again, so leave it alone. Draw three boxes and arrows on paper before you type.", { code: `1 -> 2 -> 3 -> None\n^head` }),
        build("Reverse the list", "Write reverse(head). It returns the new first node.", "run", `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


def reverse(head):
    pass


# ---- leave this part ----
def run(values):
    head = None
    for v in values[::-1]:
        head = Node(v, head)
    node, out = reverse(head), []
    while node:
        out.append(node.val)
        node = node.next
    return out
`, [[[[1, 2, 3]], [3, 2, 1]], [[[7]], [7]], [[[1, 2]], [2, 1]]], `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


def reverse(head):
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev


def run(values):
    head = None
    for v in values[::-1]:
        head = Node(v, head)
    node, out = reverse(head), []
    while node:
        out.append(node.val)
        node = node.next
    return out
`, ["Keep two names: prev starts as None, and head walks.", "Save head.next before you change it.", "Return prev at the end."]),
        build("Delete a value", "Write remove(head, x). It takes out every node with the value x and returns the first node.", "run", `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


def remove(head, x):
    pass


# ---- leave this part ----
def run(values, x):
    head = None
    for v in values[::-1]:
        head = Node(v, head)
    node, out = remove(head, x), []
    while node:
        out.append(node.val)
        node = node.next
    return out
`, [[[[1, 2, 6, 3, 6], 6], [1, 2, 3]], [[[7, 7], 7], []], [[[1], 2], [1]]], `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


def remove(head, x):
    dummy = Node(0, head)
    cur = dummy
    while cur.next:
        if cur.next.val == x:
            cur.next = cur.next.next
        else:
            cur = cur.next
    return dummy.next


def run(values, x):
    head = None
    for v in values[::-1]:
        head = Node(v, head)
    node, out = remove(head, x), []
    while node:
        out.append(node.val)
        node = node.next
    return out
`, ["The first node may have to go too. Put a dummy node in front of it.", "Look at cur.next. If it must go, skip over it and stay where you are.", "Return dummy.next."]),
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
      { title: "Harder builds", items: [
        build("The middle node", "Write middle(head). Return the middle node. With two middles, return the second one.", "run", `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


def middle(head):
    pass


# ---- leave this part ----
def run(values):
    head = None
    for v in values[::-1]:
        head = Node(v, head)
    return middle(head).val
`, [[[[1, 2, 3, 4, 5]], 3], [[[1, 2, 3, 4]], 3], [[[9]], 9]], `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow


def run(values):
    head = None
    for v in values[::-1]:
        head = Node(v, head)
    return middle(head).val
`, ["Two pointers, one twice as fast.", "Loop while fast and fast.next."]),
        build("Is there a loop?", "Write has_cycle(head) with O(1) extra memory. `back` is the position the last node points to, or -1 for no loop.", "run", `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


def has_cycle(head):
    pass


# ---- leave this part ----
def run(values, back):
    nodes = [Node(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if nodes and back >= 0:
        nodes[-1].next = nodes[back]
    return has_cycle(nodes[0] if nodes else None)
`, [[[[3, 2, 0, 4], 1], true], [[[1, 2], -1], false], [[[1], 0], true], [[[], -1], false]], `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False


def run(values, back):
    nodes = [Node(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if nodes and back >= 0:
        nodes[-1].next = nodes[back]
    return has_cycle(nodes[0] if nodes else None)
`, ["If there is a loop, fast catches slow from behind.", "Compare the nodes with `is`, after both have moved."]),
        build("LRU cache", "Steps are [\"put\", key, value] or [\"get\", key]. When there are more than `size` keys, drop the one that was not used for the longest time. Return the answer of every get, or -1 if the key is missing. Hint: a Python dict remembers insertion order.", "run", "def run(size, steps):\n    pass\n", [[[2, [["put", 1, 1], ["put", 2, 2], ["get", 1], ["put", 3, 3], ["get", 2], ["get", 3]]], [1, -1, 3]], [[1, [["put", 1, 5], ["put", 1, 6], ["get", 1]]], [6]]], `def run(size, steps):
    cache, out = {}, []
    for s in steps:
        key = s[1]
        if s[0] == "get":
            if key in cache:
                cache[key] = cache.pop(key)
                out.append(cache[key])
            else:
                out.append(-1)
        else:
            cache.pop(key, None)
            cache[key] = s[2]
            if len(cache) > size:
                del cache[next(iter(cache))]
    return out
`, ["To mark a key as just used, remove it and add it again. Now it is last.", "next(iter(cache)) is the oldest key.", "In an interview, explain the hash map plus doubly linked list version too."]),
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
      { title: "First code", items: [
        teach("Trees as nodes", "Each node has `val`, `left` and `right`. The part at the bottom builds the tree from nested lists, [value, left, right]. You only write the function above it.", { code: `    3\n   / \\\n  9   20\n\n[3, [9, None, None], [20, None, None]]` }),
        build("Add up the tree", "Write total(node). Return the sum of all values. An empty tree gives 0.", "run", `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right


def total(node):
    pass


# ---- leave this part ----
def make(t):
    return TreeNode(t[0], make(t[1]), make(t[2])) if t else None

def run(tree):
    return total(make(tree))
`, [[[[3, [9, null, null], [20, null, null]]], 32], [[null], 0], [[[1, [2, [3, null, null], null], null]], 6]], `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right


def total(node):
    if not node:
        return 0
    return node.val + total(node.left) + total(node.right)


def make(t):
    return TreeNode(t[0], make(t[1]), make(t[2])) if t else None

def run(tree):
    return total(make(tree))
`, ["What is the sum of an empty tree?", "This node's value plus the two smaller sums."]),
        build("Are they the same?", "Write same(a, b). Return True if both trees have the same shape and values.", "run", `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right


def same(a, b):
    pass


# ---- leave this part ----
def make(t):
    return TreeNode(t[0], make(t[1]), make(t[2])) if t else None

def run(one, two):
    return same(make(one), make(two))
`, [[[[1, [2, null, null], null], [1, [2, null, null], null]], true], [[[1, [2, null, null], null], [1, null, [2, null, null]]], false], [[null, null], true], [[[1, null, null], null], false]], `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right


def same(a, b):
    if not a and not b:
        return True
    if not a or not b or a.val != b.val:
        return False
    return same(a.left, b.left) and same(a.right, b.right)


def make(t):
    return TreeNode(t[0], make(t[1]), make(t[2])) if t else None

def run(one, two):
    return same(make(one), make(two))
`, ["Both empty: same. Only one empty: different.", "Then compare the values, the left sides, and the right sides."]),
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
      { title: "Return one thing, track another", items: [
        teach("The trick behind half the medium tree problems", "Sometimes the answer is not what the function should return. For the longest path, each call returns its depth, and a shared variable keeps the best path seen.", { code: `best = 0\ndef depth(node):\n    nonlocal best\n    if not node:\n        return 0\n    l, r = depth(node.left), depth(node.right)\n    best = max(best, l + r)     # path through this node\n    return 1 + max(l, r)        # what the parent needs` }),
        pick("In the code above, why not return l + r to the parent?", ["A path cannot go down both sides and then up again", "It would visit every node twice, which is slow", "l + r may be negative", "The parent does not use the result"], "The parent can only continue one of the two sides."),
        build("Longest path", "The tree is [value, left, right], with None for empty. Return the number of edges on the longest path between any two nodes.", "longest", "def longest(tree):\n    pass\n", [[[[1, [2, [4, null, null], [5, null, null]], [3, null, null]]], 3], [[[1, null, null]], 0], [[null], 0]], `def longest(tree):
    best = 0
    def depth(t):
        nonlocal best
        if not t:
            return 0
        l, r = depth(t[1]), depth(t[2])
        best = max(best, l + r)
        return 1 + max(l, r)
    depth(tree)
    return best
`, ["Write depth first, and keep a best outside of it.", "Use nonlocal best inside the helper."]),
        build("Row by row", "Return the values of each level as a list of lists.", "levels", "def levels(tree):\n    pass\n", [[[[3, [9, null, null], [20, [15, null, null], [7, null, null]]]], [[3], [9, 20], [15, 7]]], [[null], []], [[[1, null, null]], [[1]]]], `def levels(tree):
    from collections import deque
    q, out = deque([tree] if tree else []), []
    while q:
        row = []
        for _ in range(len(q)):
            val, left, right = q.popleft()
            row.append(val)
            if left:
                q.append(left)
            if right:
                q.append(right)
        out.append(row)
    return out
`, ["Use a queue.", "len(q) before the inner loop is the size of the level."]),
        build("Valid search tree?", "Return True if everything left of a node is smaller and everything right of it is larger, all the way down.", "valid", "def valid(tree):\n    pass\n", [[[[2, [1, null, null], [3, null, null]]], true], [[[5, [1, null, null], [8, [3, null, null], [9, null, null]]]], false], [[null], true], [[[2, [2, null, null], null]], false]], `def valid(tree, low=float('-inf'), high=float('inf')):
    if not tree:
        return True
    val, left, right = tree
    return low < val < high and valid(left, low, val) and valid(right, val, high)
`, ["Comparing only with the direct children is not enough.", "Pass a low and a high limit down."]),
        build("Lowest shared parent", "a and b are two different values in the tree, and all values are unique. Return the value of the deepest node that has both below it. A node counts as below itself.", "shared", "def shared(tree, a, b):\n    pass\n", [[[[3, [5, [6, null, null], [2, null, null]], [1, null, null]], 6, 2], 5], [[[3, [5, [6, null, null], null], [1, null, null]], 5, 6], 5], [[[3, [5, null, null], [1, null, null]], 5, 1], 3]], `def shared(tree, a, b):
    def find(t):
        if not t:
            return None
        if t[0] in (a, b):
            return t[0]
        l, r = find(t[1]), find(t[2])
        if l is not None and r is not None:
            return t[0]
        return l if l is not None else r
    return find(tree)
`, ["Let a helper return a, b, or the answer if it finds one below.", "If both sides found something, this node is the answer."]),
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
      { title: "First code", items: [
        build("Crush the stones", "Take the two heaviest stones and smash them. The difference goes back, unless it is 0. Repeat until at most one is left. Return its weight, or 0.", "crush", "import heapq\n\ndef crush(stones):\n    pass\n", [[[[2, 7, 4, 1, 8, 1]], 1], [[[3, 3]], 0], [[[5]], 5]], "import heapq\n\ndef crush(stones):\n    h = [-s for s in stones]\n    heapq.heapify(h)\n    while len(h) > 1:\n        a, b = -heapq.heappop(h), -heapq.heappop(h)\n        if a != b:\n            heapq.heappush(h, -(a - b))\n    return -h[0] if h else 0\n", ["You need the largest each time, so store negatives.", "Pop two, and push back minus the difference."]),
        build("Cheapest rope", "Joining two ropes costs the sum of their lengths. Join them all into one. Return the lowest total cost.", "join", "import heapq\n\ndef join(ropes):\n    pass\n", [[[[4, 3, 2, 6]], 29], [[[5]], 0], [[[1, 1]], 2]], "import heapq\n\ndef join(ropes):\n    heapq.heapify(ropes)\n    cost = 0\n    while len(ropes) > 1:\n        s = heapq.heappop(ropes) + heapq.heappop(ropes)\n        cost += s\n        heapq.heappush(ropes, s)\n    return cost\n", ["A rope joined early is paid for again and again, so join short ones first.", "Pop two, add the cost, push the new rope."]),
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
      { title: "Harder builds", items: [
        build("Top k words", "Return the k most frequent words, most frequent first. Ties go in alphabetical order.", "top", "def top(words, k):\n    pass\n", [[[["i", "love", "code", "i", "love", "tea"], 2], ["i", "love"]], [[["b", "a"], 1], ["a"]]], "import heapq\nfrom collections import Counter\n\ndef top(words, k):\n    counts = Counter(words)\n    return heapq.nsmallest(k, counts, key=lambda w: (-counts[w], w))\n", ["Count first.", "Order by (-count, word)."]),
        build("Merge k lists", "Merge k sorted lists into one sorted list. With n numbers in total, aim for O(n log k).", "merge_all", "import heapq\n\ndef merge_all(lists):\n    pass\n", [[[[[1, 4, 5], [1, 3, 4], [2, 6]]], [1, 1, 2, 3, 4, 4, 5, 6]], [[[]], []], [[[[], [1]]], [1]]], "import heapq\n\ndef merge_all(lists):\n    h = [(l[0], i, 0) for i, l in enumerate(lists) if l]\n    heapq.heapify(h)\n    out = []\n    while h:\n        val, i, j = heapq.heappop(h)\n        out.append(val)\n        if j + 1 < len(lists[i]):\n            heapq.heappush(h, (lists[i][j + 1], i, j + 1))\n    return out\n", ["Put the front of each list in the heap, with its list number and position.", "After you pop one, push the next from the same list."]),
        teach("Two heaps hold the middle", "Keep the smaller half in a max-heap and the larger half in a min-heap. Push, move one across so the order is right, then balance the sizes.", { code: `heappush(low, -heappushpop(high, x))\nif len(low) > len(high):\n    heappush(high, -heappop(low))\n# high[0] is the median, or average it with -low[0]` }),
        build("Running median", "Return the median after each new number. With an even count, it is the average of the two in the middle.", "medians", "import heapq\n\ndef medians(nums):\n    pass\n", [[[[1, 2, 3]], [1, 1.5, 2]], [[[5, 3, 8, 1]], [5, 4, 5, 4]], [[[]], []]], "import heapq\n\ndef medians(nums):\n    low, high, out = [], [], []\n    for x in nums:\n        heapq.heappush(low, -heapq.heappushpop(high, x))\n        if len(low) > len(high):\n            heapq.heappush(high, -heapq.heappop(low))\n        out.append(high[0] if len(high) > len(low) else (high[0] - low[0]) / 2)\n    return out\n", ["Use the two heaps from the card.", "low holds negatives, so its top is -low[0]."]),
      ] },
    ],
  },
  dsdesign,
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
      { title: "First code", items: [
        teach("Draw the tree before you code", "Write the first choices as branches, then the next choices under each. Your function's inputs are exactly what you need to know at one point of that drawing.", { code: `all codes of length 2 from "ab"\n\n        ""\n      /    \\\n     a      b\n    / \\    / \\\n  aa  ab  ba  bb` }),
        build("All codes", "Return every text of length n made from the given letters, sorted.", "codes", "def codes(letters, n):\n    res = []\n\n    return sorted(res)\n", [[["ab", 2], ["aa", "ab", "ba", "bb"]], [["x", 3], ["xxx"]], [["ab", 0], [""]]], "def codes(letters, n):\n    res = []\n    def go(path):\n        if len(path) == n:\n            res.append(path)\n            return\n        for c in letters:\n            go(path + c)\n    go('')\n    return sorted(res)\n", ["Stop when the path has n letters.", "Loop over the letters and call go(path + c).", "path + c makes a new text, so there is nothing to undo."]),
        build("All orderings", "All numbers are different. Return every ordering, sorted.", "orderings", "def orderings(nums):\n    res = []\n\n    return sorted(res)\n", [[[[1, 2, 3]], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]], [[[5]], [[5]]]], "def orderings(nums):\n    res, path = [], []\n    def go():\n        if len(path) == len(nums):\n            res.append(path[:])\n            return\n        for n in nums:\n            if n not in path:\n                path.append(n)\n                go()\n                path.pop()\n    go()\n    return sorted(res)\n", ["At each place, try every number that is not used yet.", "Choose, explore, undo. Save a copy of the path."]),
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
      { title: "Harder builds", items: [
        build("Add up to target", "You may use each number as often as you like. Return every combination that adds up to target, each one sorted, and the list sorted.", "combos", "def combos(nums, target):\n    res = []\n\n    return sorted(res)\n", [[[[2, 3, 6, 7], 7], [[2, 2, 3], [7]]], [[[2], 1], []], [[[2, 3, 5], 8], [[2, 2, 2, 2], [2, 3, 3], [3, 5]]]], "def combos(nums, target):\n    res, path = [], []\n    nums.sort()\n    def go(start, left):\n        if left == 0:\n            res.append(path[:])\n            return\n        for i in range(start, len(nums)):\n            if nums[i] > left:\n                break\n            path.append(nums[i])\n            go(i, left - nums[i])\n            path.pop()\n    go(0, target)\n    return sorted(res)\n", ["Pass on a start index, so you never go back to smaller numbers.", "Pass i and not i + 1, because reuse is allowed.", "Sort first, and stop when a number is too big."]),
        build("Valid brackets, all of them", "Return every valid arrangement of n pairs of round brackets, sorted.", "brackets", "def brackets(n):\n    pass\n", [[[2], ["(())", "()()"]], [[1], ["()"]], [[3], ["((()))", "(()())", "(())()", "()(())", "()()()"]]], "def brackets(n):\n    res = []\n    def go(path, opened, closed):\n        if len(path) == 2 * n:\n            res.append(path)\n            return\n        if opened < n:\n            go(path + '(', opened + 1, closed)\n        if closed < opened:\n            go(path + ')', opened, closed + 1)\n    go('', 0, 0)\n    return sorted(res)\n", ["Only open if fewer than n are open.", "Only close if there is something to close."]),
        build("Word on a grid", "Return True if the word can be spelled by moving up, down, left or right, using each cell at most once.", "exists", "def exists(grid, word):\n    pass\n", [[[[["A", "B", "C"], ["S", "F", "C"], ["A", "D", "E"]], "ABCCED"], true], [[[["A", "B"], ["C", "D"]], "ABA"], false], [[[["A"]], "A"], true]], "def exists(grid, word):\n    rows, cols = len(grid), len(grid[0])\n    def go(r, c, i):\n        if i == len(word):\n            return True\n        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != word[i]:\n            return False\n        grid[r][c] = '#'\n        ok = go(r + 1, c, i + 1) or go(r - 1, c, i + 1) or go(r, c + 1, i + 1) or go(r, c - 1, i + 1)\n        grid[r][c] = word[i]\n        return ok\n    return any(go(r, c, 0) for r in range(rows) for c in range(cols))\n", ["Start from every cell.", "Mark the cell, look in four directions, then put the letter back."]),
        build("Queens", "Return how many ways n queens fit on an n by n board so that none attacks another: no shared row, column or diagonal.", "queens", "def queens(n):\n    pass\n", [[[4], 2], [[1], 1], [[3], 0], [[6], 4]], "def queens(n):\n    cols, down, up = set(), set(), set()\n    def go(r):\n        if r == n:\n            return 1\n        ways = 0\n        for c in range(n):\n            if c in cols or r - c in down or r + c in up:\n                continue\n            cols.add(c); down.add(r - c); up.add(r + c)\n            ways += go(r + 1)\n            cols.remove(c); down.remove(r - c); up.remove(r + c)\n        return ways\n    return go(0)\n", ["Place one queen per row, so rows never clash.", "Keep three sets: columns, r - c, and r + c.", "Choose, explore, undo."]),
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
      { title: "First code", items: [
        teach("Turn the input into neighbours", "Most problems give you a list of pairs. First build a dictionary from each node to its neighbours. Then walk it.", { code: `graph = {i: [] for i in range(n)}\nfor a, b in edges:\n    graph[a].append(b)\n    graph[b].append(a)   # leave this out if one-way` }),
        build("Can you get there?", "There are n nodes, 0 to n - 1, and two-way edges. Return True if there is a path from a to b.", "connected", "def connected(n, edges, a, b):\n    pass\n", [[[3, [[0, 1], [1, 2]], 0, 2], true], [[4, [[0, 1], [2, 3]], 0, 3], false], [[1, [], 0, 0], true]], "def connected(n, edges, a, b):\n    graph = {i: [] for i in range(n)}\n    for x, y in edges:\n        graph[x].append(y)\n        graph[y].append(x)\n    seen, stack = {a}, [a]\n    while stack:\n        node = stack.pop()\n        if node == b:\n            return True\n        for nb in graph[node]:\n            if nb not in seen:\n                seen.add(nb)\n                stack.append(nb)\n    return False\n", ["Build the dictionary of neighbours.", "Walk from a and mark what you have seen."]),
        build("Fewest steps on a grid", "0 is open and 1 is a wall. Return the fewest moves from the top left to the bottom right, or -1. Moves go up, down, left and right.", "steps", "def steps(grid):\n    pass\n", [[[[[0, 0, 0], [1, 1, 0], [0, 0, 0]]], 4], [[[[0, 1], [1, 0]]], -1], [[[[0]]], 0]], "def steps(grid):\n    from collections import deque\n    rows, cols = len(grid), len(grid[0])\n    q, seen = deque([(0, 0, 0)]), {(0, 0)}\n    while q:\n        r, c, d = q.popleft()\n        if (r, c) == (rows - 1, cols - 1):\n            return d\n        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and (nr, nc) not in seen:\n                seen.add((nr, nc))\n                q.append((nr, nc, d + 1))\n    return -1\n", ["Fewest steps means BFS.", "Put (row, col, distance) in the queue.", "Mark a cell when you add it."]),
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
      { title: "Harder builds", items: [
        build("Course order", "pairs holds [course, needed_first]. Return True if all n courses can be finished.", "can_finish", "def can_finish(n, pairs):\n    pass\n", [[[2, [[1, 0]]], true], [[2, [[1, 0], [0, 1]]], false], [[3, []], true]], "def can_finish(n, pairs):\n    from collections import deque\n    graph, waits = {i: [] for i in range(n)}, [0] * n\n    for course, first in pairs:\n        graph[first].append(course)\n        waits[course] += 1\n    q = deque(i for i in range(n) if waits[i] == 0)\n    done = 0\n    while q:\n        x = q.popleft()\n        done += 1\n        for nb in graph[x]:\n            waits[nb] -= 1\n            if waits[nb] == 0:\n                q.append(nb)\n    return done == n\n", ["Count how many things each course waits for.", "Start with those at 0 and free up the others.", "Did you finish all n?"]),
        build("Spreading rot", "0 is empty, 1 is fresh, 2 is rotten. Each minute, rot spreads to fresh neighbours. Return the minutes until nothing is fresh, or -1 if that never happens.", "rot", "def rot(grid):\n    pass\n", [[[[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], 4], [[[[2, 0, 1]]], -1], [[[[0, 2]]], 0]], "def rot(grid):\n    from collections import deque\n    rows, cols = len(grid), len(grid[0])\n    q, fresh, mins = deque(), 0, 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == 2:\n                q.append((r, c, 0))\n            elif grid[r][c] == 1:\n                fresh += 1\n    while q:\n        r, c, mins = q.popleft()\n        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:\n                grid[nr][nc] = 2\n                fresh -= 1\n                q.append((nr, nc, mins + 1))\n    return -1 if fresh else mins\n", ["Put every rotten cell in the queue at the start.", "Count the fresh ones, so you know whether any are left."]),
        build("Word ladder", "Change one letter at a time. Every word on the way, and the last one, must be in the list. Return how many words the shortest chain has, counting both ends, or 0.", "ladder", "def ladder(start, end, words):\n    pass\n", [[["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]], 5], [["hit", "cog", ["hot", "dot"]], 0], [["a", "c", ["a", "b", "c"]], 2]], "def ladder(start, end, words):\n    from collections import deque\n    left = set(words)\n    left.discard(start)\n    q = deque([(start, 1)])\n    while q:\n        word, n = q.popleft()\n        if word == end:\n            return n\n        for i in range(len(word)):\n            for c in 'abcdefghijklmnopqrstuvwxyz':\n                new = word[:i] + c + word[i + 1:]\n                if new in left:\n                    left.remove(new)\n                    q.append((new, n + 1))\n    return 0\n", ["Words are dots, and one-letter changes are lines.", "Try all 26 letters at each place, and look the new word up in a set.", "Remove a word from the set when you add it, so you never visit it twice."]),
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
        pick("Two people book the last seat at the same moment. Both checks say it is free. What is the fix?", ["A unique constraint on the seat, or a lock", "Checking twice", "A faster server, so that the gap is short", "A second check just before writing"], "Let the database guarantee it. Checking first and writing later leaves a gap."),
        pick("You need flexible reports that join customers, orders and products. Which is the natural first choice?", ["A relational database", "A key-value store", "A message queue", "Text files"], "Joins and transactions are what relational databases are good at."),
        order("Trace a request.", ["Browser sends the request", "Server checks who you are", "Server checks the input", "Server runs the query", "Server sends the response"], "Check identity and input before touching the data."),
      ] },
      { title: "Design an API", items: [
        teach("Name things, not actions", "Paths are nouns, and the method is the verb. `POST /orders` is better than `/createOrder`. People can then guess the rest of your API.", { code: `GET    /orders          list\nPOST   /orders          create\nGET    /orders/17       read one\nPATCH  /orders/17       change a part\nDELETE /orders/17       remove` }),
        match("Match the action to the request.", [["read one order", "GET /orders/17"], ["add an order", "POST /orders"], ["change its address", "PATCH /orders/17"], ["remove it", "DELETE /orders/17"]], "The path stays the same, and the method changes."),
        pick("A phone app from last year still calls your API. You need to rename a field. What is safest?", ["Send both names for a while, then drop the old one", "Rename it and tell users to update", "Rename it at night, when few people are online", "Return an error that explains the change"], "Adding is safe and removing is not. Old clients live for years."),
        pick("A request has a missing email field. What should the answer be?", ["400, and say which field is missing", "500, with the full stack trace", "200, with an empty body", "404"], "It is the caller's mistake, so 4xx, and a message that helps them fix it."),
        teach("Two ways to page through a list", "Offset paging (`page=3`) is easy, but gets slow and skips rows when new ones arrive. Cursor paging (`after=1042`) continues from the last row you saw.", { code: `SELECT * FROM posts\nWHERE id < 1042        -- the cursor\nORDER BY id DESC\nLIMIT 20;` }),
        pick("New posts arrive all the time, and users see the same post on pages 1 and 2. What fixes it?", ["Cursor paging", "Bigger pages", "Caching page 1 for a day", "Sorting by title"], "With an offset, each new post pushes the others down by one."),
        build("Cursor paging", "ids is sorted from largest to smallest. Return [page, next]: up to `limit` ids smaller than `after` (None means from the start), and the cursor for the next page, or None if nothing is left.", "page", "def page(ids, after, limit):\n    pass\n", [[[[9, 7, 5, 2], null, 2], [[9, 7], 7]], [[[9, 7, 5, 2], 7, 2], [[5, 2], null]], [[[], null, 3], [[], null]]], "def page(ids, after, limit):\n    rest = [i for i in ids if after is None or i < after]\n    got = rest[:limit]\n    return [got, got[-1] if len(rest) > limit else None]\n", ["First keep only the ids below the cursor.", "There is a next page only if more than `limit` are left."]),
      ] },
    ],
  },
  {
    id: "sql", title: "SQL", tagline: "Ask a database the right question", skill: "design", b: 3.0, boss: "The Full Table Scan",
    lessons: [
      { title: "Ask for rows", items: [
        teach("SELECT, FROM, WHERE", "Say which columns, from which table, and which rows. The database works out how.", { code: `SELECT name, age\nFROM users\nWHERE age >= 18\nORDER BY age DESC\nLIMIT 10;` }),
        match("Match the word to its job.", [["SELECT", "which columns"], ["FROM", "which table"], ["WHERE", "which rows"], ["ORDER BY", "sort the result"]], "Read a query in the order FROM, WHERE, SELECT, ORDER BY."),
        fill("Only paid orders, newest first.", "SELECT * FROM orders\n___ status = 'paid'\n___ BY created DESC;", ["WHERE", "ORDER"], ["SORT", "IF", "GROUP"], "WHERE filters, and ORDER BY sorts."),
        pick("How do you find users with no phone number?", ["WHERE phone IS NULL", "WHERE phone = NULL", "WHERE phone = ''", "WHERE NOT phone"], "NULL means unknown, and nothing equals unknown, not even another NULL."),
        order("Put the clauses in the order SQL wants.", ["SELECT city", "FROM users", "WHERE age > 30", "ORDER BY city", "LIMIT 5"], "This order never changes."),
        bug("Which line gives every user a new name?", `UPDATE users\nSET name = 'Ana'\n-- WHERE id = 42`, 3, "The WHERE is commented out, so every row is changed. Write the WHERE first, and run it as a SELECT."),
      ] },
      { title: "Count and group", items: [
        teach("GROUP BY makes piles", "Rows with the same value go on one pile. Then you can count, add up or average each pile. `WHERE` filters rows before piling. `HAVING` filters the piles.", { code: `SELECT user_id, COUNT(*) AS orders\nFROM orders\nWHERE status = 'paid'\nGROUP BY user_id\nHAVING COUNT(*) >= 3;` }),
        pick("You want cities with more than 100 users. Where does the condition go?", ["HAVING COUNT(*) > 100", "WHERE COUNT(*) > 100", "ORDER BY COUNT(*) > 100", "LIMIT 100"], "The count only exists after grouping."),
        match("Match the function to what it gives.", [["COUNT(*)", "how many rows"], ["SUM(x)", "the total"], ["AVG(x)", "the average"], ["MAX(x)", "the largest"]], "COUNT(x) skips rows where x is NULL."),
        teach("JOIN puts two tables side by side", "An `INNER JOIN` keeps only rows that match on both sides. A `LEFT JOIN` keeps every row on the left, and fills the gaps with NULL.", { code: `SELECT u.name, o.total\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id;` }),
        pick("You want all users, including those with no orders. Which join?", ["users LEFT JOIN orders", "users INNER JOIN orders", "orders LEFT JOIN users", "No join can do that"], "LEFT keeps everyone from the table on the left."),
        pick("users LEFT JOIN orders. How do you keep only the users with no order at all?", ["WHERE o.id IS NULL", "WHERE COUNT(o.id) = 0", "HAVING o.id = 0", "INNER JOIN instead"], "No match leaves NULLs on the right side."),
      ] },
      { title: "Query real data", items: [
        teach("You write the query, Python runs it", "Your browser has a small database called SQLite. Put your query in the text between the triple quotes. The rest sets up the tables.", {}),
        build("Adults, by name", "Table users(id, name, age). Return the names of users who are 18 or older, in alphabetical order.", "run", `import sqlite3

QUERY = """
SELECT 1
"""

# ---- leave this part ----
def run(users):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE users (id INTEGER, name TEXT, age INTEGER)")
    db.executemany("INSERT INTO users VALUES (?, ?, ?)", users)
    return [list(r) for r in db.execute(QUERY)]
`, [[[[[1, "Cy", 20], [2, "Al", 18], [3, "Bo", 9]]], [["Al"], ["Cy"]]], [[[]], []]], `import sqlite3

QUERY = """
SELECT name FROM users WHERE age >= 18 ORDER BY name
"""

def run(users):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE users (id INTEGER, name TEXT, age INTEGER)")
    db.executemany("INSERT INTO users VALUES (?, ?, ?)", users)
    return [list(r) for r in db.execute(QUERY)]
`, ["SELECT name FROM users ...", "Then WHERE, and then ORDER BY."]),
        build("Spending per user", "Tables users(id, name) and orders(user_id, total). Return name and total spent for every user, 0 if they never ordered, highest first, then by name. COALESCE(x, 0) turns NULL into 0.", "run", `import sqlite3

QUERY = """
SELECT 1
"""

# ---- leave this part ----
def run(users, orders):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE users (id INTEGER, name TEXT)")
    db.execute("CREATE TABLE orders (user_id INTEGER, total INTEGER)")
    db.executemany("INSERT INTO users VALUES (?, ?)", users)
    db.executemany("INSERT INTO orders VALUES (?, ?)", orders)
    return [list(r) for r in db.execute(QUERY)]
`, [[[[[1, "Ana"], [2, "Bo"], [3, "Cy"]], [[1, 10], [3, 50], [1, 15]]], [["Cy", 50], ["Ana", 25], ["Bo", 0]]], [[[[1, "Z"]], []], [["Z", 0]]]], `import sqlite3

QUERY = """
SELECT u.name, COALESCE(SUM(o.total), 0) AS spent
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.name
ORDER BY spent DESC, u.name
"""

def run(users, orders):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE users (id INTEGER, name TEXT)")
    db.execute("CREATE TABLE orders (user_id INTEGER, total INTEGER)")
    db.executemany("INSERT INTO users VALUES (?, ?)", users)
    db.executemany("INSERT INTO orders VALUES (?, ?)", orders)
    return [list(r) for r in db.execute(QUERY)]
`, ["Everyone must appear, so use a LEFT JOIN from users.", "GROUP BY the user, and use SUM(o.total).", "COALESCE(SUM(o.total), 0) for those with no orders."]),
      ] },
      { title: "Keep it fast and correct", items: [
        teach("Store each fact once", "If a customer's address is copied into every order, one of the copies will be wrong one day. Keep it in one table and point to it with an id. This is called normalising.", { code: `orders(id, customer_id, total)\ncustomers(id, name, address)` }),
        pick("Is there ever a good reason to copy a value into another table?", ["Yes, the price at the time of an order", "No, never", "Yes, any value you read more than once", "Only in small tables"], "The price today is a different fact from the price that was paid."),
        teach("EXPLAIN shows the plan", "Put EXPLAIN in front of a slow query. If it says it scans a whole big table to find a few rows, you are probably missing an index.", { code: `EXPLAIN SELECT * FROM orders WHERE user_id = 42;\n-- Seq Scan on orders    -> reads every row\n-- Index Scan using ...  -> jumps to them` }),
        pick("There is an index on (country, city). Which query cannot use it well?", ["WHERE city = 'Oslo'", "WHERE country = 'NO'", "WHERE country = 'NO' AND city = 'Oslo'", "WHERE country = 'NO' ORDER BY city"], "It is like a phone book sorted by last name. The first name alone does not help."),
        pick("An index on email exists, but WHERE LOWER(email) = 'a@b.c' is slow. Why?", ["The index holds email, not LOWER(email)", "LOWER removes the index", "Text cannot be indexed", "The table has too many columns to use an index"], "Index the expression, or store the emails in lower case."),
        pick("A foreign key from orders.user_id to users.id does what?", ["Stops orders that point to a user who does not exist", "Makes every query faster", "Copies the user's details into each of their orders", "Encrypts the id"], "The database keeps the link valid, even if your code has a bug."),
      ] },
    ],
  },
  {
    id: "clean", title: "Clean code and testing", tagline: "Code the next person can change", skill: "craft", b: 3.1, boss: "The Spaghetti Monster",
    lessons: [
      { title: "Names and small pieces", items: [
        teach("Code is read far more than it is written", "A good name removes the need for a comment. A good function does one thing you can say in a short sentence without the word and.", { code: `# before\ndef proc(d, f): ...\n\n# after\ndef send_invoice(order, as_pdf): ...` }),
        pick("Which name tells you the most?", ["days_until_expiry", "d", "data2", "the_number_value"], "It says what the number means and its unit."),
        pick("A function called save_user also sends an email. What is wrong?", ["Callers get a surprise they cannot see from the name", "Emails are slow, so saving gets slower too", "Functions may only have one line", "Nothing"], "Split it, or give it a name that tells the truth."),
        teach("Return early", "Handle the odd cases first and leave. The main path then stays on the left, with no deep nesting.", { code: `def pay(order):\n    if order is None:\n        return "no order"\n    if order.paid:\n        return "already paid"\n    charge(order)\n    return "ok"` }),
        pick("The same five lines appear in two places, but they are likely to change for different reasons. What do you do?", ["Leave them apart for now", "Always merge them into one helper", "Delete one of the two", "Add a flag so that one helper covers both"], "Similar today is not the same as equal. A wrong shared helper is harder to undo than a copy."),
        build("Flatten the nesting", "This is hard to read, and wrong when the user is blocked. Rules: no name gives \"no name\", a blocked user gives \"blocked\", under 13 gives \"too young\", otherwise \"ok\". Check them in that order.", "check", "def check(name, age, blocked):\n    if name:\n        if age >= 13:\n            return 'ok'\n        else:\n            return 'too young'\n    else:\n        return 'no name'\n", [[["Ana", 20, false], "ok"], [["", 20, false], "no name"], [["Bo", 9, true], "blocked"], [["Cy", 9, false], "too young"]], "def check(name, age, blocked):\n    if not name:\n        return 'no name'\n    if blocked:\n        return 'blocked'\n    if age < 13:\n        return 'too young'\n    return 'ok'\n", ["One if per rule, each with its own return.", "No else needed."]),
      ] },
      { title: "Design with parts", items: [
        teach("Depend on what it does, not on which one it is", "If your function takes anything with a `send` method, you can pass real email in production and a fake in tests. This is called dependency injection, and it is only an argument.", { code: `class FakeMail:\n    def __init__(self):\n        self.sent = []\n    def send(self, to):\n        self.sent.append(to)\n\ndef welcome(user, mail):   # mail is passed in\n    mail.send(user)` }),
        pick("Why pass `mail` in and not create it inside welcome?", ["Tests can use a fake and send nothing", "It runs faster", "Python requires it", "It uses less memory with many users"], "You can swap the part without touching the function."),
        pick("You have Dog, Cat and Bird with a speak method each. What replaces a long if/elif on the type?", ["Call animal.speak() and let each class answer", "A dictionary of ifs", "A bigger if with more checks", "One class with a type field and a long method"], "This is polymorphism. Adding a Fish then changes no old code."),
        pick("A Report class loads data, does the maths and prints. What is the best first split?", ["Keep the maths apart from loading and printing", "One class per line of output", "Put it all in one function", "Split it into equal halves by line count"], "Pure maths with no input or output is the easiest part to test."),
        pick("Inheritance or composition: a Car has an Engine. Which one?", ["Composition: the car holds an engine", "Inheritance: Car extends Engine", "Both", "Neither"], "\"Has a\" means hold one. \"Is a\" might mean inherit."),
        match("Match the smell to the fix.", [["ten arguments", "group them in an object"], ["copy and paste", "pull out a function"], ["comment explains a name", "rename it"], ["500-line function", "split it by step"]], "Smells are hints, not laws."),
      ] },
      { title: "Tests that help", items: [
        teach("Arrange, act, assert", "Set things up, do one thing, check the result. Many small fast tests at the bottom, a few slow ones through the whole app at the top.", { code: `def test_discount_is_applied():\n    cart = Cart([Item(100)])      # arrange\n    price = cart.total(off=0.1)   # act\n    assert price == 90            # assert` }),
        pick("A test calls the real payment provider. What is the main problem?", ["It fails when they are down, and it costs money", "It is too short to find any real problems", "Tests cannot use the network in Python", "It is easy to read"], "Use a fake for the unit tests, and keep a few separate checks against their test mode."),
        pick("Coverage is 100%. What do you know for sure?", ["Every line ran at least once in the tests", "There are no bugs in the lines tested", "Every result was checked", "The edge cases are covered"], "A test with no assert still counts as coverage."),
        pick("A function uses the current time. How do you make it easy to test?", ["Pass the time in as an argument", "Run the tests at noon", "Sleep until the right time", "Skip that test"], "Anything that changes by itself, such as time or random numbers, should come from outside."),
        build("Write the tests", "Return a list of inputs for a function that tells whether a list of numbers is sorted. We run your inputs on four broken versions. Your list must catch them all.", "run", `def my_inputs():
    return [
        [1, 2, 3],
    ]


# ---- leave this part ----
def run():
    good = lambda a: a == sorted(a)
    broken = [
        lambda a: len(a) > 0 and a == sorted(a),          # empty list
        lambda a: all(x < y for x, y in zip(a, a[1:])),    # equal neighbours
        lambda a: a[:2] == sorted(a[:2]),                  # only looks at the start
        lambda a: True,                                    # never says no
    ]
    return [any(good(i) != b(i) for i in my_inputs()) for b in broken]
`, [[[], [true, true, true, true]]], `def my_inputs():
    return [
        [1, 2, 3],
        [],
        [2, 2],
        [1, 2, 0],
    ]


def run():
    good = lambda a: a == sorted(a)
    broken = [
        lambda a: len(a) > 0 and a == sorted(a),
        lambda a: all(x < y for x, y in zip(a, a[1:])),
        lambda a: a[:2] == sorted(a[:2]),
        lambda a: True,
    ]
    return [any(good(i) != b(i) for i in my_inputs()) for b in broken]
`, ["Each broken version has a comment that says what it gets wrong.", "Think: empty, equal numbers, and a mistake near the end."]),
        order("Work test-first.", ["Write a small failing test", "Write just enough code to pass", "Run all the tests", "Tidy up the code", "Run all the tests again"], "Red, green, tidy. Never tidy while a test is red."),
      ] },
    ],
  },
  {
    id: "final3", title: "Connected things final", tagline: "Build a small system from parts you know", skill: "ds", b: 3.5, boss: "The Dependency Dragon", final: true,
    lessons: [
      { title: "Mixed practice", items: [
        teach("Say the structure before you code", "For each task, finish this sentence first: I need a ___ because I keep asking ___. Then write the code.", {}),
        build("Mystery 1", "Each room holds a list of keys to other rooms. You start in room 0. Return True if you can open every room.", "mystery", "def mystery(rooms):\n    pass\n", [[[[[1], [2], [3], []]], true], [[[[1, 3], [3, 0, 1], [2], [0]]], false], [[[[]]], true]], "def mystery(rooms):\n    seen, stack = {0}, [0]\n    while stack:\n        for k in rooms[stack.pop()]:\n            if k not in seen:\n                seen.add(k)\n                stack.append(k)\n    return len(seen) == len(rooms)\n", ["Rooms are nodes and keys are one-way edges.", "Walk from room 0. Did you see them all?"]),
        build("Mystery 2", "Points are [x, y]. Return the k points closest to [0, 0], closest first. Ties go by x, then y.", "mystery", "def mystery(points, k):\n    pass\n", [[[[[1, 3], [-2, 2]], 1], [[-2, 2]]], [[[[3, 3], [5, -1], [-2, 4]], 2], [[3, 3], [-2, 4]]]], "import heapq\n\ndef mystery(points, k):\n    return heapq.nsmallest(k, points, key=lambda p: (p[0] ** 2 + p[1] ** 2, p[0], p[1]))\n", ["Top k means heap.", "You can compare x² + y², so no square root is needed."]),
        build("Mystery 3", "A tree is [value, left, right]. Return the values you see when you look at it from the right, top to bottom.", "mystery", "def mystery(tree):\n    pass\n", [[[[1, [2, null, [5, null, null]], [3, null, null]]], [1, 3, 5]], [[null], []], [[[1, [2, null, null], null]], [1, 2]]], "def mystery(tree):\n    out = []\n    def go(t, d):\n        if not t:\n            return\n        if d == len(out):\n            out.append(t[0])\n        go(t[2], d + 1)\n        go(t[1], d + 1)\n    go(tree, 0)\n    return out\n", ["The last value of each level, or:", "Visit the right side first, and save the first value you meet at each depth."]),
      ] },
      { title: "Project: build runner", items: [
        teach("You are writing a tiny build tool", "Each task lists what it needs first, like {\"app\": [\"lib\", \"css\"], \"lib\": [], \"css\": []}. Tools such as make and npm do exactly this.", {}),
        build("What is missing?", "Return the sorted names that are needed by some task but are not tasks themselves.", "missing", "def missing(tasks):\n    pass\n", [[[{"app": ["lib", "css"], "lib": []}], ["css"]], [[{"a": []}], []], [[{}], []]], "def missing(tasks):\n    return sorted({d for needs in tasks.values() for d in needs if d not in tasks})\n", ["Collect every name from every list.", "Keep those that are not keys."]),
        build("In what order?", "Return an order that works. When several tasks are ready, take the alphabetically first. Return [] if there is a cycle.", "plan", "def plan(tasks):\n    pass\n", [[[{"app": ["lib", "css"], "lib": [], "css": []}], ["css", "lib", "app"]], [[{"a": ["b"], "b": ["a"]}], []], [[{"x": []}], ["x"]]], "import heapq\n\ndef plan(tasks):\n    waits = {t: len(n) for t, n in tasks.items()}\n    ready = [t for t in tasks if waits[t] == 0]\n    heapq.heapify(ready)\n    order = []\n    while ready:\n        t = heapq.heappop(ready)\n        order.append(t)\n        for u, needs in tasks.items():\n            if t in needs:\n                waits[u] -= 1\n                if waits[u] == 0:\n                    heapq.heappush(ready, u)\n    return order if len(order) == len(tasks) else []\n", ["This is a topological sort.", "A heap gives you the alphabetically first ready task."]),
        build("How long does it take?", "hours says how long each task takes. Tasks that do not wait for each other run at the same time. Return the total hours. There are no cycles.", "total_time", "def total_time(tasks, hours):\n    pass\n", [[[{"app": ["lib", "css"], "lib": [], "css": []}, {"app": 2, "lib": 5, "css": 1}], 7], [[{"a": [], "b": []}, {"a": 3, "b": 4}], 4]], "from functools import cache\n\ndef total_time(tasks, hours):\n    @cache\n    def done(t):\n        return hours[t] + max((done(d) for d in tasks[t]), default=0)\n    return max(done(t) for t in tasks)\n", ["A task is done at: its own hours plus the latest finish among what it needs.", "Write that as a recursive function, and remember the results."]),
      ] },
    ],
  },
];
