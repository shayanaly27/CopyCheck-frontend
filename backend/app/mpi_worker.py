"""MPI process entry point. Receives an input manifest path as argv[1]."""

import json
import sys
from itertools import combinations
from pathlib import Path

from mpi4py import MPI

from app.similarity import similarity_percent


def main() -> None:
    comm = MPI.COMM_WORLD
    rank = comm.Get_rank()
    size = comm.Get_size()

    if rank == 0:
        manifest = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
        docs = manifest["documents"]
        ids = sorted(docs)
        pair_tasks = list(combinations(ids, 2))
        chunks = [pair_tasks[i::size] for i in range(size)]
    else:
        docs = None
        chunks = None

    docs = comm.bcast(docs, root=0)
    my_pairs = comm.scatter(chunks, root=0)
    my_results = [
        {"submission_a_id": a, "submission_b_id": b, "score": similarity_percent(docs[a], docs[b])}
        for a, b in my_pairs
    ]
    gathered = comm.gather(my_results, root=0)

    if rank == 0:
        results = [item for part in gathered for item in part]
        print(json.dumps({"pair_count": len(results), "pairs": results}, separators=(",", ":")))


if __name__ == "__main__":
    main()

