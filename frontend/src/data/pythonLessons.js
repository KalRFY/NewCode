export const pythonLessons = [
  {
    id: 'variables-data-types',
    title: 'Variables & Data Types',
    eyebrow: 'Module 1',
    summary: 'Belajar menyimpan nilai, memahami tipe data, operator dasar, casting, dan cara Python membaca nilai.',
    explanation:
      'Variable adalah nama untuk menyimpan data. Python otomatis mengenali tipe data berdasarkan nilai yang diberikan. Di modul ini kamu belajar assignment, naming, number, string, boolean, None, type conversion, operator, dan dasar formatting.',
    codeExample: `name = "Budi"
age = 20
height = 170.5
is_active = True
score = int("100")

message = f"{name} has score {score}"`,
    keyPoints: [
      'Gunakan tanda = untuk menyimpan nilai ke variable.',
      'Tipe data dasar Python mencakup int, float, str, bool, dan NoneType.',
      'Casting seperti int(), float(), dan str() dipakai untuk mengubah tipe data.',
      'Operator dan urutan evaluasi penting saat membuat ekspresi.'
    ],
    quiz: [
      {
        question: 'Apa tipe data dari nilai 10?',
        options: ['str', 'int', 'bool', 'list'],
        answerIndex: 1,
        explanation: '10 adalah bilangan bulat, jadi tipe datanya int.'
      },
      {
        question: 'Nilai "Python" termasuk tipe data apa?',
        options: ['Integer', 'Boolean', 'String', 'Float'],
        answerIndex: 2,
        explanation: 'Teks di dalam tanda kutip adalah string.'
      },
      {
        question: 'Cara membuat variable bernama score dengan nilai 100 adalah?',
        options: ['score == 100', 'score = 100', '100 = score', 'let score = 100'],
        answerIndex: 1,
        explanation: 'Di Python, satu tanda sama dengan digunakan untuk assignment.'
      },
      {
        question: 'Nama variable mana yang valid di Python?',
        options: ['2score', 'user-name', 'user_name', 'class'],
        answerIndex: 2,
        explanation: 'Variable boleh memakai huruf, angka, dan underscore, tetapi tidak boleh diawali angka atau memakai keyword.'
      },
      {
        question: 'Apa hasil dari 7 // 2?',
        options: ['3.5', '3', '4', '1'],
        answerIndex: 1,
        explanation: '// adalah floor division, jadi hasilnya 3.'
      },
      {
        question: 'Apa hasil dari 7 % 2?',
        options: ['1', '2', '3', '3.5'],
        answerIndex: 0,
        explanation: '% menghasilkan sisa pembagian. 7 dibagi 2 bersisa 1.'
      },
      {
        question: 'Apa hasil dari 2 + 3 * 4?',
        options: ['20', '14', '24', '9'],
        answerIndex: 1,
        explanation: 'Perkalian dikerjakan lebih dulu, jadi 3 * 4 = 12, lalu 2 + 12 = 14.'
      },
      {
        question: 'Fungsi untuk melihat tipe data sebuah nilai adalah?',
        options: ['kind()', 'typeof()', 'type()', 'class()'],
        answerIndex: 2,
        explanation: 'Python memakai type() untuk melihat tipe data.'
      },
      {
        question: 'Apa hasil dari int("42")?',
        options: ['"42"', '42', '4.2', 'Error'],
        answerIndex: 1,
        explanation: 'int("42") mengubah string angka menjadi integer 42.'
      },
      {
        question: 'Apa tipe data dari True?',
        options: ['str', 'int', 'bool', 'NoneType'],
        answerIndex: 2,
        explanation: 'True dan False adalah nilai boolean.'
      },
      {
        question: 'Apa nilai yang biasa dipakai untuk menandai tidak ada data?',
        options: ['empty', 'null', 'None', 'undefined'],
        answerIndex: 2,
        explanation: 'Python memakai None untuk merepresentasikan tidak ada nilai.'
      },
      {
        question: 'Apa hasil dari "Py" + "thon"?',
        options: ['Python', 'Py thon', 'Error', 'Py+thon'],
        answerIndex: 0,
        explanation: 'Operator + pada string menggabungkan dua string.'
      },
      {
        question: 'Apa hasil dari "ha" * 3?',
        options: ['ha3', 'hahaha', 'ha ha ha', 'Error'],
        answerIndex: 1,
        explanation: 'String dikali integer akan diulang sebanyak angka tersebut.'
      },
      {
        question: 'Jika x = 5 lalu x += 2, berapa nilai x?',
        options: ['2', '5', '7', '10'],
        answerIndex: 2,
        explanation: 'x += 2 sama dengan x = x + 2.'
      },
      {
        question: 'Apa perbedaan = dan ==?',
        options: ['= membandingkan, == menyimpan', '= menyimpan, == membandingkan', 'Keduanya sama', 'Keduanya error'],
        answerIndex: 1,
        explanation: '= untuk assignment, sedangkan == untuk membandingkan nilai.'
      },
      {
        question: 'Apa hasil dari bool(0)?',
        options: ['True', 'False', '0', 'Error'],
        answerIndex: 1,
        explanation: 'Angka 0 dianggap falsy, jadi bool(0) adalah False.'
      },
      {
        question: 'Apa hasil dari bool("hello")?',
        options: ['True', 'False', '"hello"', 'Error'],
        answerIndex: 0,
        explanation: 'String tidak kosong dianggap truthy.'
      },
      {
        question: 'F-string yang benar untuk menampilkan nilai variable name adalah?',
        options: ['"Hello {name}"', 'f"Hello {name}"', 'format"Hello name"', 'f(Hello name)'],
        answerIndex: 1,
        explanation: 'F-string diawali huruf f sebelum tanda kutip.'
      },
      {
        question: 'Apa hasil dari round(3.14159, 2)?',
        options: ['3', '3.14', '3.15', '314'],
        answerIndex: 1,
        explanation: 'round(value, 2) membulatkan ke dua angka di belakang koma.'
      },
      {
        question: 'Apa tipe data hasil dari input() secara default?',
        options: ['int', 'float', 'str', 'bool'],
        answerIndex: 2,
        explanation: 'input() selalu mengembalikan string sebelum di-cast ke tipe lain.'
      }
    ]
  },
  {
    id: 'control-flow',
    title: 'Control Flow (If/Else)',
    eyebrow: 'Module 2',
    summary: 'Belajar membuat keputusan dengan if, elif, else, operator perbandingan, logika boolean, dan truthiness.',
    explanation:
      'Control flow membantu program memilih jalur eksekusi. Blok if berjalan saat kondisi bernilai benar. Blok elif dipakai untuk pilihan tambahan, dan else untuk fallback. Python memakai indentasi untuk menandai isi blok.',
    codeExample: `score = 80
has_bonus = True

if score >= 90:
    grade = "A"
elif score >= 75 and has_bonus:
    grade = "B+"
else:
    grade = "Keep practicing"`,
    keyPoints: [
      'Gunakan if, elif, dan else untuk membuat cabang keputusan.',
      'Operator perbandingan menghasilkan boolean.',
      'and, or, dan not membantu menggabungkan kondisi.',
      'Python memakai indentasi sebagai struktur blok.'
    ],
    quiz: [
      {
        question: 'Operator untuk mengecek lebih besar atau sama dengan adalah?',
        options: ['=>', '>=', '==>', '=<'],
        answerIndex: 1,
        explanation: 'Operator yang benar adalah >=.'
      },
      {
        question: 'Jika age = 15, apakah kondisi age >= 17 bernilai benar?',
        options: ['Ya', 'Tidak', 'Selalu benar', 'Menjadi string'],
        answerIndex: 1,
        explanation: '15 lebih kecil dari 17, jadi kondisinya False.'
      },
      {
        question: 'Keyword untuk kondisi alternatif setelah if adalah?',
        options: ['otherwise', 'then', 'else', 'default'],
        answerIndex: 2,
        explanation: 'Python memakai else untuk jalur alternatif.'
      },
      {
        question: 'Keyword untuk mengecek kondisi tambahan setelah if adalah?',
        options: ['elseif', 'elif', 'else if', 'case'],
        answerIndex: 1,
        explanation: 'Python memakai elif untuk kondisi tambahan.'
      },
      {
        question: 'Apa hasil dari 5 == 5?',
        options: ['True', 'False', '5', 'Error'],
        answerIndex: 0,
        explanation: 'Nilai di kiri dan kanan sama, jadi hasil perbandingan adalah True.'
      },
      {
        question: 'Apa hasil dari 5 != 3?',
        options: ['True', 'False', '2', 'Error'],
        answerIndex: 0,
        explanation: '!= berarti tidak sama dengan. 5 memang tidak sama dengan 3.'
      },
      {
        question: 'Apa hasil dari True and False?',
        options: ['True', 'False', 'None', 'Error'],
        answerIndex: 1,
        explanation: 'and hanya True jika kedua kondisi True.'
      },
      {
        question: 'Apa hasil dari True or False?',
        options: ['True', 'False', 'None', 'Error'],
        answerIndex: 0,
        explanation: 'or bernilai True jika minimal satu kondisi True.'
      },
      {
        question: 'Apa hasil dari not True?',
        options: ['True', 'False', 'None', 'Error'],
        answerIndex: 1,
        explanation: 'not membalik nilai boolean.'
      },
      {
        question: 'Apa yang menentukan isi blok if di Python?',
        options: ['Kurung kurawal', 'Indentasi', 'Titik koma', 'Keyword end'],
        answerIndex: 1,
        explanation: 'Python memakai indentasi untuk menentukan blok kode.'
      },
      {
        question: 'Kondisi mana yang benar untuk mengecek x berada di antara 1 dan 10?',
        options: ['1 <= x <= 10', '1 <= x and <= 10', 'x between 1 and 10', '1 <== x <== 10'],
        answerIndex: 0,
        explanation: 'Python mendukung chained comparison seperti 1 <= x <= 10.'
      },
      {
        question: 'Apa hasil dari "a" in "cat"?',
        options: ['True', 'False', '"a"', 'Error'],
        answerIndex: 0,
        explanation: 'Huruf a ada di string cat.'
      },
      {
        question: 'Apa hasil dari len("") == 0?',
        options: ['True', 'False', 'None', 'Error'],
        answerIndex: 0,
        explanation: 'String kosong memiliki panjang 0.'
      },
      {
        question: 'Nilai mana yang dianggap falsy di Python?',
        options: ['"hello"', '[1]', '0', 'True'],
        answerIndex: 2,
        explanation: '0 adalah nilai falsy.'
      },
      {
        question: 'Urutan evaluasi yang benar pada if, elif, else adalah?',
        options: ['Semua blok selalu jalan', 'else selalu dicek dulu', 'Python menjalankan blok pertama yang kondisinya benar', 'elif berjalan setelah else'],
        answerIndex: 2,
        explanation: 'Begitu menemukan kondisi True, Python menjalankan blok itu dan melewati cabang lainnya.'
      },
      {
        question: 'Apa hasil dari "yes" if 4 > 2 else "no"?',
        options: ['yes', 'no', 'True', 'Error'],
        answerIndex: 0,
        explanation: 'Ini ternary expression. Karena 4 > 2 benar, hasilnya "yes".'
      },
      {
        question: 'Apa hasil dari (3 > 2) and (2 > 5)?',
        options: ['True', 'False', '3', '2'],
        answerIndex: 1,
        explanation: 'Kondisi kedua False, jadi gabungan and bernilai False.'
      },
      {
        question: 'Apa tujuan guard clause dalam function?',
        options: ['Membuat variable global', 'Keluar lebih awal saat kondisi khusus terpenuhi', 'Menghapus if', 'Mengulang kode'],
        answerIndex: 1,
        explanation: 'Guard clause membantu menangani kasus khusus lebih awal agar alur utama lebih sederhana.'
      },
      {
        question: 'Dalam Python modern, keyword untuk pattern matching adalah?',
        options: ['switch', 'match', 'select', 'choose'],
        answerIndex: 1,
        explanation: 'Python 3.10 memperkenalkan match untuk pattern matching.'
      },
      {
        question: 'Apa manfaat short-circuit pada operator and/or?',
        options: ['Membuat semua kondisi selalu dievaluasi', 'Menghentikan evaluasi saat hasil sudah pasti', 'Mengubah string ke boolean', 'Mengabaikan error syntax'],
        answerIndex: 1,
        explanation: 'Short-circuit membuat Python tidak mengevaluasi kondisi berikutnya jika hasil akhir sudah bisa ditentukan.'
      }
    ]
  },
  {
    id: 'loops-functions',
    title: 'Loops & Functions',
    eyebrow: 'Module 3',
    summary: 'Belajar mengulang instruksi, membuat function, memakai parameter, return, scope, dan teknik loop yang lebih rapi.',
    explanation:
      'Loop digunakan untuk menjalankan instruksi berkali-kali. Function digunakan untuk menyimpan logika dalam satu nama, lalu memanggilnya kapan pun dibutuhkan. Di modul ini kamu belajar for, while, range, break, continue, enumerate, parameter, return, scope, dan recursion dasar.',
    codeExample: `def count_even(numbers):
    total = 0
    for index, number in enumerate(numbers):
        if number % 2 != 0:
            continue
        total += 1
    return total`,
    keyPoints: [
      'Gunakan for untuk mengulang item dan while untuk mengulang selama kondisi benar.',
      'break menghentikan loop, continue melewati iterasi saat ini.',
      'Function membantu membuat kode reusable.',
      'Parameter, return, dan scope menentukan bagaimana data masuk dan keluar dari function.'
    ],
    quiz: [
      {
        question: 'Keyword untuk membuat function di Python adalah?',
        options: ['function', 'def', 'func', 'method'],
        answerIndex: 1,
        explanation: 'Python memakai keyword def untuk mendefinisikan function.'
      },
      {
        question: 'Apa fungsi dari return?',
        options: ['Mengulang loop', 'Menghentikan file', 'Mengembalikan nilai dari function', 'Membuat variable baru'],
        answerIndex: 2,
        explanation: 'return dipakai untuk mengembalikan hasil dari function.'
      },
      {
        question: 'for i in range(3) akan berjalan berapa kali?',
        options: ['2', '3', '4', 'Tidak terbatas'],
        answerIndex: 1,
        explanation: 'range(3) menghasilkan 0, 1, dan 2, jadi loop berjalan 3 kali.'
      },
      {
        question: 'Apa output nilai i terakhir pada for i in range(5)?',
        options: ['3', '4', '5', '6'],
        answerIndex: 1,
        explanation: 'range(5) menghasilkan 0 sampai 4.'
      },
      {
        question: 'Apa hasil list(range(2, 6))?',
        options: ['[2, 3, 4, 5]', '[2, 3, 4, 5, 6]', '[3, 4, 5]', '[6, 5, 4, 3, 2]'],
        answerIndex: 0,
        explanation: 'Batas akhir range tidak ikut disertakan.'
      },
      {
        question: 'Apa hasil list(range(0, 6, 2))?',
        options: ['[0, 1, 2, 3, 4, 5]', '[0, 2, 4]', '[2, 4, 6]', '[0, 2, 4, 6]'],
        answerIndex: 1,
        explanation: 'Step 2 membuat angka naik dua-dua, dan 6 tidak ikut.'
      },
      {
        question: 'Keyword untuk menghentikan loop sepenuhnya adalah?',
        options: ['stop', 'exit', 'break', 'continue'],
        answerIndex: 2,
        explanation: 'break menghentikan loop.'
      },
      {
        question: 'Keyword untuk melewati iterasi saat ini dan lanjut ke iterasi berikutnya adalah?',
        options: ['skip', 'continue', 'pass', 'next'],
        answerIndex: 1,
        explanation: 'continue melewati sisa kode pada iterasi saat ini.'
      },
      {
        question: 'Apa fungsi pass?',
        options: ['Menghentikan loop', 'Placeholder yang tidak melakukan apa-apa', 'Mengembalikan nilai', 'Membuat list'],
        answerIndex: 1,
        explanation: 'pass dipakai sebagai placeholder saat blok kode belum diisi.'
      },
      {
        question: 'Loop while berjalan selama apa?',
        options: ['List tidak kosong saja', 'Kondisi bernilai True', 'Function punya return', 'File masih terbuka'],
        answerIndex: 1,
        explanation: 'while terus berjalan selama kondisinya True.'
      },
      {
        question: 'Apa risiko utama while True tanpa break?',
        options: ['Syntax error', 'Infinite loop', 'Variable hilang', 'Function selalu None'],
        answerIndex: 1,
        explanation: 'Jika tidak ada break atau perubahan kondisi, loop bisa berjalan tanpa henti.'
      },
      {
        question: 'Apa kegunaan enumerate(items)?',
        options: ['Mengurutkan items', 'Memberikan index dan value saat looping', 'Menghapus duplikat', 'Mengubah list ke string'],
        answerIndex: 1,
        explanation: 'enumerate menghasilkan pasangan index dan value.'
      },
      {
        question: 'Apa kegunaan zip(a, b)?',
        options: ['Menggabungkan dua iterable per posisi', 'Mengompres file', 'Mengurutkan dua list', 'Mengubah list ke dictionary selalu'],
        answerIndex: 0,
        explanation: 'zip memasangkan item dari beberapa iterable berdasarkan posisi.'
      },
      {
        question: 'Jika function tidak punya return eksplisit, nilai baliknya adalah?',
        options: ['0', 'False', 'None', 'Error'],
        answerIndex: 2,
        explanation: 'Function Python mengembalikan None jika tidak ada return.'
      },
      {
        question: 'Apa itu parameter pada function?',
        options: ['Nama input yang diterima function', 'Output function', 'Loop di dalam function', 'Nama file Python'],
        answerIndex: 0,
        explanation: 'Parameter adalah nama input yang didefinisikan pada function.'
      },
      {
        question: 'Apa manfaat default parameter?',
        options: ['Membuat parameter wajib selalu diisi', 'Memberi nilai bawaan jika argumen tidak dikirim', 'Menghapus return', 'Membuat variable global'],
        answerIndex: 1,
        explanation: 'Default parameter dipakai saat caller tidak memberikan argumen.'
      },
      {
        question: 'Variable yang dibuat di dalam function biasanya punya scope apa?',
        options: ['Global', 'Local', 'Built-in', 'Module import'],
        answerIndex: 1,
        explanation: 'Variable di dalam function umumnya local untuk function tersebut.'
      },
      {
        question: 'Apa itu recursion?',
        options: ['Function yang memanggil dirinya sendiri', 'Loop tanpa kondisi', 'Variable yang berubah tipe', 'List yang berisi dictionary'],
        answerIndex: 0,
        explanation: 'Recursion terjadi saat function memanggil dirinya sendiri.'
      },
      {
        question: 'Apa yang wajib ada agar recursion tidak berjalan tanpa henti?',
        options: ['Global variable', 'Base case', 'List kosong', 'Import math'],
        answerIndex: 1,
        explanation: 'Base case menghentikan recursion pada kondisi tertentu.'
      },
      {
        question: 'Apa hasil dari [x * 2 for x in range(3)]?',
        options: ['[0, 1, 2]', '[2, 4, 6]', '[0, 2, 4]', '[1, 2, 3]'],
        answerIndex: 2,
        explanation: 'range(3) adalah 0, 1, 2. Dikali 2 menjadi 0, 2, 4.'
      }
    ]
  },
  {
    id: 'lists-dictionaries',
    title: 'Lists & Dictionaries',
    eyebrow: 'Module 4',
    summary: 'Belajar struktur data inti Python: list, dictionary, slicing, mutability, traversal, comprehension, dan lookup.',
    explanation:
      'List menyimpan banyak nilai secara berurutan dan diakses memakai index. Dictionary menyimpan data sebagai pasangan key dan value. Di modul ini kamu belajar operasi list, slicing, mutability, aliasing, method penting, dictionary lookup, iteration, comprehension, dan nested data.',
    codeExample: `numbers = [10, 20, 30]
student = {
    "name": "Sinta",
    "age": 21
}

numbers.append(40)
student["score"] = 95

for key, value in student.items():
    print(key, value)`,
    keyPoints: [
      'Index list dimulai dari 0 dan mendukung negative index.',
      'List bersifat mutable, sehingga isinya bisa diubah.',
      'Dictionary memakai key untuk mengambil value dengan cepat.',
      'Comprehension membantu membuat list atau dictionary dengan ringkas.'
    ],
    quiz: [
      {
        question: 'Cara mengambil elemen pertama dari list nums adalah?',
        options: ['nums[1]', 'nums[0]', 'nums.first()', 'nums{0}'],
        answerIndex: 1,
        explanation: 'Index pertama pada list adalah 0.'
      },
      {
        question: 'Dictionary menyimpan data dalam bentuk apa?',
        options: ['Index saja', 'Key dan value', 'Function dan loop', 'String saja'],
        answerIndex: 1,
        explanation: 'Dictionary menyimpan pasangan key dan value.'
      },
      {
        question: 'Apa hasil student["name"] jika student = {"name": "Raka"}?',
        options: ['"name"', '"Raka"', 'student', 'Error'],
        answerIndex: 1,
        explanation: 'Key "name" menyimpan value "Raka".'
      },
      {
        question: 'Cara mengambil elemen terakhir dari list nums adalah?',
        options: ['nums[last]', 'nums[-1]', 'nums[len]', 'nums[0]'],
        answerIndex: 1,
        explanation: 'Index -1 mengambil elemen terakhir.'
      },
      {
        question: 'Apa hasil dari len([1, 2, 3])?',
        options: ['2', '3', '4', 'Error'],
        answerIndex: 1,
        explanation: 'len() menghitung jumlah item dalam list.'
      },
      {
        question: 'Method untuk menambah item ke akhir list adalah?',
        options: ['add()', 'append()', 'push()', 'insert_end()'],
        answerIndex: 1,
        explanation: 'append() menambahkan item ke akhir list.'
      },
      {
        question: 'Method untuk menghapus dan mengembalikan item terakhir list adalah?',
        options: ['remove()', 'delete()', 'pop()', 'clear()'],
        answerIndex: 2,
        explanation: 'pop() tanpa argumen menghapus dan mengembalikan item terakhir.'
      },
      {
        question: 'Apa hasil dari [1, 2, 3][1:3]?',
        options: ['[1, 2]', '[2, 3]', '[1, 2, 3]', '[3]'],
        answerIndex: 1,
        explanation: 'Slicing [1:3] mengambil index 1 sampai sebelum index 3.'
      },
      {
        question: 'Apa hasil dari [1, 2, 3][::-1]?',
        options: ['[1, 2, 3]', '[3, 2, 1]', '[2]', 'Error'],
        answerIndex: 1,
        explanation: 'Step -1 membalik urutan list.'
      },
      {
        question: 'Apa perbedaan sort() dan sorted()?',
        options: ['sort() membuat list baru, sorted() mengubah langsung', 'sort() mengubah list langsung, sorted() membuat hasil baru', 'Keduanya selalu error', 'Keduanya hanya untuk dictionary'],
        answerIndex: 1,
        explanation: 'list.sort() mengubah list asli, sedangkan sorted() mengembalikan list baru.'
      },
      {
        question: 'Apa hasil dari "a" in {"a": 1, "b": 2}?',
        options: ['True', 'False', '1', 'Error'],
        answerIndex: 0,
        explanation: 'Operator in pada dictionary mengecek keberadaan key.'
      },
      {
        question: 'Cara aman mengambil value key "age" dengan default 0 adalah?',
        options: ['d["age", 0]', 'd.get("age", 0)', 'd.age(0)', 'get(d, "age")'],
        answerIndex: 1,
        explanation: 'dict.get(key, default) mengembalikan default jika key tidak ada.'
      },
      {
        question: 'Method dictionary untuk mengambil pasangan key dan value saat looping adalah?',
        options: ['keys()', 'values()', 'items()', 'pairs()'],
        answerIndex: 2,
        explanation: 'items() menghasilkan pasangan key dan value.'
      },
      {
        question: 'Apa hasil dari list({"a": 1, "b": 2}.keys())?',
        options: ['[1, 2]', '["a", "b"]', '[("a", 1), ("b", 2)]', 'Error'],
        answerIndex: 1,
        explanation: 'keys() mengambil daftar key dictionary.'
      },
      {
        question: 'Apa arti list bersifat mutable?',
        options: ['Tidak bisa diubah', 'Bisa diubah setelah dibuat', 'Selalu terurut otomatis', 'Hanya bisa berisi angka'],
        answerIndex: 1,
        explanation: 'Mutable berarti isi object bisa diubah setelah dibuat.'
      },
      {
        question: 'Jika a = [1, 2] lalu b = a dan b.append(3), apa nilai a?',
        options: ['[1, 2]', '[1, 2, 3]', '[3]', 'Error'],
        answerIndex: 1,
        explanation: 'b dan a menunjuk list yang sama, jadi perubahan lewat b terlihat pada a.'
      },
      {
        question: 'Cara membuat shallow copy list nums adalah?',
        options: ['copy nums', 'nums[:]', 'nums.same()', 'clone(nums, deep=True)'],
        answerIndex: 1,
        explanation: 'nums[:] membuat shallow copy dari list.'
      },
      {
        question: 'Apa hasil dari [x for x in [1, 2, 3, 4] if x % 2 == 0]?',
        options: ['[1, 3]', '[2, 4]', '[1, 2, 3, 4]', '[]'],
        answerIndex: 1,
        explanation: 'Kondisi x % 2 == 0 hanya memilih angka genap.'
      },
      {
        question: 'Apa hasil dari {x: x * x for x in [1, 2, 3]}?',
        options: ['[1, 4, 9]', '{1: 1, 2: 4, 3: 9}', '{"x": 9}', 'Error'],
        answerIndex: 1,
        explanation: 'Dictionary comprehension ini membuat key x dan value kuadratnya.'
      },
      {
        question: 'Struktur data mana yang paling cocok untuk menghitung frekuensi kata?',
        options: ['String', 'Integer', 'Dictionary', 'Boolean'],
        answerIndex: 2,
        explanation: 'Dictionary cocok untuk memetakan kata ke jumlah kemunculannya.'
      }
    ]
  }
]
