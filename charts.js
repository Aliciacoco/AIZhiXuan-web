// 图表相关初始化和渲染逻辑

// 全局字体设置
Chart.defaults.font.family = "'Inter', 'sans-serif'";
Chart.defaults.color = '#64748b';

// 初始化图表
document.addEventListener('DOMContentLoaded', () => {
    renderGapChart('gapChart');
    renderQualityChart('qualityChart');
    renderInterestChart('interestChart');
    // 初始化词云
    renderWordCloud('keywordCloudChart');
    renderSourceChart('sourceChart');
});

/**
 * 渲染生源质量阶梯图
 * @param {string} canvasId - 目标 Canvas 的 ID (如 'qualityChart' 或 'reportQualityChart')
 */
function renderQualityChart(canvasId) {
    const el = document.getElementById(canvasId);
    if (!el) return;

    // 销毁已有实例，防止 Context 报错
    const existingChart = Chart.getChart(el);
    if (existingChart) {
        existingChart.destroy();
    }

    new Chart(el, {
        type: 'bar',
        data: {
            labels: ['<600保底线', '600-620潜力层', '620-650稳进层', '650-680卓越层', '680+顶尖层'],
            datasets: [{
                label: '各分数段生源数',
                data: [1250, 930, 1610, 690, 86],
                backgroundColor: [
                    'rgba(203, 213, 225, 0.7)',
                    'rgba(148, 163, 184, 0.7)',
                    'rgba(100, 116, 139, 0.7)',
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(251, 191, 36, 0.9)'
                ],
                borderColor: ['#cbd5e1', '#94a3b8', '#64748b', '#2563eb', '#f59e0b'],
                borderWidth: 1,
                borderRadius: 6,
                maxBarThickness: 50,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function (context) { return ` 人数: ${context.raw} 人`; }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(226, 232, 240, 0.5)' },
                    ticks: { stepSize: 500 }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 10 } }
                }
            }
        }
    });
}

// 2. 性别分布 (Doughnut)
new Chart(document.getElementById('genderChart'), {
    type: 'doughnut',
    data: {
        labels: ['男', '女'],
        datasets: [{
            data: [45, 55],
            backgroundColor: ['#3b82f6', '#f472b6'],
            borderWidth: 0,
            hoverOffset: 4
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: function (context) { return ` 占比: ${context.raw}%`; }
                }
            }
        }
    }
});

// 3. 学科组合 (Pie)
new Chart(document.getElementById('subjectChart'), {
    type: 'pie',
    data: {
        // 建议增加一个“其他”，保证数据完整性
        labels: ['物化生', '物化地', '史政地', '物化政', '史地生', '其他组合'],
        datasets: [{
            // 调整比例，让“其他”占一个小份额
            data: [35, 25, 15, 10, 10, 5], 
            // 颜色建议：前两个用深浅蓝色（理科感），中间两个用暖色（文科感），最后两个用中性色
            backgroundColor: [
                '#1d4ed8', // 物化生 (深蓝)
                '#3b82f6', // 物化地 (中蓝)
                '#f59e0b', // 史政地 (橙黄)
                '#fbbf24', // 物化政 (浅黄)
                '#8b5cf6', // 史地生 (紫色/混合)
                '#e2e8f0'  // 其他 (浅灰)
            ],
            borderWidth: 2,
            borderColor: '#ffffff' // 增加白色描边，饼图更精致
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        // 增加切入效果
        cutout: '0%', // 如果想变成环形图，可以改成 '60%'
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)', // 深色背景更高级
                padding: 12,
                callbacks: {
                    label: function (context) { 
                        return ` ${context.label}: ${context.raw}%`; 
                    }
                }
            }
        }
    }
});

// 4. 地域分布 - 升级为中国地图热力图

// 5. 关键词热度词云 (ECharts)
/**
 * 渲染关键词热度 - 正蓝莫兰迪灰调版
 * 视觉特点：唯一核心(#2563EB)、8级字号阶梯(最大65px)、高信息密度
 */
/**
 * 渲染关键词热度 - 丝滑蓝灰渐变版
 * 视觉特点：唯一核心、9级细腻色阶、增加低饱和度过渡蓝
 */
