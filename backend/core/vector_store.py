import os
from functools import lru_cache
from dotenv import load_dotenv

load_dotenv()

import chromadb
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

Chroma_Dir = "vector_db"
collection_name = "meeting_transcripts"
em_model = "all-MiniLM-L6-v2"


@lru_cache(maxsize=1)
def get_embedding():
    return HuggingFaceEmbeddings(
        model_name=em_model,
        model_kwargs={"device": "cpu"},
    )


def build_vector_store(transcripts: str) -> Chroma:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50,
    )
    chunks = splitter.split_text(transcripts)
    documents = [
        Document(page_content=chunk, metadata={"chunk_index": i})
        for i, chunk in enumerate(chunks)
    ]
    embeddings = get_embedding()

    # Clear previous meeting's chunks so RAG only searches the current transcript
    client = chromadb.PersistentClient(path=Chroma_Dir)
    try:
        client.delete_collection(name=collection_name)
    except Exception:
        pass

    vector_store = Chroma.from_documents(
        documents=documents,
        embedding=embeddings,
        persist_directory=Chroma_Dir,
        collection_name=collection_name,
    )
    return vector_store


def load_vector_store() -> Chroma:
    embeddings = get_embedding()
    return Chroma(
        persist_directory=Chroma_Dir,
        embedding_function=embeddings,
        collection_name=collection_name,
    )


def get_retriever(vector_store: Chroma, k: int = 4):
    return vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={"k": k},
    )
