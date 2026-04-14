import json
import re
from typing import Generator

from config import get_client, build_system_prompt, build_analysis_prompt, MODEL


def stream_plan(student_info: dict) -> Generator[str, None, str]:
    """Generate initial study plan via streaming. Yields content chunks, returns full content."""
    client = get_client()
    messages = [
        {"role": "system", "content": build_system_prompt(student_info)},
        {"role": "user", "content": "请根据我的情况生成一份详细的学习方案。"},
    ]
    stream = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        stream=True,
        temperature=0.7,
    )
    full_content = ""
    for chunk in stream:
        if chunk.choices[0].delta.content:
            text = chunk.choices[0].delta.content
            full_content += text
            yield text
    return full_content


def stream_chat(messages: list[dict], student_info: dict) -> Generator[str, None, str]:
    """Stream a chat response given full message history. Yields chunks, returns full content."""
    client = get_client()
    full_messages = [
        {"role": "system", "content": build_system_prompt(student_info)}
    ] + messages

    stream = client.chat.completions.create(
        model=MODEL,
        messages=full_messages,
        stream=True,
        temperature=0.7,
    )
    full_content = ""
    for chunk in stream:
        if chunk.choices[0].delta.content:
            text = chunk.choices[0].delta.content
            full_content += text
            yield text
    return full_content


def generate_report_analysis(
    student_info: dict, plan_summary: str, progress_data: dict
) -> tuple[str, dict]:
    """Generate report analysis. Returns (text_comment, report_data_dict)."""
    client = get_client()
    progress_str = json.dumps(progress_data, ensure_ascii=False, indent=2)
    prompt = build_analysis_prompt(student_info, plan_summary, progress_str)

    response = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )
    content = response.choices[0].message.content

    # Extract JSON from response
    json_match = re.search(r"```json\s*([\s\S]*?)\s*```", content)
    if json_match:
        json_str = json_match.group(1)
        text_part = content[: json_match.start()].strip()
    else:
        # Try to find raw JSON object
        json_obj_match = re.search(r"\{[\s\S]*\}", content)
        if json_obj_match:
            json_str = json_obj_match.group(0)
            text_part = content[: json_obj_match.start()].strip()
        else:
            json_str = "{}"
            text_part = content

    try:
        report_data = json.loads(json_str)
    except json.JSONDecodeError:
        report_data = {"subjects": [], "overall_completion": 0, "trend": "稳定"}

    if not text_part:
        text_part = "根据你的进度，AI生成以下分析。"

    return text_part, report_data
