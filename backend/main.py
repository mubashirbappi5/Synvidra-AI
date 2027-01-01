import os
import sys
import warnings
import logging
import textwrap

# Suppress noisy library logs/warnings before importing ML modules
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
os.environ.setdefault("TRANSFORMERS_VERBOSITY", "error")
warnings.filterwarnings("ignore")
logging.getLogger("transformers").setLevel(logging.ERROR)
logging.getLogger("huggingface_hub").setLevel(logging.ERROR)

from dotenv import load_dotenv
load_dotenv()

from utils.audio_processor import process_input
from core.transcriber import transcribe_all
from core.Summarize import summarize, generate_title
from core.extractor import (
    extract_action_items,
    extract_decisions,
    extract_questions,
)
from core.reg_engine import build_reg_chain, ask_question

# Enable ANSI colors on Windows terminals
if sys.platform == "win32":
    os.system("")

CYAN = "\033[96m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
BOLD = "\033[1m"
DIM = "\033[2m"
RESET = "\033[0m"
WIDTH = 68


def print_banner():
    print(f"\n{CYAN}{BOLD}{'═' * WIDTH}")
    print("  🎬  SYNVIDRA AI — Audio & Video Intelligence Pipeline")
    print(f"{'═' * WIDTH}{RESET}\n")


def print_section(icon: str, title: str, content: str):
    print(f"\n{CYAN}{BOLD}{icon}  {title}{RESET}")
    print(f"{DIM}{'─' * WIDTH}{RESET}")
    text = (content or "").strip()
    if not text:
        print(f"  {DIM}Nothing to display.{RESET}")
        return
    for line in text.splitlines():
        if not line.strip():
            print()
        else:
            wrapped = textwrap.fill(
                line,
                width=WIDTH - 2,
                initial_indent="  ",
                subsequent_indent="  ",
            )
            print(wrapped)


def run_pipeline(source: str, translate: bool = False) -> dict:
    print(f"\n{YELLOW}[1/5]{RESET} Processing audio source...")
    chunks = process_input(source)

    print(f"\n{YELLOW}[2/5]{RESET} Transcribing audio...")
    transcript = transcribe_all(chunks, translate=translate)

    print(f"\n{YELLOW}[3/5]{RESET} Generating title & summary...")
    title = generate_title(transcript)
    summary = summarize(transcript)

    print(f"{YELLOW}[4/5]{RESET} Extracting action items, decisions & questions...")
    action_items = extract_action_items(transcript)
    decisions = extract_decisions(transcript)
    questions = extract_questions(transcript)

    print(f"{YELLOW}[5/5]{RESET} Building RAG knowledge base...")
    rag_chain = build_reg_chain(transcript)

    print(f"\n{GREEN}{BOLD}✔ Analysis complete!{RESET}")

    return {
        "transcript": transcript,
        "title": title,
        "summary": summary,
        "action_items": action_items,
        "decisions": decisions,
        "questions": questions,
        "rag_chain": rag_chain,
    }


# Backward-compatible alias
run_pipline = run_pipeline


def main():
    print_banner()
    try:
        source = input(f"{BOLD}Enter YouTube URL or local file path:{RESET} ").strip().strip('"')
        if not source:
            print(f"{YELLOW}No source provided. Exiting.{RESET}")
            return

        result = run_pipeline(source, translate=False)

        transcript = result["transcript"]
        preview = transcript[:500].strip() + ("..." if len(transcript) > 500 else "")
        word_count = len(transcript.split())

        print_section("📌", "TITLE", result["title"])
        print_section("📝", f"TRANSCRIPT PREVIEW ({word_count} words)", preview)
        print_section("📋", "SUMMARY", result["summary"])
        print_section("✅", "ACTION ITEMS", result["action_items"])
        print_section("🔑", "KEY DECISIONS", result["decisions"])
        print_section("❓", "OPEN QUESTIONS", result["questions"])

        print(f"\n{CYAN}{BOLD}{'═' * WIDTH}")
        print("  💬  INTERACTIVE Q&A (RAG)")
        print(f"{'═' * WIDTH}{RESET}")
        print(f"  {DIM}Ask anything about the transcript. Type 'exit' or 'quit' to stop.{RESET}\n")

        rag_chain = result["rag_chain"]
        while True:
            user_query = input(f"{BOLD}You > {RESET}").strip()
            if not user_query:
                continue
            if user_query.lower() in {"exit", "quit", "q"}:
                print(f"\n{DIM}Goodbye!{RESET}\n")
                break
            answer = ask_question(rag_chain, user_query)
            print(f"{GREEN}AI  >{RESET} {answer}\n")

    except KeyboardInterrupt:
        print(f"\n\n{DIM}Interrupted by user. Exiting cleanly.{RESET}\n")


if __name__ == "__main__":
    main()
