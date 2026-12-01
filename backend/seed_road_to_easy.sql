-- ============================================================================
-- ROAD TO EASY MODULE (Python)
-- 30 Progressive exercises for absolute beginners
-- ============================================================================

-- Tambahkan kolom module jika belum ada
ALTER TABLE katas ADD COLUMN IF NOT EXISTS module TEXT DEFAULT 'blind-75';

-- Update katas lama menjadi blind-75
UPDATE katas SET module = 'blind-75' WHERE module IS NULL;

-- Insert 30 Soal Baru
INSERT INTO katas (title, slug, description, difficulty, hint, solution, initial_code, test_cases, module) VALUES

-- 1. Hello World
(
  'Hello World', 'rte-1-hello-world',
  'Write a function that simply returns the string "Hello World". This is the first step in learning to return values from a function.',
  9, 'In Python, use the `return` keyword followed by the string.',
  'class Solution:
    def helloWorld(self) -> str:
        return "Hello World"',
  'class Solution:
    def helloWorld(self) -> str:
        # your code here
        pass',
  'describe("Hello World")
it("should return Hello World")
Test.assert_equals(Solution().helloWorld(), "Hello World")',
  'road-to-easy'
),

-- 2. Sum of Two Numbers
(
  'Sum of Two Numbers', 'rte-2-sum',
  'Write a function that takes two numbers as arguments and returns their sum.',
  9, 'Use the `+` operator to add a and b.',
  'class Solution:
    def sum(self, a: int, b: int) -> int:
        return a + b',
  'class Solution:
    def sum(self, a: int, b: int) -> int:
        # your code here
        pass',
  'describe("Sum of Two Numbers")
it("should return 5 for 2 and 3")
Test.assert_equals(Solution().sum(2, 3), 5)
it("should return 0 for -1 and 1")
Test.assert_equals(Solution().sum(-1, 1), 0)',
  'road-to-easy'
),

-- 3. Convert Minutes into Seconds
(
  'Convert Minutes into Seconds', 'rte-3-minutes',
  'Write a function that takes an integer `minutes` and converts it to seconds.',
  9, 'There are 60 seconds in a minute. Multiply the input by 60.',
  'class Solution:
    def convert(self, minutes: int) -> int:
        return minutes * 60',
  'class Solution:
    def convert(self, minutes: int) -> int:
        # your code here
        pass',
  'describe("Convert Minutes")
it("should return 300 for 5 minutes")
Test.assert_equals(Solution().convert(5), 300)
it("should return 120 for 2 minutes")
Test.assert_equals(Solution().convert(2), 120)',
  'road-to-easy'
),

-- 4. Next Number
(
  'Next Number', 'rte-4-next',
  'Create a function that takes a number as an argument, increments the number by +1 and returns the result.',
  9, 'Use the `+` operator to add 1 to the given number.',
  'class Solution:
    def nextNumber(self, num: int) -> int:
        return num + 1',
  'class Solution:
    def nextNumber(self, num: int) -> int:
        # your code here
        pass',
  'describe("Next Number")
it("should return 1 for 0")
Test.assert_equals(Solution().nextNumber(0), 1)
it("should return 10 for 9")
Test.assert_equals(Solution().nextNumber(9), 10)',
  'road-to-easy'
),

-- 5. Is it Zero?
(
  'Is it Zero?', 'rte-5-is-zero',
  'Write a function that returns `True` if the given integer is 0, and `False` otherwise.',
  9, 'Use the equality operator `==` to check if the number is exactly 0.',
  'class Solution:
    def isZero(self, num: int) -> bool:
        return num == 0',
  'class Solution:
    def isZero(self, num: int) -> bool:
        # your code here
        pass',
  'describe("Is it Zero?")
it("should return True for 0")
Test.assert_equals(Solution().isZero(0), True)
it("should return False for 1")
Test.assert_equals(Solution().isZero(1), False)',
  'road-to-easy'
),

