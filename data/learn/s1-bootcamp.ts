import type { Unit } from "../../lib/learn/types.ts";
import { bug, build, fill, match, order, out, pick, teach } from "../../lib/learn/author.ts";
import { recursionBuilds } from "./topic-units.ts";

export const bootcamp: Unit[] = [
  {
    id: "first", title: "First steps", tagline: "Your very first lines of code", skill: "syntax", b: 0.3, boss: "The Blank Page",
    lessons: [
      { title: "Talking to Python", items: [
        teach("A program is a list of instructions", "Python reads your file from the top and does one line at a time. `print` shows something on the screen.", { code: `print("Hello")\nprint("I can code")` }),
        out(`print("one")\nprint("two")`, "one\ntwo", "Top line first, then the next. Each print starts a new line.", "What appears on the screen?"),
        pick("Which line shows the word cat?", [`print("cat")`, `print(cat)`, `"cat".show()`, `say "cat"`], "Text needs quotes. Without them, Python thinks cat is the name of something."),
        fill("Show a greeting.", `___("Good morning")`, ["print"], ["show", "say", "write"], "print is the command that puts text on the screen."),
        order("Put the lines in order to count down.", ["print(3)", "print(2)", "print(1)", `print("Go!")`], "Python runs them from top to bottom."),
        bug("One line has a typing mistake. Which one?", `print("red")\nprint(blue)\nprint("green")`, 2, "blue has no quotes, so Python looks for something called blue and fails."),
      ] },
      { title: "Sums and notes", items: [
        teach("Python is a calculator", "Use `+`, `-`, `*` for times and `/` for divide. Brackets go first, then times and divide, then plus and minus.", { code: `print(2 + 3 * 4)     # 14\nprint((2 + 3) * 4)   # 20` }),
        out(`print(10 - 2 * 3)`, "4", "Times comes first: 2 * 3 is 6, and 10 - 6 is 4."),
        out(`print((1 + 2) * 3)`, "9", "The brackets go first: 3, then times 3."),
        teach("A # starts a note for people", "Python skips everything after `#` on that line. Use it to say why you did something.", { code: `print(60 * 24)   # minutes in a day` }),
        out(`print(5)\n# print(6)\nprint(7)`, "5\n7", "The middle line is only a note, so it never runs.", "What appears on the screen?"),
        out(`print("2" + "3")`, "23", "With quotes they are text, and + glues text together."),
        match("Match the symbol to its job.", [["*", "times"], ["/", "divide"], ["#", "a note"], ["+", "add or glue"]], "The star is used because x could be a name."),
      ] },
      { title: "The box around your code", items: [
        teach("def makes a little machine", "`def` gives a name to some code. What goes in is written in the brackets. `return` is what comes out. Every coding task here asks you to fill in one of these.", { code: `def double(n):      # n goes in\n    return n * 2    # this comes out\n\nprint(double(4))    # 8` }),
        teach("The spaces matter", "Lines that belong to the machine start with four spaces. `pass` means nothing here yet. Delete it and write your own line.", { code: `def add_one(n):\n    pass             # replace this line\n\ndef add_one(n):\n    return n + 1     # like this` }),
        out(`def triple(n):\n    return n * 3\n\nprint(triple(5))`, "15", "5 goes in as n, and 5 * 3 comes out."),
        fill("Send the answer back out.", `def half(n):\n    ___ n / 2`, ["return"], ["print", "give", "def"], "return hands the value back to whoever asked."),
        bug("Python refuses to run this. Which line is wrong?", `def square(n):\nreturn n * n`, 2, "The line inside needs four spaces in front."),
        build("Add one", "Return the number that comes after n.", "add_one", "def add_one(n):\n    pass\n", [[[4], 5], [[0], 1], [[-1], 0]], "def add_one(n):\n    return n + 1\n", ["Replace pass with a line that starts with return.", "return n + 1"]),
      ] },
      { title: "Your first programs", items: [
        build("Minutes to seconds", "Return how many seconds there are in the given number of minutes.", "to_seconds", "def to_seconds(minutes):\n    pass\n", [[[1], 60], [[5], 300], [[0], 0]], "def to_seconds(minutes):\n    return minutes * 60\n", ["One minute has 60 seconds.", "Multiply minutes by 60 and return it."]),
        build("Say hello", "Return the text Hello followed by a space and the name.", "hello", "def hello(name):\n    pass\n", [[["Ana"], "Hello Ana"], [["Bo"], "Hello Bo"]], `def hello(name):\n    return "Hello " + name\n`, ["Glue two pieces of text with +.", "Put a space inside the quotes, after Hello."]),
        build("Area of a rectangle", "Two numbers go in this time. Return the width times the height.", "area", "def area(width, height):\n    pass\n", [[[3, 4], 12], [[5, 1], 5], [[0, 9], 0]], "def area(width, height):\n    return width * height\n", ["Use both names.", "Times is the star."]),
      ] },
    ],
  },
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
      { title: "True, False and None", items: [
        teach("Some values answer yes or no", "A comparison gives `True` or `False`. Use `==` for equal, `!=` for not equal, and `<`, `<=`, `>`, `>=` for size.", { code: `age = 20\nprint(age >= 18)   # True\nprint(age == 21)   # False` }),
        out(`print(3 != 4)`, "True", "3 and 4 are not equal, so this is true."),
        out(`print("a" == "A")`, "False", "Capital and small letters are different characters."),
        teach("None means nothing here", "`None` is Python's way of saying there is no value. Check for it with `is None`.", { code: `winner = None\nprint(winner is None)   # True` }),
        pick("Which one checks whether x is 5?", ["x == 5", "x = 5", "x is equal 5", "x != 5"], "Two equal signs ask a question. One gives a value."),
        match("Match the sign to its meaning.", [["==", "equal"], ["!=", "not equal"], ["<=", "at most"], [">=", "at least"]], "The equal sign always comes second in <= and >=."),
        out(`x = 7\nbig = x > 5\nprint(big)`, "True", "The answer to a comparison is a value you can store."),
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
      { title: "Build more", items: [
        build("Even or not", "Return True if n is even, and False if it is odd.", "is_even", "def is_even(n):\n    pass\n", [[[4], true], [[7], false], [[0], true]], "def is_even(n):\n    return n % 2 == 0\n", ["What is left over when you divide an even number by 2?", "A comparison already gives True or False, so you can return it."]),
        build("Hours and minutes", "Return [hours, minutes] for a number of minutes. 130 gives [2, 10].", "split_time", "def split_time(total):\n    hours = 0\n    minutes = 0\n    return [hours, minutes]\n", [[[130], [2, 10]], [[59], [0, 59]], [[60], [1, 0]]], "def split_time(total):\n    hours = total // 60\n    minutes = total % 60\n    return [hours, minutes]\n", ["How many whole hours fit? That is //.", "What is left over? That is %."]),
        build("First digit of two", "n has exactly two digits. Return the first digit plus the second. 47 gives 11.", "digit_sum", "def digit_sum(n):\n    pass\n", [[[47], 11], [[10], 1], [[99], 18]], "def digit_sum(n):\n    return n // 10 + n % 10\n", ["n % 10 is the last digit.", "n // 10 is everything before it."]),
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
      { title: "Build more", items: [
        build("Initials", "Return the first letter of each name as capitals, with no space. \"ada lovelace\" gives \"AL\".", "initials", "def initials(first, last):\n    pass\n", [[["ada", "lovelace"], "AL"], [["Bo", "li"], "BL"]], "def initials(first, last):\n    return (first[0] + last[0]).upper()\n", ["first[0] is the first letter.", "Glue both letters, then use upper()."]),
        build("Hide the card", "Return the text with every character replaced by *, apart from the last four.", "mask", "def mask(card):\n    pass\n", [[["12345678"], "****5678"], [["1234"], "1234"], [["99991"], "*9991"]], "def mask(card):\n    return '*' * (len(card) - 4) + card[-4:]\n", ["card[-4:] is the last four characters.", "'*' * 3 gives three stars. How many do you need?"]),
        build("Tidy the name", "Remove spaces around the text and return it in small letters, with the inner spaces turned into dashes.", "slug", "def slug(title):\n    pass\n", [[["  Hello World "], "hello-world"], [["One"], "one"], [["A B C"], "a-b-c"]], "def slug(title):\n    return title.strip().lower().replace(' ', '-')\n", ["strip, then lower, then replace.", "Each one gives back a new text, so you can chain them with dots."]),
      ] },
    ],
  },
  {
    id: "flow", title: "Conditions and loops", tagline: "Make decisions and repeat work", skill: "syntax", b: 1.2, boss: "The Infinite Loop",
    lessons: [
      { title: "Lists in two minutes", items: [
        teach("A list holds many values in order", "Square brackets make a list. Ask for one item by its position, which starts at 0. `append` adds to the end. You will study lists properly soon.", { code: `nums = [5, 8, 2]\nprint(nums[0])     # 5\nnums.append(9)     # [5, 8, 2, 9]\nprint(len(nums))   # 4` }),
        out(`colors = ["red", "blue"]\nprint(colors[1])`, "blue", "Position 0 is red and position 1 is blue."),
        out(`nums = []\nnums.append(3)\nnums.append(4)\nprint(nums)`, "[3, 4]", "An empty list, then two items added at the end."),
        teach("if runs code only when something is true", "The lines under `if` need four spaces. `else` catches everything else.", { code: `if temp > 30:\n    print("hot")\nelse:\n    print("fine")` }),
        out(`n = 4\nif n > 10:\n    print("big")\nelse:\n    print("small")`, "small", "4 > 10 is false, so the else part runs."),
        fill("Check two things at once.", `if age >= 13 ___ age <= 19:\n    print("teenager")`, ["and"], ["or", "not", "if"], "and needs both sides to be true."),
        pick("You only need one of two conditions to be true. Which word?", ["or", "and", "not", "else"], "or is true if at least one side is."),
        build("Ticket price", "Children under 12 pay 5, everyone else pays 10. Return the price.", "ticket", "def ticket(age):\n    pass\n", [[[8], 5], [[12], 10], [[40], 10]], "def ticket(age):\n    if age < 12:\n        return 5\n    return 10\n", ["Start with if age < 12:", "After the if, return the other price."]),
      ] },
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
      { title: "Loop recipes", items: [
        teach("Three recipes cover most loops", "Count: start at 0 and add 1. Sum: start at 0 and add the item. Best: start with the first item and replace it when you see a better one.", { code: `count = 0\ntotal = 0\nbest = nums[0]\nfor n in nums:\n    count += 1\n    total += n\n    if n > best:\n        best = n` }),
        build("Add them all", "Return the sum of the numbers. Use a loop, not sum().", "total", "def total(nums):\n    result = 0\n    # loop here\n    return result\n", [[[[1, 2, 3]], 6], [[[]], 0], [[[-5, 5, 2]], 2]], "def total(nums):\n    result = 0\n    for n in nums:\n        result += n\n    return result\n", ["for n in nums: visits each number.", "Inside the loop: result += n"]),
        build("How many are big?", "Return how many numbers are greater than the limit.", "count_big", "def count_big(nums, limit):\n    pass\n", [[[[1, 5, 9], 4], 2], [[[1, 2], 9], 0], [[[3, 3], 3], 0]], "def count_big(nums, limit):\n    count = 0\n    for n in nums:\n        if n > limit:\n            count += 1\n    return count\n", ["This is the count recipe with an if inside.", "Start at 0 and add 1 each time n > limit."]),
        build("The largest", "Return the largest number. The list has at least one. Use a loop, not max().", "largest", "def largest(nums):\n    pass\n", [[[[3, 9, 2]], 9], [[[-4, -2, -8]], -2], [[[7]], 7]], "def largest(nums):\n    best = nums[0]\n    for n in nums:\n        if n > best:\n            best = n\n    return best\n", ["Why should best start at nums[0] and not at 0? Look at the second test.", "Replace best when you see something larger."]),
      ] },
      { title: "Build it", items: [
        build("FizzBuzz", "Return a list for the numbers 1 to n. Use \"Fizz\" for multiples of 3, \"Buzz\" for multiples of 5, \"FizzBuzz\" for both, and the number itself otherwise.", "fizzbuzz", "def fizzbuzz(n):\n    result = []\n    return result\n", [[[5], [1, 2, "Fizz", 4, "Buzz"]], [[15], [1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"]], [[0], []]], "def fizzbuzz(n):\n    result = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            result.append('FizzBuzz')\n        elif i % 3 == 0:\n            result.append('Fizz')\n        elif i % 5 == 0:\n            result.append('Buzz')\n        else:\n            result.append(i)\n    return result\n", ["Loop with range(1, n + 1).", "Check for both 3 and 5 first, or you will never reach it."]),
      ] },
      { title: "Build more", items: [
        build("Count the digits", "Return how many digits a positive whole number has. Use a while loop.", "digits", "def digits(n):\n    pass\n", [[[7], 1], [[472], 3], [[10000], 5]], "def digits(n):\n    count = 0\n    while n > 0:\n        n //= 10\n        count += 1\n    return count\n", ["n // 10 removes the last digit.", "Repeat until n is 0 and count the rounds."]),
        build("Is it prime?", "Return True if n can only be divided by 1 and itself. 1 is not prime.", "is_prime", "def is_prime(n):\n    pass\n", [[[7], true], [[9], false], [[2], true], [[1], false], [[97], true]], "def is_prime(n):\n    if n < 2:\n        return False\n    d = 2\n    while d * d <= n:\n        if n % d == 0:\n            return False\n        d += 1\n    return True\n", ["Try every number from 2 upwards. If one divides n, it is not prime.", "You can stop once d * d is larger than n."]),
        build("Draw a staircase", "Return a list of texts: 1 star, then 2 stars, up to n stars.", "stairs", "def stairs(n):\n    pass\n", [[[3], ["*", "**", "***"]], [[1], ["*"]], [[0], []]], "def stairs(n):\n    rows = []\n    for i in range(1, n + 1):\n        rows.append('*' * i)\n    return rows\n", ["'*' * 3 gives three stars.", "Loop i from 1 to n and append."]),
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
      { title: "Build more", items: [
        teach("Split big jobs into small helpers", "A function can call another one. Give each helper one clear job. Then the big function reads like a sentence.", { code: `def is_vowel(c):\n    return c in "aeiou"\n\ndef count_vowels(word):\n    return len([c for c in word if is_vowel(c)])` }),
        build("Leap year", "A year is a leap year if it divides by 4. But years that divide by 100 are not, unless they also divide by 400.", "is_leap", "def is_leap(year):\n    pass\n", [[[2024], true], [[1900], false], [[2000], true], [[2023], false]], "def is_leap(year):\n    return year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)\n", ["Check the 400 rule first.", "Then: divides by 4 and not by 100."]),
        build("Grade the test", "Return A for 90 and above, B for 80 and above, C for 70 and above, and F for the rest.", "letter", "def letter(score):\n    pass\n", [[[95], "A"], [[80], "B"], [[79], "C"], [[12], "F"]], "def letter(score):\n    if score >= 90:\n        return 'A'\n    if score >= 80:\n        return 'B'\n    if score >= 70:\n        return 'C'\n    return 'F'\n", ["Check from the top down.", "Because return leaves the function, you do not need else."]),
        build("Use a helper", "Return how many numbers in the list are prime. Write a helper is_prime and call it.", "count_primes", "def is_prime(n):\n    pass\n\ndef count_primes(nums):\n    pass\n", [[[[2, 3, 4, 5]], 3], [[[1, 9, 15]], 0], [[[]], 0]], "def is_prime(n):\n    if n < 2:\n        return False\n    for d in range(2, int(n ** 0.5) + 1):\n        if n % d == 0:\n            return False\n    return True\n\ndef count_primes(nums):\n    return sum(1 for n in nums if is_prime(n))\n", ["You wrote is_prime in the last unit.", "Then it is the count recipe: if is_prime(n), add 1."]),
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
      { title: "Build more", items: [
        build("Remove the repeats", "Return the numbers without repeats, in the order they first appear.", "unique", "def unique(nums):\n    pass\n", [[[[3, 1, 3, 2, 1]], [3, 1, 2]], [[[]], []], [[[5, 5]], [5]]], "def unique(nums):\n    result = []\n    for n in nums:\n        if n not in result:\n            result.append(n)\n    return result\n", ["Build a new list.", "Only append a number that is not in it yet."]),
        build("Second largest", "Return the second largest different value. There are always at least two different values.", "second", "def second(nums):\n    pass\n", [[[[3, 9, 5]], 5], [[[7, 7, 2]], 2], [[[-1, -2]], -2]], "def second(nums):\n    first = second = float('-inf')\n    for n in nums:\n        if n > first:\n            first, second = n, first\n        elif first > n > second:\n            second = n\n    return second\n", ["Simple way: remove the repeats, sort, and take [-2].", "One pass: keep first and second, and update both."]),
        build("Chunks", "Cut the list into pieces of size k. The last piece may be shorter.", "chunks", "def chunks(nums, k):\n    pass\n", [[[[1, 2, 3, 4, 5], 2], [[1, 2], [3, 4], [5]]], [[[1, 2], 5], [[1, 2]]], [[[], 3], []]], "def chunks(nums, k):\n    return [nums[i:i + k] for i in range(0, len(nums), k)]\n", ["range(0, len(nums), k) jumps k steps at a time.", "nums[i:i + k] is one piece. A slice past the end is fine."]),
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
      { title: "Build more", items: [
        build("Word count", "Return a dictionary with how often each word appears. Words are split by spaces. Ignore capitals.", "word_count", "def word_count(text):\n    pass\n", [[["the cat the dog"], {"the": 2, "cat": 1, "dog": 1}], [["Hi hi"], {"hi": 2}], [[""], {}]], "def word_count(text):\n    counts = {}\n    for w in text.lower().split():\n        counts[w] = counts.get(w, 0) + 1\n    return counts\n", ["text.lower().split() gives the words.", "counts.get(w, 0) + 1 handles new words."]),
        build("Shared items", "Return the numbers that are in both lists, sorted, with no repeats.", "shared", "def shared(a, b):\n    pass\n", [[[[1, 2, 2, 3], [2, 3, 9]], [2, 3]], [[[1], [2]], []], [[[], [1]], []]], "def shared(a, b):\n    return sorted(set(a) & set(b))\n", ["Turn both into sets.", "& keeps what is in both."]),
        build("Flip a dictionary", "Return a new dictionary where each value points to a sorted list of the keys that had it.", "flip", "def flip(d):\n    pass\n", [[[{"ana": "red", "bo": "blue", "cy": "red"}], {"red": ["ana", "cy"], "blue": ["bo"]}], [[{}], {}]], "def flip(d):\n    out = {}\n    for k, v in d.items():\n        out.setdefault(v, []).append(k)\n    return {v: sorted(ks) for v, ks in out.items()}\n", ["Loop over d.items().", "setdefault(v, []) gives you the list for that value."]),
      ] },
    ],
  },
  {
    id: "sorting", title: "Tuples and sorting", tagline: "Put anything in the order you want", skill: "syntax", b: 1.9, boss: "The Shuffler",
    lessons: [
      { title: "Fixed groups", items: [
        teach("A tuple is a small fixed group", "Round brackets, and it cannot change. Use it for things that belong together, such as a point. Unpack it into names in one line.", { code: `point = (3, 7)\nx, y = point\nprint(x)   # 3` }),
        out(`a, b, c = (1, 2, 3)\nprint(a + c)`, "4", "a is 1 and c is 3."),
        pick("What happens when you run this?", ["A TypeError", "p becomes (9, 2)", "p becomes [9, 2]", "Nothing, it is ignored"], "Tuples cannot be changed. Make a new one instead.", `p = (1, 2)\np[0] = 9`),
        out(`first, *rest = [1, 2, 3, 4]\nprint(rest)`, "[2, 3, 4]", "The star collects everything that is left into a list."),
        pick("Why use (row, col) as a dictionary key and not [row, col]?", ["Lists can change, so they cannot be keys", "Tuples are always shorter to write", "Lists do not keep their order", "There is no difference"], "Keys must never change."),
        out(`pairs = [("b", 2), ("a", 1)]\nfor name, n in pairs:\n    print(name * n, end=" ")`, "bb a", "Each tuple is unpacked as the loop goes."),
      ] },
      { title: "Sort by anything", items: [
        teach("key= says what to compare", "`sorted(items, key=f)` runs f on each item and sorts by the result. `reverse=True` puts the largest first.", { code: `words = ["pear", "fig", "banana"]\nsorted(words, key=len)                 # fig, pear, banana\nsorted(words, key=len, reverse=True)   # banana, pear, fig` }),
        out(`print(sorted(["bb", "a", "ccc"], key=len, reverse=True)[0])`, "ccc", "Longest first."),
        fill("Sort people by age, the second item.", `people.sort(key=lambda p: p[___])`, ["1"], ["0", "2", "age"], "Position 1 is the second item."),
        teach("Break ties with a tuple", "Python compares tuples from left to right. So `key=lambda p: (-p[1], p[0])` means: highest score first, and then by name.", { code: `scores = [("bo", 9), ("al", 9), ("cy", 10)]\nsorted(scores, key=lambda p: (-p[1], p[0]))\n# cy 10, al 9, bo 9` }),
        out(`print(sorted([(2, "a"), (1, "z"), (1, "b")])[0])`, "(1, 'b')", "The ones tie, so the second item decides."),
        pick("Sort is called stable. What does that mean?", ["Equal items keep their old order", "It never crashes", "It always takes the same time", "It does not change the original list"], "That lets you sort by one thing and then by another."),
        bug("This should print the sorted names. Which line is wrong?", `names = ["Cy", "Al"]\nnames = names.sort()\nfor n in names:\n    print(n)`, 2, "sort() changes the list and gives back None. Use names.sort() alone."),
      ] },
      { title: "Sort it yourself", items: [
        teach("Insertion sort: how you sort cards", "Take the next card and slide it left until it fits. It is O(n²), but it teaches you to move items with indexes.", { code: `for i in range(1, len(a)):\n    j = i\n    while j > 0 and a[j - 1] > a[j]:\n        a[j - 1], a[j] = a[j], a[j - 1]\n        j -= 1` }),
        pick("The list is already sorted. How much work does insertion sort do?", ["O(n)", "O(n²)", "O(log n)", "O(1)"], "Each card already fits, so the inner loop never runs."),
        build("Insertion sort", "Sort the list without sort() or sorted(), and return it.", "my_sort", "def my_sort(a):\n    # write your loops here\n    return a\n", [[[[3, 1, 2]], [1, 2, 3]], [[[]], []], [[[5, 5, 1]], [1, 5, 5]], [[[9, 8, 7, 6]], [6, 7, 8, 9]]], "def my_sort(a):\n    for i in range(1, len(a)):\n        j = i\n        while j > 0 and a[j - 1] > a[j]:\n            a[j - 1], a[j] = a[j], a[j - 1]\n            j -= 1\n    return a\n", ["The outer loop picks the next card: i from 1.", "The inner loop swaps it left while its left neighbour is larger."]),
        build("Leaderboard", "Each player is [name, score]. Return the names, highest score first. Equal scores go by name.", "board", "def board(players):\n    pass\n", [[[[["bo", 9], ["al", 9], ["cy", 10]]], ["cy", "al", "bo"]], [[[]], []]], "def board(players):\n    return [p[0] for p in sorted(players, key=lambda p: (-p[1], p[0]))]\n", ["Sort with a tuple as the key.", "-p[1] puts the highest first."]),
      ] },
    ],
  },
  {
    id: "recur", title: "Recursion", tagline: "A function that calls itself", skill: "syntax", b: 2.0, boss: "The Stack Overflow", chapter: "recursion",
    lessons: [
      { title: "Smaller and smaller", items: [
        teach("Solve a smaller copy of the same problem", "A recursive function needs two things. A base case that stops, and a step that calls itself with something smaller.", { code: `def countdown(n):\n    if n == 0:          # base case\n        print("Go!")\n        return\n    print(n)\n    countdown(n - 1)    # smaller` }),
        out(`def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)\n\nprint(f(4))`, "10", "4 + 3 + 2 + 1 + 0."),
        pick("What happens with no base case?", ["RecursionError", "It returns 0", "It returns None", "It runs once"], "It calls itself until Python runs out of room."),
        teach("Follow the calls down and back up", "Each call waits for the one below it. `f(3)` cannot finish until `f(2)` hands back its answer.", { code: `f(3) = 3 + f(2)\n            f(2) = 2 + f(1)\n                        f(1) = 1 + f(0)\n                                    f(0) = 0\n# now back up: 1, 3, 6` }),
        order("Which call finishes first? Put them in the order they finish.", ["f of 0", "f of 1", "f of 2", "f of 3"], "The deepest call returns first."),
        bug("This never stops. Which line is wrong?", `def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n)`, 4, "It calls itself with the same n. It must be fact(n - 1)."),
        fill("Finish the power function.", `def power(x, n):\n    if n == 0:\n        return ___\n    return x * power(x, n - 1)`, ["1"], ["0", "x", "n"], "Anything to the power 0 is 1. With 0 here, everything would become 0."),
        out(`def down(n):\n    if n == 0:\n        return\n    print(n, end=" ")\n    down(n - 1)\n\ndown(3)`, "3 2 1", "It prints before it calls itself, so the largest comes first."),
        out(`def up(n):\n    if n == 0:\n        return\n    up(n - 1)\n    print(n, end=" ")\n\nup(3)`, "1 2 3", "Now the print waits until the smaller call is finished."),
      ] },
      { title: "Trust the smaller answer", items: [
        teach("Do not trace every call", "Assume the function already works for the smaller input. Then ask one question: how do I finish from there?", { code: `def reverse(s):\n    if s == "":\n        return ""\n    return reverse(s[1:]) + s[0]   # rest reversed, then the first` }),
        out(`def g(s):\n    if not s:\n        return ""\n    return g(s[1:]) + s[0]\n\nprint(g("abc"))`, "cba", "The rest is reversed first, and the first letter goes at the end."),
        pick("fib(n) calls fib(n-1) and fib(n-2) with no memory. How does the work grow?", ["Roughly doubles with each extra n", "In line with n, one call per number", "It stays the same", "With n squared"], "Two calls each time makes a tree of calls."),
        build("Factorial", "Return n × (n - 1) × ... × 1. The factorial of 0 is 1. Use recursion.", "factorial", "def factorial(n):\n    pass\n", [[[5], 120], [[0], 1], [[1], 1]], "def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)\n", ["Base case: what is factorial(0)?", "Otherwise n times the factorial of n - 1."]),
        build("Sum a nested list", "The list holds numbers and more lists, as deep as you like. Return the sum of all numbers. isinstance(x, list) tells you if x is a list.", "deep_sum", "def deep_sum(items):\n    pass\n", [[[[1, [2, [3]], 4]], 10], [[[]], 0], [[[[[5]]]], 5]], "def deep_sum(items):\n    total = 0\n    for x in items:\n        if isinstance(x, list):\n            total += deep_sum(x)\n        else:\n            total += x\n    return total\n", ["Loop over the items.", "For an inner list, trust deep_sum to give you its total."]),
        build("Greatest common divisor", "Return the largest number that divides both a and b. The trick: gcd(a, b) is gcd(b, a % b), and gcd(a, 0) is a.", "gcd", "def gcd(a, b):\n    pass\n", [[[12, 18], 6], [[7, 5], 1], [[10, 0], 10]], "def gcd(a, b):\n    if b == 0:\n        return a\n    return gcd(b, a % b)\n", ["The text gives you both the base case and the step."]),
        pick("What are the two parts that every recursive function needs?", ["A case that stops, and a step to a smaller input", "A loop, and a counter that goes up each time", "Two calls to itself", "A list to store the result"], "Without the first it never ends. Without the second it never gets there."),
        fill("Add up a list with recursion.", `def total(nums):\n    if not nums:\n        return ___\n    return nums[0] + total(___)`, ["0", "nums[1:]"], ["nums", "nums[0]", "None"], "An empty list adds up to 0. Otherwise: the first number, plus the total of the others."),
      ] },
      recursionBuilds,
    ],
  },
  {
    id: "oop", title: "Classes", tagline: "Bundle data with what it can do", skill: "syntax", b: 2.1, boss: "The Lost Self",
    lessons: [
      { title: "Make your own type", items: [
        teach("A class is a plan, an object is the thing", "`__init__` runs when you make a new object. `self` is that object, and `self.x` is a value it keeps.", { code: `class Dog:\n    def __init__(self, name):\n        self.name = name\n\n    def speak(self):\n        return self.name + " says woof"\n\nd = Dog("Rex")\nprint(d.speak())   # Rex says woof` }),
        out(`class Box:\n    def __init__(self, n):\n        self.n = n\n\na = Box(1)\nb = Box(2)\na.n = 9\nprint(b.n)`, "2", "Each object has its own n."),
        fill("Store the value on the object.", `class User:\n    def __init__(self, email):\n        ___.email = email`, ["self"], ["User", "this", "email"], "self is the object that is being made."),
        bug("c.add() crashes with a NameError. Which line is wrong?", `class Counter:\n    def __init__(self):\n        self.count = 0\n\n    def add(self):\n        count += 1`, 6, "It must be self.count. Without self it is a plain local name."),
        match("Match the word to its meaning.", [["class", "the plan"], ["object", "one thing made from it"], ["method", "function inside a class"], ["attribute", "value kept on self"]], "You will hear these four in every team."),
        out(`class Lamp:\n    def __init__(self):\n        self.on = False\n    def press(self):\n        self.on = not self.on\n\nl = Lamp()\nl.press()\nl.press()\nprint(l.on)`, "False", "On, then off again."),
      ] },
      { title: "Nodes: objects that point", items: [
        teach("LeetCode's favourite class", "A node holds a value and a link to the next node. Put several together and you have a linked list. `None` marks the end.", { code: `class Node:\n    def __init__(self, val, next=None):\n        self.val = val\n        self.next = next\n\nhead = Node(1, Node(2, Node(3)))\nprint(head.next.val)   # 2` }),
        out(`class Node:\n    def __init__(self, val, next=None):\n        self.val = val\n        self.next = next\n\nh = Node(5, Node(6))\nprint(h.next.next)`, "None", "After 6 there is nothing, so next is None."),
        pick("a = Node(1) and then b = a. How many nodes are there?", ["One, with two names", "Two equal nodes", "Two linked nodes", "None"], "Assigning never copies an object."),
        fill("Walk along the whole chain.", `cur = head\nwhile cur:\n    print(cur.val)\n    cur = cur.___`, ["next"], ["val", "head", "self"], "Step to the next node until you reach None."),
        pick("Why does cur.next crash when cur is None?", ["None has no attribute called next", "The list has too many nodes to walk", "next is a reserved word", "cur was never created"], "Always check `while cur` before you use it."),
        out(`class Box:\n    def __init__(self, n):\n        self.n = n\n\na = Box(1)\nb = a\nb.n = 5\nprint(a.n)`, "5", "a and b are two names for the same box."),
        pick("What is the difference between a class and an object?", ["The class is the plan, and the object is one thing made from it", "They are two words for the same thing in Python", "An object holds functions, and a class holds only data", "A class can be used only once"], "You can make as many objects from one class as you like."),
      ] },
      { title: "Build it", items: [
        teach("How class tasks are tested", "Write the class. The function at the bottom is already done: it makes your object and runs a list of steps on it. Leave it as it is.", { code: `def run(steps):\n    c = Counter()\n    return [c.add() for _ in range(steps)]` }),
        build("Bank account", "Finish the class. deposit adds money. withdraw returns True and takes the money if there is enough, and returns False if not.", "run", `class Account:\n    def __init__(self):\n        self.balance = 0\n\n    def deposit(self, amount):\n        pass\n\n    def withdraw(self, amount):\n        pass\n\n\ndef run(steps):   # leave this\n    a = Account()\n    out = []\n    for name, amount in steps:\n        if name == "deposit":\n            a.deposit(amount)\n        else:\n            out.append(a.withdraw(amount))\n    return out + [a.balance]\n`, [[[[["deposit", 50], ["withdraw", 20], ["withdraw", 40]]], [true, false, 30]], [[[]], [0]]], `class Account:\n    def __init__(self):\n        self.balance = 0\n\n    def deposit(self, amount):\n        self.balance += amount\n\n    def withdraw(self, amount):\n        if amount > self.balance:\n            return False\n        self.balance -= amount\n        return True\n\n\ndef run(steps):\n    a = Account()\n    out = []\n    for name, amount in steps:\n        if name == "deposit":\n            a.deposit(amount)\n        else:\n            out.append(a.withdraw(amount))\n    return out + [a.balance]\n`, ["Use self.balance everywhere.", "In withdraw, check for too little money first."]),
        build("Count the nodes", "Write length(head), which walks the chain and returns how many nodes it has. run builds the chain for you.", "run", `class Node:\n    def __init__(self, val, next=None):\n        self.val = val\n        self.next = next\n\n\ndef length(head):\n    pass\n\n\ndef run(values):   # leave this\n    head = None\n    for v in reversed(values):\n        head = Node(v, head)\n    return length(head)\n`, [[[[4, 5, 6]], 3], [[[]], 0], [[[1]], 1]], `class Node:\n    def __init__(self, val, next=None):\n        self.val = val\n        self.next = next\n\n\ndef length(head):\n    count = 0\n    while head:\n        count += 1\n        head = head.next\n    return count\n\n\ndef run(values):\n    head = None\n    for v in reversed(values):\n        head = Node(v, head)\n    return length(head)\n`, ["Start a count at 0.", "While there is a node: add 1 and step to the next."]),
      ] },
    ],
  },
  {
    id: "final1", title: "Boot camp final", tagline: "A small project, one step at a time", skill: "syntax", b: 2.2, boss: "The Drill Sergeant", final: true,
    lessons: [
      { title: "Project: read the data", items: [
        teach("You are building an expense tracker", "The data is a list of lines such as \"food 12\". Each step uses what you wrote in the last one. Real programs are built like this: read, work it out, show it.", { code: `lines = ["food 12", "bus 3", "food 8"]` }),
        build("Read one line", "Turn \"food 12\" into [\"food\", 12]. The amount must be a whole number.", "parse", "def parse(line):\n    pass\n", [[["food 12"], ["food", 12]], [["bus 3"], ["bus", 3]]], "def parse(line):\n    name, amount = line.split()\n    return [name, int(amount)]\n", ["line.split() gives two pieces of text.", "int() turns the second one into a number."]),
        build("Skip the bad lines", "Return the parsed lines, but leave out any line that does not have exactly two parts, or whose amount is not made of digits. text.isdigit() checks for digits.", "parse_all", "def parse_all(lines):\n    pass\n", [[[["food 12", "oops", "bus x", "bus 3"]], [["food", 12], ["bus", 3]]], [[[]], []]], "def parse_all(lines):\n    out = []\n    for line in lines:\n        parts = line.split()\n        if len(parts) == 2 and parts[1].isdigit():\n            out.append([parts[0], int(parts[1])])\n    return out\n", ["Split first, then check the number of parts.", "Use and, so the second check only runs when there are two parts."]),
      ] },
      { title: "Project: work it out", items: [
        build("Total per group", "Given items like [\"food\", 12], return a dictionary with the total of each group.", "totals", "def totals(items):\n    pass\n", [[[[["food", 12], ["bus", 3], ["food", 8]]], {"food": 20, "bus": 3}], [[[]], {}]], "def totals(items):\n    out = {}\n    for name, amount in items:\n        out[name] = out.get(name, 0) + amount\n    return out\n", ["This is the counting recipe, but you add the amount and not 1."]),
        build("Biggest first", "Return the group names of a totals dictionary, biggest total first. Ties go by name.", "ranking", "def ranking(totals):\n    pass\n", [[[{"food": 20, "bus": 3, "rent": 500}], ["rent", "food", "bus"]], [[{"b": 1, "a": 1}], ["a", "b"]]], "def ranking(totals):\n    return sorted(totals, key=lambda name: (-totals[name], name))\n", ["sorted(totals) loops over the keys.", "Use a tuple as the key: minus the total, then the name."]),
      ] },
      { title: "Project: put it together", items: [
        build("The report", "From the raw lines, return texts like \"food: 20 (87%)\", biggest first. Round the percentage with round(). Skip bad lines. Return [] if there is nothing.", "report", "def report(lines):\n    # reuse your helpers from the earlier steps\n    pass\n", [[[["food 12", "bus 3", "oops", "food 8"]], ["food: 20 (87%)", "bus: 3 (13%)"]], [[["x"]], []], [[["a 1"]], ["a: 1 (100%)"]]], `def report(lines):\n    totals = {}\n    for line in lines:\n        parts = line.split()\n        if len(parts) == 2 and parts[1].isdigit():\n            totals[parts[0]] = totals.get(parts[0], 0) + int(parts[1])\n    whole = sum(totals.values())\n    names = sorted(totals, key=lambda n: (-totals[n], n))\n    return [f"{n}: {totals[n]} ({round(totals[n] / whole * 100)}%)" for n in names]\n`, ["Three parts: read, add up, and then format.", "Work out the grand total before you format anything.", "An f-string can hold a sum: {round(x / whole * 100)}"]),
        build("Guess the secret", "A small game. Given the secret number and a list of guesses, return \"higher\", \"lower\" or \"correct\" for each one, and stop after the correct one.", "play", "def play(secret, guesses):\n    pass\n", [[[7, [3, 9, 7, 1]], ["higher", "lower", "correct"]], [[5, []], []], [[1, [4]], ["lower"]]], "def play(secret, guesses):\n    out = []\n    for g in guesses:\n        if g == secret:\n            out.append('correct')\n            break\n        out.append('higher' if g < secret else 'lower')\n    return out\n", ["higher means that the secret is higher than the guess.", "break leaves the loop after the correct guess."]),
      ] },
    ],
  },
];
