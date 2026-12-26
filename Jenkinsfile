pipeline {
    agent any

    environment {
        APP_NAME = 'rizdownloader'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build & Deploy Docker Compose') {
            steps {
                sh '''
                    if [ ! -f .env ]; then
                        cp .env.example .env
                    fi
                    docker compose build backend
                    docker compose build frontend
                    docker compose up -d --remove-orphans
                    docker compose restart nginx
                '''
            }
        }

        stage('Health Check') {
            steps {
                sh '''
                    sleep 5
                    docker compose ps
                    curl -f http://127.0.0.1:8090/api/health
                '''
            }
        }
    }

    post {
        always {
            sh 'docker image prune -f'
        }
        success {
            echo 'Deploy RizDownloader berhasil! App berjalan di 127.0.0.1:8090 (rizunduh.devrizqi.my.id).'
        }
    }
}
