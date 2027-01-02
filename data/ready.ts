// The ready check at the end of each chapter: for every "you are ready when you can ..." line, the questions that prove it.
// The lists are in the same order as readyWhen in the chapter. Coding tasks are the ones from the learning path, asked again.
import { bug, build, fill, match, order, out, pick } from "../lib/learn/author.ts";
import { UNITS } from "../lib/learn/curriculum.ts";
import type { Code, Graded } from "../lib/learn/types.ts";

/** A coding task from a unit, with its own id, so that it starts empty here. */
function again(unit: string, title: string): Code {
  const ex = UNITS.find((u) => u.id === unit)?.lessons.flatMap((l) => l.items).find((x): x is Code => x.kind === "code" && x.title === title);
  if (!ex) throw new Error(`No coding task "${title}" in ${unit}`);
  return { ...ex, id: `ready-${ex.id}` };
}

export const READY: Record<string, Graded[][]> = {
  hash: [
    [
      build("Count them", "Return a dict that says how often each item appears. Use a plain dict, not Counter.", "count_all", "def count_all(items):\n    pass\n", [[[["a", "b", "a"]], { a: 2, b: 1 }], [[[]], {}], [[["x", "x", "x"]], { x: 3 }]], "def count_all(items):\n    count = {}\n    for x in items:\n        count[x] = count.get(x, 0) + 1\n    return count\n", ["Start with an empty dict.", "count.get(x, 0) gives 0 for an item you have not seen yet."]),
      pick("Which sentence explains dict and set?", ["A dict stores a value for each key, and a set stores only the keys", "A set stores a value for each key, and a dict stores only the keys", "A dict keeps its items sorted, and a set keeps them in the order you added them", "Both are the same, but a set is faster"], "Use a set when you only ask \"have I seen it?\", and a dict when you also need something about it, like a count or a position."),
      pick("You only need to know whether a number came before. What do you use?", ["A set", "A dict of counts", "A sorted list", "A string"], "There is nothing to store next to the number, so a set is enough."),
    ],
    [
      pick("Why can a list not be a dict key?", ["It can change, and then the dict could no longer find it", "It can hold more than one item, and a key is always a single value", "It takes too much memory", "Lists are not in order"], "The place of a key is worked out from its contents. If the contents change, the place is wrong."),
      fill("Use the pair as a key.", "point = [2, 5]\nseen = {}\nseen[___(point)] = True", ["tuple"], ["list", "set", "dict"], "A tuple cannot change, so it can be a key. A set can change too."),
      pick("Which of these works as a dict key?", ["(1, \"a\")", "[1, \"a\"]", "{1, 2}", "{\"a\": 1}"], "Tuples, strings and numbers cannot change. Lists, sets and dicts can."),
    ],
    [
      pick("Two nested loops look for a pair that adds up to 10. What should you remember to do it in one pass?", ["The numbers you have already passed", "The sum of every pair you have tried so far", "The largest number", "The length of the list"], "At each n you ask whether 10 - n was there before. A set or dict answers at once."),
      build("Any pair?", "Is there a pair that adds up to target? Use one loop.", "any_pair", "def any_pair(nums, target):\n    pass\n", [[[[1, 4, 6, 9], 10], true], [[[5, 1], 10], false], [[[5, 5], 10], true], [[[], 0], false]], "def any_pair(nums, target):\n    seen = set()\n    for n in nums:\n        if target - n in seen:\n            return True\n        seen.add(n)\n    return False\n", ["Keep a set of the numbers you have passed.", "Look for target - n before you add n."]),
    ],
    [
      pick("prefix = [0, 3, 5, 9, 10], where prefix[i] is the sum of the first i numbers. What is the sum of nums[1:3]?", ["6", "9", "5", "14"], "prefix[3] - prefix[1] is 9 - 3."),
      build("Many chunks", "Each question is [start, end). Return the sum of nums[start:end] for each, without adding up every chunk again.", "chunk_sums", "def chunk_sums(nums, questions):\n    pass\n", [[[[2, 4, 1, 3], [[1, 3], [0, 4], [2, 2]]], [5, 10, 0]], [[[7], [[0, 1]]], [7]]], "def chunk_sums(nums, questions):\n    prefix = [0]\n    for n in nums:\n        prefix.append(prefix[-1] + n)\n    return [prefix[b] - prefix[a] for a, b in questions]\n", ["Build the running totals once, starting with 0.", "Each answer is one total minus another."]),
    ],
  ],
  two: [
    [
      order("Check whether a word reads the same both ways.", ["l, r = 0, len(s) - 1", "while l < r:", "    if s[l] != s[r]:", "        return False", "    l += 1", "    r -= 1", "return True"], "Start at both ends, compare, and move both inwards until they meet."),
      again("two", "Reverse in place"),
    ],
    [
      pick("The list is sorted and the sum of both ends is too small. Why is it safe to move l?", ["nums[l] is too small even with the largest partner left", "nums[l] was already used in an earlier pair", "Moving r would also make the sum larger", "The left side is always shorter"], "r is the largest number left. If that is not enough for nums[l], nothing is."),
      pick("When may you not sort for two pointers?", ["When you have to return the original positions", "When the list has negative numbers", "When the list has an even length", "When numbers appear twice"], "Sorting moves everything, so the old positions are lost."),
    ],
    [
      pick("Sorted nums = [-1, -1, 0, 1]. Without skipping, what goes wrong in 3Sum?", ["[-1, 0, 1] is found twice", "The loop never ends", "[-1, 0, 1] is not found at all", "The sum is wrong"], "Each -1 as the first number finds the same triple."),
      fill("Skip a first number that was already used.", "for i in range(len(nums)):\n    if i > 0 and nums[i] == nums[i ___ 1]:\n        continue", ["-"], ["+", "*", "//"], "Compare with the one before. Comparing with the next one would skip [-1, -1, 2]."),
      again("two", "Three that make zero"),
    ],
  ],
  window: [
    [
      pick("You look for the longest window that follows a rule. When do you shrink it?", ["While the rule is broken", "While the rule holds", "After every step to the right", "Only at the end of the list"], "Grow with r at each step. Shrink from the left only until the rule holds again."),
      pick("You look for the shortest window with a sum of at least 10. When do you shrink it?", ["While the sum is still at least 10", "While the sum is below 10", "When the window has 10 items", "Never, you only grow it to the right"], "For the shortest window you shrink while it is still good, and save the length each time."),
    ],
    [
      pick("l = 3 and r = 7, both inside the window. How long is it?", ["5", "4", "3", "10"], "3, 4, 5, 6, 7. That is r - l + 1."),
      bug("This should return the longest run without a repeat, but every answer is one too small. Which line is wrong?", "best = l = 0\nseen = set()\nfor r in range(len(s)):\n    while s[r] in seen:\n        seen.remove(s[l])\n        l += 1\n    seen.add(s[r])\n    best = max(best, r - l)", 8, "Both ends belong to the window, so its length is r - l + 1."),
    ],
    [
      order("Move the window one step past s[l].", ["count[s[l]] -= 1", "if count[s[l]] == 0:", "    del count[s[l]]", "l += 1"], "Take the letter out while l still points to it. Then move l."),
      again("window", "No repeats"),
    ],
  ],
  stack: [
    [
      match("Match the action to the code.", [["push", "s.append(x)"], ["pop", "s.pop()"], ["peek", "s[-1]"], ["is it empty", "not s"]], "The end of the list is the top of the stack."),
      out("s = [1]\ns.append(2)\ns.append(3)\ns.pop()\nprint(s[-1], len(s))", "2 2", "3 is gone, so 2 is on top, and two items are left."),
      again("stack", "Valid brackets"),
    ],
    [
      pick("For each day you need how many days it takes until it gets warmer. What do you push?", ["The index, because the answer is a distance", "The temperature, because you compare temperatures", "The number of days so far that were colder", "Nothing, a counter is enough"], "From the index you can still look up the temperature. The other way round does not work."),
      pick("You check whether brackets match. What do you push?", ["The bracket itself", "Its index", "The number of open brackets", "The closing brackets only"], "You only ask which bracket was opened last. Where it was does not matter."),
    ],
    [
      pick("A stack is kept decreasing from bottom to top: [9, 6, 4]. Now 7 arrives. What happens?", ["4 and 6 are popped, then 7 is pushed", "Only 4 is popped, then 7 is pushed", "7 is thrown away", "9, 6 and 4 are all popped"], "Everything smaller than 7 breaks the order. 9 stays."),
      pick("In that moment, what have you found out about the popped items?", ["7 is the next larger number for them", "They are the largest so far", "They were in the wrong place", "7 is the next smaller number for them"], "That is why monotonic stacks solve \"next larger\" questions."),
      again("stack", "Days until warmer"),
    ],
  ],
  bs: [
    [
      order("Write the search loop.", ["l, r = 0, len(a) - 1", "while l <= r:", "    mid = (l + r) // 2", "    if a[mid] == x:", "        return mid", "    if a[mid] < x:", "        l = mid + 1", "    else:", "        r = mid - 1", "return -1"], "With r on the last item, the loop runs while l <= r."),
      again("bs", "Find it"),
    ],
    [
      pick("l = 4, r = 5, a[4] is too small, and the code says l = mid. What happens?", ["mid is 4 again and again, so it never ends", "It skips a[5]", "It crashes with an IndexError", "It works, but takes more steps"], "(4 + 5) // 2 is 4. mid was already checked, so move past it with mid + 1."),
      pick("You write l = mid + 1. Why do you not lose the answer?", ["a[mid] was just checked and is too small", "The answer is never in the middle", "mid is rounded down, so a[mid] comes up again", "r still points to it"], "Everything up to and including mid is too small."),
    ],
    [
      pick("You want the slowest speed that still finishes in time. What is the yes/no test?", ["Can I finish in time at speed x?", "Is x the slowest speed?", "How long does it take at speed x?", "Is x faster than the speed before?"], "No, no, no, yes, yes, yes. You look for the first yes."),
      pick("What has to be true about the yes/no test?", ["Once it says yes, it says yes for everything larger", "It says yes exactly once", "It is fast to work out for small values only", "The input list is sorted"], "Without one clean switch from no to yes, halving can throw away the answer."),
      again("bs", "Slowest speed"),
    ],
  ],
  ll: [
    [
      pick("1 → 2 → 3. You reverse it and have just handled node 1. What do the pointers look like?", ["1 → None, and 2 → 3 is still waiting", "2 → 1, and 3 is still waiting", "1 → 3, and 2 is alone", "3 → 2 → 1"], "The first node becomes the last, so it points to None."),
      order("Write the loop that reverses a list.", ["prev = None", "while head:", "    nxt = head.next", "    head.next = prev", "    prev = head", "    head = nxt", "return prev"], "Save, turn, step, step."),
    ],
    [
      bug("After this, only one node is left. Which line loses the rest?", "prev = None\nwhile head:\n    head.next = prev\n    prev = head\n    head = head.next", 3, "It overwrites the only way to the rest. Save head.next first."),
      again("ll", "Reverse the list"),
    ],
    [
      pick("What does a dummy node in front of the list save you from?", ["A special case for when the first node changes", "Walking through the list twice", "Loops in the list", "Saving .next before you change it"], "Every real node then has a node before it. At the end you return dummy.next."),
      pick("slow moves 1 step and fast moves 2. fast reaches the end. Where is slow?", ["In the middle", "At the end", "At the start", "One step behind fast"], "It went half as far."),
      again("ll", "Delete a value"),
    ],
  ],
  tree: [
    [
      pick("For the depth of a tree: what is the base case?", ["An empty tree has depth 0", "A tree with two children has depth 2", "The root has depth 0", "A tree that has no left child ends there"], "Then every other tree is 1 plus the deeper of its two sides."),
      again("tree", "Tree depth"),
    ],
    [
      match("Match each part to the walk.", [["stack or recursion", "DFS"], ["queue", "BFS"]], "DFS goes down first. BFS goes level by level."),
      pick("You need the smallest number of steps from the root to a leaf. Which one can stop earliest?", ["BFS, it meets the nearest leaf first", "DFS, it reaches a leaf first", "Both stop at the same time", "Neither, all nodes must be seen"], "The first leaf DFS meets can be very deep."),
      again("tree", "Row by row"),
      again("tree", "Add up the tree"),
    ],
    [
      pick("Root 2, left child 1, right child 3. Which walk gives 2, 1, 3?", ["Preorder", "Inorder", "Postorder", "Reverse inorder"], "Node first, then left, then right."),
      pick("Which walk gives the values of a search tree in sorted order?", ["Inorder", "Preorder", "Postorder", "Level by level"], "Left (smaller), node, right (larger)."),
      pick("You have to know the answers of both children before you can work out the node. Which order is that?", ["Postorder", "Inorder", "Preorder", "Level by level"], "Left, right, node. Depth and size work like this."),
    ],
  ],
  heap: [
    [
      out("import heapq\nh = []\nfor n in [5, 2, 8]:\n    heapq.heappush(h, n)\nheapq.heappop(h)\nprint(h[0], len(h))", "5 2", "2 was the smallest and is gone. Now 5 is at the front."),
      pick("You print a heap and see [1, 5, 3, 9]. Is something broken?", ["No, only h[0] is promised to be the smallest", "Yes, a heap is always sorted", "Yes, 9 should be at the front", "No, but you have to sort it before the next pop"], "Each parent is smaller than its children. More is not promised."),
    ],
    [
      out("import heapq\nh = []\nfor n in [4, 9, 1]:\n    heapq.heappush(h, -n)\nprint(-heapq.heappop(h))", "9", "-9 is the smallest. Turn the sign again when it comes out."),
      again("heap", "Crush the stones"),
    ],
    [
      pick("Numbers keep coming, and you always need the 10 largest. What fits best?", ["A heap with 10 numbers", "Sorting everything after each new number", "A heap with all the numbers", "A set"], "Each new number costs log 10 steps, and you never store more than 10."),
      pick("You have the full list once and need all of it in order. Heap or sort?", ["Sort, it is simpler and as fast", "Heap, it is always faster", "Heap, because sorting needs more memory", "Neither of them can do it"], "A heap wins when you need only a few items, or when data keeps arriving."),
      again("heap", "K-th largest"),
    ],
  ],
  bt: [
    [
      order("Write the choose, explore, undo shape.", ["for x in choices:", "    path.append(x)", "    explore(path)", "    path.pop()"], "Whatever you add, you take away again after the call."),
      again("bt", "All codes"),
    ],
    [
      out("path, res = [1], []\nres.append(path)\npath.append(2)\nprint(res)", "[[1, 2]]", "res holds the same list as path, so it changes too."),
      bug("All the results come out as empty lists. Which line is wrong?", "def explore(i):\n    if i == len(nums):\n        res.append(path)\n        return\n    explore(i + 1)\n    path.append(nums[i])\n    explore(i + 1)\n    path.pop()", 3, "It saves the list itself, and that is emptied later. Save a copy: path[:]."),
    ],
    [
      pick("In the decision tree for Subsets, what is decided at each level?", ["Take this number or leave it", "Which place the number goes to", "How long the subset will be", "Whether to swap two numbers"], "Two branches for each number."),
      pick("How many leaves does that tree have for 4 numbers?", ["16", "8", "4", "24"], "Two choices, four times: 2 × 2 × 2 × 2."),
      again("bt", "All subsets"),
    ],
  ],
  graph: [
    [
      build("Who is next to whom?", "There are n nodes, 0 to n - 1, and the edges go both ways. Return a list with the neighbours of each node, in the order of the edges.", "neighbours", "def neighbours(n, edges):\n    pass\n", [[[3, [[0, 1], [1, 2]]], [[1], [0, 2], [1]]], [[2, []], [[], []]], [[4, [[3, 0], [0, 2]]], [[3, 2], [], [0], [0]]]], "def neighbours(n, edges):\n    graph = [[] for _ in range(n)]\n    for a, b in edges:\n        graph[a].append(b)\n        graph[b].append(a)\n    return graph\n", ["Start with one empty list per node.", "Each edge goes into two lists."]),
      pick("Why `[[] for _ in range(n)]` and not `[[]] * n`?", ["With * n, all nodes share the same list", "With * n, the list is too short", "* only works with numbers", "The first one is faster"], "One append would then show up at every node."),
    ],
    [
      again("graph", "Count the islands"),
      again("graph", "Fewest steps on a grid"),
      pick("In BFS, when do you mark a cell as visited?", ["When you put it into the queue", "When you take it out of the queue", "When all its neighbours are done", "At the very end"], "Otherwise the same cell can enter the queue many times."),
    ],
    [
      pick("In Course Schedule, you take every course that needs nothing, and repeat. How do you notice a cycle?", ["Some courses are never free to take", "A course becomes free twice", "The queue never gets empty", "Two courses are free at the same time"], "The courses in a circle wait for each other for ever, so you count fewer than n."),
      pick("With DFS, which neighbour proves a cycle in a graph with arrows?", ["One that is still on the current path", "Any one that was visited before", "One without neighbours", "One that is already finished"], "A finished node can be reached twice without any circle."),
      again("graph", "Course order"),
    ],
  ],
  dp: [
    [
      match("Climbing Stairs, 1 or 2 steps at a time. Match the parts.", [["state", "ways(n): ways to reach step n"], ["base case", "ways(0) = 1, ways(1) = 1"], ["transition", "ways(n - 1) + ways(n - 2)"]], "The last move was either one step or two."),
      fill("Coin Change: the fewest coins for each amount.", "best[0] = 0\nfor a in range(1, amount + 1):\n    for c in coins:\n        if c <= a:\n            best[a] = ___(best[a], best[a - c] + ___)", ["min", "1"], ["max", "c", "0"], "Using coin c costs one coin more than the best way to make a - c."),
      again("dp", "Climb the stairs"),
    ],
    [
      out("ways = [1, 1]\nfor i in range(2, 6):\n    ways.append(ways[i - 1] + ways[i - 2])\nprint(ways)", "[1, 1, 2, 3, 5, 8]", "Each one is the sum of the two before it."),
      pick("House Robber with the houses 2, 7, 9, 3. The best so far is [2, 7, 11, ?]. What comes last?", ["11", "10", "14", "12"], "Take 3 and add best[1]: 3 + 7 = 10. Or skip it and keep 11."),
      again("dp", "Fewest coins"),
    ],
    [
      pick("Why does memoization make Fibonacci fast?", ["Each value is worked out once and then looked up", "It makes each call take a shorter time", "It removes the recursion", "It starts from the largest value and skips the smaller ones"], "Without it, the same small values are worked out again and again."),
      pick("fib(40) makes hundreds of millions of calls. About how many different values are there?", ["41", "80", "1,600", "Millions"], "fib(0) to fib(40). Everything else is repeated work."),
    ],
  ],
  greedy: [
    [
      pick("Coins are 1, 3 and 4, and you need 6. Greedy takes the largest coin first. What happens?", ["It uses 3 coins, but 2 are enough", "It uses 2 coins, which is the best", "It never reaches 6", "It uses 4 coins, but 3 are enough"], "4 + 1 + 1 against 3 + 3. One counter-example is enough to drop a greedy idea."),
      pick("You want to attend as many meetings as possible, and you take the one that ends first. Why is that safe?", ["It leaves the most time for the rest", "It is always the shortest one", "It starts first", "It overlaps with the fewest others"], "Swap the first meeting of any best plan for the one that ends first: the plan still works."),
    ],
    [
      out("best = cur = 2\nfor n in [-5, 4, 1]:\n    cur = max(n, cur + n)\n    best = max(best, cur)\nprint(best)", "5", "After -5 it is better to start again at 4. Then 4 + 1."),
      again("greedy", "Best run"),
    ],
    [
      pick("Which of these needs a sort first?", ["Give cookies to children, smallest wish first", "The best run of neighbours", "Can you jump to the end?", "The best day to buy and the best day to sell"], "The other three depend on the order you were given, so sorting would break them."),
      again("greedy", "Can you reach the end?"),
    ],
  ],
  intervals: [
    [
      fill("Sort by the end of each interval.", "a.sort(key=lambda x: x[___])", ["1"], ["0", "2", "end"], "x is one interval, and x[1] is its end."),
      out("a = [[3, 4], [1, 9], [2, 2]]\na.sort(key=lambda x: x[1])\nprint(a[0])", "[2, 2]", "The ends are 4, 9 and 2, so [2, 2] comes first."),
    ],
    [
      pick("When do [a, b] and [c, d] overlap, if touching counts?", ["a <= d and c <= b", "a <= c and b <= d", "b == c", "a <= d or c <= b"], "Each one starts before the other one ends."),
      pick("What do you get when you merge [1, 8] and [3, 5]?", ["[1, 8]", "[1, 5]", "[3, 8]", "[3, 5]"], "The end is max(8, 5). Taking the second end is a classic bug."),
      again("intervals", "Merge intervals"),
    ],
    [
      pick("The intervals are sorted by start. What is merged[-1]?", ["The only merged block that the next interval can still touch", "The block that holds the smallest start", "The next interval to look at", "The longest block"], "All earlier blocks ended before this one began."),
      fill("Extend the last block.", "if start <= merged[-1][1]:\n    merged[-1][1] = ___(merged[-1][1], end)", ["max"], ["min", "sum", "len"], "The last block may already reach further than this interval."),
    ],
  ],
  trie: [
    [
      fill("Write the class.", "class TrieNode:\n    def __init__(self):\n        self.children = ___\n        self.is_end = ___", ["{}", "False"], ["[]", "True", "None"], "children maps a letter to the next node. A new node does not end a word yet."),
      pick("A trie holds only \"card\". What is is_end at the node for \"car\"?", ["False, because \"car\" was never inserted", "True, because there is a path to it", "None, because the node does not exist", "True, because it has children"], "Without is_end you could not tell words from beginnings of words."),
    ],
    [
      order("Insert a word.", ["node = root", "for ch in word:", "    if ch not in node.children:", "        node.children[ch] = TrieNode()", "    node = node.children[ch]", "node.is_end = True"], "Make the missing nodes on the way, and mark only the last one."),
      again("trie", "Trie with a class"),
    ],
    [
      pick("There are 100,000 words. How many steps does a trie need to find the place where all words with \"app\" begin?", ["3", "17", "100,000", "300,000"], "One step per letter, however many words there are. A list has to check every word."),
      pick("What is the price of a trie?", ["Memory for many small nodes", "It is slow for short words", "It only works with sorted words", "Each word can be stored only once, and never removed"], "Each node has its own dict."),
    ],
  ],
  arrays: [
    [again("arrays", "Longest quiet stretch"), pick("Where must `best` be updated, so that a run at the very end counts?", ["At every step of the loop", "Only when a run breaks", "Before the loop", "Only at the first item of a run"], "A run that reaches the end is never broken.")],
    [pick("nums = [5, 1, 4]. What is the list of running totals, starting with 0?", ["[0, 5, 6, 10]", "[5, 6, 10, 10]", "[0, 5, 1, 4]", "[0, 1, 5, 10]"], "Each entry adds the next number."), again("arrays", "The balance point")],
    [out("nums = []\nprint(sum(nums), nums[:1], len(nums))", "0 [] 0", "sum and slices are safe with an empty list."), pick("Which of these crashes when nums is empty?", ["max(nums)", "sum(nums)", "sorted(nums)", "nums[:3]"], "There is no largest item. Check for an empty list first, or use max(nums, default=0).")],
  ],
  strings: [
    [fill("Put the pieces together at the end.", "parts = []\nfor ch in s:\n    parts.append(ch.upper())\nreturn \"\".___(parts)", ["join"], ["append", "split", "add"], "join makes one string in a single pass."), again("strs", "Zip two words")],
    [pick("Which one is a subsequence of \"planet\", but not a substring?", ["\"pet\"", "\"lan\"", "\"tap\"", "\"net\""], "p, e, t come in order with gaps. \"lan\" and \"net\" have no gaps, and \"tap\" is in the wrong order."), again("strs", "Hidden word")],
    [pick("s = \"aabccc\" and i is at the b. Where does j stop?", ["At the first c", "At the b", "At the last c", "After the end"], "j runs while the letter is the same, and the group is s[i:j]."), again("strs", "Read it out loud")],
  ],
  matrix: [
    [out("g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nprint([g[i][2 - i] for i in range(3)])", "[3, 5, 7]", "This is the other diagonal: from the top right to the bottom left."), again("matrix", "Turn rows into columns")],
    [order("Walk the top row and the right side of a spiral.", ["for c in range(left, right + 1):", "    out.append(m[top][c])", "top += 1", "for r in range(top, bottom + 1):", "    out.append(m[r][right])", "right -= 1"], "Move the border right after you have walked its side."), again("matrix", "Spiral")],
  ],
  sorting: [
    [again("sortalgo", "Merge sort"), pick("Why is merge sort O(n log n)?", ["There are log n levels, and each one joins n items", "There are n levels with log n items each", "Each item is compared with every other one", "It halves the list only once"], "Halving gives the levels, and joining costs n for each.")],
    [pick("You look for the 3rd largest. 5 numbers are larger than the pivot. What can you throw away?", ["The pivot and everything smaller", "Everything larger than the pivot", "Nothing yet", "Only the pivot"], "The five largest are all on one side, so the 3rd is there too."), again("sortalgo", "K-th largest")],
    [pick("When does counting sort beat sorted()?", ["Many items with values from a small range", "Few items with values from a huge range", "Long words of different lengths", "Decimal numbers"], "It costs n plus the size of the range."), again("sortalgo", "Sort the traffic lights")],
  ],
  recursion: [
    [pick("You add up a nested list with recursion. When does a call answer without calling itself?", ["When there is no list inside", "When the list has one item", "When the sum is 0", "After a fixed number of calls"], "Plain numbers are added directly."), again("recur", "Factorial"), again("recur", "Sum a nested list")],
    [pick("Plain fib(5) works out fib(2) how often?", ["3 times", "Once", "Twice", "5 times"], "fib(5) calls fib(4) and fib(3). fib(4) leads to two of them, and fib(3) to one."), pick("What does @cache do for fib?", ["It saves each answer by its input, so a repeated call returns at once", "It runs several calls at the same time", "It turns the recursion into a loop", "It stops the recursion when it gets too deep"], "That leaves one real call per number.")],
  ],
  bits: [
    [out("n = 12\nprint(n & (n - 1))", "8", "1100 & 1011 is 1000. The lowest 1 is gone."), pick("n > 0 and n & (n - 1) is 0. What do you know about n?", ["It is a power of two", "It is odd", "It is 0", "It has no 1 bits"], "It had exactly one 1 bit."), again("bits", "Count the ones")],
    [out("x = 0\nfor n in [7, 3, 7]:\n    x ^= n\nprint(x)", "3", "The two 7s cancel each other."), again("bits", "The single one")],
  ],
  maths: [
    [order("Write gcd with a loop.", ["while b:", "    a, b = b, a % b", "return a"], "Replace (a, b) by (b, a % b) until nothing is left."), again("numbers", "Simplify the fraction")],
    [pick("The sieve has reached 5. Which number can it cross out first?", ["25", "10", "15", "5"], "10 and 15 were crossed out by 2 and 3. 5 itself is a prime."), pick("Why may the sieve stop at the square root of n?", ["Any other non-prime has a smaller factor that was already used", "There are no primes after the square root", "The list would be too long", "The primes after it are always odd, so they are not needed"], "If both factors were above the root, their product would be above n."), again("bits", "All primes below n")],
    [pick("Why multiply crosswise to compare two slopes?", ["There is no division, so vertical lines and rounding are no problem", "It gives the slope in whole numbers", "It uses fewer points", "Division needs sorted points"], "(bx - ax) * (cy - ay) == (by - ay) * (cx - ax)."), again("numbers", "All on one line?")],
  ],
  design: [
    [match("Match what you need to the structure.", [["first in, first out", "queue"], ["last in, first out", "stack"], ["smallest first", "heap"], ["find by key", "dict"]], "Say the slow step out loud, and choose the structure that makes it fast."), pick("insert, remove and a random item, all in O(1). What do you keep?", ["A list, and a dict from value to position", "A set only", "A sorted list", "A linked list and a counter of its items"], "The list gives a random item, and the dict finds the place to remove."), again("dsdesign", "A queue from two stacks")],
    [pick("Two keys land in the same bucket. What does a hash map do?", ["It keeps both in the bucket and compares the keys", "It replaces the old key", "It refuses the new key", "It puts the new key into a second map"], "A bucket is a short list. The key tells which pair is meant."), again("dsdesign", "Your own set")],
  ],
  text: [
    [pick("What is the border table of \"ababc\"?", ["[0, 0, 1, 2, 0]", "[0, 1, 2, 3, 4]", "[1, 1, 2, 2, 0]", "[0, 0, 0, 1, 2]"], "a, ab: 0. aba has the border a. abab has ab. The c breaks it."), again("text", "The border table")],
    [order("Move a window hash one step to the right.", ["h -= value(s[l]) * high", "h = h * base", "h += value(s[r])", "h %= mod"], "Take the first letter out, move everything one place, add the new letter, and keep the number small."), pick("Why is it fast for long windows?", ["Each step does the same few calculations, however long the window is", "It looks at every second letter", "Long windows are skipped", "It compares only windows of equal length with each other"], "Comparing letter by letter would cost the full length at each step."), again("text", "Seen this piece before?")],
  ],
  ranges: [
    [match("Match the questions to the tool.", [["sums, and nothing changes", "prefix sums"], ["changes to ranges, one look at the end", "difference array"], ["sums and changes mixed", "Fenwick tree"]], "Take the simplest tool that is fast enough."), again("ranges", "Pay rises")],
    [fill("The two steps of a Fenwick tree.", "def add(i, x):\n    while i <= n:\n        tree[i] += x\n        i ___ i & -i\n\ndef total(i):\n    s = 0\n    while i:\n        s += tree[i]\n        i ___ i & -i\n    return s", ["+=", "-="], ["*=", "//="], "A change walks up to larger blocks. A sum walks down to 0."), again("ranges", "Scores that change")],
  ],
  weighted: [
    [order("Write the heart of Dijkstra.", ["while heap:", "    cost, node = heappop(heap)", "    if node in done:", "        continue", "    done[node] = cost", "    for nb, w in graph[node]:", "        heappush(heap, (cost + w, nb))"], "The first time a node leaves the heap, its cost is final."), again("union", "Cheapest trip")],
    [match("Match each question to the tool.", [["fewest stops", "BFS"], ["cheapest route", "Dijkstra"], ["same group or not", "Union-Find"]], "Do edges have a cost? Do you need a path at all?"), pick("Cables are added one by one, and after each you are asked whether A and B are connected. What fits?", ["Union-Find", "BFS after each cable", "Dijkstra", "Sorting the cables first"], "Joining and asking are both almost free."), again("union", "How many groups?")],
  ],
  graph2: [
    [pick("You colour a circle of 5 nodes with two colours. What happens?", ["The last node has the same colour as a neighbour", "It works", "One node stays without a colour", "It works only if you start at the right node"], "Only circles with an even number of nodes work."), again("graph2", "Two teams")],
    [pick("What does low[x] say?", ["The earliest node that x or anything below it can get back to", "The number of edges of x", "How deep x is", "The smallest value stored in the nodes below x"], "It may use one edge that is not part of the walk down."), pick("order[a] = 3 and its child has low 5. What is the edge between them?", ["A bridge", "Part of a circle", "A loop", "Not decided yet"], "The child cannot get back to a or anything earlier by another way."), again("graph2", "The bridges")],
  ],
  masks: [
    [match("Match the action to the code (item i).", [["add", "mask | (1 << i)"], ["test", "mask & (1 << i)"], ["remove", "mask & ~(1 << i)"]], "OR switches on, AND reads, and AND with the opposite switches off."), out("mask = 0\nmask |= 1 << 0\nmask |= 1 << 2\nprint(mask, bool(mask & (1 << 1)))", "5 False", "101 is 5, and bit 1 is off."), again("masks", "All subset sums")],
    [pick("You may take 1 or 2 stones, and whoever takes the last one wins. Which positions lose?", ["0, 3, 6, 9", "1, 2, 4, 5", "All even numbers", "0, 2, 4, 6"], "From 3 you leave 1 or 2, and the other player takes the rest. The same repeats every 3."), pick("When is a position winning?", ["When at least one move leads to a losing position", "When all moves lead to losing positions", "When you can take all stones at once", "When no move leads to a winning position"], "You choose the move, so one good one is enough."), again("masks", "Allowed moves")],
  ],
};
