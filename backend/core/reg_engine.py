from langchain_huggingface import ChatHuggingFace, HuggingFacePipeline
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.runnables import RunnablePassthrough , RunnableLambda

from core.vector_store import get_retriever, load_vector_store, build_vector_store


def get_llm():
    llm = HuggingFacePipeline.from_model_id(
        model_id="Qwen/Qwen2.5-0.5B-Instruct",
        task="text-generation",
        pipeline_kwargs={
            "max_new_tokens": 128,
            "do_sample": False,
            "repetition_penalty": 1.03,
        }
    )
    return ChatHuggingFace(llm=llm)


def formet_docs(docs):
    return "\n\n".join([doc.page_content for doc in docs])



def build_reg_chain(transcript:str):
    vector_store = build_vector_store(transcript)
    retriever = get_retriever(vector_store, k=4)
    chat_model = get_llm()

    system_prompt = (
     
"""You are an expert meeting assistant. Answer the user's question
based ONLY on the meeting transcript context provided below.

If the answer is not found in the context, say:
"I could not find this information in the meeting transcript."

Always be concise and precise. If quoting someone, mention it clearly.

Context from meeting transcript:
{context}""",
    )

    prompt_template = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{text}"),
    ])

    reg_chain=(
        {"context":retriever|RunnableLambda(formet_docs),"text":RunnablePassthrough()} | prompt_template | chat_model | StrOutputParser()
    )
    return reg_chain




def load_reg_chain(transcript:str):
    vector_store = load_vector_store()
    retriever = get_retriever(vector_store, k=4)
    chat_model = get_llm()

    system_prompt = (
     
"""You are an expert meeting assistant. Answer the user's question
based ONLY on the meeting transcript context provided below.

If the answer is not found in the context, say:
"I could not find this information in the meeting transcript."

Always be concise and precise. If quoting someone, mention it clearly.

Context from meeting transcript:
{context}""",
    )

    prompt_template = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{text}"),
    ])

    reg_chain=(
        {"context":retriever|RunnableLambda(formet_docs),"text":RunnablePassthrough()} | prompt_template | chat_model | StrOutputParser()
    )
    return reg_chain



def ask_question(reg_chain, question:str)->str:
    answer = reg_chain.invoke({"text":question})
    return answer