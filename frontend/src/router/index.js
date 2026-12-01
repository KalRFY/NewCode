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
      path: '/learn/python',
      name: 'python-course',
      component: PythonCourse
    },
    {
      path: '/learn/python-basics',
      name: 'python-basics',
      component: PythonBasics
    },
    {
      path: '/learn/javascript-basics',
      name: 'javascript-basics',
      component: JavaScriptBasics
    },
    {
      path: '/learn/nodejs-basics',
      name: 'nodejs-basics',
      component: NodeJsBasics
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
