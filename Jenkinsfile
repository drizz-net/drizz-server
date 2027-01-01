pipeline {
  agent any

  tools {
    nodejs 'NodeJs 22'
  }

  stages {
    stage('Install') {
      steps {
        sh 'corepack enable'
        sh 'corepack prepare pnpm@11.29.1 --activate'
        sh 'pnpm install --frozen-lockfile'
      }
    }

    stage('Test') {
      steps {
        sh 'pnpm test'
      }
    }

    stage('Types') {
      steps {
        sh 'pnpm types'
      }
    }

    stage('Build') {
      steps {
        sh 'pnpm build'
      }
    }
  }
}
