import type { Unit } from "../../lib/learn/types.ts";
import { bug, build, fill, match, order, out, pick, teach } from "../../lib/learn/author.ts";

export const junior: Unit[] = [
  {
    id: "bigo", title: "Big-O", tagline: "Predict how slow your code gets", skill: "bigo", b: 2.0, boss: "Quadratic Crab",
    lessons: [
      { title: "Counting steps", items: [
        teach("Ask: what if the input doubles?", "Big-O describes how work grows, not how many seconds it takes. Double the input: O(1) stays the same, O(n) doubles, O(n²) takes four times as long.", { anim: "bigo" }),
        pick("What is the time complexity?", ["O(n)", "O(1)", "O(n²)", "O(log n)"], "One pass over n items.", `for n in nums:\n    total += n`),
        pick("What is the time complexity?", ["O(n)", "O(n²)", "O(2n²)", "O(1)"], "Two loops one after the other add up: n + n is 2n, and constants are dropped.", `for a in nums:\n    print(a)\nfor b in nums:\n    print(b)`),
        match("Match the code to its cost.", [["d[key]", "O(1)"], ["x in my_list", "O(n)"], ["binary search", "O(log n)"], ["nums.sort()", "O(n log n)"]], "These four show up in nearly every solution you will write."),
        pick("An O(n²) solution takes 1 second for 1,000 items. About how long for 10,000?", ["100 seconds", "10 seconds", "20 seconds", "2 seconds"], "10 times the input means 10 × 10 = 100 times the work."),
        pick("What is the time complexity?", ["O(log n)", "O(n)", "O(n²)", "O(1)"], "n is halved each round, so it takes about log2(n) rounds.", `while n > 1:\n    n = n // 2`),
      ] },
      { title: "Hidden costs", items: [
        teach("Some short lines do a lot of work", "`x in my_list`, `s[1:]`, `pop(0)` and `max(nums)` all walk the whole list. Put one inside a loop and you get O(n²) without seeing a second loop.", { code: `for x in a:\n    if x in b:      # b is a list: O(n) each time\n        ...\n\nb = set(b)          # now each check is O(1)` }),
        bug("This is O(n²). Which line is the hidden loop?", `def common(a, b):\n    res = []\n    for x in a:\n        if x in b:\n            res.append(x)\n    return res`, 4, "`x in b` scans the whole list b each time. Turn b into a set first."),
        pick("What is the space complexity?", ["O(n)", "O(1)", "O(log n)", "O(n²)"], "In the worst case the set ends up holding all n numbers.", `seen = set()\nfor n in nums:\n    seen.add(n)`),
        pick("nums can have 100,000 items. Which solution is likely too slow?", ["O(n²)", "O(n log n)", "O(n)", "O(log n)"], "That is 10 billion steps. Aim for O(n log n) or better when n is 100,000."),
        pick("You use two nested loops, but the inner one always runs 26 times. What is the time complexity?", ["O(n)", "O(n²)", "O(26ⁿ)", "O(n log n)"], "26 is a constant, so 26n is O(n)."),
        fill("Make each lookup O(1).", `b = ___(b)\nfor x in a:\n    if x in b:\n        print(x)`, ["set"], ["list", "sorted", "tuple"], "Sets check membership without scanning."),
        match("Input size to the slowest cost that usually passes.", [["n ≤ 20", "O(2ⁿ)"], ["n ≤ 1,000", "O(n²)"], ["n ≤ 100,000", "O(n log n)"], ["n ≤ 10¹⁸", "O(log n)"]], "The limits in the problem are a hint about the solution it wants."),
      ] },
    ],
  },
  {
    id: "hash", title: "Arrays and hashing", tagline: "Trade memory for speed", skill: "patterns", b: 2.0, boss: "The Brute Forcer", chapter: "hash",
    lessons: [
      { title: "Remember what you saw", items: [
        teach("Look for the partner you need", "For Two Sum, at each number ask: have I already seen `target - n`? A dictionary answers that in one step, so a single pass is enough.", { anim: "hash", code: `seen = {}\nfor i, n in enumerate(nums):\n    need = target - n\n    if need in seen:\n        return [seen[need], i]\n    seen[n] = i` }),
        pick("nums = [2, 7, 11], target = 9. You are at 7. What do you look up?", ["2", "7", "9", "16"], "9 - 7 is 2, and you have seen it at position 0."),
        pick("In Two Sum, why check the dictionary before adding the current number?", ["So a number cannot pair with itself", "To save memory", "Dictionaries must be read first", "To keep the list sorted"], "With target 6 and a single 3, adding first would match 3 with itself."),
        order("Return True if any number repeats.", ["seen = set()", "for n in nums:", "    if n in seen:", "        return True", "    seen.add(n)", "return False"], "Check first, then add. Only return False after looking at everything."),
        fill("Group words that use the same letters.", `groups = defaultdict(list)\nfor w in words:\n    key = ___(sorted(w))\n    groups[key].append(w)`, ["tuple"], ["list", "set", "dict"], "Keys have to be hashable. set would lose repeated letters."),
        out(`seen = {}\nfor i, n in enumerate([4, 6, 4]):\n    seen[n] = i\nprint(seen[4])`, "2", "The later position replaces the earlier one."),
      ] },
      { title: "Prefix sums", items: [
        teach("A running total answers range questions", "Keep the sum of everything so far. The sum of a chunk is one running total minus an earlier one, with no inner loop.", { code: `nums   = [2, 4, 1, 3]\nprefix = [0, 2, 6, 7, 10]\n# sum of nums[1:3] = prefix[3] - prefix[1] = 5` }),
        out(`total = 0\nprefix = [0]\nfor n in [3, 1, 2]:\n    total += n\n    prefix.append(total)\nprint(prefix)`, "[0, 3, 4, 6]", "Each entry is the sum of everything before that position."),
        pick("prefix = [0, 2, 6, 7, 10]. What is the sum of nums[2:4]?", ["4", "7", "10", "3"], "prefix[4] - prefix[2] is 10 - 6 = 4."),
        bug("This counts chunks that add up to k. It misses chunks that start at index 0. Which line is wrong?", `def count(nums, k):\n    seen = {}\n    total = res = 0\n    for n in nums:\n        total += n\n        res += seen.get(total - k, 0)\n        seen[total] = seen.get(total, 0) + 1\n    return res`, 2, "It has to start as {0: 1}, meaning that an empty prefix with sum 0 was already seen."),
        pick("Product of Array Except Self, without division. What is the idea?", ["Products from the left times products from the right", "Multiply everything, then subtract each number itself", "Sort the numbers first", "Use a heap"], "Each answer is everything before it times everything after it."),
        match("Match the question to the tool.", [["Seen it before?", "set"], ["How many of each?", "Counter"], ["Where was it?", "dict to index"], ["Sum of a chunk?", "prefix sum"]], "Choose the structure before you write any code."),
      ] },
      { title: "Build it", items: [
        build("Two Sum", "Return the positions of the two numbers that add up to `target`, smaller position first. There is exactly one answer.", "two_sum", "def two_sum(nums, target):\n    pass\n", [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[3, 3], 6], [0, 1]]], "def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n", ["Which number would complete the current one?", "Store each number with its position in a dictionary.", "Check the dictionary first, then add the current number."]),
      ] },
    ],
  },
  {
    id: "two", title: "Two pointers", tagline: "Close in from both ends", skill: "patterns", b: 2.2, boss: "The Pair Checker", chapter: "two",
    lessons: [
      { title: "Closing in", items: [
        teach("Every move rules out many pairs", "The list is sorted and we want two numbers that add up to 15. If the sum is too small, only moving left forward can help. If it is too big, move right back.", { anim: "two" }),
        pick("Sorted list, and the sum is too big. What do you do?", ["Move the right pointer left", "Move the left pointer right", "Move both", "Start again"], "The right number is the big one, so swap it for a smaller one."),
        order("Find a pair in a sorted list.", ["l, r = 0, len(nums) - 1", "while l < r:", "    s = nums[l] + nums[r]", "    if s == target:", "        return [l, r]", "    if s < target:", "        l += 1", "    else:", "        r -= 1"], "Work out the sum, check it, then move exactly one pointer."),
        pick("Why `while l < r` and not `l <= r` for pairs?", ["When they meet, it is one number, not a pair", "It runs faster", "l <= r crashes", "The last pair would be counted two times"], "You cannot use the same position twice."),
        fill("Set up the two pointers.", `l, r = 0, len(s) ___ 1`, ["-"], ["+", "*", "//"], "The last index is one less than the length."),
        pick("When does the closing-in trick not work for finding a pair sum?", ["When the list is not sorted", "When the list has negative numbers", "When the list has an even length", "When the numbers are large"], "Without order, moving a pointer does not tell you whether the sum goes up or down."),
      ] },
      { title: "Fast and slow", items: [
        teach("One reads, one writes", "Two pointers can also move the same way. `read` looks at every item and `write` marks where the next good one goes. That changes a list in place with no extra memory.", { code: `write = 0\nfor read in range(len(nums)):\n    if nums[read] != 0:\n        nums[write], nums[read] = nums[read], nums[write]\n        write += 1` }),
        out(`a, b = 1, 2\na, b = b, a\nprint(a, b)`, "2 1", "Python works out the whole right side first, so this swaps them."),
        bug("This checks for a palindrome. Which line lets it run past the middle?", `def pal(s):\n    l, r = 0, len(s) - 1\n    while l != r:\n        if s[l] != s[r]:\n            return False\n        l += 1\n        r -= 1\n    return True`, 3, "With an even length the pointers cross without ever being equal. Use l < r."),
        pick("Container With Most Water: which side do you move?", ["The shorter one", "The taller one", "Always the left one", "Both"], "The shorter side limits the water. Keeping it can never give more as the width shrinks."),
        pick("3Sum on n numbers: sort, fix one number, then use two pointers. What is the time complexity?", ["O(n²)", "O(n³)", "O(n log n)", "O(n)"], "n choices for the fixed number, times O(n) for each two-pointer walk."),
        fill("Skip repeated numbers in 3Sum.", `for i in range(len(nums)):\n    if i > 0 and nums[i] == nums[___]:\n        continue`, ["i - 1"], ["i + 1", "0", "i"], "If it matches the one before, those triples were already found."),
      ] },
      { title: "Build it", items: [
        build("Move zeroes", "Return the list with every 0 moved to the end. Keep the other numbers in order.", "move_zeroes", "def move_zeroes(nums):\n    # change nums, then return it\n    return nums\n", [[[[0, 1, 0, 3, 12]], [1, 3, 12, 0, 0]], [[[0]], [0]], [[[1, 2]], [1, 2]], [[[0, 0, 5]], [5, 0, 0]]], "def move_zeroes(nums):\n    write = 0\n    for read in range(len(nums)):\n        if nums[read] != 0:\n            nums[write], nums[read] = nums[read], nums[write]\n            write += 1\n    return nums\n", ["Use one pointer to read and one to mark the next spot to fill.", "When you read a non-zero number, swap it into the write spot."]),
      ] },
    ],
  },
  {
    id: "debug", title: "Debugging and testing", tagline: "Find bugs on purpose, not by luck", skill: "craft", b: 2.1, boss: "The Heisenbug",
    lessons: [
      { title: "Read the error", items: [
        teach("The last line says what, the line above says where", "Read a Python error from the bottom up. The final line names the problem. Just above it is the line that failed. Then ask which value was not what you expected.", { code: `Traceback (most recent call last):\n  File "app.py", line 8, in <module>\n    print(total / count)\nZeroDivisionError: division by zero` }),
        match("Match the error to its usual cause.", [["IndexError", "position too big"], ["KeyError", "key not in the dict"], ["TypeError", "wrong kind of value"], ["NameError", "name never created"]], "Knowing these four saves you hours."),
        pick("TypeError: 'NoneType' object is not subscriptable. What most likely happened?", ["A function returned None and you used [ ] on it", "The list is empty", "An index was bigger than the length of the list", "A module is missing"], "Look for a function that forgot its return."),
        bug("This should return the largest number. Which line fails for [-3, -1]?", `def largest(nums):\n    best = 0\n    for n in nums:\n        if n > best:\n            best = n\n    return best`, 2, "Nothing negative beats 0. Start with nums[0]."),
        pick("The output is wrong but nothing crashes. What is a good first move?", ["Trace a tiny input and check each value", "Rewrite the function", "Wrap the whole thing in a try/except", "Change random lines"], "A tiny input lets you find the first step where the code and your expectation differ."),
        bug("This removes even numbers, but it misses some. Which line is the cause?", `def odds(nums):\n    for n in nums:\n        if n % 2 == 0:\n            nums.remove(n)\n    return nums`, 4, "Removing items while looping over the same list makes the loop skip the next one."),
      ] },
      { title: "Test the edges", items: [
        teach("Bugs live at the edges", "Before you submit, try: empty, one item, all the same, negatives, already sorted, and the largest size. Most wrong answers on LeetCode come from one of these.", {}),
        pick("Which input should you try first on a function that takes a list?", ["An empty list", "A list with 500 items", "A list of lists", "A list of random words"], "Empty input is the most common crash."),
        pick("What does a good test check?", ["What the code should do, from the outside", "Every private variable", "That every line of the code runs at least once", "That the code is short"], "Tests tied to the inside break whenever you tidy up the code."),
        fill("Check that the answer is right.", `___ add(2, 3) == 5`, ["assert"], ["test", "check", "print"], "assert stops with an error if the condition is false."),
        order("Put a bug fix in a sensible order.", ["Reproduce the bug", "Write a test that fails", "Fix the code", "See the test pass", "Commit the fix and the test"], "A failing test first proves that you fixed the right thing."),
        pick("Your code works on your laptop but fails on the server. What do you compare first?", ["Versions, settings and data", "The font in your editor", "Your typing speed", "The number of comments"], "Same code with different results means the surroundings are different."),
        pick("You have 64 commits and one of them broke the app. How many checks does `git bisect` need, roughly?", ["6", "64", "32", "1"], "It is binary search over history: 64, 32, 16, 8, 4, 2, 1."),
      ] },
      { title: "Build it", items: [
        build("Fix the average", "This crashes on an empty list. Make it return 0 for an empty list, and the average otherwise.", "average", "def average(nums):\n    total = 0\n    for n in nums:\n        total += n\n    return total / len(nums)\n", [[[[2, 4]], 3], [[[]], 0], [[[5]], 5], [[[1, 2]], 1.5]], "def average(nums):\n    if not nums:\n        return 0\n    return sum(nums) / len(nums)\n", ["What is len(nums) when the list is empty?", "Handle the empty list on the first line."]),
      ] },
    ],
  },
  {
    id: "window", title: "Sliding window", tagline: "Stretch and shrink one window", skill: "patterns", b: 2.5, boss: "The Overstretcher", chapter: "window",
    lessons: [
      { title: "Grow and shrink", items: [
        teach("One window, two edges", "Grow on the right. When the window breaks the rule (here: no repeated letters), shrink from the left until it is fine again. Each item enters once and leaves once.", { anim: "window" }),
        pick("The window is s[l] to s[r], both included. How long is it?", ["r - l + 1", "r - l", "r + l", "r - l - 1"], "From 2 to 4 there are three items: 2, 3 and 4."),
        pick("Which words in a problem hint at a sliding window?", ["Longest or shortest contiguous part", "Every combination that adds up", "Shortest path", "Top k"], "Contiguous is the key word. The items sit next to each other."),
        order("Longest stretch with no repeats.", ["seen, l, best = set(), 0, 0", "for r in range(len(s)):", "    while s[r] in seen:", "        seen.remove(s[l])", "        l += 1", "    seen.add(s[r])", "    best = max(best, r - l + 1)"], "Shrink until s[r] fits, add it, then measure."),
        pick("Why is this O(n) even with a while loop inside a for loop?", ["The left edge moves at most n times in total", "The while loop can only ever run one time", "Sets are fast", "The list is sorted"], "Count all the moves together: right moves n times and left moves at most n times."),
        bug("This finds the longest window with a sum of at most k. Which line is wrong?", `def longest(nums, k):\n    l = total = best = 0\n    for r in range(len(nums)):\n        total += nums[r]\n        while total > k:\n            l += 1\n            total -= nums[l]\n        best = max(best, r - l + 1)\n    return best`, 6, "It moves l before taking nums[l] away, so it subtracts the wrong number. Lines 6 and 7 are the wrong way round."),
      ] },
      { title: "Fixed size and counts", items: [
        teach("Fixed windows add one and drop one", "When the size is always k, do not add up the window again. Add the new item and subtract the one that just left.", { code: `total = sum(nums[:k])\nbest = total\nfor r in range(k, len(nums)):\n    total += nums[r] - nums[r - k]\n    best = max(best, total)` }),
        fill("Which item leaves a window of size k when r enters?", `total += nums[r]\ntotal -= nums[___]`, ["r - k"], ["r - 1", "k", "r + k"], "The window is now r-k+1 to r, so r-k just fell off."),
        pick("Best Time to Buy and Sell Stock in one pass: what do you remember?", ["The lowest price so far", "The highest price so far", "Every price", "The average price"], "Each day, the best sale is today's price minus the lowest earlier price."),
        out(`nums = [1, 2, 3, 4]\nk = 2\ntotal = sum(nums[:k])\nbest = total\nfor r in range(k, len(nums)):\n    total += nums[r] - nums[r - k]\n    best = max(best, total)\nprint(best)`, "7", "The last window, 3 + 4, is the biggest."),
        pick("Is t a shuffled copy inside s? What do you compare?", ["Letter counts of a window of len(t)", "The sorted versions of both full strings", "Every shuffle of t", "The first letters"], "Same letter counts means same letters in some order."),
        pick("The numbers can be negative. You want a chunk with sum exactly k. Why does a sliding window fail?", ["Growing the window can make the sum smaller", "Negative numbers make the window longer than n", "The window gets too long", "It does not fail"], "The window needs growing and shrinking to move the sum in known directions. Use prefix sums here."),
      ] },
      { title: "Build it", items: [
        build("Best window", "Return the largest sum of any k numbers in a row.", "best_window", "def best_window(nums, k):\n    pass\n", [[[[1, 2, 3, 4], 2], 7], [[[5, -1, 3], 1], 5], [[[-2, -3], 2], -5], [[[4, 1, 1, 9], 3], 11]], "def best_window(nums, k):\n    total = best = sum(nums[:k])\n    for r in range(k, len(nums)):\n        total += nums[r] - nums[r - k]\n        best = max(best, total)\n    return best\n", ["Start with the sum of the first k numbers.", "To slide: add nums[r] and subtract nums[r - k]."]),
      ] },
    ],
  },
  {
    id: "stack", title: "Stacks and queues", tagline: "Last in first out, and the opposite", skill: "ds", b: 2.3, boss: "The Unclosed Bracket", chapter: "stack",
    lessons: [
      { title: "Unfinished business", items: [
        teach("A stack remembers what is still open", "Watch the brackets. Openers go on the pile. A closer must match the one on top. If the pile is empty at the end, everything closed.", { anim: "stack" }),
        match("A Python list as a stack.", [["push", "s.append(x)"], ["pop", "s.pop()"], ["peek", "s[-1]"], ["is empty", "not s"]], "All four are O(1)."),
        out(`s = []\ns.append(1)\ns.append(2)\ns.pop()\ns.append(3)\nprint(s)`, "[1, 3]", "pop takes off the 2, then 3 goes on top."),
        bug("This checks brackets. Which line crashes on the input \")\"?", `pairs = {")": "(", "]": "["}\nstack = []\nfor c in s:\n    if c in pairs:\n        if stack.pop() != pairs[c]:\n            return False\n    else:\n        stack.append(c)\nreturn not stack`, 5, "The stack is empty, so pop() raises an IndexError. Check `not stack or` first."),
        pick("After reading all the brackets, the stack still has items. What does that mean?", ["Some brackets were never closed", "The string is valid", "There were too many closers", "The code has a bug"], "That is why you end with return not stack."),
        out(`stack = []\nfor t in ["2", "3", "+", "4", "*"]:\n    if t == "+":\n        stack.append(stack.pop() + stack.pop())\n    elif t == "*":\n        stack.append(stack.pop() * stack.pop())\n    else:\n        stack.append(int(t))\nprint(stack[-1])`, "20", "2 + 3 is 5, then 5 * 4 is 20."),
      ] },
      { title: "Queues and waiting lists", items: [
        teach("A queue serves in order", "First in, first out. Use `deque`, because popping from the left of a list shifts everything. You will need it for breadth-first search.", { anim: "queue", code: `from collections import deque\nq = deque([1, 2])\nq.append(3)\nq.popleft()   # 1` }),
        out(`from collections import deque\nq = deque()\nq.append("a")\nq.append("b")\nprint(q.popleft())`, "a", "The first one in is the first one out."),
        pick("Daily Temperatures: days wait on a stack until a warmer day comes. What is on the stack?", ["Positions of days still waiting", "All the temperatures, sorted", "The number of days left", "The warmest day so far"], "Store positions, because you need to know how many days passed."),
        fill("Settle every colder day that was waiting.", `for i, t in enumerate(temps):\n    ___ stack and temps[stack[-1]] < t:\n        j = stack.pop()\n        res[j] = i - j\n    stack.append(i)`, ["while"], ["if", "for", "return"], "One warm day can settle many waiting days, so keep popping."),
        pick("What is a monotonic stack?", ["One whose values only go up or only go down", "One with a fixed size", "One with no duplicates", "One that always keeps its smallest value on top"], "You pop whatever would break the order before you push."),
        pick("Undo in a text editor: which structure fits?", ["Stack", "Queue", "Set", "Heap"], "Undo removes the most recent action first."),
      ] },
      { title: "Build it", items: [
        build("Valid brackets", "Return True if every bracket in `s` is closed by the same type in the right order. `s` only holds ()[]{}.", "is_valid", "def is_valid(s):\n    pass\n", [[["()[]{}"], true], [["(]"], false], [["([{}])"], true], [[")"], false], [["(("], false], [[""], true]], "def is_valid(s):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for c in s:\n        if c in pairs:\n            if not stack or stack.pop() != pairs[c]:\n                return False\n        else:\n            stack.append(c)\n    return not stack\n", ["Push openers. What must be true when you see a closer?", "Map each closer to its opener with a dictionary.", "Check for an empty stack before popping, and again at the end."]),
      ] },
    ],
  },
  {
    id: "bs", title: "Binary search", tagline: "Throw half away, again and again", skill: "patterns", b: 2.6, boss: "The Midpoint Menace", chapter: "bs",
    lessons: [
      { title: "Halving", items: [
        teach("One look rules out half", "We are searching for 23. Check the middle. Too small means the whole left half is out. Each look halves what is left.", { anim: "bs" }),
        order("Write binary search.", ["l, r = 0, len(nums) - 1", "while l <= r:", "    mid = (l + r) // 2", "    if nums[mid] == target:", "        return mid", "    if nums[mid] < target:", "        l = mid + 1", "    else:", "        r = mid - 1", "return -1"], "Check the middle, then drop the half that cannot hold the target."),
        bug("This never ends for some inputs. Which line is wrong?", `def find(nums, t):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        mid = (l + r) // 2\n        if nums[mid] == t:\n            return mid\n        if nums[mid] < t:\n            l = mid\n        else:\n            r = mid - 1\n    return -1`, 8, "mid was already checked, so skip it: l = mid + 1. Otherwise l can stop moving."),
        pick("Why `l <= r` and not `l < r` here?", ["One item left still has to be checked", "It is faster", "It stops mid from going out of range", "No reason"], "When l equals r there is still one candidate."),
        out(`l, r = 0, 9\nmid = (l + r) // 2\nprint(mid)`, "4", "9 // 2 is 4."),
        pick("What must be true before you can binary search a list?", ["It is sorted", "It has an odd length", "It has no duplicates", "It holds only positives"], "Otherwise one look tells you nothing about either half."),
      ] },
      { title: "Search the answer", items: [
        teach("You can search more than lists", "If small answers fail and all big enough ones work, there is one switch from no to yes. Binary search finds it. Ask: can I test a guess quickly?", { code: `l, r = 1, max(piles)\nwhile l < r:\n    mid = (l + r) // 2\n    if can_finish(mid):\n        r = mid        # works: try slower\n    else:\n        l = mid + 1    # too slow\nreturn l` }),
        pick("Searching for the smallest speed that works: mid works. What do you do?", ["Keep mid and look lower: r = mid", "Return mid right away", "Look higher: l = mid + 1", "Drop it: r = mid - 1, with no note of it"], "mid might be the answer, but something smaller might work too."),
        fill("Count the hours for one pile, rounded up.", `hours += (pile + speed - 1) ___ speed`, ["//"], ["/", "%", "*"], "Adding speed - 1 before dividing rounds up without floats."),
        pick("A sorted list was rotated: [4, 5, 6, 1, 2]. What is always true at any midpoint?", ["At least one half is sorted", "Both halves are sorted", "The middle is the smallest", "Nothing useful"], "Find the sorted half, then check whether the target lies inside it."),
        pick("A 3 by 4 matrix is treated as one list of 12. Which row and column is position 7?", ["Row 1, column 3", "Row 2, column 1", "Row 1, column 2", "Row 3, column 1"], "7 // 4 is 1 and 7 % 4 is 3."),
        out(`import bisect\nprint(bisect.bisect_left([1, 3, 5, 7], 5))`, "2", "bisect_left gives the first position where 5 could go to keep the order."),
      ] },
      { title: "Build it", items: [
        build("Where does it go?", "`nums` is sorted with no repeats. Return the position of `target`, or the position where it would go. Use O(log n) steps.", "search_insert", "def search_insert(nums, target):\n    pass\n", [[[[1, 3, 5, 6], 5], 2], [[[1, 3, 5, 6], 2], 1], [[[1, 3, 5, 6], 7], 4], [[[], 1], 0]], "def search_insert(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        mid = (l + r) // 2\n        if nums[mid] < target:\n            l = mid + 1\n        else:\n            r = mid - 1\n    return l\n", ["Write a normal binary search first.", "When the loop ends without a match, where is l?"]),
      ] },
    ],
  },
  {
    id: "git", title: "Git and teamwork", tagline: "Work with other people without chaos", skill: "craft", b: 1.9, boss: "The Merge Conflict",
    lessons: [
      { title: "Saving your work", items: [
        teach("A commit is a labelled snapshot", "Work on a branch, commit small steps, and open a pull request so someone can read it before it joins main. Small commits are easy to review and easy to undo.", { code: `git switch -c fix-login\ngit add login.py\ngit commit -m "Reject empty passwords"\ngit push -u origin fix-login` }),
        match("Match the command to its job.", [["git status", "what changed"], ["git add", "choose what to save"], ["git commit", "save a snapshot"], ["git push", "send it to the server"]], "add picks, commit saves, push shares."),
        pick("Which commit message helps most in six months?", ["Reject empty passwords at login", "fix", "changes to login.py and login_test.py", "final version 2"], "Say what changed in behaviour. The diff already shows which files."),
        order("Ship a small fix.", ["Create a branch", "Make the change", "Commit it", "Push and open a pull request", "Get a review", "Merge to main"], "The review comes before main, not after."),
        pick("You committed a password to a public repo. What do you do first?", ["Change the password now", "Delete the file in a new commit", "Make the repo private", "Hope nobody saw it"], "It stays in the history and bots find it within minutes. Only changing it makes it useless."),
      ] },
      { title: "Scenarios at work", items: [
        pick("Your pull request has 2,000 changed lines. The reviewer says it is hard to read. What is the best move?", ["Split it into smaller ones that each make sense", "Ask for approval now and fix any problems later", "Add more comments", "Find another reviewer"], "People find real problems in small changes and skim the big ones."),
        pick("A reviewer asks for a change you think is wrong. What do you do?", ["Explain your reasoning and ask what they are worried about", "Ignore the comment", "Make the change anyway, because reviewers always decide", "Merge quickly"], "They may know something you do not, or you may convince them. Both need a conversation."),
        pick("You have been stuck for an hour on your second day. What is best?", ["Ask, and say what you tried and what you saw", "Keep going alone until the evening, then ask", "Rewrite the module", "Say nothing in standup"], "A clear question with context is quick to answer and shows how you think."),
        pick("Main has moved on since you branched. How do you bring in the new work?", ["Merge or rebase main into your branch", "Delete your branch", "Copy the changed files over by hand", "Push to main directly"], "Do it often, so conflicts stay small."),
        pick("In a review you see code that works, but a name is confusing. What do you write?", ["\"Could we call this active_users? I read `d2` as a date at first.\"", "\"Bad name.\"", "Nothing, it works", "\"Please use better names everywhere, this is hard to read.\""], "Be specific, give a reason, and offer an option."),
        pick("A merge conflict shows <<<<<<< and >>>>>>> in a file. What are they?", ["Markers around the two versions you must choose from", "A syntax error in Python", "A sign the repo is broken", "Comments the reviewer left for you to answer"], "Keep what is right, delete the markers, run the tests, and commit."),
      ] },
    ],
  },
];
