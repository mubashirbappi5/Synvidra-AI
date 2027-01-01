from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda

from core.llm import get_llm, clean_llm_output
from core.vector_store import get_retriever, load_vector_store, build_vector_store

RAG_SYSTEM_PROMPT = """You are an expert assistant. Answer the user's question
based ONLY on the transcript context provided below.

If the answer is not found in the context, say:
"I could not find this information in the transcript."

Always be concise and precise. If quoting someone, mention it clearly.

Context from transcript:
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


def build_reg_chain(transcript: str):
    vector_store = build_vector_store(transcript)
    return _create_rag_chain(vector_store)


def load_reg_chain(transcript: str = ""):
    vector_store = load_vector_store()
    return _create_rag_chain(vector_store)


def ask_question(reg_chain, question: str) -> str:
    return reg_chain.invoke(question)
