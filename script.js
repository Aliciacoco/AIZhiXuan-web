// 初始化 Lucide 图标
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initPriorityMajorPage();
});

// A. 收藏高亮逻辑
function toggleFavorite(btn) {
    // 找到按钮内部的 SVG 图标
    const icon = btn.querySelector('svg');

    // 检查当前是否已经高亮（通过判断是否有 fill 类名）
    const isFilled = icon.classList.contains('fill-amber-400');

    if (isFilled) {
        // 取消高亮：移除填充色，恢复边框色
        icon.classList.remove('fill-amber-400', 'text-amber-400');
    } else {
        // 激活高亮：增加金色填充和金色边框
        icon.classList.add('fill-amber-400', 'text-amber-400');
    }
}

// B. 快速触达弹窗显示逻辑
function openAIContactModal(name, score, major) {
    // 确保弹窗 ID 对应
    const modal = document.getElementById('aiContactModal');

    // 更新弹窗里的文字内容
    document.getElementById('modalTargetName').innerText = name;
    document.getElementById('smsContent').innerText =
        `【XX大学招生组】${name}同学你好，高考${score}分的预估成绩极具竞争力！了解到你首选意向是${major}，我校该专业保研率高、就业面广。针对你关心的科研平台与培养模式，我们已准备了专项资料，期待放榜后第一时间与你电联锁定名额。`;

    // 显示弹窗：将 hidden 替换为 flex 居中显示
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// C. 关闭弹窗
function closeAIModal() {
    const modal = document.getElementById('aiContactModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// 侧边栏相关
let isExpanded = true;

function updateNavStyles(pageId) {
    const navIds = ['nav-dashboard', 'nav-studentTable', 'nav-aiReport', 'nav-priorityMajor', 'nav-userInfo'];

    navIds.forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;

        if (id === 'nav-' + pageId) {
            // 激活状态：清空所有类名，重新赋予激活样式
            btn.className = "nav-item flex items-center w-full h-12 px-3 rounded-xl transition-all bg-blue-600 text-white shadow-lg shadow-blue-100";
            
            // 对于nav-userInfo，需要将内部文本改成白色
            if (id === 'nav-userInfo') {
                const textDivs = btn.querySelectorAll('.sidebar-content > div');
                textDivs.forEach(div => {
                    div.classList.remove('text-slate-600', 'text-slate-400');
                    div.classList.add('text-white');
                });
            }
        } else {
            // 非激活状态：恢复默认的浅色悬停样式
            btn.className = "nav-item flex items-center w-full h-12 px-3 rounded-xl transition-all text-slate-400 hover:bg-slate-50 hover:text-slate-600";
            
            // 对于nav-userInfo的非激活状态，恢复颜色
            if (id === 'nav-userInfo') {
                const firstDiv = btn.querySelector('.sidebar-content > div:nth-child(1)');
                const secondDiv = btn.querySelector('.sidebar-content > div:nth-child(2)');
                if (firstDiv) {
                    firstDiv.classList.remove('text-white');
                    firstDiv.classList.add('text-slate-600');
                }
                if (secondDiv) {
                    secondDiv.classList.remove('text-white');
                    secondDiv.classList.add('text-slate-400');
                }
            }
        }
    });
}

// 页面切换函数
function switchPage(pageId) {
    updateNavStyles(pageId);

    // 隐藏所有主页面内容
    const pages = ['page-dashboard', 'page-studentTable', 'page-aiReport', 'page-priorityMajor', 'page-userInfo'];
    pages.forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });

    // 显示当前选中的页面
    document.getElementById('page-' + pageId).classList.remove('hidden');

    // 更新侧边栏按钮样式
    const navIds = ['nav-dashboard', 'nav-studentTable', 'nav-aiReport', 'nav-priorityMajor', 'nav-userInfo'];
    navIds.forEach(id => {
        const btn = document.getElementById(id);
        if (id === 'nav-' + pageId) {
            btn.classList.add('bg-blue-50', 'text-blue-600');
            btn.classList.remove('text-slate-400');
        } else {
            btn.classList.remove('bg-blue-50', 'text-blue-600');
            btn.classList.add('text-slate-400');
        }
    });

    // 关键：切换页面后需要重绘 ECharts 和 Chart.js，否则隐藏页面的 Canvas 可能会高度塌陷
    if (pageId === 'dashboard') {
        if (typeof myChart !== 'undefined') myChart.resize();
        // 调整词云图表大小
        const wordDom = document.getElementById('keywordCloudChart');
        const wordInstance = wordDom && echarts.getInstanceByDom(wordDom);
        if (wordInstance) wordInstance.resize();
        // 调整来源环图大小
        const srcDom = document.getElementById('sourceChart');
        const srcInst = srcDom && echarts.getInstanceByDom(srcDom);
        if (srcInst) srcInst.resize();
    }

    if (pageId === 'aiReport') {
        // 使用 setTimeout 是为了确保 hidden 类名移除后 Canvas 拥有正确的宽度
        setTimeout(() => {
            renderInterestChart('reportInterestChart');
            renderGapChart('reportGapChart');
            renderQualityChart('reportQualityChart');
            renderMapChart('reportRegionMap'); // 渲染地图
        }, 150);
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const contents = document.querySelectorAll('.sidebar-content');
    const toggleIcon = document.getElementById('toggleIcon');

    if (isExpanded) {
        sidebar.classList.replace('w-56', 'w-20');
        contents.forEach(c => {
            c.classList.add('opacity-0', 'pointer-events-none');
            setTimeout(() => { if (!isExpanded) c.classList.add('hidden') }, 200);
        });
        toggleIcon.innerText = '❯';
    } else {
        sidebar.classList.replace('w-20', 'w-56');
        contents.forEach(c => {
            c.classList.remove('hidden');
            setTimeout(() => c.classList.remove('opacity-0', 'pointer-events-none'), 50);
        });
        toggleIcon.innerText = '❮';
    }
    isExpanded = !isExpanded;
    setTimeout(() => { if (myChart) myChart.resize(); }, 350);
}