-- 6. Even or Odd
(
  'Even or Odd', 'rte-6-even-odd',
  'Create a function that takes an integer as an argument and returns "Even" for even numbers or "Odd" for odd numbers.',
  9, 'Use the modulo operator `%`. If `num % 2 == 0`, the number is even.',
  'class Solution:
    def evenOrOdd(self, num: int) -> str:
        if num % 2 == 0:
            return "Even"
        else:
            return "Odd"',
  'class Solution:
    def evenOrOdd(self, num: int) -> str:
        # your code here
        pass',
  'describe("Even or Odd")
it("should return Even for 2")
Test.assert_equals(Solution().evenOrOdd(2), "Even")
it("should return Odd for 3")
Test.assert_equals(Solution().evenOrOdd(3), "Odd")',
  'road-to-easy'
),

-- 7. Are They Equal?
(
  'Are They Equal?', 'rte-7-equal',
  'Create a function that returns `True` when num1 is equal to num2; otherwise return `False`.',
  9, 'Use `==` to compare the two variables.',
  'class Solution:
    def isEqual(self, num1: int, num2: int) -> bool:
        return num1 == num2',
  'class Solution:
    def isEqual(self, num1: int, num2: int) -> bool:
        # your code here
        pass',
  'describe("Are They Equal?")
it("should return True for 5, 5")
Test.assert_equals(Solution().isEqual(5, 5), True)
it("should return False for 1, 2")
Test.assert_equals(Solution().isEqual(1, 2), False)',
  'road-to-easy'
),

-- 8. Largest of Two
(
  'Largest of Two', 'rte-8-largest',
  'Write a function that takes two integers and returns the larger one.',
  9, 'You can use an `if` statement to check which is bigger, or use Python''s built-in `max()` function.',
  'class Solution:
    def largest(self, a: int, b: int) -> int:
        return max(a, b)',
  'class Solution:
    def largest(self, a: int, b: int) -> int:
        # your code here
        pass',
  'describe("Largest of Two")
it("should return 10 for 5, 10")
Test.assert_equals(Solution().largest(5, 10), 10)
it("should return -1 for -1, -5")
Test.assert_equals(Solution().largest(-1, -5), -1)',
  'road-to-easy'
),

-- 9. String Length
(
  'String Length', 'rte-9-length',
  'Write a function that returns the length of a given string.',
  9, 'Use the built-in function `len()` to get the length of a string.',
  'class Solution:
    def length(self, s: str) -> int:
        return len(s)',
  'class Solution:
    def length(self, s: str) -> int:
        # your code here
        pass',
  'describe("String Length")
it("should return 5 for apple")
Test.assert_equals(Solution().length("apple"), 5)
it("should return 0 for empty string")
Test.assert_equals(Solution().length(""), 0)',
  'road-to-easy'
),

-- 10. Concatenate Names
(
  'Concatenate Names', 'rte-10-concat',
  'Given two strings, `first_name` and `last_name`, return a single string in the format "first_name last_name".',
  9, 'Use the `+` operator to combine strings. Don''t forget to add a space `" "` in between!',
  'class Solution:
    def concatName(self, first_name: str, last_name: str) -> str:
        return first_name + " " + last_name',
  'class Solution:
    def concatName(self, first_name: str, last_name: str) -> str:
        # your code here
        pass',
  'describe("Concatenate Names")
it("should return John Doe")
Test.assert_equals(Solution().concatName("John", "Doe"), "John Doe")',
  'road-to-easy'
),

-- 11. To Lowercase
(
  'To Lowercase', 'rte-11-lowercase',
  'Write a function to convert a string to lowercase.',
  9, 'Use the built-in string method `.lower()`.',
  'class Solution:
    def toLowerCase(self, s: str) -> str:
        return s.lower()',
  'class Solution:
    def toLowerCase(self, s: str) -> str:
        # your code here
        pass',
  'describe("To Lowercase")
it("should return hello for HELLO")
Test.assert_equals(Solution().toLowerCase("HELLO"), "hello")',
  'road-to-easy'
),

