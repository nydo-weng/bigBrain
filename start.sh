#!/bin/bash

# BigBrain 项目启动脚本
# 用于在 Mac 上同时启动前端和后端服务

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
BACKEND_DIR="$PROJECT_ROOT/backend"

# 日志文件
LOG_FILE="$PROJECT_ROOT/startup.log"

# 清理函数
cleanup() {
    echo -e "\n${YELLOW}正在停止服务...${NC}"
    # 杀死所有相关的 Node.js 进程
    pkill -f "vite"
    pkill -f "nodemon"
    pkill -f "node.*server.js"
    echo -e "${GREEN}服务已停止${NC}"
    exit 0
}

# 设置信号处理
trap cleanup SIGINT SIGTERM

# 打印带颜色的消息
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# 检查命令是否存在
check_command() {
    if ! command -v $1 &> /dev/null; then
        print_message $RED "错误: $1 未安装或不在 PATH 中"
        exit 1
    fi
}

# 检查端口是否被占用
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        print_message $YELLOW "警告: 端口 $port 已被占用"
        return 1
    fi
    return 0
}

# 等待服务启动
wait_for_service() {
    local url=$1
    local service_name=$2
    local max_attempts=30
    local attempt=0
    
    print_message $BLUE "等待 $service_name 启动..."
    
    while [ $attempt -lt $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            print_message $GREEN "$service_name 已启动!"
            return 0
        fi
        sleep 1
        ((attempt++))
    done
    
    print_message $RED "$service_name 启动超时"
    return 1
}

# 主函数
main() {
    print_message $BLUE "🚀 启动 BigBrain 项目..."
    print_message $BLUE "项目根目录: $PROJECT_ROOT"
    
    # 清空日志文件
    > "$LOG_FILE"
    
    # 检查必要的命令
    print_message $BLUE "检查依赖..."
    check_command "node"
    check_command "npm"
    
    # 检查端口
    print_message $BLUE "检查端口可用性..."
    check_port 3000  # 前端端口
    check_port 5005  # 后端端口
    
    # 检查依赖是否已安装
    if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
        print_message $YELLOW "前端依赖未安装，正在安装..."
        cd "$FRONTEND_DIR"
        npm install
        if [ $? -ne 0 ]; then
            print_message $RED "前端依赖安装失败"
            exit 1
        fi
    fi
    
    if [ ! -d "$BACKEND_DIR/node_modules" ]; then
        print_message $YELLOW "后端依赖未安装，正在安装..."
        cd "$BACKEND_DIR"
        npm install
        if [ $? -ne 0 ]; then
            print_message $RED "后端依赖安装失败"
            exit 1
        fi
    fi
    
    # 启动后端服务
    print_message $BLUE "启动后端服务..."
    cd "$BACKEND_DIR"
    npm start > "$LOG_FILE" 2>&1 &
    BACKEND_PID=$!
    
    # 等待后端启动
    if wait_for_service "http://localhost:5005" "后端服务"; then
        print_message $GREEN "✅ 后端服务运行在 http://localhost:5005"
    else
        print_message $RED "❌ 后端服务启动失败"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
    
    # 启动前端服务
    print_message $BLUE "启动前端服务..."
    cd "$FRONTEND_DIR"
    npm run dev > "$LOG_FILE" 2>&1 &
    FRONTEND_PID=$!
    
    # 等待前端启动
    if wait_for_service "http://localhost:3000" "前端服务"; then
        print_message $GREEN "✅ 前端服务运行在 http://localhost:3000"
    else
        print_message $RED "❌ 前端服务启动失败"
        kill $FRONTEND_PID 2>/dev/null
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
    
    # 显示成功信息
    echo ""
    print_message $GREEN "🎉 BigBrain 项目启动成功!"
    echo ""
    print_message $BLUE "📱 前端地址: http://localhost:3000"
    print_message $BLUE "🔧 后端地址: http://localhost:5005"
    print_message $BLUE "📋 API 文档: http://localhost:5005/api-docs"
    echo ""
    print_message $YELLOW "按 Ctrl+C 停止所有服务"
    print_message $YELLOW "日志文件: $LOG_FILE"
    echo ""
    
    # 保持脚本运行
    while true; do
        sleep 1
        # 检查进程是否还在运行
        if ! kill -0 $BACKEND_PID 2>/dev/null; then
            print_message $RED "后端服务意外停止"
            break
        fi
        if ! kill -0 $FRONTEND_PID 2>/dev/null; then
            print_message $RED "前端服务意外停止"
            break
        fi
    done
}

# 运行主函数
main "$@"
