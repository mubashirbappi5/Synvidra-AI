from functools import lru_cache
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

import chromadb
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

BACKEND_DIR = Path(__file__).resolve().parent.parent
Chroma_Dir = str(BACKEND_DIR / "vector_db")
DEFAULT_COLLECTION = "meeting_transcripts"
em_model = "all-MiniLM-L6-v2"


def _collection_for(meeting_id: str | None = None) -> str:
    if meeting_id:
        # Chroma collection names: 3-63 chars, alphanumeric/underscore/hyphen
        return f"meeting_{meeting_id.replace('-', '_')}"
    return DEFAULT_COLLECTION


@lru_cache(maxsize=1)
def get_embedding():
    return HuggingFaceEmbeddings(
        model_name=em_model,
        model_kwargs={"device": "cpu"},
    )


def build_vector_store(transcripts: str, meeting_id: str | None = None) -> Chroma:
    col_name = _collection_for(meeting_id)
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

    client = chromadb.PersistentClient(path=Chroma_Dir)
    try:
        client.delete_collection(name=col_name)
    except Exception:
        pass

    return Chroma.from_documents(
        documents=documents,
        embedding=embeddings,
        persist_directory=Chroma_Dir,
        collection_name=col_name,
    )


def load_vector_store(meeting_id: str | None = None) -> Chroma:
    col_name = _collection_for(meeting_id)
    embeddings = get_embedding()
    return Chroma(
        persist_directory=Chroma_Dir,
        embedding_function=embeddings,
        collection_name=col_name,
    )


def get_retriever(vector_store: Chroma, k: int = 4):
    return vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={"k": k},
    )