function renderWordCloud(containerId) {
    const dom = document.getElementById(containerId);
    if (!dom) return;
    const chart = echarts.init(dom);

    const superCore = [{ name: '人工智能', value: 1000 }];
    const subCore = [
        { name: '大数据', value: 880 }, 
        { name: '计算机科学', value: 820 }
    ];
    const midWords = [
        '软件工程', '自动化', '电子信息', '机器学习', '前端开发', 
        '后端架构', '网络安全', '算法工程师', '数据挖掘', '芯片设计'
    ].map(name => ({ name, value: Math.floor(Math.random() * 100) + 500 }));

    const backgroundWords = [
        '物联网', '区块链', '嵌入式', '通信工程', '数字媒体', '人机交互', 
        '大模型', '视觉传达', '自然语言', '深度学习', '编译器', '操作系统', '数据库', 
        'DevOps', '云原生', '微服务', '产品经理', 'UI/UX', '网络工程', '智能制造',
        '机器人', '生物信息', '金融科技', '考研', '校招', '实习', '薪资', 
        '保研', '选调生', '公务员', '硬件开发', '架构师', '数据分析', '集成电路'
    ].map(name => ({ name, value: Math.floor(Math.random() * 350) + 50 }));

    const words = [...superCore, ...subCore, ...midWords, ...backgroundWords];

    const option = {
        tooltip: { show: true, textStyle: { color: '#2563EB' } },
        series: [{
            type: 'wordCloud',
            gridSize: 4,
            sizeRange: [10, 62], 
            rotationRange: [0, 0],
            shape: 'circle',
            width: '100%',
            height: '100%',
            textStyle: {
                fontFamily: 'Impact, Microsoft YaHei, sans-serif',
                fontWeight: 'bold',
                color: function (params) {
                    const v = params.value;
                    // --- 核心优化：补齐过渡蓝色，降低整体饱和度 ---
                    const colors = [
                        '#2563EB', // 9级：主色调 (唯一核心)
                        '#3B82F6', // 8级：高亮蓝
                        '#60A5FA', // 7级：柔和蓝
                        '#7DA7D9', // 6级：过渡蓝 (新增：解决断层感)
                        '#94B2D1', // 5级：低饱和蓝灰 (新增：平滑转向灰色)
                        '#94A3B8', // 4级：标准蓝灰
                        '#AAB8C5', // 3级：浅蓝灰
                        '#CBD5E1', // 2级：极淡灰
                        '#E2E8F0'  // 1级：背景底色
                    ];
                    
                    if (v >= 1000) return colors[0];
                    if (v > 850)  return colors[1];
                    if (v > 750)  return colors[2];
                    if (v > 650)  return colors[3]; // 中间过渡
                    if (v > 500)  return colors[4]; // 灰蓝转向
                    if (v > 350)  return colors[5];
                    if (v > 200)  return colors[6];
                    if (v > 100)  return colors[7];
                    return colors[8];
                }
            },
            emphasis: {
                textStyle: { color: '#2563EB', shadowBlur: 10 }
            },
            data: words
        }]
    };

    chart.setOption(option);
    window.addEventListener('resize', () => chart && chart.resize());
}

