import re
from functools import lru_cache
from langchain_huggingface import ChatHuggingFace, HuggingFacePipeline

MODEL_ID = "Qwen/Qwen2.5-0.5B-Instruct"


@lru_cache(maxsize=1)
def get_llm(max_new_tokens: int = 512) -> ChatHuggingFace:
    """Load and cache the HuggingFace chat model once per process."""
    llm = HuggingFacePipeline.from_model_id(
        model_id=MODEL_ID,
        task="text-generation",
        pipeline_kwargs={
            "max_new_tokens": max_new_tokens,
            "do_sample": False,
            "repetition_penalty": 1.05,
            "return_full_text": False,
        },
    )
    return ChatHuggingFace(llm=llm)


def clean_llm_output(text: str) -> str:
    """Strip any leaked chat-template tokens from model output."""
    if "<|im_start|>assistant" in text:
        text = text.split("<|im_start|>assistant")[-1]
    text = re.sub(r"<\|im_start\|>.*?<\|im_end\|>", "", text, flags=re.DOTALL)
    text = text.replace("<|im_end|>", "").replace("<|im_start|>", "")
    return text.strip()
