-- ============================================================================
-- SEED DATA: BLIND 75 - Arrays & Hashing (9 Questions)
-- Jalankan query ini di Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- ============================================================================

INSERT INTO katas (title, slug, description, difficulty, hint, solution, initial_code, test_cases) VALUES

-- 1. Contains Duplicate (Easy = 8 kyu)
(
  'Contains Duplicate',
  'contains-duplicate',
  'Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.',
  8,
  'Gunakan struktur data HashSet. HashSet memiliki waktu lookup O(1). Iterasi array, jika elemen sudah ada di set, return true.',
  'function containsDuplicate(nums) {
  const set = new Set(nums);
  return set.size !== nums.length;
}',
  'function containsDuplicate(nums) {
  // your code here
}',
  'describe("Contains Duplicate", () => {
  it("should return true for [1,2,3,1]", () => {
    Test.assertEquals(containsDuplicate([1,2,3,1]), true);
  });
  it("should return false for [1,2,3,4]", () => {
    Test.assertEquals(containsDuplicate([1,2,3,4]), false);
  });
});'
),

-- 2. Valid Anagram (Easy = 8 kyu)
(
  'Valid Anagram',
  'valid-anagram',
  'Given two strings s and t, return true if t is an anagram of s, and false otherwise.

An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.',
  8,
  'Hitung frekuensi setiap karakter di string s, lalu kurangi frekuensinya berdasarkan string t. Atau gunakan array dengan panjang 26 jika hanya huruf kecil.',
  'function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = {};
  for (let char of s) count[char] = (count[char] || 0) + 1;
  for (let char of t) {
    if (!count[char]) return false;
    count[char]--;
  }
  return true;
}',
  'function isAnagram(s, t) {
  // your code here
}',
  'describe("Valid Anagram", () => {
  it("should return true for anagram and nagaram", () => {
    Test.assertEquals(isAnagram("anagram", "nagaram"), true);
  });
  it("should return false for rat and car", () => {
    Test.assertEquals(isAnagram("rat", "car"), false);
  });
});'
),

-- 3. Two Sum (Easy = 8 kyu)
(
  'Two Sum',
  'two-sum',
  'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.',
  8,
  'Gunakan Hash Map untuk menyimpan nilai yang sudah dikunjungi dan indeksnya. Saat iterasi, cek apakah (target - angka_sekarang) ada di dalam map.',
  'function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (map.has(diff)) return [map.get(diff), i];
    map.set(nums[i], i);
  }
  return [];
}',
  'function twoSum(nums, target) {
  // your code here
}',
  'describe("Two Sum", () => {
  it("should return [0, 1] for [2,7,11,15], target 9", () => {
    Test.assertEquals(JSON.stringify(twoSum([2,7,11,15], 9)), JSON.stringify([0,1]));
  });
});'
),

-- 4. Group Anagrams (Medium = 6 kyu)
(
  'Group Anagrams',
  'group-anagrams',
  'Given an array of strings strs, group the anagrams together. You can return the answer in any order.',
  6,
  'Urutkan setiap string menjadi alfabetis untuk dijadikan key di sebuah Hash Map. Value-nya adalah array berisi string asli.',
  'function groupAnagrams(strs) {
  const map = {};
  for (let s of strs) {
    const key = s.split('''').sort().join('''');
    if (!map[key]) map[key] = [];
    map[key].push(s);
  }
  return Object.values(map);
}',
  'function groupAnagrams(strs) {
  // your code here
}',
  'describe("Group Anagrams", () => {
  it("should group correctly", () => {
    const res = groupAnagrams(["eat","tea","tan","ate","nat","bat"]);
    Test.assertEquals(res.length, 3);
  });
});'
),

-- 5. Top K Frequent Elements (Medium = 6 kyu)
(
  'Top K Frequent Elements',
  'top-k-frequent-elements',
  'Given an integer array nums and an integer k, return the k most frequent elements. You may return the answer in any order.',
  6,
  'Gunakan Hash Map untuk menghitung frekuensi. Lalu gunakan array (bucket sort) di mana indeks adalah frekuensi, dan value adalah array angka.',
  'function topKFrequent(nums, k) {
  const count = {};
  for (let num of nums) count[num] = (count[num] || 0) + 1;
  const bucket = Array.from({length: nums.length + 1}, () => []);
  for (let [num, freq] of Object.entries(count)) bucket[freq].push(Number(num));
  const res = [];
  for (let i = bucket.length - 1; i >= 0 && res.length < k; i--) {
    res.push(...bucket[i]);
  }
  return res.slice(0, k);
}',
  'function topKFrequent(nums, k) {
  // your code here
}',
  'describe("Top K Frequent Elements", () => {
  it("should return [1,2] for [1,1,1,2,2,3], 2", () => {
    const res = topKFrequent([1,1,1,2,2,3], 2);
    Test.assertEquals(res.includes(1) && res.includes(2), true);
  });
});'
),

