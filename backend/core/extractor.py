from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda

from core.llm import get_llm, clean_llm_output


def build_chain(system_prompt: str):
    chat_model = get_llm()
    return (
        RunnablePassthrough()
        | RunnableLambda(lambda x: {"text": x})
        | ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{text}"),
        ])
        | chat_model
        | StrOutputParser()
        | RunnableLambda(clean_llm_output)
    )


def extract_action_items(transcript: str) -> str:
    system_prompt = (
        "You are an expert meeting analyst. From the transcript, "
        "extract all action items or recommended steps. For each provide:\n"
        "- Task description\n"
        "- Owner (who is responsible, or 'Viewer/Participant' if general advice)\n"
        "- Deadline (if mentioned, else write 'Not specified')\n\n"
        "Format as a numbered list. If none found say 'No action items found.'"
    )
    chain = build_chain(system_prompt)
    return chain.invoke(transcript[:4000])


def extract_decisions(transcript: str) -> str:
    system_prompt = (
        "You are an expert meeting analyst. From the transcript, "
        "extract all key decisions or conclusions made. For each provide:\n"
        "- Decision description\n"
        "- Owner (who made the decision)\n"
        "- Context (if mentioned, else write 'Not specified')\n\n"
        "Format as a numbered list. If none found say 'No decisions found.'"
    )
    chain = build_chain(system_prompt)
    return chain.invoke(transcript[:4000])


def extract_questions(transcript: str) -> str:
    system_prompt = (
        "You are an expert meeting analyst. From the transcript, "
        "extract all open or key questions raised. For each provide:\n"
        "- Question description\n"
        "- Owner (who asked the question)\n"
        "- Context (if mentioned, else write 'Not specified')\n\n"
        "Format as a numbered list. If none found say 'No questions found.'"
    )
    chain = build_chain(system_prompt)
    return chain.invoke(transcript[:4000])


def extract_all_insights(transcript: str) -> tuple[str, str, str]:
    """Extract action items, decisions, and questions in a single fast LLM pass."""
    system_prompt = (
        "You are an expert meeting analyst. From the transcript, extract three sections "
        "using EXACTLY these headers:\n"
        "[ACTION_ITEMS]\n"
        "Numbered list of action items or recommended steps (or 'No action items found.')\n"
        "[KEY_DECISIONS]\n"
        "Numbered list of key decisions or conclusions (or 'No decisions found.')\n"
        "[OPEN_QUESTIONS]\n"
        "Numbered list of open or key questions raised (or 'No questions found.')\n"
        "Keep each section concise."
    )
    chain = build_chain(system_prompt)
    raw = chain.invoke(transcript[:4000])

    def _section(header: str, next_headers: list[str], fallback: str) -> str:
        if header not in raw:
            return fallback
        part = raw.split(header, 1)[1]
        for nh in next_headers:
            if nh in part:
                part = part.split(nh, 1)[0]
        cleaned = part.strip()
        return cleaned if cleaned else fallback

    actions = _section("[ACTION_ITEMS]", ["[KEY_DECISIONS]", "[OPEN_QUESTIONS]"], "No action items found.")
    decisions = _section("[KEY_DECISIONS]", ["[OPEN_QUESTIONS]"], "No decisions found.")
    questions = _section("[OPEN_QUESTIONS]", [], "No questions found.")
    return actions, decisions, questions
