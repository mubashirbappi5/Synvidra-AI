from langchain_huggingface import ChatHuggingFace, HuggingFacePipeline
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.runnables import RunnablePassthrough , RunnableLambda


llm = HuggingFacePipeline.from_model_id(
    model_id="Qwen/Qwen2.5-0.5B-Instruct",
     task="text-generation",
    pipeline_kwargs={
        "max_new_tokens": 128,
       "do_sample": False,
        "repetition_penalty": 1.03,
    }
)




def get_llm():
    return ChatHuggingFace(llm=llm)


def split_transcript(transcript:str)->list:
    splitter= RecursiveCharacterTextSplitter(
        chunk_size = 3000,
        chunk_overlap=200
    
    )
    return splitter.split_text(transcript)




def summarize(transcript:str)->str:
    chat_model = get_llm()

    map_prompt = ChatPromptTemplate.from_messages([
        ("system","Summarize this portion of  a meeting transcript concisely."),
        ("human","{text}")]
    )


    map_chain = map_prompt | chat_model | StrOutputParser()
    chunks = split_transcript(transcript)
    chunk_summaries =[map_chain.invoke({"text":chunk}) for chunk in chunks]
    combained ="\n\n.".join(chunk_summaries)

    combained_prompt = ChatPromptTemplate.from_messages([
        (
            "system",
            "you are an expert meeting summarizer.combine these partial summaries"
            "into one final professional meeting summary in bullet points"
        ),
        ("human","{text}"),]
    )

    chain_combined = (
        RunnablePassthrough() | RunnableLambda(lambda x:{"text":x}) | combained_prompt | chat_model | StrOutputParser()
    )

    return chain_combined.invoke(combained)





def genrate_title(transcprit: str) -> str:
    chat_model = get_llm()

    title_chain = (
        RunnablePassthrough()
        | RunnableLambda(lambda x: {"text": x})
        | ChatPromptTemplate.from_messages([
            (
                "system",
                "Based on the meeting transcript, generate a "
                "short professional meeting title. "
                "Maximum 8 words. Only return the title, nothing else."
            ),
            ("human", "{text}")
        ])
        | chat_model
        | StrOutputParser()
    )

    return title_chain.invoke(transcprit[:2000]).strip()


