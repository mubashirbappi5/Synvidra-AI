from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.runnables import RunnablePassthrough, RunnableLambda

from core.llm import get_llm, clean_llm_output


def split_transcript(transcript: str) -> list[str]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=3000,
        chunk_overlap=200,
    )
    return splitter.split_text(transcript)


def summarize(transcript: str) -> str:
    chat_model = get_llm()

    map_prompt = ChatPromptTemplate.from_messages([
        ("system", "Summarize this portion of a transcript concisely."),
        ("human", "{text}"),
    ])
    map_chain = map_prompt | chat_model | StrOutputParser() | RunnableLambda(clean_llm_output)

    chunks = split_transcript(transcript)
    chunk_summaries = [map_chain.invoke({"text": chunk}) for chunk in chunks]
    combined = "\n\n".join(s for s in chunk_summaries if s)

    if len(chunks) == 1:
        return combined

    combined_prompt = ChatPromptTemplate.from_messages([
        (
            "system",
            "You are an expert summarizer. Combine these partial summaries "
            "into one clear, concise summary using bullet points. "
            "Only return the summary.",
        ),
        ("human", "{text}"),
    ])

    chain_combined = (
        RunnablePassthrough()
        | RunnableLambda(lambda x: {"text": x})
        | combined_prompt
        | chat_model
        | StrOutputParser()
        | RunnableLambda(clean_llm_output)
    )

    return chain_combined.invoke(combined)


def generate_title(transcript: str) -> str:
    chat_model = get_llm()

    title_chain = (
        RunnablePassthrough()
        | RunnableLambda(lambda x: {"text": x})
        | ChatPromptTemplate.from_messages([
            (
                "system",
                "Based on the transcript, generate a short, clear title. "
                "Maximum 8 words. Only return the title, nothing else.",
            ),
            ("human", "{text}"),
        ])
        | chat_model
        | StrOutputParser()
        | RunnableLambda(clean_llm_output)
    )

    return title_chain.invoke(transcript[:2000]).strip().strip('"').strip("'")


# Backward-compatible alias
genrate_title = generate_title
