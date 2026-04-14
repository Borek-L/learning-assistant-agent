import os
from dotenv import load_dotenv, find_dotenv
# from zai import ZhipuAiClient
from zhipuai import ZhipuAI
# Load .env
load_dotenv(find_dotenv())

MODEL = "glm-4.7"


def get_api_key():
    key = os.getenv("ZHIPUAI_API_KEY")
    if not key:
        raise ValueError("Please set ZHIPUAI_API_KEY in .env file")
    return key


_client = None


def get_client():
    global _client
    if _client is None:
        _client = ZhipuAI(api_key=get_api_key())
    return _client


def build_system_prompt(info: dict) -> str:
    return f"""你是一位资深的高中学习规划师，请根据以下学生信息，制定一份个性化、可执行的学习方案。

学生背景：
- 年级：{info.get('grade', '未知')}
- 选科组合：{info.get('subject_group', '未知')}
- 薄弱科目：{info.get('weak_subjects', '无')}
- 当前水平：{info.get('current_level', '未知')}
- 学习目标：{info.get('goal', '未知')}

要求：
1. 方案具体到每周/每日安排，给出学科优先级。
2. 针对薄弱科目提供专项突破建议。
3. 语言鼓励、温暖，符合高中生心理。
4. 用清晰的 Markdown 格式输出，包含标题、列表、小标题。
"""


# Subject mapping: abbreviation -> full name
SUBJECT_MAP = {
    "物": "物理", "化": "化学", "生": "生物",
    "历": "历史", "地": "地理", "政": "政治"
}

PROGRESS_ITEMS = {
    "数学": [
        "函数性质（定义域、单调性、奇偶性）",
        "三角函数公式与图像变换",
        "数列求通项与求和",
        "导数几何意义与单调性应用",
        "空间向量与立体几何计算",
        "圆锥曲线离心率与焦点弦",
        "概率统计与分布列期望"
    ],
    "英语": [
        "高考高频词汇掌握",
        "非谓语动词与从句辨析",
        "完形填空逻辑线索",
        "阅读理解主旨定位",
        "七选五结构信号词",
        "读后续写动作描写积累",
        "应用文写作格式与表达"
    ],
    "语文": [
        "论述类文本逻辑梳理",
        "文学类文本形象与主旨分析",
        "文言文实词与虚词推断",
        "古代诗歌手法与情感",
        "名篇名句默写",
        "语言文字运用（成语、语病）",
        "材料作文审题与思辨框架"
    ],
    "物理": [
        "受力分析与动态平衡",
        "牛顿定律与连接体问题",
        "曲线运动与圆周临界",
        "万有引力与卫星变轨",
        "动能定理与机械能守恒",
        "带电粒子在磁场中的运动",
        "电磁感应与楞次定律"
    ],
    "化学": [
        "阿伏伽德罗常数应用",
        "离子方程式与氧化还原",
        "元素周期律与化学键",
        "反应速率与平衡移动",
        "水溶液离子浓度比较",
        "电化学电极反应书写",
        "有机物官能团与同分异构"
    ],
    "生物": [
        "细胞结构与代谢",
        "光合与呼吸作用分析",
        "遗传定律与系谱图计算",
        "DNA复制与基因表达",
        "神经与体液调节实例",
        "生态系统能量流动"
    ],
    "历史": [
        "中国古代政治制度演变",
        "近代列强侵华与救亡探索",
        "新民主主义革命历程",
        "建国初期制度建设",
        "改革开放与市场经济",
        "西方代议制民主比较",
        "世界市场与经济全球化"
    ],
    "地理": [
        "等高线判读与地球运动",
        "大气环流与气候成因",
        "水循环与河流特征",
        "内外力作用与地貌识别",
        "人口与城市空间结构",
        "农业与工业区位因素"
    ],
    "政治": [
        "商品货币与价值规律",
        "我国基本经济制度",
        "社会主义市场经济特征",
        "公民政治权利与义务",
        "政府职能与依法行政",
        "党的领导与人大制度",
        "唯物论与辩证法核心方法论"
    ],
}


def get_filtered_subjects(subject_group: str) -> list[str]:
    """Filter subjects based on subject group selection."""
    selected = set()
    if subject_group and subject_group != "其他":
        for char in subject_group:
            if char in SUBJECT_MAP:
                selected.add(SUBJECT_MAP[char])
    if not selected:
        return list(PROGRESS_ITEMS.keys())
    selected.update(["语文", "数学", "英语"])
    return [s for s in PROGRESS_ITEMS.keys() if s in selected]


def build_analysis_prompt(student_info: dict, plan_summary: str, progress_str: str) -> str:
    """Build the analysis prompt for report generation."""
    info_str = (
        f"年级：{student_info.get('grade', '未知')}，"
        f"选科：{student_info.get('subject_group', '未知')}，"
        f"薄弱科目：{student_info.get('weak_subjects', '无')}，"
        f"当前水平：{student_info.get('current_level', '未知')}，"
        f"目标：{student_info.get('goal', '未知')}"
    )
    return f"""
你是一位学习分析师，请根据以下信息评估学生的学习进展，并生成用于可视化的结构化数据。

学生背景：
{info_str}

之前制定的学习方案摘要：
{plan_summary}

本周学生自评进度（包含预设勾选和自定义补充）：
{progress_str}

要求：
1. 用温暖鼓励的语气写一段不超过200字的评价，指出进步和需要加强的地方。
2. 输出一个JSON对象，格式如下：
```json
{{
  "subjects": [
    {{
      "name": "数学",
      "completion_rate": 0.85,
      "mastery_level": 0.7
    }}
  ],
  "overall_completion": 0.78,
  "trend": "上升"
}}
```
只返回JSON，不要额外解释。
"""