-- 12. Reverse a String
(
  'Reverse a String', 'rte-12-reverse',
  'Create a function that takes a string and returns the reversed string.',
  9, 'In Python, you can use slicing `[::-1]` to easily reverse a string.',
  'class Solution:
    def reverse(self, s: str) -> str:
        return s[::-1]',
  'class Solution:
    def reverse(self, s: str) -> str:
        # your code here
        pass',
  'describe("Reverse a String")
it("should return dlrow for world")
Test.assert_equals(Solution().reverse("world"), "dlrow")',
  'road-to-easy'
),

-- 13. First Element
(
  'First Element', 'rte-13-first-element',
  'Create a function that takes a list and returns its first element.',
  9, 'Lists are zero-indexed. The first element is at index 0.',
  'class Solution:
    def getFirst(self, arr: list) -> int:
        return arr[0]',
  'class Solution:
    def getFirst(self, arr: list) -> int:
        # your code here
        pass',
  'describe("First Element")
it("should return 1 for [1, 2, 3]")
Test.assert_equals(Solution().getFirst([1, 2, 3]), 1)',
  'road-to-easy'
),

-- 14. Last Element
(
  'Last Element', 'rte-14-last-element',
  'Create a function that takes a list and returns its last element.',
  9, 'You can use `arr[len(arr) - 1]` or in Python simply `arr[-1]`.',
  'class Solution:
    def getLast(self, arr: list) -> int:
        return arr[-1]',
  'class Solution:
    def getLast(self, arr: list) -> int:
        # your code here
        pass',
  'describe("Last Element")
it("should return 3 for [1, 2, 3]")
Test.assert_equals(Solution().getLast([1, 2, 3]), 3)',
  'road-to-easy'
),

-- 15. Sum of Array
(
  'Sum of Array', 'rte-15-sum-array',
  'Write a function that takes an array of numbers and returns the sum of all numbers in the array. Try using a `for` loop!',
  9, 'Initialize a variable `total = 0`, then loop `for num in arr:` and add each `num` to `total`.',
  'class Solution:
    def sumArray(self, arr: list[int]) -> int:
        total = 0
        for num in arr:
            total += num
        return total',
  'class Solution:
    def sumArray(self, arr: list[int]) -> int:
        # your code here
        pass',
  'describe("Sum of Array")
it("should return 15 for [5, 5, 5]")
Test.assert_equals(Solution().sumArray([5, 5, 5]), 15)
it("should return 0 for empty array")
Test.assert_equals(Solution().sumArray([]), 0)',
  'road-to-easy'
),

-- 16. Find the Index
(
  'Find the Index', 'rte-16-find-index',
  'Given a list `arr` and a target integer `item`, find the index of the `item` in the list. Return -1 if it is not found.',
  9, 'You can loop through the list using `for i in range(len(arr)):` and check if `arr[i] == item`.',
  'class Solution:
    def findIndex(self, arr: list[int], item: int) -> int:
        for i in range(len(arr)):
            if arr[i] == item:
                return i
        return -1',
  'class Solution:
    def findIndex(self, arr: list[int], item: int) -> int:
        # your code here
        pass',
  'describe("Find the Index")
it("should return 2 for [1, 2, 3], 3")
Test.assert_equals(Solution().findIndex([1, 2, 3], 3), 2)
it("should return -1 if not found")
Test.assert_equals(Solution().findIndex([1, 2, 3], 4), -1)',
  'road-to-easy'
),

-- 17. Create a Dict
(
  'Create a Dict', 'rte-17-create-dict',
  'Return a dictionary containing the keys `"name"` (with any string value) and `"age"` (with any integer value).',
  9, 'Dictionaries in Python are created using curly braces `{}`. Example: `{"key": "value"}`.',
  'class Solution:
    def createDict(self) -> dict:
        return {"name": "Alice", "age": 25}',
  'class Solution:
    def createDict(self) -> dict:
        # your code here
        pass',
  'describe("Create a Dict")
it("should return a valid dict")
res = Solution().createDict()
Test.assert_equals(type(res) is dict, True)
Test.assert_equals("name" in res and "age" in res, True)',
  'road-to-easy'
),

