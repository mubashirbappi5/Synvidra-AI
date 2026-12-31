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



chat_model = ChatHuggingFace(llm=llm)

response = chat_model.invoke(
    "what is bangladesh?"
)

