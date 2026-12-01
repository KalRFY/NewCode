-- ============================================================================
-- COMPANY MODULES SEED: GOTO, GRAB, IBM
-- ============================================================================

INSERT INTO katas (title, slug, description, difficulty, hint, solution, initial_code, test_cases, module)
VALUES
-- GoTo
(
  'Alphabetically Smallest String Builder',
  'alphabetically-smallest-string-builder',
  'Given a list of strings, concatenate those strings to form the smallest string in alphabetical order. For instance, `a` is less than `b`, `ab` is less than `ac`, and `ab` is less than `abc`.

## Example 1
Suppose `substrings = ["a", "bd", "ac", "cd"]`.
Output: `"aacbdcd"`

## Example 2
Suppose `substrings = ["c", "cc", "cca", "cccb"]`.
Output: `"ccacccbccc"`

## Constraints
- `1 <= size of substrings[] <= 3500`
- `1 <= length of substrings[i] <= 1000`
- Each `substrings[i]` is composed of lowercase letters only, `ascii[a-z]`.',
  6,
  'Try sorting the strings using a custom comparator. If `a + b < b + a`, then `a` should come before `b`.',
  'class Solution:
    def smallestString(self, substrings):
        import functools
        def compare(a, b):
            if a + b < b + a: return -1
            elif a + b > b + a: return 1
            else: return 0
        return "".join(sorted(substrings, key=functools.cmp_to_key(compare)))',
  'class Solution:
    def smallestString(self, substrings):
        pass',
  'Test.describe("Alphabetically Smallest String Builder")
Test.it("Should return correct string for Example 1")
Test.assert_equals(Solution().smallestString(["a", "bd", "ac", "cd"]), "aacbdcd")
Test.it("Should return correct string for Example 2")
Test.assert_equals(Solution().smallestString(["c", "cc", "cca", "cccb"]), "ccacccbccc")',
  'goto'
),

-- IBM
(
  'Sum of Weights of all Palindromic Substrings',
  'sum-of-weights-palindromic-substrings',
  'The sum of alphabetical weights of all palindromic substrings.

The weight of a character is its alphabetical index (e.g. `a`=1, `b`=2, `c`=3... `z`=26).
The weight of a string is the sum of the weights of its characters.
Given a string `s`, find the sum of weights of all its palindromic substrings.

## Example 1
Input: `s = "abcbd"`
Output: `19`

Explanation:

| Palindromic Substring | Sum of Alphabetical Weights |
| --- | --- |
| `a` | `1` |
| `b` | `2` |
| `c` | `3` |
| `b` | `2` |
| `d` | `4` |
| `bcb` | `2 + 3 + 2 = 7` |

The sum of alphabetical weights of all palindromic substrings is `19`.

## Example 2
Input: `s = "abdaa"`
Output: `11`
Explanation: The palindromic substrings of the string s are "a", "b", "d", "a", "a", and "aa", and the sum of alphabetical weights of all palindromic substrings is `1 + 2 + 4 + 1 + 1 + 2 = 11`.

## Constraints
- `1 <= |s| <= 2000`
- It is guaranteed that the string `s` consists of lowercase English letters.',
  5,
  'You can iterate through the string and expand around the center to find all palindromic substrings, then compute the weight of each.',
  'class Solution:
    def sumOfWeights(self, s: str) -> int:
        def get_weight(sub):
            return sum(ord(c) - 96 for c in sub)
        
        total_weight = 0
        n = len(s)
        for i in range(n):
            # Odd length
            l, r = i, i
            while l >= 0 and r < n and s[l] == s[r]:
                total_weight += get_weight(s[l:r+1])
                l -= 1
                r += 1
            # Even length
            l, r = i, i + 1
            while l >= 0 and r < n and s[l] == s[r]:
                total_weight += get_weight(s[l:r+1])
                l -= 1
                r += 1
        return total_weight',
  'class Solution:
    def sumOfWeights(self, s: str) -> int:
        pass',
  'Test.describe("Sum of Weights")
Test.it("Should pass Example 1")
Test.assert_equals(Solution().sumOfWeights("abcbd"), 19)
Test.it("Should pass Example 2")
Test.assert_equals(Solution().sumOfWeights("abdaa"), 11)',
  'ibm'
),

