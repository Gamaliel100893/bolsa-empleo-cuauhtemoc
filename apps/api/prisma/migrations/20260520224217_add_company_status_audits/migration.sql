-- CreateTable
CREATE TABLE "company_status_audits" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "user_id" TEXT,
    "previous_status" "CompanyStatus" NOT NULL,
    "new_status" "CompanyStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "company_status_audits_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "company_document_audits" ADD CONSTRAINT "company_document_audits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_status_audits" ADD CONSTRAINT "company_status_audits_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_status_audits" ADD CONSTRAINT "company_status_audits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
