-- CreateTable
CREATE TABLE "job_status_audits" (
    "id" TEXT NOT NULL,
    "job_id" TEXT NOT NULL,
    "user_id" TEXT,
    "previous_status" "JobStatus" NOT NULL,
    "new_status" "JobStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_status_audits_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "job_status_audits" ADD CONSTRAINT "job_status_audits_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "job_vacancies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_status_audits" ADD CONSTRAINT "job_status_audits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