-- Grab
(
  'Stream Sort (Grab Medium)',
  'stream-sort-grab-medium',
  'Accepts a list of integers. Returns a list of integers which are sorted in descending order, but without the five last items from the original input.

## Example 1
Input: `[1, 2, 3, 4, 5, 6, 7, 8, 9]`
Output: `[4, 3, 2, 1]`
Explanation: The last 5 items (`5, 6, 7, 8, 9`) are removed from the input. The remaining items (`1, 2, 3, 4`) are then sorted in descending order.

## Example 2
Input: `[40, 20, 10, 30, 90, 100]`
Output: `[40]`
Explanation: Remove the last 5 items (`20, 10, 30, 90, 100`). The remaining item is `[40]`. Sorted descending is `[40]`.',
  6,
  'In Python, you can use slicing `[:-5]` to remove the last 5 elements, then `sorted(..., reverse=True)`.',
  'class Solution:
    def streamSort(self, nums):
        if len(nums) <= 5: return []
        return sorted(nums[:-5], reverse=True)',
  'class Solution:
    def streamSort(self, nums):
        pass',
  'Test.describe("Grab - Stream Sort")
Test.it("Should process Example 1 correctly")
Test.assert_equals(Solution().streamSort([1, 2, 3, 4, 5, 6, 7, 8, 9]), [4, 3, 2, 1])
Test.it("Should process Example 2 correctly")
Test.assert_equals(Solution().streamSort([40, 20, 10, 30, 90, 100]), [40])
Test.it("Should handle arrays less than 5 elements")
Test.assert_equals(Solution().streamSort([1, 2, 3]), [])',
  'grab'
),

-- GoTo 2
(
  'Find the Winner! (Card Game)',
  'goto-find-the-winner',
  'Andrea and Maria are playing a card game with the following rules:
1. Each player starts with a deck containing the same number of cards, placed face down.
2. At the start of the game, a die is rolled (the starting string `s` is "Even" or "Odd").
   - If the result is even, both players flip their top card to reveal its value.
   - If the result is odd, both players discard their top card and flip the next one instead.
3. Players compare the revealed card values and calculate the difference:
   - The player with the higher-value card adds the difference to their score.
   - The player with the lower-value card subtracts the difference from their score.
4. Both players discard the revealed cards.
5. Each player discards the next card in their deck and repeats Step 2 with the following card. Players continue alternating between discarding and playing cards until their decks are empty.
6. When all cards have been played or discarded, the player with the higher total score wins.

Given two decks of cards (arrays `andrea` and `maria`) and the starting string `s` ("Even" or "Odd"), return the name of the winner ("Andrea", "Maria", or "Tie").

## Constraints
- `2 <= n <= 10^5`',
  6,
  'Simulate the game loop based on whether the starting string is Even or Odd. Keep track of both scores.',
  'class Solution:
    def winner(self, andrea, maria, s):
        andrea_score, maria_score = 0, 0
        start = 0 if s == "Even" else 1
        
        for i in range(start, len(andrea), 2):
            diff = andrea[i] - maria[i]
            if diff > 0:
                andrea_score += diff
                maria_score -= diff
            elif diff < 0:
                maria_score += abs(diff)
                andrea_score -= abs(diff)
                
        if andrea_score > maria_score: return "Andrea"
        if maria_score > andrea_score: return "Maria"
        return "Tie"',
  'class Solution:
    def winner(self, andrea, maria, s: str) -> str:
        pass',
  'Test.describe("Find the Winner")
Test.it("Should simulate Example 1")
Test.assert_equals(Solution().winner([1, 2, 3], [2, 1, 3], "Even"), "Maria")
Test.it("Should simulate Odd starting")
Test.assert_equals(Solution().winner([1, 2, 3], [2, 1, 3], "Odd"), "Andrea")',
  'goto'
),