-- 18. Check the Key
(
  'Check the Key', 'rte-18-check-key',
  'Write a function that checks if a given `key` exists in a dictionary `d`. Return `True` or `False`.',
  9, 'Use the `in` operator. For example: `if key in d:`.',
  'class Solution:
    def hasKey(self, d: dict, key: str) -> bool:
        return key in d',
  'class Solution:
    def hasKey(self, d: dict, key: str) -> bool:
        # your code here
        pass',
  'describe("Check the Key")
it("should return True if key exists")
Test.assert_equals(Solution().hasKey({"a": 1, "b": 2}, "a"), True)
it("should return False if key missing")
Test.assert_equals(Solution().hasKey({"a": 1, "b": 2}, "c"), False)',
  'road-to-easy'
),

-- 19. Value from Key
(
  'Value from Key', 'rte-19-get-value',
  'Write a function that returns the value associated with a given `key` from dictionary `d`. You can assume the key always exists.',
  9, 'Access values in a dictionary using square brackets: `d[key]`.',
  'class Solution:
    def getValue(self, d: dict, key: str) -> int:
        return d[key]',
  'class Solution:
    def getValue(self, d: dict, key: str) -> int:
        # your code here
        pass',
  'describe("Value from Key")
it("should return correct value")
Test.assert_equals(Solution().getValue({"a": 10, "b": 20}, "b"), 20)',
  'road-to-easy'
),

-- 20. Find the Missing Complement
(
  'Find the Missing Complement', 'rte-20-missing-comp',
  '(Preparation for Two Sum) You are given an array of numbers and a target. You are trying to find if there is a number in the array that adds up to the target with the first element of the array. Return that complement number, or -1 if not found.',
  7, 'Calculate `diff = target - arr[0]`. Then loop through the rest of the array (or check using `in` if you convert it to a set) to see if `diff` exists.',
  'class Solution:
    def findComplement(self, arr: list[int], target: int) -> int:
        if not arr: return -1
        diff = target - arr[0]
        # Skip the first element
        for i in range(1, len(arr)):
            if arr[i] == diff:
                return diff
        return -1',
  'class Solution:
    def findComplement(self, arr: list[int], target: int) -> int:
        # your code here
        pass',
  'describe("Find the Missing Complement")
it("should return 7 if target is 9 and first is 2")
Test.assert_equals(Solution().findComplement([2, 5, 7, 3], 9), 7)
it("should return -1 if complement not found")
Test.assert_equals(Solution().findComplement([2, 5, 8, 3], 9), -1)',
  'road-to-easy'
),

-- 21. Count Positive Numbers
(
  'Count Positive Numbers', 'rte-21-count-positive',
  'Write a function that takes a list of integers and returns how many numbers are greater than 0.',
  7, 'Start with `count = 0`, loop through the list, and add 1 whenever a number is greater than 0.',
  'class Solution:
    def countPositive(self, arr: list[int]) -> int:
        count = 0
        for num in arr:
            if num > 0:
                count += 1
        return count',
  'class Solution:
    def countPositive(self, arr: list[int]) -> int:
        # your code here
        pass',
  'describe("Count Positive Numbers")
it("should count positive numbers")
Test.assert_equals(Solution().countPositive([-2, 0, 3, 4, -1]), 2)
it("should return 0 when there are no positives")
Test.assert_equals(Solution().countPositive([-5, -1, 0]), 0)',
  'road-to-easy'
),

