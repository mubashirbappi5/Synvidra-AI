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



def build_chain(system_prompt:str):
    chat_model = get_llm()

    return (
        RunnablePassthrough() | RunnableLambda(lambda x:{"text":x}) | ChatPromptTemplate.from_messages([
            ("system",system_prompt),   
            ("human","{text}"),]    
        ) | chat_model | StrOutputParser())



def extract_action_items(transcript:str)->str:
    system_prompt = ("You are an expert meeting analyst. From the meeting transcript, "
                     "extract all action items. For each provide:\n"
                    "- Task description\n"
                    "- Owner (who is responsible) \n"
                    "- Deadline (if mentioned, else write 'Not specified')\n\n"
                    "Format as a numbered list. If none found say 'No action items found.'")
    chain = build_chain(system_prompt)
    return chain.invoke(transcript)




def extract_decisions(transcript:str)->str:
    system_prompt = ("You are an expert meeting analyst. From the meeting transcript, "
                     "extract all decisions made. For each provide:\n"
                    "- Decision description\n"
                    "- Owner (who made the decision) \n"
                    "- Context (if mentioned, else write 'Not specified')\n\n"
                    "Format as a numbered list. If none found say 'No decisions found.'")
    chain = build_chain(system_prompt)
    return chain.invoke(transcript)


def extract_questions(transcript:str)->str:
    system_prompt = ("You are an expert meeting analyst. From the meeting transcript, "
                     "extract all questions raised. For each provide:\n"
                    "- Question description\n"
                    "- Owner (who asked the question) \n"
                    "- Context (if mentioned, else write 'Not specified')\n\n"
                    "Format as a numbered list. If none found say 'No questions found.'")
    chain = build_chain(system_prompt)
    return chain.invoke(transcript)