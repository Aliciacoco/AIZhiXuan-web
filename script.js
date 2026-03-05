// 当前正在查看的学生信息（用于详情页跟进）
let currentStudentName = '';
let currentStudentScore = '';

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

// 打开学生详情并设置当前学生信息
function openStudentDetail(name, score) {
    currentStudentName = name;
    currentStudentScore = score;
    // 如果有联系方式需要更新，可在此修改
    // 例如：document.getElementById('detailPhone').textContent = phone;
    // 清空之前的跟进记录列表
    const detailList = document.getElementById('detailFollowupRecords');
    if (detailList) detailList.innerHTML = '';
    // showPage('studentDetail');
    switchPage('studentDetail');  // ✅ 这样才会更新导航高亮
}

// 页面切换函数
function switchPage(pageId) {
    console.log("切换至:", pageId);

    // 1. 隐藏所有页面内容 (添加存在性检查)
    const pages = ['page-dashboard', 'page-studentTable', 'page-aiReport', 'page-priorityMajor', 'page-userInfo', 'page-studentDetail'];
    pages.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.add('hidden');
        }
    });

    // 2. 显示目标页面 (修复报错点)
    const target = document.getElementById('page-' + pageId);
    if (target) {
        target.classList.remove('hidden');
    } else {
        console.warn(`警告: 找不到 ID 为 page-${pageId} 的元素，请检查 HTML`);
        // 即使找不到页面，我们也继续往下走，确保导航栏能更新
    }

    // 3. 更新侧边栏高亮 (关键：放在 try-catch 外或报错点后)
    const navMapping = {
        'dashboard': 'nav-dashboard',
        'studentTable': 'nav-studentTable',
        'studentDetail': 'nav-studentTable', // 详情页映射到学生总表
        'aiReport': 'nav-aiReport',
        'priorityMajor': 'nav-priorityMajor',
        'userInfo': 'nav-userInfo'
    };

    const activeNavId = navMapping[pageId];
    
    // 动态获取所有导航项，不依赖写死的数组，更稳健
    const allNavButtons = document.querySelectorAll('[id^="nav-"]');

    allNavButtons.forEach(btn => {
        if (btn.id === activeNavId) {
            // 激活态
            btn.classList.add('bg-blue-50', 'text-blue-600');
            btn.classList.remove('text-slate-400', 'hover:bg-slate-50');
        } else {
            // 默认态
            btn.classList.remove('bg-blue-50', 'text-blue-600');
            btn.classList.add('text-slate-400', 'hover:bg-slate-50');
        }
    });

    // 4. 重绘图表 (使用 try-catch 包裹，防止 ECharts 报错影响全局)
    try {
        if (pageId === 'dashboard') {
            setTimeout(() => {
                if (typeof myChart !== 'undefined') myChart.resize();
                ['keywordCloudChart', 'sourceChart'].forEach(id => {
                    const dom = document.getElementById(id);
                    const inst = dom && echarts.getInstanceByDom(dom);
                    if (inst) inst.resize();
                });
            }, 100);
        }
        if (pageId === 'aiReport') {
            setTimeout(() => {
                if (typeof renderInterestChart === 'function') {
                    renderInterestChart('reportInterestChart');
                    renderGapChart('reportGapChart');
                    renderQualityChart('reportQualityChart');
                    renderMapChart('reportRegionMap');
                }
            }, 150);
        }
    } catch (err) {
        console.error("图表渲染出错:", err);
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
    try {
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
    } catch (e) {
        console.warn('showPage nav update failed:', e);
    }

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

// ============ 报告周期选择下拉菜单模块 ============

// 切换下拉菜单的显示/隐藏
function toggleReportWeekMenu() {
    const menu = document.getElementById('reportWeekMenu');
    if (menu.classList.contains('hidden')) {
        menu.classList.remove('hidden');
    } else {
        menu.classList.add('hidden');
    }
}

// 选择报告周期
function selectReportWeek(weekId, weekName, dateRange) {
    // 更新顶部按钮文本
    const currentWeekText = document.getElementById('currentWeekText');
    currentWeekText.textContent = `${weekName} (${dateRange})`;
    
    // 关闭下拉菜单
    const menu = document.getElementById('reportWeekMenu');
    menu.classList.add('hidden');
    
    // 这里可以添加逻辑来加载不同周期的报告数据
    console.log(`已选择：${weekName} (${dateRange})`);
}

// 点击页面其他地方关闭下拉菜单
document.addEventListener('click', function(event) {
    const menu = document.getElementById('reportWeekMenu');
    const weekSelector = event.target.closest('.relative');
    
    // 如果点击不在菜单或按钮区域内，则关闭菜单
    if (menu && !menu.classList.contains('hidden') && !weekSelector) {
        menu.classList.add('hidden');
    }
});

// ============ 跟进记录管理模块 ============

// 打开跟进记录弹窗
function openFollowupModal(studentName, score) {
    const modal = document.getElementById('followupModal');
    document.getElementById('followupStudentName').textContent = studentName;
    document.getElementById('followupStudentScore').textContent = score;
    
    // 清空输入框
    document.getElementById('followupStatus').value = '已跟进';
    document.getElementById('followupNote').value = '';
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// 关闭跟进记录弹窗
function closeFollowupModal() {
    const modal = document.getElementById('followupModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// 保存跟进记录
function saveFollowupRecord() {
    const status = document.getElementById('followupStatus').value;
    const note = document.getElementById('followupNote').value;
    
    if (!note.trim()) {
        alert('请输入跟进内容');
        return;
    }
    
    // 获取当前时间
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', { 
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // 获取颜色映射
    const statusColorMap = {
        '已跟进': 'bg-blue-50 text-blue-600',
        '跟进中': 'bg-amber-50 text-amber-600',
        '高度意向': 'bg-green-50 text-green-600',
        '未跟进': 'bg-slate-50 text-slate-600'
    };
    
    // 创建新的记录HTML
    const recordHTML = `
        <div class="border border-slate-200 rounded-lg p-4">
            <div class="flex items-start justify-between mb-2">
                <span class="text-[11px] font-bold ${statusColorMap[status]} px-2 py-1 rounded">${status}</span>
                <span class="text-xs text-slate-500">${timeStr}</span>
            </div>
            <p class="text-sm text-slate-700">${note}</p>
        </div>
    `;
    
    // 在列表顶部添加新记录
    const recordsList = document.getElementById('followupRecordsList');
    if (recordsList) recordsList.insertAdjacentHTML('afterbegin', recordHTML);
    
    // 同步到详情页列表（如果存在）
    const detailList = document.getElementById('detailFollowupRecords');
    if (detailList) detailList.insertAdjacentHTML('afterbegin', recordHTML);
        // 示例：window.location.href = '/login';
    }

    // 模拟对话数据 (实际开发中这些可以来自接口或页面隐藏变量)
const chatData = {
    1: [
        { role: 'student', text: '老师好，计算机学院保研去清华深研院的多吗？' },
        { role: 'ai', text: '非常多，我校与清北深研院有长期的推免合作，去年约有 15 人成功推免至该院。' },
        { role: 'student', text: '那对排位有什么具体要求吗？' },
        { role: 'ai', text: '通常需要专业排名前 5% 比较稳妥，同时科研竞赛经历也是重要的加分项。' }
    ],
    2: [
        { role: 'student', text: '请问山东 685 分报计算机稳吗？' },
        { role: 'ai', text: '往年位次非常稳，属于我校计算机专业的优质生源段。' }
    ],
    3: [
        { role: 'student', text: '人工智能和计算机专业在课程上区别大吗？' },
        { role: 'ai', text: '人工智能更聚焦算法与模型，而计算机更侧重体系结构与底层系统开发。' }
    ]
};

function openChatModal(chatId) {
    const modal = document.getElementById('chatModal');
    const content = document.getElementById('chatModalContent');
    
    // 纯净的咨询数据（已删除所有 * 符号）
    const volunteerChatData = [
        { type: 'date', value: '2026年3月05日' },
        { 
            role: 'student', 
            text: '老师您好，我是山东考生，今年考了 685分，全省排位 1245名。我想申请咱们学校的计算机科学与技术专业，请问录取的概率大吗？' 
        },
        { 
            role: 'ai', 
            text: '同学你好！根据系统大数据测算及往年投档位次分析，你的情况如下：<br><br>1. 位次匹配：我校计算机专业去年在山东的录取最低排位为 1450名，你的 1245名处于高稳段。<br>2. 录取预测：录取的概率极高，预估在 98% 以上。<br>3. 专业建议：除了计算机本专业，你的分数也完全可以冲刺我们的人工智能拔尖班，该班级拥有更高的保研优先级和独立的科研导师。' 
        },
        { 
            role: 'student', 
            text: '那如果我把软件工程作为第二志愿呢？会不会因为调剂被分到我不喜欢的专业？' 
        },
        { 
            role: 'ai', 
            text: '在山东省实行的平行志愿模式下，如果你第一专业志愿（计算机）未被录取，系统才会检索第二专业志愿。但以你目前的位次，第一专业录取几乎是确定的。建议你放心填报，并将软件工程作为保底选项，完全不用担心调剂问题。' 
        }
    ];

    content.innerHTML = volunteerChatData.map(item => {
        // 日期分割线
        if (item.type === 'date') {
            return `
                <div class="flex items-center gap-6 py-4">
                    <div class="flex-1 border-t border-slate-100"></div>
                    <span class="text-[10px] font-bold text-slate-300 uppercase tracking-[0.3em]">${item.value}</span>
                    <div class="flex-1 border-t border-slate-100"></div>
                </div>`;
        }
        
        const isAI = item.role === 'ai';
        
        return `
            <div class="flex w-full ${isAI ? 'justify-end' : 'justify-start'}">
                <div class="flex gap-4 max-w-[70%] ${isAI ? 'flex-row-reverse' : 'flex-row'}">
                    <div class="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center font-black text-xs ${isAI ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-400 border border-slate-200'}">
                        ${isAI ? '智选' : '学生'}
                    </div>
                    
                    <div class="flex flex-col ${isAI ? 'items-end' : 'items-start'} space-y-1.5">
                        <span class="text-[10px] font-black text-slate-400 tracking-widest uppercase">${isAI ? 'AI小智' : '咨询学生'}</span>
                        <div class="${isAI ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-100'} px-5 py-3.5 rounded-[20px] ${isAI ? 'rounded-tr-none' : 'rounded-tl-none'} shadow-sm text-sm leading-relaxed font-medium">
                            ${item.text}
                        </div>
                    </div>
                </div>
            </div>`;
    }).join('');

    modal.classList.replace('hidden', 'flex');
}

function closeChatModal() {
    document.getElementById('chatModal').classList.replace('flex', 'hidden');
}

function closeChatModal() {
    document.getElementById('chatModal').classList.replace('flex', 'hidden');
}

function closeChatModal() {
    document.getElementById('chatModal').classList.replace('flex', 'hidden');
}

function closeChatModal() {
    document.getElementById('chatModal').classList.replace('flex', 'hidden');
}

function closeChatModal() {
    const modal = document.getElementById('chatModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

