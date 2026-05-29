-- ============================================================================
-- UPDATE DATA: BLIND 75 - Arrays & Hashing (Python Version)
-- Jalankan query ini di Supabase SQL Editor untuk mengubah starter code, 
-- solution, dan test cases menjadi Python.
-- ============================================================================

-- 1. Contains Duplicate
UPDATE katas SET
  solution = 'class Solution:
    def containsDuplicate(self, nums: list[int]) -> bool:
        return len(set(nums)) != len(nums)',
  initial_code = 'class Solution:
    def containsDuplicate(self, nums: list[int]) -> bool:
        # your code here
        pass',
  test_cases = 'describe("Contains Duplicate")

it("should return True for [1,2,3,1]")
Test.assert_equals(Solution().containsDuplicate([1,2,3,1]), True)

it("should return False for [1,2,3,4]")
Test.assert_equals(Solution().containsDuplicate([1,2,3,4]), False)

it("should return True for [1,1,1,3,3,4,3,2,4,2]")
Test.assert_equals(Solution().containsDuplicate([1,1,1,3,3,4,3,2,4,2]), True)'
WHERE slug = 'contains-duplicate';


-- 2. Valid Anagram
UPDATE katas SET
  solution = 'class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        if len(s) != len(t):
            return False
        
        countS, countT = {}, {}
        
        for i in range(len(s)):
            countS[s[i]] = 1 + countS.get(s[i], 0)
            countT[t[i]] = 1 + countT.get(t[i], 0)
            
        return countS == countT',
  initial_code = 'class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        # your code here
        pass',
  test_cases = 'describe("Valid Anagram")

it("should return True for anagram and nagaram")
Test.assert_equals(Solution().isAnagram("anagram", "nagaram"), True)

it("should return False for rat and car")
Test.assert_equals(Solution().isAnagram("rat", "car"), False)

it("should return False for different lengths")
Test.assert_equals(Solution().isAnagram("ab", "a"), False)'
WHERE slug = 'valid-anagram';


-- 3. Two Sum
UPDATE katas SET
  solution = 'class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        prevMap = {} # val : index
        
        for i, n in enumerate(nums):
            diff = target - n
            if diff in prevMap:
                return [prevMap[diff], i]
            prevMap[n] = i
        return []',
  initial_code = 'class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        # your code here
        pass',
  test_cases = 'describe("Two Sum")

it("should return [0, 1] for [2,7,11,15], target 9")
Test.assert_equals(Solution().twoSum([2,7,11,15], 9), [0, 1])

it("should return [1, 2] for [3,2,4], target 6")
Test.assert_equals(Solution().twoSum([3,2,4], 6), [1, 2])

it("should return [0, 1] for [3,3], target 6")
Test.assert_equals(Solution().twoSum([3,3], 6), [0, 1])'
WHERE slug = 'two-sum';


-- 4. Group Anagrams
UPDATE katas SET
  solution = 'from collections import defaultdict

class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        res = defaultdict(list)
        
        for s in strs:
            count = [0] * 26
            for c in s:
                count[ord(c) - ord("a")] += 1
            res[tuple(count)].append(s)
            
        return list(res.values())',
  initial_code = 'class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        # your code here
        pass',
  test_cases = 'describe("Group Anagrams")

it("should group [eat,tea,tan,ate,nat,bat] into 3 groups")
res = Solution().groupAnagrams(["eat","tea","tan","ate","nat","bat"])
Test.assert_equals(len(res), 3)

it("should handle empty string")
res = Solution().groupAnagrams([""])
Test.assert_equals(len(res), 1)'
WHERE slug = 'group-anagrams';


-- 5. Top K Frequent Elements
UPDATE katas SET
  solution = 'class Solution:
    def topKFrequent(self, nums: list[int], k: int) -> list[int]:
        count = {}
        freq = [[] for i in range(len(nums) + 1)]
        
        for n in nums:
            count[n] = 1 + count.get(n, 0)
        for n, c in count.items():
            freq[c].append(n)
            
        res = []
        for i in range(len(freq) - 1, 0, -1):
            for n in freq[i]:
                res.append(n)
                if len(res) == k:
                    return res
        return res',
  initial_code = 'class Solution:
    def topKFrequent(self, nums: list[int], k: int) -> list[int]:
        # your code here
        pass',
  test_cases = 'describe("Top K Frequent Elements")

it("should return [1, 2] for [1,1,1,2,2,3], k=2")
res = Solution().topKFrequent([1,1,1,2,2,3], 2)
Test.assert_equals(1 in res and 2 in res, True)

