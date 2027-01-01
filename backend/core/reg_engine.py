from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda

from core.llm import get_llm, clean_llm_output
from core.vector_store import get_retriever, load_vector_store, build_vector_store

RAG_SYSTEM_PROMPT = """You are a helpful meeting assistant. Use the transcript excerpts below to answer the user's question concisely and accurately.
If the transcript excerpts do not contain enough information to answer, say: "I could not find this information in the transcript."

Transcript excerpts:
{context}"""


def format_docs(docs) -> str:
    return "\n\n".join(doc.page_content for doc in docs)


def _create_rag_chain(vector_store):
    retriever = get_retriever(vector_store, k=4)
    chat_model = get_llm()

    prompt_template = ChatPromptTemplate.from_messages([
        ("system", RAG_SYSTEM_PROMPT),
        ("human", "{text}"),
    ])

    return (
        {
            "context": retriever | RunnableLambda(format_docs),
            "text": RunnablePassthrough(),
        }
        | prompt_template
        | chat_model
        | StrOutputParser()
        | RunnableLambda(clean_llm_output)
    )


def build_reg_chain(transcript: str, meeting_id: str | None = None):
    vector_store = build_vector_store(transcript, meeting_id=meeting_id)
    return _create_rag_chain(vector_store)


def load_reg_chain(transcript: str = "", meeting_id: str | None = None):
    vector_store = load_vector_store(meeting_id=meeting_id)
    # Auto-index from transcript if this meeting's collection is empty
    if vector_store._collection.count() == 0 and transcript:
        vector_store = build_vector_store(transcript, meeting_id=meeting_id)
    return _create_rag_chain(vector_store)


def ask_question(reg_chain, question: str) -> str:
    return reg_chain.invoke(question)
