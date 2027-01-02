// Every topic LeetCode sorts its problems by, and the units that teach it. The first unit is the main one.
const LIST: [name: string, units: string][] = [
  ["Array", "arrays lists"], ["String", "strs strings"], ["Hash Table", "hash dicts"], ["Math", "numbers bits"], ["Dynamic Programming", "dp dp2"],
  ["Sorting", "sortalgo sorting"], ["Greedy", "greedy"], ["Depth-First Search", "graph tree"], ["Breadth-First Search", "graph tree"], ["Binary Search", "bs"],
  ["Database", "sql"], ["Bit Manipulation", "bits masks"], ["Matrix", "matrix"], ["Tree", "tree"], ["Binary Tree", "tree"], ["Binary Search Tree", "tree"],
  ["Two Pointers", "two"], ["Prefix Sum", "arrays hash"], ["Heap (Priority Queue)", "heap"], ["Simulation", "matrix arrays"], ["Counting", "hash"], ["Graph", "graph union graph2"],
  ["Stack", "stack"], ["Sliding Window", "window"], ["Design", "dsdesign oop"], ["Enumeration", "arrays masks"], ["Backtracking", "bt"], ["Union Find", "union"],
  ["Number Theory", "numbers"], ["Linked List", "ll"], ["Ordered Set", "ranges"], ["Monotonic Stack", "stack"], ["Monotonic Queue", "window"], ["Segment Tree", "ranges"],
  ["Trie", "trie"], ["Combinatorics", "numbers"], ["Bitmask", "masks"], ["Divide and Conquer", "sortalgo"], ["Queue", "stack"], ["Recursion", "recur"], ["Geometry", "numbers"],
  ["Binary Indexed Tree", "ranges"], ["Memoization", "dp recur"], ["Hash Function", "dsdesign text"], ["Shortest Path", "union graph"], ["String Matching", "text"],
  ["Topological Sort", "graph"], ["Rolling Hash", "text"], ["Game Theory", "masks"], ["Interactive", "masks bs"], ["Data Stream", "dsdesign heap"], ["Brainteaser", "masks"],
  ["Doubly-Linked List", "dsdesign ll"], ["Randomized", "numbers"], ["Merge Sort", "sortalgo"], ["Counting Sort", "sortalgo"], ["Iterator", "dsdesign"], ["Concurrency", "conc"],
  ["Line Sweep", "ranges intervals"], ["Probability and Statistics", "numbers"], ["Quickselect", "sortalgo"], ["Suffix Array", "text"], ["Minimum Spanning Tree", "union"],
  ["Bucket Sort", "sortalgo"], ["Shell", "git"], ["Reservoir Sampling", "numbers"], ["Strongly Connected Component", "graph2"], ["Eulerian Circuit", "graph2"],
  ["Radix Sort", "sortalgo"], ["Rejection Sampling", "numbers"], ["Biconnected Component", "graph2"],
];

export type Topic = { name: string; slug: string; units: string[] };
export const TOPICS: Topic[] = LIST.map(([name, units]) => ({ name, slug: name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, ""), units: units.split(" ") }));
export const topicsOf = (unit: string) => TOPICS.filter((t) => t.units.includes(unit));
/** LeetCode's own list of problems for a topic. */
export const topicLink = (t: Topic) => `https://leetcode.com/problem-list/${t.slug}/`;