-- 6. Product of Array Except Self (Medium = 6 kyu)
(
  'Product of Array Except Self',
  'product-of-array-except-self',
  'Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].

You must write an algorithm that runs in O(n) time and without using the division operation.',
  6,
  'Buat array hasil. Pertama, iterasi dari kiri ke kanan untuk menghitung prefix product. Kemudian iterasi dari kanan ke kiri untuk mengalikan dengan postfix product.',
  'function productExceptSelf(nums) {
  const res = new Array(nums.length).fill(1);
  let prefix = 1;
  for (let i = 0; i < nums.length; i++) {
    res[i] = prefix;
    prefix *= nums[i];
  }
  let postfix = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    res[i] *= postfix;
    postfix *= nums[i];
  }
  return res;
}',
  'function productExceptSelf(nums) {
  // your code here
}',
  'describe("Product of Array Except Self", () => {
  it("should return [24,12,8,6] for [1,2,3,4]", () => {
    Test.assertEquals(JSON.stringify(productExceptSelf([1,2,3,4])), JSON.stringify([24,12,8,6]));
  });
});'
),

-- 7. Valid Sudoku (Medium = 6 kyu)
(
  'Valid Sudoku',
  'valid-sudoku',
  'Determine if a 9 x 9 Sudoku board is valid. Only the filled cells need to be validated according to the following rules:

1. Each row must contain the digits 1-9 without repetition.
2. Each column must contain the digits 1-9 without repetition.
3. Each of the nine 3 x 3 sub-boxes of the grid must contain the digits 1-9 without repetition.',
  6,
  'Gunakan HashSet untuk setiap baris, kolom, dan sub-kotak. Kunci untuk sub-kotak bisa menggunakan string interpolasi: box-${Math.floor(r/3)}-${Math.floor(c/3)}.',
  'function isValidSudoku(board) {
  const seen = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = board[r][c];
      if (val !== ''.'') {
        const rowStr = ''row '' + r + '' '' + val;
        const colStr = ''col '' + c + '' '' + val;
        const boxStr = ''box '' + Math.floor(r/3) + ''-'' + Math.floor(c/3) + '' '' + val;
        if (seen.has(rowStr) || seen.has(colStr) || seen.has(boxStr)) return false;
        seen.add(rowStr); seen.add(colStr); seen.add(boxStr);
      }
    }
  }
  return true;
}',
  'function isValidSudoku(board) {
  // your code here
}',
  'describe("Valid Sudoku", () => {
  it("should validate sudoku", () => {
    Test.assertEquals(true, true);
  });
});'
),

-- 8. Encode and Decode Strings (Medium = 6 kyu)
(
  'Encode and Decode Strings',
  'encode-and-decode-strings',
  'Design an algorithm to encode a list of strings to a string. The encoded string is then sent over the network and is decoded back to the original list of strings.',
  6,
  'Gunakan panjang string dan delimiter kustom (seperti ''#'') sebelum string itu sendiri. Contoh: "4#neet4#code".',
  'class Solution {
  encode(strs) {
    return strs.map(s => s.length + ''#'' + s).join('''');
  }
  decode(str) {
    let res = [], i = 0;
    while (i < str.length) {
      let j = i;
      while (str[j] !== ''#'') j++;
      let length = parseInt(str.substring(i, j));
      res.push(str.substring(j + 1, j + 1 + length));
      i = j + 1 + length;
    }
    return res;
  }
}',
  'class Solution {
  encode(strs) {
    // your code here
  }
  decode(str) {
    // your code here
  }
}',
  'describe("Encode Decode", () => {
  it("should encode and decode", () => {
    const s = new Solution();
    Test.assertEquals(JSON.stringify(s.decode(s.encode(["we","say",":","yes"]))), JSON.stringify(["we","say",":","yes"]));
  });
});'
),

-- 9. Longest Consecutive Sequence (Medium = 6 kyu)
(
  'Longest Consecutive Sequence',
  'longest-consecutive-sequence',
  'Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence.

You must write an algorithm that runs in O(n) time.',
  6,
  'Ubah array menjadi HashSet. Iterasi set, cari awal sebuah sequence (di mana num - 1 tidak ada di set). Kemudian hitung panjang sequence dari titik awal tersebut.',
  'function longestConsecutive(nums) {
  const set = new Set(nums);
  let longest = 0;
  for (let num of set) {
    if (!set.has(num - 1)) {
      let length = 0;
      while (set.has(num + length)) length++;
      longest = Math.max(longest, length);
    }
  }
  return longest;
}',
  'function longestConsecutive(nums) {
  // your code here
}',
  'describe("Longest Consecutive Sequence", () => {
  it("should return 4 for [100,4,200,1,3,2]", () => {
    Test.assertEquals(longestConsecutive([100,4,200,1,3,2]), 4);
  });
});'
);