-- GoTo 3
(
  'Distinct Partition Operation',
  'goto-distinct-partition',
  'Given a string, find the minimum number of non-empty disjoint segments the string can be partitioned into, such that each segment contains no repeated characters, after performing the following operation exactly once:
- Choose any lowercase English character and remove all its occurrences from the string.

## Example 1
Input: `s = "abccde"`
Output: `1`

Explanation:

Possible ways to remove characters from the string:

| Character removed | String after removal | Optimal Partition |
| --- | --- | --- |
| `a` | `bccde` | `"bc", "c", "de"` |
| `b` | `accde` | `"ac", "c", "de"` |
| `c` | `abde` | `"abde"` |
| `d` | `abcce` | `"abc", "c", "e"` |
| `e` | `abccd` | `"abc", "c", "cd"` |

The minimum possible segments is 1.

## Example 2
Input: `s = "abdaa"`
Output: `1`
Explanation: Remove `a`, resulting in `bd`, which contains no repeating characters.',
  4,
  'Try removing each character from `a` to `z` (that exists in the string) one by one. For each removal, calculate how many segments it takes to partition the remaining string such that no segment has duplicate characters. Return the minimum segments across all possible removals.',
  'class Solution:
    def distinctPartitions(self, s: str) -> int:
        unique_chars = set(s)
        min_segments = float("inf")
        
        for char_to_remove in unique_chars:
            filtered_s = s.replace(char_to_remove, "")
            
            segments = 1 if filtered_s else 0
            seen = set()
            for c in filtered_s:
                if c in seen:
                    segments += 1
                    seen = set([c])
                else:
                    seen.add(c)
            
            min_segments = min(min_segments, segments)
            
        return min_segments if min_segments != float("inf") else 0',
  'class Solution:
    def distinctPartitions(self, s: str) -> int:
        pass',
  'Test.describe("Distinct Partitions")
Test.it("Example 1")
Test.assert_equals(Solution().distinctPartitions("abccde"), 1)
Test.it("Example 2")
Test.assert_equals(Solution().distinctPartitions("abdaa"), 1)',
  'goto'
),