-- 22. Count Even Numbers
(
  'Count Even Numbers', 'rte-22-count-even',
  'Write a function that takes a list of integers and returns how many of them are even.',
  7, 'Use modulo: a number is even when `num % 2 == 0`.',
  'class Solution:
    def countEven(self, arr: list[int]) -> int:
        count = 0
        for num in arr:
            if num % 2 == 0:
                count += 1
        return count',
  'class Solution:
    def countEven(self, arr: list[int]) -> int:
        # your code here
        pass',
  'describe("Count Even Numbers")
it("should count even values")
Test.assert_equals(Solution().countEven([1, 2, 3, 4, 6]), 3)
it("should handle an empty list")
Test.assert_equals(Solution().countEven([]), 0)',
  'road-to-easy'
),

-- 23. Filter Greater Than Target
(
  'Filter Greater Than Target', 'rte-23-filter-greater',
  'Create a function that returns a new list containing only the numbers from `arr` that are greater than `target`.',
  7, 'Create an empty list, loop through `arr`, and use `.append(num)` when `num > target`.',
  'class Solution:
    def greaterThan(self, arr: list[int], target: int) -> list[int]:
        result = []
        for num in arr:
            if num > target:
                result.append(num)
        return result',
  'class Solution:
    def greaterThan(self, arr: list[int], target: int) -> list[int]:
        # your code here
        pass',
  'describe("Filter Greater Than Target")
it("should return numbers greater than 3")
Test.assert_equals(Solution().greaterThan([1, 4, 2, 5, 3], 3), [4, 5])
it("should return an empty list when none match")
Test.assert_equals(Solution().greaterThan([1, 2], 5), [])',
  'road-to-easy'
),

-- 24. Maximum in Array
(
  'Maximum in Array', 'rte-24-max-array',
  'Write a function that returns the largest number in a non-empty list of integers.',
  7, 'Set `largest = arr[0]`, then loop through the list and update it when you find a bigger number.',
  'class Solution:
    def maxArray(self, arr: list[int]) -> int:
        largest = arr[0]
        for num in arr:
            if num > largest:
                largest = num
        return largest',
  'class Solution:
    def maxArray(self, arr: list[int]) -> int:
        # your code here
        pass',
  'describe("Maximum in Array")
it("should return the largest number")
Test.assert_equals(Solution().maxArray([3, 9, 2, 7]), 9)
it("should work with negative numbers")
Test.assert_equals(Solution().maxArray([-10, -3, -7]), -3)',
  'road-to-easy'
),

-- 25. Is List Sorted?
(
  'Is List Sorted?', 'rte-25-is-sorted',
  'Write a function that returns `True` if a list is sorted in non-decreasing order, and `False` otherwise.',
  7, 'Compare each item with the item before it. If `arr[i] < arr[i - 1]`, the list is not sorted.',
  'class Solution:
    def isSorted(self, arr: list[int]) -> bool:
        for i in range(1, len(arr)):
            if arr[i] < arr[i - 1]:
                return False
        return True',
  'class Solution:
    def isSorted(self, arr: list[int]) -> bool:
        # your code here
        pass',
  'describe("Is List Sorted?")
it("should return True for sorted lists")
Test.assert_equals(Solution().isSorted([1, 2, 2, 5]), True)
it("should return False for unsorted lists")
Test.assert_equals(Solution().isSorted([1, 4, 3]), False)',
  'road-to-easy'
),

-- 26. Count Character
(
  'Count Character', 'rte-26-count-character',
  'Write a function that counts how many times character `ch` appears in string `s`.',
  7, 'Loop through the string one character at a time and increment a counter when the character matches `ch`.',
  'class Solution:
    def countChar(self, s: str, ch: str) -> int:
        count = 0
        for c in s:
            if c == ch:
                count += 1
        return count',
  'class Solution:
    def countChar(self, s: str, ch: str) -> int:
        # your code here
        pass',
  'describe("Count Character")
it("should count matching characters")
Test.assert_equals(Solution().countChar("banana", "a"), 3)
it("should return 0 when the character is missing")
Test.assert_equals(Solution().countChar("hello", "z"), 0)',
  'road-to-easy'
),