it("should return [1] for [1], k=1")
res = Solution().topKFrequent([1], 1)
Test.assert_equals(1 in res, True)'
WHERE slug = 'top-k-frequent-elements';


-- 6. Product of Array Except Self
UPDATE katas SET
  solution = 'class Solution:
    def productExceptSelf(self, nums: list[int]) -> list[int]:
        res = [1] * (len(nums))
        
        prefix = 1
        for i in range(len(nums)):
            res[i] = prefix
            prefix *= nums[i]
            
        postfix = 1
        for i in range(len(nums) - 1, -1, -1):
            res[i] *= postfix
            postfix *= nums[i]
            
        return res',
  initial_code = 'class Solution:
    def productExceptSelf(self, nums: list[int]) -> list[int]:
        # your code here
        pass',
  test_cases = 'describe("Product of Array Except Self")

it("should return [24,12,8,6] for [1,2,3,4]")
Test.assert_equals(Solution().productExceptSelf([1,2,3,4]), [24,12,8,6])

it("should return [0,0,9,0,0] for [-1,1,0,-3,3]")
Test.assert_equals(Solution().productExceptSelf([-1,1,0,-3,3]), [0,0,9,0,0])'
WHERE slug = 'product-of-array-except-self';


-- 7. Valid Sudoku
UPDATE katas SET
  solution = 'import collections

class Solution:
    def isValidSudoku(self, board: list[list[str]]) -> bool:
        cols = collections.defaultdict(set)
        rows = collections.defaultdict(set)
        squares = collections.defaultdict(set)  # key = (r // 3, c // 3)

        for r in range(9):
            for c in range(9):
                if board[r][c] == ".":
                    continue
                if (board[r][c] in rows[r] or
                    board[r][c] in cols[c] or
                    board[r][c] in squares[(r // 3, c // 3)]):
                    return False
                cols[c].add(board[r][c])
                rows[r].add(board[r][c])
                squares[(r // 3, c // 3)].add(board[r][c])

        return True',
  initial_code = 'class Solution:
    def isValidSudoku(self, board: list[list[str]]) -> bool:
        # your code here
        pass',
  test_cases = 'describe("Valid Sudoku")

it("should return True for a valid board")
board = [["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]
Test.assert_equals(Solution().isValidSudoku(board), True)

it("should return False for invalid board")
invalid_board = [["8","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]
Test.assert_equals(Solution().isValidSudoku(invalid_board), False)'
WHERE slug = 'valid-sudoku';


-- 8. Encode and Decode Strings
UPDATE katas SET
  solution = 'class Solution:
    def encode(self, strs: list[str]) -> str:
        res = ""
        for s in strs:
            res += str(len(s)) + "#" + s
        return res

    def decode(self, s: str) -> list[str]:
        res, i = [], 0

        while i < len(s):
            j = i
            while s[j] != "#":
                j += 1
            length = int(s[i:j])
            res.append(s[j + 1 : j + 1 + length])
            i = j + 1 + length
        return res',
  initial_code = 'class Solution:
    def encode(self, strs: list[str]) -> str:
        # your code here
        pass

    def decode(self, s: str) -> list[str]:
        # your code here
        pass',
  test_cases = 'describe("Encode and Decode Strings")

it("should encode and decode [neet,code,love,you]")
inp = ["neet","code","love","you"]
sol = Solution()
Test.assert_equals(sol.decode(sol.encode(inp)), inp)

it("should encode and decode [we,say,:,yes]")
inp = ["we","say",":","yes"]
Test.assert_equals(sol.decode(sol.encode(inp)), inp)

it("should handle empty array")
Test.assert_equals(sol.decode(sol.encode([])), [])'
WHERE slug = 'encode-and-decode-strings';


-- 9. Longest Consecutive Sequence
UPDATE katas SET
  solution = 'class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        numSet = set(nums)
        longest = 0
        
        for n in numSet:
            # check if its the start of a sequence
            if (n - 1) not in numSet:
                length = 1
                while (n + length) in numSet:
                    length += 1
                longest = max(length, longest)
        return longest',
  initial_code = 'class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        # your code here
        pass',
  test_cases = 'describe("Longest Consecutive Sequence")

it("should return 4 for [100,4,200,1,3,2]")
Test.assert_equals(Solution().longestConsecutive([100,4,200,1,3,2]), 4)

it("should return 9 for [0,3,7,2,5,8,4,6,0,1]")
Test.assert_equals(Solution().longestConsecutive([0,3,7,2,5,8,4,6,0,1]), 9)'
WHERE slug = 'longest-consecutive-sequence';
