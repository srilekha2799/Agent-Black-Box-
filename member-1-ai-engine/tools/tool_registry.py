
from tools.calculator import calculator
from tools.summarizer import summarizer
from tools.text_analyzer import text_analyzer

from tools.csv_analyzer import csv_analyzer
from tools.document_analyzer import document_analyzer
from tools.web_search import web_search
from tools.code_analyzer import code_analyzer


available_tools = [
    calculator,
    summarizer,
    text_analyzer,
    csv_analyzer,
    document_analyzer,
    web_search,
    code_analyzer
]


def get_available_tools():
    return available_tools