-- IBM 2
(
  'Hackathon Teams',
  'ibm-hackathon-teams',
  'A hackathon has two tracks with fixed team sizes: `teamSize_1` for track 1 and `teamSize_2` for track 2. There are `p` total participants.
Determine the minimum number of teams such that:
- Every participant belongs to exactly one team
- Each team has a size of either `teamSize_1` or `teamSize_2`

If it is not possible to divide all participants under these conditions, return `-1`.

## Example 1
Suppose `teamSize_1 = 3`, `teamSize_2 = 4`, and `p = 6`
Output: `2` (two teams of 3)

## Example 2
Suppose `teamSize_1 = 3`, `teamSize_2 = 4`, and `p = 2`
Output: `-1`',
  6,
  'You can use a loop or dynamic programming. Start checking from the maximum possible number of teams of the larger size, and fill the rest with the smaller size to minimize the total team count.',
  'class Solution:
    def countTeams(self, teamSize_1: int, teamSize_2: int, p: int) -> int:
        if teamSize_1 < teamSize_2:
            teamSize_1, teamSize_2 = teamSize_2, teamSize_1
            
        max_t1 = p // teamSize_1
        
        for i in range(max_t1, -1, -1):
            rem = p - (i * teamSize_1)
            if rem % teamSize_2 == 0:
                return i + (rem // teamSize_2)
                
        return -1',
  'class Solution:
    def countTeams(self, teamSize_1: int, teamSize_2: int, p: int) -> int:
        pass',
  'Test.describe("Hackathon Teams")
Test.it("Example 1")
Test.assert_equals(Solution().countTeams(3, 4, 6), 2)
Test.it("Example 2")
Test.assert_equals(Solution().countTeams(3, 4, 2), -1)',
  'ibm'
),

-- Grab 2
(
  'Stream Sliding Window',
  'grab-stream-sliding-window',
  'Accepts a list of integers. Returns a list of integer triplets (arrays of three elements) representing three consecutive numbers from the input (a sliding window).

## Example 1
Input: `[1, 2, 3, 4, 5, 6, 7]`
Output: `[[1, 2, 3], [2, 3, 4], [3, 4, 5], [4, 5, 6], [5, 6, 7]]`

## Example 2
Input: `[11, 22, 33, 44]`
Output: `[[11, 22, 33], [22, 33, 44]]`',
  7,
  'You can iterate from index 0 to `len(nums) - 3` and slice the array.',
  'class Solution:
    def slidingWindow(self, nums: list[int]) -> list[list[int]]:
        res = []
        for i in range(len(nums) - 2):
            res.append(nums[i:i+3])
        return res',
  'class Solution:
    def slidingWindow(self, nums: list[int]) -> list[list[int]]:
        pass',
  'Test.describe("Sliding Window")
Test.it("Example 1")
Test.assert_equals(Solution().slidingWindow([1, 2, 3, 4, 5, 6, 7]), [[1, 2, 3], [2, 3, 4], [3, 4, 5], [4, 5, 6], [5, 6, 7]])
Test.it("Example 2")
Test.assert_equals(Solution().slidingWindow([11, 22, 33, 44]), [[11, 22, 33], [22, 33, 44]])',
  'grab'
),

-- Grab 3
(
  'Stream Merge Case Transform',
  'grab-stream-merge-case-transform',
  'Adapted from the Grab RxJS screenshot task.

Accepts two streams (represented here as two lists of strings). Return a single list where:
- Strings from the first input are converted to uppercase.
- Strings from the second input are converted to lowercase.
- All transformed values from the first input appear before transformed values from the second input.

## Example 1
Input: `first = ["abc", "aaaaa", "aaaab"]`, `second = ["XYZ", "Codility"]`
Output: `["ABC", "AAAAA", "AAAAB", "xyz", "codility"]`

## Example 2
Input: `first = ["a", "B", "cD"]`, `second = ["Aa", "bB", "CC", "dd"]`
Output: `["A", "B", "CD", "aa", "bb", "cc", "dd"]`',
  7,
  'Transform the first list with `.upper()`, transform the second list with `.lower()`, then concatenate both lists.',
  'class Solution:
    def mergeCaseTransform(self, first: list[str], second: list[str]) -> list[str]:
        upper_first = [item.upper() for item in first]
        lower_second = [item.lower() for item in second]
        return upper_first + lower_second',
  'class Solution:
    def mergeCaseTransform(self, first: list[str], second: list[str]) -> list[str]:
        pass',
  'describe("Stream Merge Case Transform")
it("Example 1")
Test.assert_equals(Solution().mergeCaseTransform(["abc", "aaaaa", "aaaab"], ["XYZ", "Codility"]), ["ABC", "AAAAA", "AAAAB", "xyz", "codility"])
it("Example 2")
Test.assert_equals(Solution().mergeCaseTransform(["a", "B", "cD"], ["Aa", "bB", "CC", "dd"]), ["A", "B", "CD", "aa", "bb", "cc", "dd"])',
  'grab'
),

-- Grab 4
(
  'Stream Consecutive Pairs',
  'grab-stream-consecutive-pairs',
  'Adapted from the Grab RxJS screenshot task.

Accepts a stream of integers (represented here as a list). Return pairs of two consecutive numbers from the input, with no overlaps. There will always be an even number of integers.

## Example 1
Input: `[1, 2, 3, 4, 5, 6]`
Output: `[[1, 2], [3, 4], [5, 6]]`

## Example 2
Input: `[100, 200]`
Output: `[[100, 200]]`',
  7,
  'Iterate with a step of 2 and slice `nums[i:i+2]` for every pair.',
  'class Solution:
    def consecutivePairs(self, nums: list[int]) -> list[list[int]]:
        pairs = []
        for i in range(0, len(nums), 2):
            pairs.append(nums[i:i+2])
        return pairs',
  'class Solution:
    def consecutivePairs(self, nums: list[int]) -> list[list[int]]:
        pass',
  'describe("Stream Consecutive Pairs")
it("Example 1")
Test.assert_equals(Solution().consecutivePairs([1, 2, 3, 4, 5, 6]), [[1, 2], [3, 4], [5, 6]])
it("Example 2")
Test.assert_equals(Solution().consecutivePairs([100, 200]), [[100, 200]])',
  'grab'
),

-- GoTo 4
(
  'Sub-Palindrome',
  'goto-sub-palindrome',
  'A palindrome is a string that reads the same forwards and backwards, such as `121` or `racecar`. A substring is a contiguous sequence of characters within a string.

Given a string `s`, return how many unique substrings of `s` are palindromes.

## Example 1
Input: `s = "mokkori"`
Output: `7`
Explanation: The distinct palindrome substrings are `m`, `o`, `k`, `r`, `i`, `kk`, and `okko`.

## Example 2
Input: `s = "aabaa"`
Output: `5`
Explanation: The distinct palindromes are `a`, `aa`, `aabaa`, `aba`, and `b`.

## Constraints
- `1 <= len(s) <= 5000`
- Each character is in the range `a-z`.',
  5,
  'Expand around every possible center and store each palindrome in a set so duplicates are counted once.',
  'class Solution:
    def palindrome(self, s: str) -> int:
        seen = set()
        n = len(s)

        def expand(left, right):
            while left >= 0 and right < n and s[left] == s[right]:
                seen.add(s[left:right + 1])
                left -= 1
                right += 1

        for i in range(n):
            expand(i, i)
            expand(i, i + 1)

        return len(seen)',
  'class Solution:
    def palindrome(self, s: str) -> int:
        pass',
  'describe("Sub-Palindrome")
it("Example 1")
Test.assert_equals(Solution().palindrome("mokkori"), 7)
it("Sample 0")
Test.assert_equals(Solution().palindrome("aabaa"), 5)
it("Should count distinct palindromes only once")
Test.assert_equals(Solution().palindrome("aaa"), 3)',
  'goto'
),

-- GoTo 5
(
  'Good Binary Strings',
  'goto-good-binary-strings',
  'In a good binary string:
1. The number of `0`s equals the number of `1`s.
2. For every prefix of the string, the number of `1`s is greater than or equal to the number of `0`s.

Optimize a good binary string by rearranging its good substrings to create the largest possible numeric value.

## Rules
- A good string can contain multiple good substrings.
- Two adjacent good substrings can be swapped if the resulting string remains good.
- Two substrings are adjacent if the last character of the first substring is immediately before the first character of the second substring.

Return the largest possible binary value as a string.

## Sample 0
Input: `binString = "11011000"`
Output: `"11100100"`

## Sample 1
Input: `binString = "1100"`
Output: `"1100"`

## Constraints
- Each character of `binString` is in `{0, 1}`.
- `1 <= len(binString) <= 50`
- `binString` is a good string.',
  4,
  'This is the classic special binary string problem. Split the string into primitive balanced good substrings, recursively optimize each inner part, sort the optimized chunks in descending order, then join them.',
  'class Solution:
    def largestMagical(self, binString: str) -> str:
        chunks = []
        balance = 0
        start = 0

        for i, char in enumerate(binString):
            balance += 1 if char == "1" else -1
            if balance == 0:
                inner = self.largestMagical(binString[start + 1:i])
                chunks.append("1" + inner + "0")
                start = i + 1

        chunks.sort(reverse=True)
        return "".join(chunks)',
  'class Solution:
    def largestMagical(self, binString: str) -> str:
        pass',
  'describe("Good Binary Strings")
it("Sample 0")
Test.assert_equals(Solution().largestMagical("11011000"), "11100100")
it("Sample 1")
Test.assert_equals(Solution().largestMagical("1100"), "1100")
it("Should optimize adjacent good substrings")
Test.assert_equals(Solution().largestMagical("101100"), "110010")',
  'goto'
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  difficulty = EXCLUDED.difficulty,
  hint = EXCLUDED.hint,
  solution = EXCLUDED.solution,
  initial_code = EXCLUDED.initial_code,
  test_cases = EXCLUDED.test_cases,
  module = EXCLUDED.module;