// 渠道访问分析
function renderSourceChart(containerId) {
    const dom = document.getElementById(containerId);
    if (!dom) return;

    dom.innerHTML = `
        <div class="p-6 h-full flex flex-col font-sans">
            <div class="flex-1 min-h-[140px] relative">
                <div id="source-sparkline" style="width: 100%; height: 100%;"></div>
            </div>

            <div class="grid grid-cols-2 gap-4 mt-2 pt-4 border-t border-slate-50">
                <div class="flex flex-col">
                    <div class="flex items-center text-[10px] text-slate-400 mb-1">
                        <span class="w-1.5 h-1.5 bg-[#2F54EB] rounded-full mr-2"></span>小程序
                    </div>
                    <div class="flex items-baseline space-x-2">
                        <span class="text-lg font-black text-slate-800">8,240</span>
                        <span class="text-[9px] text-green-500 font-medium font-sans">活跃</span>
                    </div>
                </div>
                <div class="flex flex-col border-l border-slate-100 pl-4">
                    <div class="flex items-center text-[10px] text-slate-400 mb-1">
                        <span class="w-1.5 h-1.5 bg-[#FFD666] rounded-full mr-2"></span>官网
                    </div>
                    <div class="flex items-baseline space-x-2">
                        <span class="text-lg font-black text-slate-800">4,120</span>
                        <span class="text-[9px] text-slate-300 font-medium font-sans">稳定</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    const sparkChart = echarts.init(dom.querySelector('#source-sparkline'));
    
    const option = {
        // --- 新增：悬停数据浮层配置 ---
        tooltip: {
            trigger: 'axis', // 坐标轴触发，悬停时同时显示两条线的数据
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            borderColor: '#f1f5f9',
            borderWidth: 1,
            textStyle: { color: '#64748b', fontSize: 11 },
            padding: [8, 12],
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            formatter: function(params) {
                let html = `<div style="margin-bottom:4px; font-weight:bold; color:#1e293b">${params[0].name} 流量详情</div>`;
                params.forEach(item => {
                    const dotColor = item.seriesName === '小程序' ? '#2F54EB' : '#FFD666';
                    html += `<div style="display:flex; align-items:center; justify-content:space-between; min-width:100px;">
                                <span style="display:flex; align-items:center;">
                                    <span style="width:6px; height:6px; background:${dotColor}; border-radius:50%; margin-right:6px;"></span>
                                    ${item.seriesName}
                                </span>
                                <span style="font-weight:bold; color:#1e293b; margin-left:12px;">${item.value}</span>
                             </div>`;
                });
                return html;
            }
        },
        grid: { left: 10, right: 10, top: 5, bottom: 25 },
        xAxis: { 
            type: 'category', 
            boundaryGap: false,
            data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
            show: true,
            axisLine: { show: false }, // 不显示轴线，保持简洁
            axisTick: { show: false }, // 不显示刻度线
            axisLabel: {
                color: '#94a3b8', // 使用浅灰色
                fontSize: 10,
                margin: 10 // 文字与图表的间距
            }
        },
        yAxis: { type: 'value', show: false },
        series: [
            {
                name: '小程序',
                type: 'line',
                smooth: true,
                symbol: 'circle', // 增加数据点，更易触发悬停
                symbolSize: 4,
                showSymbol: false,
                data: [150, 230, 224, 218, 135, 147, 260],
                lineStyle: { color: '#2F54EB', width: 2.5 },
                areaStyle: { color: 'rgba(47, 84, 235, 0.05)' },
                emphasis: { lineStyle: { width: 3 } }
            },
            {
                name: '网页',
                type: 'line',
                smooth: true,
                symbol: 'circle',
                symbolSize: 4,
                showSymbol: false,
                data: [80, 120, 110, 95, 140, 110, 130],
                lineStyle: { color: '#FFD666', width: 2, type: 'dashed' },
                emphasis: { lineStyle: { width: 3 } }
            }
        ]
    };

    sparkChart.setOption(option);
    window.addEventListener('resize', () => sparkChart && sparkChart.resize());
}

// 4. 地域分布 - 升级为中国地图热力图
const mapDom = document.getElementById('regionMap');
const myChart = echarts.init(mapDom);

fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
    .then(response => response.json())
    .then(chinaJson => {
        echarts.registerMap('china', chinaJson);

        // --- 1. 数据修复与排序 ---
        const rawData = [
            { name: '江苏省', value: 850 },
            { name: '山东省', value: 720 },
            { name: '浙江省', value: 610 },
            { name: '广东省', value: 550 },
            { name: '四川省', value: 480 },
            { name: '湖北省', value: 420 },
            { name: '河南省', value: 390 },
            { name: '河北省', value: 310 },
        ];

        // 【核心逻辑】清洗数据：确保传入地图的数据全是干净的数字
        const cleanData = rawData.map(item => ({
            name: item.name,
            // 只有当 value 是有效的数字时才保留，否则设为 0
            value: (typeof item.value === 'number' && !isNaN(item.value)) ? item.value : 0
        }));

        // 提取前三名用于右上角展示
        const topDataText = cleanData.slice(0, 3).map((item, index) => {
            return `{rank${index + 1}|NO.${index + 1}} {name|${item.name}} {val|${item.value}}`;
        }).join('\n');

        const mapOption = {
            // --- 2. 移除 toolbox 和 visualMap (设置 show: false) ---
            toolbox: { show: false },
            visualMap: {
                show: false, // 隐藏左侧滑动条
                min: 0,
                max: 1000,
                inRange: { color: ['#f8fafc', '#93c5fd', '#3b82f6', '#1d4ed8'] }
            },
            
            // --- 3. 在右上角增加数据展示面板 ---
            title: {
                right: '5%',
                top: '5%',
                textStyle: {
                    color: '#64748b',
                    fontSize: 12,
                    fontWeight: 'bold'
                },
                subtext: topDataText,
                subtextStyle: {
                    rich: {
                        rank1: { color: '#1d4ed8', fontWeight: 'bold', padding: [5, 0] },
                        rank2: { color: '#3b82f6', fontWeight: 'bold', padding: [5, 0] },
                        rank3: { color: '#60a5fa', fontWeight: 'bold', padding: [5, 0] },
                        name: { color: '#334155', width: 60, padding: [5, 0] },
                        val: { color: '#334155', fontWeight: '900', align: 'right', padding: [5, 0] }
                    }
                }
            },

            tooltip: {
                trigger: 'item',
                formatter: function(params) {
                    // params.value 如果不存在、是 NaN 或 undefined，统一显示为 0
                    const val = (params.value && !isNaN(params.value)) ? params.value : 0;
                    return `${params.name}<br/>意向人数: ${val} 人`;
                },
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                textStyle: { color: '#334155' }
            },
            series: [
                {
                    name: '意向人数',
                    type: 'map',
                    map: 'china',
                    layoutCenter: ['45%', '50%'], // 地图中心稍微左移，给右上角排行让位
                    layoutSize: '110%',
                    roam: true,
                    emphasis: {
                        label: { show: true, color: '#1e293b', fontWeight: 'bold' },
                        itemStyle: { areaColor: '#fde047' }
                    },
                    data: cleanData // 使用修复后的干净数据
                }
            ]
        };

        myChart.setOption(mapOption);
        window.addEventListener('resize', () => myChart.resize());
    });


/**
 * 统一地图渲染函数
 * @param {string} containerId - HTML 容器的 ID (如 'regionMap' 或 'reportRegionMap')
 */
function renderMapChart(containerId) {
    const dom = document.getElementById(containerId);
    if (!dom) return;

    // 清理旧实例并重新初始化，确保 Canvas 渲染环境纯净
    let myChart = echarts.getInstanceByDom(dom);
    if (myChart) myChart.dispose();
    
    myChart = echarts.init(dom);

    fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
        .then(response => response.json())
        .then(chinaJson => {
            echarts.registerMap('china', chinaJson);

            // 模拟数据（你可以根据需要将其抽离为参数）
            const rawData = [
                { name: '江苏省', value: 850 },
                { name: '山东省', value: 720 },
                { name: '浙江省', value: 610 },
                { name: '广东省', value: 550 },
                { name: '四川省', value: 480 },
                { name: '湖北省', value: 420 },
                { name: '河南省', value: 390 },
                { name: '河北省', value: 310 }
            ];

            const cleanData = rawData.map(item => ({
                name: item.name,
                value: (typeof item.value === 'number' && !isNaN(item.value)) ? item.value : 0
            }));

            const topDataText = cleanData.slice(0, 3).map((item, index) => {
                return `{rank${index + 1}|NO.${index + 1}} {name|${item.name}} {val|${item.value}}`;
            }).join('\n');

            const mapOption = {
                toolbox: { show: false },
                visualMap: {
                    show: false,
                    min: 0, max: 1000,
                    inRange: { color: ['#f8fafc', '#93c5fd', '#3b82f6', '#1d4ed8'] }
                },
                title: {
                    right: '5%', top: '5%',
                    subtext: topDataText,
                    subtextStyle: {
                        rich: {
                            rank1: { color: '#1d4ed8', fontWeight: 'bold', padding: [5, 0] },
                            rank2: { color: '#3b82f6', fontWeight: 'bold', padding: [5, 0] },
                            rank3: { color: '#60a5fa', fontWeight: 'bold', padding: [5, 0] },
                            name: { color: '#334155', width: 60, padding: [5, 0] },
                            val: { color: '#334155', fontWeight: '900', align: 'right', padding: [5, 0] }
                        }
                    }
                },
                tooltip: {
                    trigger: 'item',
                    formatter: p => `${p.name}<br/>意向人数: ${p.value || 0} 人`
                },
                series: [{
                    type: 'map', map: 'china',
                    layoutCenter: ['45%', '50%'], layoutSize: '110%',
                    roam: true,
                    emphasis: {
                        label: { show: true, color: '#1e293b', fontWeight: 'bold' },
                        itemStyle: { areaColor: '#fde047' }
                    },
                    data: cleanData
                }]
            };

            myChart.setOption(mapOption);
            window.addEventListener('resize', () => myChart.resize());
        });
}
    
/**
 * 智能渲染引擎：直接通过函数名渲染全专业数据
 * @param {string} canvasId - 传入 'InterestChart'
 */
function renderInterestChart(canvasId, province = '') {
    const el = document.getElementById(canvasId);
    if (!el) return;

    // 1. 自动销毁旧实例，防止反复切换页面时报错
    const existingChart = Chart.getChart(el);
    if (existingChart) existingChart.destroy();

    // 2. 核心数据中心：根据省份生成随机数据
    const generateMajorData = () => {
        // 基础配置
        const baseConfigs = [
            { label: '计算机科学', color: '#ef4444', baseData: [20, 35, 25, 60, 55, 65, 62] },
            { label: '临床医学', color: '#3b82f6', baseData: [10, 15, 18, 22, 28, 32, 35] },
            { label: '人工智能', color: '#14b8a6', baseData: [5, 40, 30, 15, 20, 22, 21] },
            { label: '电子工程', color: '#94a3b8', baseData: [30, 28, 25, 20, 15, 12, 10] }
        ];

        // 始终返回包含 data 属性的对象
        // 如果选择了省份，随机改变数据值；否则使用原始数据
        return baseConfigs.map(config => ({
            label: config.label,
            color: config.color,
            data: province ? config.baseData.map(val => {
                const minVariation = val * 0.7;
                const maxVariation = val * 1.3;
                return Math.round(Math.random() * (maxVariation - minVariation) + minVariation);
            }) : config.baseData
        }));
    };

    const majorDataConfigs = generateMajorData();

    // 3. 构造数据集
    const datasets = majorDataConfigs.map(item => ({
        label: item.label,
        data: item.data,
        borderColor: item.color,
        backgroundColor: item.color + '10',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 2,
        pointHoverRadius: 6
    }));

    // 4. 执行渲染
    new Chart(el, {
        type: 'line',
        data: {
            labels: [
                '1.21-1.27', 
                '1.28-2.03', 
                '2.04-2.10', 
                '2.11-2.17', 
                '2.18-2.24', 
                '2.25-3.03', // 上周 (完整周)
                '本周'        // 3.04 开始 (当前周)
            ],
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: { boxWidth: 10, font: { size: 11, weight: 'bold' }, padding: 20 }
                },
                tooltip: {
                    padding: 12,
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    titleColor: '#1e293b',
                    bodyColor: '#475569',
                    borderColor: '#e2e8f0',
                    borderWidth: 1,
                }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } },
                y: {
                    beginAtZero: true,
                    grid: { color: '#f1f5f9' },
                    ticks: { color: '#94a3b8', font: { size: 10 } }
                }
            }
        }
    });
}

/**
 * 渲染招生供需天平图表 (正负差值 + 双色图例模式)
 * @param {string} canvasId - 目标 Canvas 的 ID (例如 'gapChart' 或 'reportGapChart')
 */
function renderGapChart(canvasId) {
    const el = document.getElementById(canvasId);
    if (!el) return;

    // 如果该元素已有图表实例，先销毁它，防止重复渲染报错
    const existingChart = Chart.getChart(el);
    if (existingChart) {
        existingChart.destroy();
    }

    const allProvinces = [
        '北京', '天津', '河北', '山西', '内蒙', '辽宁', '吉林', '黑龙江', '上海', '江苏',
        '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南', '广东', '广西',
        '海南', '重庆', '四川', '贵州', '云南', '西藏', '陕西', '甘肃', '青海', '宁夏', '新疆'
    ];

    // --- 1. 数据清洗与拆分 ---
    // 先计算差值：意向 - 计划(60)
    const gapRawData = allProvinces.map(() => {
        // 模拟 10-110 的意向，产生 -50 到 +50 的差值
        const intent = Math.floor(Math.random() * 100) + 10;
        return intent - 60;
    });

    // 拆分为两个数据集，分别存储正值和负值（其余位置设为 null）
    const positiveData = gapRawData.map(val => val >= 0 ? val : null);
    const negativeData = gapRawData.map(val => val < 0 ? val : null);

    new Chart(el, {
        type: 'bar',
        data: {
            labels: allProvinces,
            datasets: [
                {
                    label: '意向超出 (蓝色)', // 图例文本
                    data: positiveData,
                    backgroundColor: '#3b82f6', // Slate UI 的主蓝色
                    borderRadius: 4,
                    maxBarThickness: 10,
                },
                {
                    label: '招生缺口 (橙色)', // 图例文本
                    data: negativeData,
                    backgroundColor: '#f97316', // Slate UI 的主橙色
                    borderRadius: 4,
                    maxBarThickness: 10,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                // --- 2. 开启并配置图例 ---
                legend: {
                    display: true,
                    position: 'top', // 图例放在顶部
                    labels: {
                        boxWidth: 12, // 图例颜色块的宽度
                        font: { size: 11, weight: '500' },
                        color: '#64748b' // Slate-500
                    }
                },
                tooltip: {
                    callbacks: {
                        // 优化 Tooltip 显示，不再显示负号，改为业务描述
                        label: function (context) {
                            const val = context.raw;
                            if (val === null) return null; // 不显示为 null 的数据点

                            const status = val >= 0 ? '超出' : '缺口';
                            // Math.abs 取绝对值，去掉负号
                            return ` ${status}: ${Math.abs(val)} 人`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true, 
                    // 允许 Y 轴根据正负值自动调整范围
                    grid: {
                        // 在 0 轴位置加粗显示，形成“天平”中心
                        color: (context) => context.tick.value === 0 ? '#94a3b8' : 'rgba(226, 232, 240, 0.5)',
                        lineWidth: (context) => context.tick.value === 0 ? 2 : 1
                    },
                    ticks: {
                        font: { size: 10 },
                        // 给正数刻度加上 '+' 号，视觉上强调差值概念
                        callback: (value) => value > 0 ? `+${value}` : value 
                    }
                },
                x: {
                    // --- 3. 核心修改：开启 X 轴堆叠 ---
                    stacked: true, // 确保正负值分别从 0 轴上下延伸
                    grid: { display: false },
                    ticks: {
                        font: { size: 9 },
                        autoSkip: false // 确保所有省份名字都显示
                    }
                }
            }
        }
    });
}

// 7. 专业兴趣趋势 (微缩折线图 - Sparkline)
// 定义通用的微缩折线图配置
const sparklineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    elements: {
        line: { tension: 0.4, borderWidth: 2, fill: true },
        point: { radius: 0 }
    },
    scales: {
        x: { display: false },
        y: { display: false }
    },
    plugins: { legend: { display: false } }
};

// 1. 渲染计算机科学趋势 (火热 - 红色)
new Chart(document.getElementById('chart-cs'), {
    type: 'line',
    data: {
        labels: [1, 2, 3, 4, 5, 6, 7],
        datasets: [{
            data: [20, 35, 25, 60, 55, 65, 62],
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
        }]
    },
    options: sparklineOptions
});

// 2. 渲染医学趋势 (稳健 - 蓝色)
new Chart(document.getElementById('chart-med'), {
    type: 'line',
    data: {
        labels: [1, 2, 3, 4, 5, 6, 7],
        datasets: [{
            data: [10, 15, 18, 22, 28, 32, 35],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
        }]
    },
    options: sparklineOptions
});

// 3. 渲染人工智能趋势 (激增平稳 - 青色)
new Chart(document.getElementById('chart-ai'), {
    type: 'line',
    data: {
        labels: [1, 2, 3, 4, 5, 6, 7],
        datasets: [{
            data: [5, 40, 30, 15, 20, 22, 21],
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20, 184, 166, 0.1)',
        }]
    },
    options: sparklineOptions
});

// 4. 渲染电子工程趋势 (下滑 - 灰色)
new Chart(document.getElementById('chart-ee'), {
    type: 'line',
    data: {
        labels: [1, 2, 3, 4, 5, 6, 7],
        datasets: [{
            data: [30, 28, 25, 20, 15, 12, 10],
            borderColor: '#94a3b8',
            backgroundColor: 'rgba(148, 163, 184, 0.1)',
        }]
    },
    options: sparklineOptions
});
