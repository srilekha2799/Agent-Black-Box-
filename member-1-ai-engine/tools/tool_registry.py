
from tools.calculator import calculator
from tools.summarizer import summarizer
from tools.text_analyzer import text_analyzer

available_tools = [
    calculator,
    summarizer,
    text_analyzer
]


def get_available_tools():
    return available_tools