function setActive(el, pageId) {
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.remove('text-blue-600', 'bg-blue-50');
        btn.classList.add('text-slate-400');
    });

    el.classList.add('text-blue-600', 'bg-blue-50');
    el.classList.remove('text-slate-400');
}

/**
 * 页面切换交互逻辑 (通用优化版)
 * @param {string} pageId - 页面名称 (如 'dashboard', 'studentTable', 'studentDetail')
 */
function showPage(pageId) {
    // 1. 查找并隐藏所有以 "page-" 开头的 main 元素
    // 这样以后新增 'page-setting' 等页面时，不需要回来改代码
    const allPages = document.querySelectorAll('main[id^="page-"]');
    allPages.forEach(page => page.classList.add('hidden'));

    // 2. 显示目标页面
    const targetPage = document.getElementById('page-' + pageId);
    if (targetPage) {
        targetPage.classList.remove('hidden');

        // 3. 关键修复：如果是报告页，等它显示后再渲染地图
        if (pageId === 'aiReport') {
            // 使用 setTimeout 确保 hidden 类移除、DOM 宽高生效后再初始化
            setTimeout(() => {
                renderMapChart('reportRegionMap');
            }, 200); 
        }
    }

    // 3. 更新侧边栏导航状态
    // 注意：详情页 'studentDetail' 通常没有对应的导航按钮，所以需要防错处理
    const allNavs = document.querySelectorAll('nav [id^="nav-"]');
    allNavs.forEach(nav => {
        const isCurrent = nav.id === 'nav-' + pageId;
        
        if (isCurrent) {
            nav.classList.add('bg-blue-600', 'text-white');
            nav.classList.remove('hover:bg-slate-800', 'text-slate-400');
        } else {
            nav.classList.remove('bg-blue-600', 'text-white');
            nav.classList.add('hover:bg-slate-800', 'text-slate-400');
        }
    });

    // 4. 特殊处理：如果是详情页，高亮“学生总表”的导航，因为详情属于总表的二级页面
    if (pageId === 'studentDetail') {
        const studentTableNav = document.getElementById('nav-studentTable');
        if (studentTableNav) {
            studentTableNav.classList.add('bg-blue-600', 'text-white');
        }
    }
}

// 弹窗逻辑
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

/**
 * 切换对话详情的显示/隐藏
 * @param {number|string} id - 对话卡片的唯一标识
 */
function toggleChatDetail(id) {
    // 1. 定位到对话原文的容器
    const detail = document.getElementById(`chat-detail-${id}`);
    if (!detail) return;

    // 2. 切换 'hidden' 类来控制显示或隐藏
    const isHidden = detail.classList.contains('hidden');
    
    if (isHidden) {
        detail.classList.remove('hidden');
        // 增加一个微小的淡入动画效果（如果你使用了 Tailwind 的 animate-in）
        detail.classList.add('animate-in', 'fade-in', 'duration-300');
    } else {
        detail.classList.add('hidden');
    }

    // 3. 动态更新按钮文字，给用户明确的反向操作提示
    // 注意：这里假设按钮是详情容器的上一个兄弟元素的最后一个子元素
    const btn = detail.nextElementSibling; // 对应代码中按钮在详情下方的情况
    if (btn && btn.tagName === 'BUTTON') {
        btn.innerText = isHidden ? '收起对话原文 ↑' : '展开对话原文 ↓';
    }
}

// ============ 优先推送专业配置模块 ============

