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
