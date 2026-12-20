import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Problem from '../views/Problem.vue'
import Profile from '../views/Profile.vue'
import Learn from '../views/Learn.vue'
import PythonCourse from '../views/PythonCourse.vue'
import PythonBasics from '../views/PythonBasics.vue'
import JavaScriptBasics from '../views/JavaScriptBasics.vue'
import NodeJsBasics from '../views/NodeJsBasics.vue'
import Modules from '../views/Modules.vue'
import ModuleDetail from '../views/ModuleDetail.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'landing',
      meta: { title: 'Belajar ngoding sampai lolos', landing: true },
      // Dimuat terpisah supaya halaman aplikasi tidak ikut berat
      component: () => import('../views/Landing.vue')
    },
    {
      path: '/dojo',
      name: 'home',
      meta: { title: 'Dojo Arena' },
      component: Home
    },
    {
      path: '/kata/:id',
      name: 'problem',
      meta: { title: 'Kata Training', back: '/modules', focus: true },
      component: Problem
    },
    {
      path: '/profile',
      name: 'profile',
      meta: { title: 'Profile' },
      component: Profile
    },
    {
      path: '/learn',
      name: 'learn',
      meta: { title: 'Language Tracks' },
      component: Learn
    },
    {
      path: '/learn/python',
      name: 'python-course',
      meta: { title: 'Python Course', back: '/learn' },
      component: PythonCourse
    },
    {
      path: '/learn/python-basics',
      name: 'python-basics',
      meta: { title: 'Python Basics', back: '/learn' },
      component: PythonBasics
    },
    {
      path: '/learn/javascript-basics',
      name: 'javascript-basics',
      meta: { title: 'JavaScript Basics', back: '/learn' },
      component: JavaScriptBasics
    },
    {
      path: '/learn/nodejs-basics',
      name: 'nodejs-basics',
      meta: { title: 'Node.js Basics', back: '/learn' },
      component: NodeJsBasics
    },
    {
      path: '/modules',
      name: 'modules',
      meta: { title: 'Learning Modules' },
      component: Modules
    },
    {
      path: '/modules/:id',
      name: 'module-detail',
      meta: { title: 'Module', back: '/modules' },
      component: ModuleDetail
    }
  ]
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · NewCode` : 'NewCode'
})

export default router