// 专业列表数据
const majorList = [
    '计算机科学与技术',
    '人工智能',
    '软件工程',
    '信息安全',
    '电子信息工程',
    '通信工程',
    '机械工程',
    '电气工程及其自动化',
    '土木工程',
    '建筑学',
    '化学工程与工艺',
    '材料科学与工程',
    '生物医学工程',
    '医学',
    '临床医学',
    '护理学'
];

// 存储用户选择的专业
let selectedMajors = [];

// 初始化优先推送专业页面
function initPriorityMajorPage() {
    const container = document.getElementById('majorTagsContainer');
    if (!container) return;

    // 清空容器
    container.innerHTML = '';

    // 动态生成专业标签
    majorList.forEach(major => {
        const tagDiv = document.createElement('div');
        tagDiv.className = 'major-tag p-4 rounded-xl border-2 border-slate-200 cursor-pointer transition-all duration-200 hover:border-slate-300 hover:shadow-md bg-white text-center flex items-center justify-center';
        tagDiv.innerHTML = `<span class="font-semibold text-slate-700 text-sm">${major}</span>`;
        tagDiv.dataset.major = major;
        
        // 点击事件处理
        tagDiv.addEventListener('click', () => toggleMajorSelection(major, tagDiv));
        
        container.appendChild(tagDiv);
    });
}

// 切换专业选择状态
function toggleMajorSelection(major, element) {
    const index = selectedMajors.indexOf(major);

    if (index > -1) {
        // 已选中，取消选择
        selectedMajors.splice(index, 1);
        element.classList.remove('bg-blue-50', 'border-blue-500', 'shadow-lg', 'shadow-blue-100');
        element.classList.add('bg-white', 'border-slate-200');
    } else {
        // 未选中，判断是否可以继续选择
        if (selectedMajors.length < 5) {
            selectedMajors.push(major);
            element.classList.remove('bg-white', 'border-slate-200');
            element.classList.add('bg-blue-50', 'border-blue-500', 'shadow-lg', 'shadow-blue-100');
        } else {
            // 已达到最大数量，显示提示
            alert('最多只能选择 5 个专业');
            return;
        }
    }

    // 更新显示
    updateSelectedDisplay();
}

// 更新已选专业显示
function updateSelectedDisplay() {
    const displayContainer = document.getElementById('selectedMajorsDisplay');
    const countSpan = document.getElementById('selectedCount');

    countSpan.innerText = selectedMajors.length;

    if (selectedMajors.length === 0) {
        displayContainer.innerHTML = '<span class="text-slate-400 text-sm">暂无选择</span>';
    } else {
        displayContainer.innerHTML = selectedMajors.map(major => 
            `<span class="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold text-sm flex items-center space-x-2">
                <span>${major}</span>
                <button onclick="removeMajor('${major}')" class="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
            </span>`
        ).join('');
    }
}

// 移除已选专业
function removeMajor(major) {
    const index = selectedMajors.indexOf(major);
    if (index > -1) {
        selectedMajors.splice(index, 1);
        
        // 更新对应的标签样式
        const tagElement = document.querySelector(`[data-major="${major}"]`);
        if (tagElement) {
            tagElement.classList.remove('bg-blue-50', 'border-blue-500', 'shadow-lg', 'shadow-blue-100');
            tagElement.classList.add('bg-white', 'border-slate-200');
        }
        
        updateSelectedDisplay();
    }
}

// 重置选择
function resetMajorSelection() {
    selectedMajors = [];

    // 重置所有标签样式
    document.querySelectorAll('.major-tag').forEach(tag => {
        tag.classList.remove('bg-blue-50', 'border-blue-500', 'shadow-lg', 'shadow-blue-100');
        tag.classList.add('bg-white', 'border-slate-200');
    });

    updateSelectedDisplay();
}

// 保存配置
function saveMajorSelection() {
    if (selectedMajors.length === 0) {
        alert('请至少选择一个专业');
        return;
    }

    // 显示成功提示
    alert(`成功保存！已选择以下 ${selectedMajors.length} 个优先推送专业：\n\n${selectedMajors.join('\n')}`);

    // 这里可以添加 API 调用来保存数据到后端
    console.log('已保存的专业列表:', selectedMajors);
}

// ============ 专业兴趣热度图表省份切换模块 ============

// 首页专业兴趣热度图表 - 省份切换处理
function onInterestProvinceChange(province) {
    renderInterestChart('interestChart', province);
}

// 报告页专业兴趣热度图表 - 省份切换处理
function onReportInterestProvinceChange(province) {
    renderInterestChart('reportInterestChart', province);
}

// ============ 退出登录模块 ============

function logout() {
    if (confirm('确定要退出登录吗？')) {
        alert('已安全退出登录，感谢使用 AI 智选系统！');
        // 这里可以添加实际的登出逻辑，如清除 localStorage、跳转到登录页等
        console.log('用户已退出登录');
        // 示例：window.location.href = '/login';
    }
}

