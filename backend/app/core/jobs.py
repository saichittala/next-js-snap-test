import time
import uuid
import asyncio
from typing import Dict, Any, Optional
from enum import Enum
from pydantic import BaseModel

class JobStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class Job(BaseModel):
    id: str
    status: JobStatus = JobStatus.PENDING
    progress: int = 0
    message: str = "Job queued"
    created_at: float
    started_at: Optional[float] = None
    completed_at: Optional[float] = None
    result_url: Optional[str] = None
    metadata: Dict[str, Any] = {}
    error: Optional[str] = None

class JobManager:
    def __init__(self):
        self._jobs: Dict[str, Job] = {}
        self._lock = asyncio.Lock()

    def create_job(self, metadata: Optional[Dict[str, Any]] = None) -> Job:
        job_id = str(uuid.uuid4())
        job = Job(
            id=job_id,
            status=JobStatus.PENDING,
            progress=0,
            message="Job queued",
            created_at=time.time(),
            metadata=metadata or {}
        )
        self._jobs[job_id] = job
        return job

    def get_job(self, job_id: str) -> Optional[Job]:
        return self._jobs.get(job_id)

    def update_progress(self, job_id: str, progress: int, message: str = ""):
        if job_id in self._jobs:
            self._jobs[job_id].progress = min(100, max(0, progress))
            if message:
                self._jobs[job_id].message = message
            if self._jobs[job_id].status == JobStatus.PENDING:
                self._jobs[job_id].status = JobStatus.PROCESSING
                self._jobs[job_id].started_at = time.time()

    def complete_job(self, job_id: str, result_url: str, metadata: Optional[Dict[str, Any]] = None):
        if job_id in self._jobs:
            self._jobs[job_id].status = JobStatus.COMPLETED
            self._jobs[job_id].progress = 100
            self._jobs[job_id].message = "Completed"
            self._jobs[job_id].result_url = result_url
            self._jobs[job_id].completed_at = time.time()
            if metadata:
                self._jobs[job_id].metadata.update(metadata)

    def fail_job(self, job_id: str, error_message: str):
        if job_id in self._jobs:
            self._jobs[job_id].status = JobStatus.FAILED
            self._jobs[job_id].message = "Failed"
            self._jobs[job_id].error = error_message
            self._jobs[job_id].completed_at = time.time()

job_manager = JobManager()
