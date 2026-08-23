import pytest
from app.rag.hybrid_search import HybridRAGRetriever

def test_hybrid_rag_retrieval():
    retriever = HybridRAGRetriever()
    query = "How to write a viral hook for social media posts"
    
    results = retriever.retrieve(query, top_k=3)
    
    assert len(results) == 3
    for chunk in results:
        assert chunk.chunk_id is not None
        assert chunk.text is not None
        assert chunk.dense_score > 0.0
        assert chunk.rrf_score > 0.0
        assert chunk.rerank_score > 0.0

def test_dense_and_bm25_scoring():
    retriever = HybridRAGRetriever()
    query = "call to action conversion"
    
    dense_scores = retriever.dense_search(query)
    bm25_scores = retriever.bm25_search(query)
    
    assert len(dense_scores) == len(retriever.corpus)
    assert len(bm25_scores) == len(retriever.corpus)
