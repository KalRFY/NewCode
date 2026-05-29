import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Problem from '../views/Problem.vue'
import Profile from '../views/Profile.vue'
import Learn from '../views/Learn.vue'
import Modules from '../views/Modules.vue'
import ModuleDetail from '../views/ModuleDetail.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/kata/:id',
      name: 'problem',
      component: Problem
    },
    {
      path: '/profile',
      name: 'profile',
      component: Profile
    },
    {
      path: '/learn',
      name: 'learn',
      component: Learn
    },
    {
      path: '/modules',
      name: 'modules',
      component: Modules
    },
    {
      path: '/modules/:id',
      name: 'module-detail',
      component: ModuleDetail
    }
  ]
})

export default router
