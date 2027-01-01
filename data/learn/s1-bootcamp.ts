import type { Unit } from "../../lib/learn/types.ts";
import { bug, build, fill, match, order, out, pick, teach } from "../../lib/learn/author.ts";

export const bootcamp: Unit[] = [
  {
    id: "vars", title: "Variables and types", tagline: "Give values a name and know what kind they are", skill: "syntax", b: 0.6, boss: "The Name Error",
    lessons: [
      { title: "Naming things", items: [
        teach("A variable is a label", "Writing `age = 20` puts the label `age` on the value 20. Python runs the right side first, then sticks the label on the result.", { code: `age = 20\nage = age + 1   # right side first: 21\nprint(age)` }),
        out(`x = 5\nx = x * 2\nprint(x)`, "10", "The right side is worked out first: 5 * 2 is 10."),
        pick("What does a single = do in Python?", ["Puts a value into a variable", "Checks if two things are equal", "Prints a value", "Compares two types"], "One = assigns. Two == compares."),
        fill("Make this print 12.", `price = 4\ncount = 3\nprint(price ___ count)`, ["*"], ["+", "/", "-"], "4 times 3 is 12."),
        match("Match each value to its type.", [["42", "int"], ["3.5", "float"], [`"42"`, "str"], ["True", "bool"]], "Quotes make it text, even if it looks like a number."),
        out(`a = 1\nb = a\na = 9\nprint(b)`, "1", "b was given the value 1. Moving the label a later does not change b."),
      ] },
      { title: "Maths and types", items: [
        teach("Three kinds of division", "`/` always gives a float. `//` drops the part after the decimal point. `%` gives what is left over. You will use `//` and `%` all the time in LeetCode problems.", { code: `print(7 / 2)    # 3.5\nprint(7 // 2)   # 3\nprint(7 % 2)    # 1` }),
        out(`print(17 % 5)`, "2", "5 fits three times (15), and 2 is left over."),
        out(`print(9 // 4)`, "2", "4 fits into 9 two whole times."),
        pick("How do you check that n is even?", ["n % 2 == 0", "n / 2 == 0", "n // 2 == 1", "n = 2"], "An even number leaves nothing over when divided by 2."),
        bug("This should print 15, but it crashes. Which line is wrong?", `a = 10\nb = "5"\nprint(a + b)`, 2, "The quotes make b text. Python will not add a number to text, so write b = 5."),
        fill("Turn the text into a number before adding.", `text = "30"\nprint(___(text) + 1)`, ["int"], ["str", "print", "len"], "int() turns digits in text into a whole number."),
        order("Put the lines in order so it prints 8.", ["n = 3", "n = n + 1", "n = n * 2", "print(n)"], "3 plus 1 is 4, and 4 times 2 is 8."),
      ] },
      { title: "Build it", items: [
        build("Last digit", "Return the last digit of a positive whole number. For example, 472 gives 2.", "last_digit", "def last_digit(n):\n    pass\n", [[[472], 2], [[10], 0], [[7], 7]], "def last_digit(n):\n    return n % 10\n", ["Think about what is left over when you divide by ten.", "The % operator gives the remainder."]),
      ] },
    ],
  },
  {
    id: "strings", title: "Strings", tagline: "Slice, join and search text", skill: "syntax", b: 1.0, boss: "The Off-By-One",
    lessons: [
      { title: "Positions", items: [
        teach("Counting starts at zero", "The first letter is at index 0. Negative numbers count from the end, so -1 is the last letter. A slice `s[a:b]` starts at a and stops before b.", { code: `s = "python"\n# p y t h o n\n# 0 1 2 3 4 5\nprint(s[0], s[-1], s[1:3])   # p n yt` }),
        out(`s = "code"\nprint(s[1])`, "o", "Index 0 is c, so index 1 is o."),
        out(`s = "laptop"\nprint(s[:3])`, "lap", "Leaving out the start means from the beginning. Index 3 is not included."),
        pick("What does s[::-1] give you?", ["The text reversed", "The last letter", "Every second letter", "An error"], "A step of -1 walks backwards through the whole text."),
        fill("Print the last letter.", `word = "stack"\nprint(word[___])`, ["-1"], ["0", "5", "1"], "-1 always means the last item. Index 5 would be out of range."),
        out(`print(len("hi you"))`, "6", "The space counts as a character too."),
      ] },
      { title: "Tools for text", items: [
        teach("Strings never change", "Methods like `upper()` and `replace()` give you a new string. The old one stays the same, so save the result.", { code: `name = "ada"\nname.upper()          # result thrown away\nname = name.upper()   # saved\nprint(name)           # ADA` }),
        out(`s = "cat"\ns.upper()\nprint(s)`, "cat", "upper() returned a new string, but nobody saved it."),
        match("Match the method to what it does.", [["split()", "text to a list of words"], ["strip()", "removes outer spaces"], [`"".join()`, "list to one text"], ["lower()", "all small letters"]], "split and join are opposites."),
        fill("Join the letters into one word.", `letters = ["d", "o", "g"]\nprint("".___(letters))`, ["join"], ["split", "append", "add"], "join is called on the text that goes between the pieces."),
        out(`parts = "a-b-c".split("-")\nprint(len(parts))`, "3", "Splitting on the dash gives a, b and c."),
        bug("This should check for a palindrome and ignore upper and lower case. Which line is wrong?", `def is_pal(s):\n    s.lower()\n    return s == s[::-1]`, 2, "The result of lower() is not saved. It should be s = s.lower()."),
        out(`name = "Sam"\nprint(f"Hi {name}!")`, "Hi Sam!", "An f-string fills in whatever is inside the curly braces."),
      ] },
      { title: "Build it", items: [
        build("Is it a palindrome?", "Return True if the text reads the same forwards and backwards. Ignore upper and lower case.", "is_palindrome", "def is_palindrome(s):\n    pass\n", [[["level"], true], [["Noon"], true], [["hello"], false], [[""], true]], "def is_palindrome(s):\n    s = s.lower()\n    return s == s[::-1]\n", ["Make the text lower case first, and save the result.", "s[::-1] is the text backwards."]),
      ] },
    ],
  },
  {
    id: "flow", title: "Conditions and loops", tagline: "Make decisions and repeat work", skill: "syntax", b: 1.2, boss: "The Infinite Loop",
    lessons: [
      { title: "Decide and repeat", items: [
        teach("A loop visits one item at a time", "Press play. The pointer `i` moves through the list, and `total` changes at each step. Most problems start with a loop like this.", { anim: "loop", code: `total = 0\nfor n in nums:\n    total += n` }),
        out(`x = 7\nif x > 10:\n    print("big")\nelif x > 5:\n    print("medium")\nelse:\n    print("small")`, "medium", "Python runs the first branch that is true and skips the rest."),
        out(`count = 0\nfor i in range(5):\n    count += 1\nprint(count)`, "5", "range(5) gives five numbers: 0, 1, 2, 3, 4."),
        fill("Count from 1 up to and including 10.", `for i in range(1, ___):\n    print(i)`, ["11"], ["10", "9", "0"], "range stops before its end number."),
        pick("What does `break` do?", ["Leaves the loop right away", "Skips to the next round", "Stops the whole program", "Restarts the loop"], "break leaves the loop. continue skips to the next round."),
        order("Add up the even numbers in nums.", ["total = 0", "for n in nums:", "    if n % 2 == 0:", "        total += n", "print(total)"], "Start at zero, look at each number, and add it only when it is even."),
      ] },
      { title: "While and nesting", items: [
        teach("while repeats until something changes", "A `while` loop keeps going as long as its condition is true. Something inside must move it towards false, or it never ends.", { code: `n = 20\nsteps = 0\nwhile n > 1:\n    n = n // 2     # gets closer to 1\n    steps += 1\nprint(steps)       # 4` }),
        bug("This loop never ends. Which line makes the condition impossible to change?", `n = 3\nwhile n > 0:\n    print(n)\n    n + 1`, 4, "n + 1 is worked out and thrown away. It should be n -= 1."),
        out(`n = 10\nwhile n > 3:\n    n -= 3\nprint(n)`, "1", "10, 7, 4, 1. It stops once n is no longer above 3."),
        out(`for i in range(2):\n    for j in range(2):\n        print(i + j, end=" ")`, "0 1 1 2", "The inner loop runs fully for each outer step: 0+0, 0+1, 1+0, 1+1."),
        fill("Skip the negative numbers.", `for n in nums:\n    if n < 0:\n        ___\n    print(n)`, ["continue"], ["break", "return", "stop"], "continue jumps straight to the next number."),
        pick("When is this True?", ["Only when x is from 1 to 9", "When x is above 0 or below 10", "Always", "Only when x is 5"], "Python lets you chain comparisons. Both sides have to be true.", `0 < x < 10`),
        out(`print(not (True and False))`, "True", "True and False is False, and not flips it."),
      ] },
      { title: "Build it", items: [
        build("FizzBuzz", "Return a list for the numbers 1 to n. Use \"Fizz\" for multiples of 3, \"Buzz\" for multiples of 5, \"FizzBuzz\" for both, and the number itself otherwise.", "fizzbuzz", "def fizzbuzz(n):\n    result = []\n    return result\n", [[[5], [1, 2, "Fizz", 4, "Buzz"]], [[15], [1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"]], [[0], []]], "def fizzbuzz(n):\n    result = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            result.append('FizzBuzz')\n        elif i % 3 == 0:\n            result.append('Fizz')\n        elif i % 5 == 0:\n            result.append('Buzz')\n        else:\n            result.append(i)\n    return result\n", ["Loop with range(1, n + 1).", "Check for both 3 and 5 first, or you will never reach it."]),
      ] },
    ],
  },
  {
    id: "funcs", title: "Functions", tagline: "Pack logic into reusable pieces", skill: "syntax", b: 1.5, boss: "The Forgotten Return",
    lessons: [
      { title: "In and out", items: [
        teach("Return hands a value back", "`print` shows something on screen. `return` gives the value to whoever called the function. LeetCode checks what you return, not what you print.", { code: `def area(w, h):\n    return w * h\n\nsize = area(3, 4)\nprint(size + 1)   # 13` }),
        out(`def add(a, b):\n    return a + b\n\nprint(add(2, 3) * 2)`, "10", "The call becomes 5, then it is doubled."),
        out(`def hello():\n    x = 5\n\nprint(hello())`, "None", "A function with no return gives back None."),
        bug("This should return the larger number. Which line is wrong?", `def larger(a, b):\n    if a > b:\n        print(a)\n    return b`, 3, "It prints a instead of returning it, then carries on and returns b."),
        fill("Give the discount a default value.", `def price(cost, off___0):\n    return cost - off\n\nprint(price(20))`, ["="], ["==", ":", "->"], "A default is used when the caller leaves that value out."),
        pick("What happens to code after a return that runs?", ["It is skipped", "It runs once more", "It runs later", "It causes an error"], "return leaves the function immediately."),
      ] },
      { title: "Scope and lambda", items: [
        teach("Variables inside stay inside", "A name created in a function only exists there. To change something outside, return the new value. But if you pass in a list and change it, the caller sees the change.", { code: `def grow(items):\n    items.append(99)   # changes the caller's list\n\na = [1]\ngrow(a)\nprint(a)   # [1, 99]` }),
        out(`x = 1\ndef change():\n    x = 50\nchange()\nprint(x)`, "1", "The x inside change is a different, local x."),
        out(`def clear_it(a):\n    a = []\n\nnums = [1, 2]\nclear_it(nums)\nprint(nums)`, "[1, 2]", "a = [] only moves the local label. It does not touch the caller's list."),
        fill("Sort the words by their length.", `words.sort(key=___ w: len(w))`, ["lambda"], ["def", "function", "return"], "A lambda is a small function with no name."),
        out(`def split(n):\n    return n // 10, n % 10\n\na, b = split(42)\nprint(b)`, "2", "Two values come back as a tuple and are unpacked into a and b."),
        match("Match the word to its meaning.", [["parameter", "name in the def line"], ["argument", "value you pass in"], ["return", "hands a value back"], ["scope", "where a name exists"]], "You define parameters, and you pass arguments."),
      ] },
      { title: "Build it", items: [
        build("Clamp", "Return n, but never below `low` and never above `high`.", "clamp", "def clamp(n, low, high):\n    pass\n", [[[5, 1, 10], 5], [[-4, 0, 10], 0], [[99, 0, 10], 10], [[10, 0, 10], 10]], "def clamp(n, low, high):\n    return max(low, min(n, high))\n", ["Handle the two edges first, then return n.", "You can also combine min() and max()."]),
      ] },
    ],
  },
  {
    id: "lists", title: "Lists", tagline: "The tool you will use in almost every problem", skill: "syntax", b: 1.8, boss: "The Shared Copy",
    lessons: [
      { title: "Change and copy", items: [
        teach("Adding at the end is cheap", "`append` and `pop()` work at the end and are fast. `insert(0, x)` and `pop(0)` must shift every other item, so they are slow on long lists.", { code: `nums = [3, 1, 2]\nnums.append(5)     # [3, 1, 2, 5]\nnums.pop()         # back to [3, 1, 2]\nnums.sort()        # [1, 2, 3]` }),
        out(`a = [1, 2, 3]\na[1] = 9\nprint(a)`, "[1, 9, 3]", "Lists can be changed in place."),
        out(`a = [1, 2]\nb = a[:]\nb.append(3)\nprint(a)`, "[1, 2]", "a[:] makes a real copy, so a is untouched."),
        bug("This should print the sorted list, but it prints None. Which line is wrong?", `nums = [3, 1, 2]\nnums = nums.sort()\nprint(nums)`, 2, "sort() changes the list and returns None. Use nums.sort() alone, or nums = sorted(nums)."),
        match("Match the call to its result for [4, 1, 3].", [["len(a)", "3"], ["max(a)", "4"], ["sum(a)", "8"], ["sorted(a)[0]", "1"]], "sorted() gives a new list: [1, 3, 4]."),
        fill("Loop with both the index and the value.", `for i, n in ___(nums):\n    print(i, n)`, ["enumerate"], ["range", "len", "zip"], "enumerate gives pairs of (index, value)."),
      ] },
      { title: "Comprehensions", items: [
        teach("Build a list in one line", "Read it from the middle: for each n in nums, if it passes the test, keep this. It does the same as a loop with append.", { code: `evens = [n for n in nums if n % 2 == 0]\n\n# the same as\nevens = []\nfor n in nums:\n    if n % 2 == 0:\n        evens.append(n)` }),
        out(`print([n * 2 for n in [1, 2, 3]])`, "[2, 4, 6]", "Each number is doubled."),
        out(`print([n for n in range(6) if n > 3])`, "[4, 5]", "range(6) goes up to 5, and only 4 and 5 are above 3."),
        bug("This should make a 2 by 2 grid you can edit one cell at a time. Which line is wrong?", `grid = [[0] * 2] * 2\ngrid[0][0] = 5\nprint(grid)`, 1, "Both rows are the same list, so the edit shows up twice. Use [[0] * 2 for _ in range(2)]."),
        fill("Pair up names and ages.", `for name, age in ___(names, ages):\n    print(name, age)`, ["zip"], ["enumerate", "join", "pair"], "zip walks two lists side by side."),
        out(`a = [5, 6, 7, 8]\nprint(a[1:3])`, "[6, 7]", "Slices work on lists exactly as on strings."),
        order("Keep only the positive numbers, doubled.", ["result = []", "for n in nums:", "    if n > 0:", "        result.append(n * 2)", "return result"], "Make the empty list, loop, test, add, and return once at the end."),
      ] },
      { title: "Build it", items: [
        build("Move by one", "Return a new list where every item moves one place to the right and the last one wraps to the front. [1, 2, 3] gives [3, 1, 2].", "rotate", "def rotate(nums):\n    pass\n", [[[[1, 2, 3]], [3, 1, 2]], [[[]], []], [[[7]], [7]]], "def rotate(nums):\n    return nums[-1:] + nums[:-1]\n", ["Which slice holds only the last item? Which holds the rest?", "nums[-1:] + nums[:-1] also works for an empty list."]),
      ] },
    ],
  },
  {
    id: "dicts", title: "Dictionaries and sets", tagline: "Look things up instantly", skill: "ds", b: 1.7, boss: "The Missing Key",
    lessons: [
      { title: "Keys and values", items: [
        teach("Jump straight to the answer", "A dictionary turns the key into a slot number and goes right there. It does not scan. That one idea speeds up hundreds of LeetCode problems.", { anim: "hash" }),
        out(`ages = {"Ana": 30, "Bo": 25}\nages["Bo"] = 26\nprint(ages["Bo"])`, "26", "Assigning to a key that exists replaces its value."),
        pick("`d` has no key \"x\". What does d[\"x\"] do?", ["Raises a KeyError", "Returns None", "Returns 0", "Adds the key \"x\""], "Use d.get(\"x\") if you would rather get None."),
        fill("Count each letter, starting from 0.", `counts = {}\nfor c in word:\n    counts[c] = counts.get(c, ___) + 1`, ["0"], ["1", "None", "c"], "get returns the second value when the key is missing."),
        out(`d = {"a": 1, "b": 2}\nprint("a" in d, 1 in d)`, "True False", "`in` looks at the keys, not the values."),
        order("Print each name with its score.", ["scores = {\"Ana\": 9}", "for name, score in scores.items():", "    print(name, score)"], "items() gives (key, value) pairs."),
      ] },
      { title: "Sets and counting", items: [
        teach("A set only remembers what it has seen", "No order and no duplicates. Use it when the only question is: have I seen this before?", { code: `seen = set()\nfor n in nums:\n    if n in seen:\n        return True\n    seen.add(n)\nreturn False` }),
        out(`print(len(set([1, 1, 2, 3, 3])))`, "3", "Duplicates collapse to 1, 2 and 3."),
        pick("What makes an empty set?", ["set()", "{}", "[]", "set{}"], "{} is an empty dictionary."),
        match("Pick the right container.", [["count letters", "dict"], ["check for repeats", "set"], ["keep an order", "list"], ["fixed pair (x, y)", "tuple"]], "Ask what question your code keeps asking."),
        out(`a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a & b))`, "[2, 3]", "& keeps only what is in both sets."),
        bug("This should group words by their letters. Which line crashes?", `groups = {}\nfor w in ["eat", "tea"]:\n    key = sorted(w)\n    groups.setdefault(key, []).append(w)`, 4, "sorted() gives a list, and a list cannot be a key. Using tuple(sorted(w)) as the key fixes it."),
        fill("Make a missing key start as an empty list.", `from collections import defaultdict\ngroups = defaultdict(___)\ngroups["a"].append(1)`, ["list"], ["[]", "0", "dict"], "defaultdict wants a function to call, so pass list without brackets."),
      ] },
      { title: "Build it", items: [
        build("Most common letter", "Return the letter that appears most often in `s`. There is always one clear winner.", "most_common", "def most_common(s):\n    pass\n", [[["banana"], "a"], [["zzzy"], "z"], [["q"], "q"]], "def most_common(s):\n    counts = {}\n    for c in s:\n        counts[c] = counts.get(c, 0) + 1\n    return max(counts, key=counts.get)\n", ["Count every letter in a dictionary first.", "max(counts, key=counts.get) gives the key with the biggest value."]),
      ] },
    ],
  },
];
