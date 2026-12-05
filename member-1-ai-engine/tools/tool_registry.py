
from tools.calculator import calculator
from tools.summarizer import summarizer
from tools.text_analyzer import text_analyzer

from tools.csv_analyzer import csv_analyzer
from tools.document_analyzer import document_analyzer
from tools.web_search import web_search


available_tools = [
    calculator,
    summarizer,
    text_analyzer,
    csv_analyzer,
    document_analyzer,
    web_search
]

def get_available_tools():
    return available_tools
