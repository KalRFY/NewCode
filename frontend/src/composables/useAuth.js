import { ref, computed } from 'vue'
import { supabase } from '../supabase'

export const currentUser = ref(null)
export const userProfile = ref(null)
export const userSolvedCount = ref(0)
export const isLoadingAuth = ref(true)

export const computedRank = computed(() => {
  const s = userSolvedCount.value
  if (s >= 50) return '5 kyu'
  if (s >= 30) return '6 kyu'
  if (s >= 15) return '7 kyu'
  if (s >= 5) return '8 kyu'
  return '9 kyu'
})

export const rankNumeric = computed(() => {
  const s = userSolvedCount.value
  if (s >= 50) return 5
  if (s >= 30) return 6
  if (s >= 15) return 7
  if (s >= 5) return 8
  return 9
})

export const fetchProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
      
    if (error) throw error
    userProfile.value = data

    const { count, error: countError } = await supabase
      .from('user_katas')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'solved')
      
    if (!countError) {
      userSolvedCount.value = count || 0
    }
  } catch (error) {
    console.error('Error fetching profile:', error.message)
  }
}

export const initAuth = () => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    currentUser.value = session?.user || null
    if (currentUser.value) {
      fetchProfile(currentUser.value.id)
    }
    isLoadingAuth.value = false
  })

  supabase.auth.onAuthStateChange((_event, session) => {
    currentUser.value = session?.user || null
    if (currentUser.value) {
      fetchProfile(currentUser.value.id)
    } else {
      userProfile.value = null
      userSolvedCount.value = 0
    }
  })
}

export const signOut = async () => {
  await supabase.auth.signOut()
}
