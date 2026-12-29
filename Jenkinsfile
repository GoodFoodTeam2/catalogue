pipeline {
  agent any
  environment { npm_config_cache = "${WORKSPACE}/.npm" }
  stages {
    stage('Qualité et tests') {
      agent { docker { image 'node:22'; reuseNode true } }
      steps {
        sh 'npm ci'
        sh 'npm run lint'
        sh 'npm run format:check'
        sh 'npm run test:cov'
      }
    }
    stage('Intégration') {
      environment {
        DB_HOST = 'db'
        DB_PORT = '5432'
        DB_USER = 'catalogue'
        DB_PASSWORD = 'catalogue'
        DB_NAME = 'catalogue'
        JWT_SIGNING_KEY = 'ci-signing-key-ci-signing-key-0123456789'
      }
      steps {
        script {
          docker.image('postgres:17-alpine').withRun('-e POSTGRES_USER=catalogue -e POSTGRES_PASSWORD=catalogue -e POSTGRES_DB=catalogue') { db ->
            timeout(time: 1, unit: 'MINUTES') {
              sh "until docker exec ${db.id} pg_isready -h 127.0.0.1 -U catalogue; do sleep 1; done"
            }
            docker.image('node:22').inside("--link ${db.id}:db") {
              sh 'npm run migration:run'
              sh 'npm run seed'
              sh 'npm run test:integration'
            }
          }
        }
      }
    }
    stage('Audit et build') {
      agent { docker { image 'node:22'; reuseNode true } }
      steps {
        sh 'npm audit --audit-level=high'
        sh 'npm run build'
      }
    }
  }
  post {
    always {
      recordCoverage(tools: [[parser: 'LCOV', pattern: 'coverage/lcov.info']])
    }
  }
}