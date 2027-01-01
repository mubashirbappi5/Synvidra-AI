from utils.audio_processor import process_input
from core.transcriber import transcribe_all
from core.Summarize import summarize, genrate_title
from core.extractor import (
    extract_action_items, extract_decisions, extract_questions
)
from dotenv import load_dotenv
import os
from core.reg_engine import build_reg_chain,ask_question, load_reg_chain


def run_pipline(source:str, translate:bool=False)->dict:
    chunks = process_input(source)
    transcript = transcribe_all(chunks,translate=translate)
    title = genrate_title(transcript)
    summary = summarize(transcript)
    action_items = extract_action_items(transcript)
    decisions = extract_decisions(transcript)
    questions = extract_questions(transcript)
    reg_chain = build_reg_chain(transcript)


    return {
        "transcript": transcript,
        "title": title,
        "summary": summary,
        "action_items": action_items,
        "decisions": decisions,
        "questions": questions,
        "reg_chain": reg_chain
    }




if __name__ == "__main__":

    source = input("Enter the source (YouTube URL or local file path): ")
    result = run_pipline(source,translate=False)
    print("\n" + "=" * 60)
    print("📝 TRANSCRIPT")
    print("=" * 60)
    print(result["transcript"][:500] + "..." if len(result["transcript"]) > 500 else result["transcript"])

    print("\n" + "=" * 60)
    print(f"📌 TITLE: {result['title']}")
    print("=" * 60)
    print("\n📋 SUMMARY")
    print("-" * 60)
    print(result["summary"])

    print("\n" + "=" * 60)
    print("✅ ACTION ITEMS")
    print("=" * 60)
    print(result["action_items"])

    print("\n" + "=" * 60)
    print("🔑 KEY DECISIONS")
    print("=" * 60)
    print(result["decisions"])

    print("\n" + "=" * 60)
    print("❓ OPEN QUESTIONS")
    print("=" * 60)
    print(result["questions"])


    print("\n" + "=" * 60)
    print("📚 REGEX CHAIN")
    print("=" * 60)
    rag_chain = result["reg_chain"]
    while True:
        user_query = input("Enter your query (or type 'exit' to quit): ")
        if user_query.lower() == 'exit':
            break
        answer = ask_question(rag_chain, user_query)
        print(f"Answer: {answer}")