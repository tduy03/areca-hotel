pipeline {
    agent any

    environment {
        HARBOR_URL         = 'harbor.ninhbinhic.vn:8089'
        HARBOR_PROJECT     = 'areca-hotel'
        FRONTEND_IMAGE     = 'frontend'
        FRONTEND_FULL      = "${HARBOR_URL}/${HARBOR_PROJECT}/${FRONTEND_IMAGE}"
        DEPLOY_DIR         = '/opt/areca-hotel'
        APP_DIR            = 'frontend-hotel'
        FRONTEND_SERVICE   = 'frontend'
        CONTAINER_NAME     = 'areca-hotel-frontend'
        DOCKER_BUILDKIT    = '1'
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
        timestamps()
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.GIT_COMMIT_SHORT = sh(
                        script: "git rev-parse --short HEAD",
                        returnStdout: true
                    ).trim()
                    env.IMAGE_TAG = env.GIT_COMMIT_SHORT
                    echo "🔖 Git Commit / Image Tag: ${env.IMAGE_TAG}"
                }
            }
        }

        stage('Sync Code') {
            steps {
                echo "📂 Sync code → ${DEPLOY_DIR}/${APP_DIR}/"
                sh """
                    mkdir -p ${DEPLOY_DIR}/${APP_DIR}
                    rsync -av --delete \
                        --exclude='.git/' \
                        --exclude='node_modules/' \
                        --exclude='dist/' \
                        ${WORKSPACE}/ ${DEPLOY_DIR}/${APP_DIR}/
                """
            }
        }

        stage('Build Docker Image') {
            steps {
                echo "🔨 Build image: Frontend..."
                sh """
                    export DOCKER_BUILDKIT=1
                    cd ${DEPLOY_DIR}

                    docker build \
                        -f ./${APP_DIR}/Dockerfile \
                        --build-arg VITE_APP_API_DNS="https://backend-areca.ninhbinhic.vn/" \
                        -t ${FRONTEND_FULL}:${env.IMAGE_TAG} \
                        -t ${FRONTEND_FULL}:latest \
                        ./${APP_DIR}/
                """
            }
        }

        stage('Push to Harbor') {
            steps {
                echo "📤 Push image Frontend lên Harbor..."
                withCredentials([usernamePassword(
                    credentialsId: 'harbor-credentials',
                    usernameVariable: 'H_USER',
                    passwordVariable: 'H_PASS'
                )]) {
                    sh """
                        echo "\$H_PASS" | docker login ${HARBOR_URL} \
                            -u "\$H_USER" --password-stdin
                        docker push ${FRONTEND_FULL}:${env.IMAGE_TAG}
                        docker push ${FRONTEND_FULL}:latest
                    """
                }
            }
        }

        stage('Deploy') {
            steps {
                echo "🚀 Pull từ Harbor và Deploy Frontend..."
                withCredentials([usernamePassword(
                    credentialsId: 'harbor-credentials',
                    usernameVariable: 'H_USER',
                    passwordVariable: 'H_PASS'
                )]) {
                    sh """
                        echo "\$H_PASS" | docker login ${HARBOR_URL} \
                            -u "\$H_USER" --password-stdin

                        # BẮT BUỘC PULL ĐỂ KIỂM CHỨNG IMAGE TRÊN HARBOR SỐNG 100%
                        docker pull ${FRONTEND_FULL}:${env.IMAGE_TAG}

                        cd ${DEPLOY_DIR}
                        FRONTEND_IMAGE=${FRONTEND_FULL}:${env.IMAGE_TAG} \
                        docker-compose up -d --no-deps --no-build --force-recreate ${FRONTEND_SERVICE}
                    """
                }
            }
        }

        stage('Health Check') {
            steps {
                script {
                    echo "🏥 Chờ Nginx/Frontend khởi động (10s)..."
                    sleep(time: 10, unit: 'SECONDS')
                    def status = sh(
                        script: "curl -sf -L --max-time 10 http://localhost:3005/ > /dev/null && echo OK || echo FAIL",
                        returnStdout: true
                    ).trim()
                    echo "Frontend health: ${status}"
                    if (status == 'FAIL') {
                        sh "docker logs ${CONTAINER_NAME} --tail=50 || true"
                        error("❌ Frontend không phản hồi!")
                    } else {
                        echo "✅ Frontend health check passed (HTTP 200 OK)!"
                    }
                }
            }
        }

        stage('Cleanup') {
            steps {
                sh """
                    docker images ${FRONTEND_FULL} --format "{{.ID}}" | tail -n +4 | xargs -r docker rmi || true
                    docker image prune -f || true
                """
            }
        }
    }

    post {
        success {
            echo "✅ Areca-HOTEL FRONTEND DEPLOY THÀNH CÔNG! Build #${env.BUILD_NUMBER} | Image: ${FRONTEND_FULL}:${env.IMAGE_TAG}"
        }
        failure {
            echo "❌ Areca-HOTEL Frontend deploy thất bại! Build #${env.BUILD_NUMBER}"
            sh "docker logs ${CONTAINER_NAME} --tail=50 || true"
        }
        always {
            cleanWs(cleanWhenSuccess: true, cleanWhenFailure: false)
        }
    }
}