-- 27. Build Frequency Dictionary
(
  'Build Frequency Dictionary', 'rte-27-frequency-dict',
  'Create a function that takes a list of strings and returns a dictionary where each key is a string and each value is how many times it appears.',
  7, 'Use a dictionary. For each word, set `freq[word] = freq.get(word, 0) + 1`.',
  'class Solution:
    def frequencyDict(self, words: list[str]) -> dict:
        freq = {}
        for word in words:
            freq[word] = freq.get(word, 0) + 1
        return freq',
  'class Solution:
    def frequencyDict(self, words: list[str]) -> dict:
        # your code here
        pass',
  'describe("Build Frequency Dictionary")
it("should count repeated words")
Test.assert_equals(Solution().frequencyDict(["cat", "dog", "cat"]), {"cat": 2, "dog": 1})
it("should handle an empty list")
Test.assert_equals(Solution().frequencyDict([]), {})',
  'road-to-easy'
),

-- 28. Most Frequent Number
(
  'Most Frequent Number', 'rte-28-most-frequent',
  'Write a function that returns the number that appears most often in a non-empty list. If there is a tie, return the number that reaches the highest frequency first.',
  7, 'Keep a frequency dictionary and update the current best number whenever its count becomes larger than the best count.',
  'class Solution:
    def mostFrequent(self, arr: list[int]) -> int:
        freq = {}
        best = arr[0]
        best_count = 0
        for num in arr:
            freq[num] = freq.get(num, 0) + 1
            if freq[num] > best_count:
                best = num
                best_count = freq[num]
        return best',
  'class Solution:
    def mostFrequent(self, arr: list[int]) -> int:
        # your code here
        pass',
  'describe("Most Frequent Number")
it("should return the most frequent number")
Test.assert_equals(Solution().mostFrequent([1, 2, 2, 3, 2]), 2)
it("should keep the first number that reaches the best count")
Test.assert_equals(Solution().mostFrequent([5, 6, 5, 6]), 5)',
  'road-to-easy'
),

-- 29. Contains Pair Sum
(
  'Contains Pair Sum', 'rte-29-contains-pair-sum',
  'Write a function that returns `True` if two different numbers in `arr` add up to `target`, and `False` otherwise.',
  7, 'As you loop, calculate `needed = target - num`. If `needed` has been seen before, return True. Otherwise store `num`.',
  'class Solution:
    def containsPairSum(self, arr: list[int], target: int) -> bool:
        seen = set()
        for num in arr:
            needed = target - num
            if needed in seen:
                return True
            seen.add(num)
        return False',
  'class Solution:
    def containsPairSum(self, arr: list[int], target: int) -> bool:
        # your code here
        pass',
  'describe("Contains Pair Sum")
it("should return True when a pair exists")
Test.assert_equals(Solution().containsPairSum([1, 2, 4, 7], 6), True)
it("should return False when no pair exists")
Test.assert_equals(Solution().containsPairSum([1, 2, 3], 10), False)',
  'road-to-easy'
),

-- 30. Two Sum Indices
(
  'Two Sum Indices', 'rte-30-two-sum-indices',
  'Given a list of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`. You may assume there is exactly one answer and you cannot use the same element twice.',
  7, 'Use a dictionary to map numbers to indices. For each number, check whether `target - num` is already in the dictionary.',
  'class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}
        for i in range(len(nums)):
            needed = target - nums[i]
            if needed in seen:
                return [seen[needed], i]
            seen[nums[i]] = i
        return []',
  'class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        # your code here
        pass',
  'describe("Two Sum Indices")
it("should return [0, 1] for the classic example")
Test.assert_equals(Solution().twoSum([2, 7, 11, 15], 9), [0, 1])
it("should return [1, 2] when the answer is in the middle")
Test.assert_equals(Solution().twoSum([3, 2, 4], 6), [1, 2])',
  'road-to-easy'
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
