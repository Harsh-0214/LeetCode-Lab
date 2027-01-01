import type { Unit } from "../../lib/learn/types.ts";
import { bug, build, match, order, out, pick, teach } from "../../lib/learn/author.ts";

export const staff: Unit[] = [
  {
    id: "incident", title: "Incidents and reliability", tagline: "Production is down. What now?", skill: "craft", b: 4.3, boss: "The Pager",
    lessons: [
      { title: "The first ten minutes", items: [
        teach("Stop the harm, then find the cause", "Your first job is not to understand the bug. It is to make users whole again: roll back, turn off a feature, or add capacity. Keep notes with times as you go.", { code: `14:02  errors jump from 0.1% to 30%\n14:04  deploy at 14:01 is the likely cause\n14:05  rolling back\n14:08  errors back to 0.1%` }),
        pick("Errors jumped one minute after a deploy. What do you do?", ["Roll back the deploy", "Read the whole diff first", "Restart the database", "Wait for more data"], "Timing is strong evidence, and a rollback is cheap and reversible."),
        order("Handle an incident.", ["Notice the alert", "Say you are taking it", "Limit the damage", "Confirm users have recovered", "Find the root cause", "Write it up and fix the system"], "Root cause comes after recovery."),
        pick("You are fixing an outage and 12 people ask for updates. What helps?", ["One person posts updates at fixed times", "Answer each of them", "Ignore them all", "Stop and write everyone a full report"], "One channel and one voice keeps the fixers free."),
        pick("The rollback did not help. What is the most useful next question?", ["What else changed: config, traffic, a dependency?", "Who wrote the code?", "Can we add more servers until it is stable?", "Should we rewrite it?"], "Most outages follow a change, and not only code changes."),
        match("Match the term to its meaning.", [["p99 latency", "slowest 1% start here"], ["SLO", "the target you promise"], ["error budget", "failure you can afford"], ["MTTR", "average time to recover"]], "These give everyone the same words for good enough."),
      ] },
      { title: "Systems that bend", items: [
        teach("Retries can make an outage worse", "When a service is slow and every caller retries at once, the load multiplies. Wait longer after each try, add some randomness, and stop after a few.", { code: `for attempt in range(4):\n    try:\n        return call()\n    except Timeout:\n        sleep(2 ** attempt + random())   # 1s, 2s, 4s...\nraise` }),
        pick("Why add randomness to the waiting time?", ["So clients do not all retry at the same moment", "To hide the error", "To make it faster", "So the server cannot tell who is retrying"], "Without it, they all wait 2 seconds and hit the server together."),
        pick("A payment provider is down. Every checkout request waits 30 seconds and then fails. What do you add?", ["A circuit breaker that fails fast for a while", "A 60 second timeout", "More retries", "A bigger thread pool for waiting requests"], "Waiting requests use up your own servers. Fail fast and check again later."),
        pick("An average response time of 80 ms looks fine, but users complain. What do you check?", ["The p95 and p99 times", "The average again tomorrow", "The server's name", "The number of users"], "An average hides the slow tail that real people feel."),
        pick("An alert fires 40 times a night and nobody acts on it. What should you do?", ["Change it so it only fires when a person must act", "Mute all alerts", "Send it to more people so that someone reacts", "Make it louder"], "Alerts that are ignored train people to ignore the real ones."),
        bug("This health check says OK while the app cannot serve anyone. Which line is the problem?", `def health():\n    if not app.running:\n        return 500\n    # db.ping() was slow, so it was removed\n    return 200`, 4, "It no longer checks the database that every request needs. Put back a quick check with a short timeout."),
        pick("You release a risky change to 20 million users. How?", ["To 1% first, watch the errors, then widen", "To everyone at night", "To everyone, with a warning on the page", "Only after a year of tests"], "A small group limits the harm and gives real evidence."),
      ] },
    ],
  },
  {
    id: "scale", title: "Scale and trade-offs", tagline: "There is no best answer, only a best fit", skill: "design", b: 4.6, boss: "The Hot Shard",
    lessons: [
      { title: "Splitting data", items: [
        teach("Sharding moves the problem", "Splitting data over many machines gives you more room, but queries across shards, moving data, and uneven load become your new problems. Do it when simpler steps run out.", { code: `shard = hash(user_id) % 8\n\n# adding a 9th shard moves almost every user.\n# consistent hashing moves only about 1 in 9.` }),
        pick("A chat app is sharded by country. One country has 70% of the users. What is this?", ["A hot shard", "A deadlock", "A cache stampede", "A good design"], "Pick a key that spreads the load evenly, such as the conversation id."),
        pick("Why use consistent hashing?", ["Adding a machine only moves a small part of the data", "It guarantees every machine has equal load", "It sorts the keys", "It encrypts the data"], "With a plain modulo, nearly every key moves."),
        pick("Posts are sharded by user id. Which query becomes hard?", ["The most liked posts across all users", "All of the posts by one user", "One user's latest post", "Counting one user's posts"], "It has to ask every shard and combine the results."),
        out(`before = {k: k % 4 for k in range(100)}\nafter = {k: k % 5 for k in range(100)}\nprint(sum(before[k] != after[k] for k in before))`, "80", "Going from 4 to 5 shards with modulo moves 80 of 100 keys."),
        pick("A celebrity with 50 million followers posts. Writing to 50 million feeds is too slow. What do feeds often do?", ["Mix: push normal posts, and load celebrity posts when reading", "Push to everyone anyway", "Block celebrities", "Split the write over 50 servers so every feed gets a copy"], "A hybrid avoids both the huge write and the slow read."),
      ] },
      { title: "Choosing under pressure", items: [
        teach("Name what you give up", "A senior answer is not \"use Kafka\". It is \"use a queue, because losing an order is worse than a 2 second delay, and here is what we do when it backs up\".", {}),
        pick("For a bank transfer, the network splits. What do you choose?", ["Refuse the transfer until it is safe", "Accept it on both sides and hope", "Show a random balance", "Turn off all checks"], "Here being wrong costs more than being unavailable."),
        pick("For a like counter, the network splits. What do you choose?", ["Accept likes and merge the counts later", "Stop the whole site", "Refuse all likes", "Refuse likes until both sides agree"], "Being a few likes off for a minute harms nobody."),
        pick("A team of 4 wants to split a small app into 20 microservices. What is the best advice?", ["Keep one app with clear modules until a real need shows up", "Do it, everyone does", "Make it 40", "Split it now, because splitting only gets harder later"], "Each service adds deploys, network failures and monitoring. Four people will drown in it."),
        pick("A queue promises at-least-once delivery. What must your worker handle?", ["The same message twice", "Messages in perfect order", "No failures at all", "Only one message a day"], "Make the work idempotent, so that doing it twice changes nothing."),
        pick("Two designs are close. One is easy to undo later. Which do you lean towards?", ["The one that is easy to undo", "The one with newer tools", "The one that looks harder", "Neither, keep discussing"], "Reversible choices are cheap to get wrong, so decide and learn."),
        match("Match the need to the store.", [["full-text search", "search engine"], ["sign-in sessions", "key-value store"], ["money transfers", "relational database"], ["videos and images", "object storage"]], "Choose by how you read and write, not by what is popular."),
      ] },
    ],
  },
  {
    id: "mock", title: "Interview mastery", tagline: "Name the pattern in under a minute", skill: "patterns", b: 4.5, boss: "The Whiteboard",
    lessons: [
      { title: "Spot the pattern", items: [
        teach("Read for signals", "Before you code, say it out loud: what are the inputs, how big are they, and which words give the pattern away? Then name the slow solution, and then the better one.", { code: `"contiguous"           -> sliding window, prefix sum\n"sorted"               -> two pointers, binary search\n"all combinations"     -> backtracking\n"fewest steps"         -> BFS\n"how many ways"        -> DP\n"top k"                -> heap` }),
        pick("\"Return the number of ways to decode a string of digits.\"", ["Dynamic programming", "Backtracking that lists every one", "Two pointers", "Union-Find"], "How many ways, with overlapping pieces, means DP. You do not need to list them."),
        pick("\"Return the smallest window of s that contains all the letters of t.\"", ["Sliding window with counts", "Two pointers after sorting", "Backtracking", "A heap"], "Smallest contiguous part with a rule."),
        pick("\"Split the list into k parts so that the largest part sum is as small as possible.\"", ["Binary search on the answer", "Two pointers", "Sliding window of fixed size", "A trie"], "Guess the largest sum, then check greedily whether k parts are enough."),
        pick("\"Change one letter at a time to turn cold into warm, using only real words. Fewest changes?\"", ["Breadth-first search", "Dynamic programming on letters", "Greedy", "Sorting"], "Words are dots, one-letter changes are lines, and fewest steps means BFS."),
        pick("\"Given accounts that share emails, merge the ones that belong to the same person.\"", ["Union-Find or DFS on a graph", "Binary search", "Sorting, then two pointers", "A stack"], "Shared emails connect accounts, so you want connected groups."),
        pick("\"Find the largest rectangle in a histogram.\"", ["Monotonic stack", "Heap", "Trie", "Topological sort"], "Each bar waits until a shorter one arrives and sets its limit."),
      ] },
      { title: "Under pressure", items: [
        teach("Interviewers grade the way you get there", "A clear plan with a small bug beats silent, perfect code. Say your thinking, test your code by hand, and say what you would improve.", {}),
        order("Work through an interview problem.", ["Repeat the problem in your own words", "Ask about limits and edge cases", "Name a simple solution and its cost", "Improve it and agree on the plan", "Write the code", "Test it by hand with a small input"], "Agree on the plan before you code. It saves the whole interview."),
        pick("You are stuck after 10 minutes. What is the best thing to say?", ["\"Here is what I tried and where it breaks. I am thinking about...\"", "Nothing, so they do not notice", "\"I have not seen this one before, so I would need to look it up.\"", "\"Can we do another problem?\""], "They can only help, and give credit for, thinking they can hear."),
        pick("You see a bug while testing by hand. What do you do?", ["Say it, explain why, and fix it", "Hide it", "Fix it quietly and move on", "Start again"], "Finding your own bug is a good sign, not a bad one."),
        bug("Trapping Rain Water with two pointers. Which line is wrong?", `l, r = 0, len(h) - 1\nlm = rm = res = 0\nwhile l < r:\n    if h[l] < h[r]:\n        lm = max(lm, h[l])\n        res += lm - h[l]\n        l += 1\n    else:\n        rm = max(rm, h[r])\n        res += rm - h[l]\n        r -= 1`, 10, "On the right side it must use the right bar: rm - h[r]."),
        pick("The interviewer asks: \"What if the input does not fit in memory?\" What are they after?", ["Chunks, streams, or splitting over machines", "A faster laptop", "A shorter variable name", "The same code with more threads to share the memory"], "Talk about reading in pieces, sorting on disk, or partitioning by hash."),
        pick("\"Tell me about a time you disagreed with a teammate.\" Which shape works best?", ["Situation, what you did, what happened, what you learned", "Why they were wrong", "A general explanation of how you think teams should work", "That it never happens"], "Be concrete, and be fair to the other person."),
      ] },
      { title: "Build it", items: [
        build("Trapping rain water", "Each number is the height of a bar of width 1. Return how much water stays between the bars. Aim for O(n).", "trap", "def trap(height):\n    pass\n", [[[[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], 6], [[[4, 2, 0, 3, 2, 5]], 9], [[[]], 0], [[[1, 2, 3]], 0]], "def trap(height):\n    l, r = 0, len(height) - 1\n    lm = rm = res = 0\n    while l < r:\n        if height[l] < height[r]:\n            lm = max(lm, height[l])\n            res += lm - height[l]\n            l += 1\n        else:\n            rm = max(rm, height[r])\n            res += rm - height[r]\n            r -= 1\n    return res\n", ["Water above a bar depends on the tallest bar on each side.", "Use two pointers, and always work on the lower side.", "Track the tallest bar seen so far from the left and from the right."]),
      ] },
    ],
  },
];
