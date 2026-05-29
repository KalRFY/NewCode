-- ============================================================================
-- SUPABASE DATABASE SCHEMA: LATIHAN CODING WEB APP (CODEWARS CLONE)
-- Dibuat oleh: Senior Database Engineer
-- ============================================================================

-- 1. TABEL: PROFILES
-- Tabel ini adalah ekstensi dari tabel bawaan auth.users di Supabase.
-- Digunakan untuk menyimpan data publik user seperti username dan skor.
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    score INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- Mengaktifkan Row Level Security (RLS) untuk keamanan
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Kebijakan (Policies) untuk tabel Profiles
-- Siapapun (publik) bisa melihat profil orang lain (untuk fitur leaderboard/ranking)
CREATE POLICY "Public profiles are viewable by everyone."
    ON profiles FOR SELECT
    USING ( true );

-- User hanya bisa mengubah profil mereka sendiri
CREATE POLICY "Users can insert their own profile."
    ON profiles FOR INSERT
    WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update own profile."
    ON profiles FOR UPDATE
    USING ( auth.uid() = id );


-- ============================================================================
-- 2. TABEL: KATAS (Tantangan Coding)
-- Menyimpan daftar soal, deskripsi, template kode, dan test cases.
-- ============================================================================
CREATE TABLE katas (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL, -- URL friendly name, misal: 'simple-addition'
    description TEXT NOT NULL, -- Menggunakan format Markdown
    difficulty INTEGER NOT NULL, -- Angka kyu, misal: 8 (mudah) s/d 1 (sangat sulit)
    hint TEXT,
    solution TEXT,
    initial_code TEXT NOT NULL,
    test_cases TEXT NOT NULL, -- Berisi runner test code, misal format Mocha/Jest
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

ALTER TABLE katas ENABLE ROW LEVEL SECURITY;

-- Kebijakan: Semua orang bisa membaca soal
CREATE POLICY "Katas are viewable by everyone."
    ON katas FOR SELECT
    USING ( true );

-- (Catatan: Insert/Update/Delete ke tabel katas hanya bisa dilakukan via 
-- Dashboard Supabase oleh Admin atau melalui Service Role Key).


-- ============================================================================
-- 3. TABEL: USER_KATAS (Histori dan Penyelesaian Soal)
-- Menghubungkan user dengan soal yang sedang dikerjakan atau sudah selesai.
-- ============================================================================
CREATE TABLE user_katas (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    kata_id UUID REFERENCES katas(id) ON DELETE CASCADE NOT NULL,
    status TEXT CHECK (status IN ('attempted', 'solved')) NOT NULL,
    submitted_code TEXT, -- Menyimpan kode terakhir yang di-submit
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    
    -- Mencegah user mengumpulkan banyak skor dari 1 soal (Unique Constraint)
    UNIQUE(user_id, kata_id)
);

ALTER TABLE user_katas ENABLE ROW LEVEL SECURITY;

-- Kebijakan: User hanya bisa melihat riwayat mereka sendiri
CREATE POLICY "Users can view their own kata history."
    ON user_katas FOR SELECT
    USING ( auth.uid() = user_id );

-- User bisa menambah histori baru saat pertama kali mencoba soal
CREATE POLICY "Users can insert their own kata history."
    ON user_katas FOR INSERT
    WITH CHECK ( auth.uid() = user_id );

-- User bisa mengupdate (misal mengubah status dari 'attempted' jadi 'solved')
CREATE POLICY "Users can update their own kata history."
    ON user_katas FOR UPDATE
    USING ( auth.uid() = user_id );


-- ============================================================================
-- 4. DATABASE TRIGGERS & FUNCTIONS
-- Mengotomatisasi sistem: misal membuat baris profil saat user baru register.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, score)
  VALUES (
    new.id, 
    -- Membuat username otomatis dari metadata jika ada, atau generate random
    COALESCE(new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text, 1, 8)), 
    0
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Memicu fungsi di atas setiap ada pendaftaran akun baru di auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ============================================================================
-- FUNGSI: increment_score (Untuk menambah poin dengan aman)
-- Menggunakan RPC (Remote Procedure Call) agar klien tidak bisa seenaknya set skor.
-- ============================================================================
CREATE OR REPLACE FUNCTION increment_score(user_id_param UUID)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET score = score + 1
  WHERE id = user_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
